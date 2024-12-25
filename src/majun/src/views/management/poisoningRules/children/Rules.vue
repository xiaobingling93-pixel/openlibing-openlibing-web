<template>
  <div class="ruleconfigure-container">
    <div class="cl-export">
      <div class="subTitle">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('ruleConfigure.PoisoningRulesDetails') }}
      </div>
      <div class="right">
        <el-button
          v-if="!canHandle('poisoning_rule:add')"
          type="primary"
          @click="openDialog('add')"
        >
          <i class="el-icon-plus"></i>  {{ $t('ruleConfigure.addRule') }}
        </el-button>
        <el-button
          v-if="!canHandle('poisoning_rule:export')"
          type="primary"
          :loading="!exporting"
          style="display: flex"
          @click="handleExportRule"
        >
        <img src="@/majun/src/assets/images/management/export.png" alt="" v-if="exporting">
          {{ $t(exportRule) }}
        </el-button>
      </div>
    </div>
    <el-container class="cl-rules">
      <split-pane
        ref="splitPane"
        :min-percent="0"
        :default-percent="defaultPercent"
        split="vertical"
        style="width: 100%"
      >
        <template slot="paneL">
          <div style="height: 100%;width: 100%;">
            <!-- <el-scrollbar style="height: 100%"> -->
              <rule-menu
                :filterNodes="ruleGroup"
                :defaultExpandKeys="defaultExpandKeys"
                :showCheckbox="true"
                @handleSelectNode="handleSelectNode"
                @handleSearch="handleSearch"
              ></rule-menu>
            <!-- </el-scrollbar> -->
          </div>
        </template>
        <template slot="paneR">
          <el-container>
            <el-scrollbar
              style="height: 100%;width:30%;"
              ref="scrollbar"
            >
              <div class="cl-item-list common " v-if="this.ruleList && this.ruleList.length">
                <ul class="list">
                  <li
                    v-for="item in ruleList"
                    :class="[item.isSelect ? 'select' : '']"
                    class="list-item"
                    :key="item.ruleId"
                    @click="handleItemDetail(item.ruleId)"
                  >
                    <div>
                      <span>{{ item.ruleDesc }}</span>
                    </div>
                    <div>
                      <i :class="item.status && item.status === '1' ? 'green' : 'red'"></i>
                      {{ item.status && item.status === '1' ? $t('ruleConfigure.StartUsing') : $t('ruleConfigure.deactivated') }}
                    </div>
                  </li>
                </ul>
              </div>
            </el-scrollbar>
            <el-scrollbar
              style="height: 100%;width:70%;"
              v-if="this.ruleList.length"
            >
              <div class="cl-detail">
                <div class="cl-detail-top common">
                  <div class="cl-detail-top-spec">
                    <div
                      class="cl-detial-name"
                      @click="goToHelpCenter(ruleDetail.linkName)"
                      :class="{ cursor: ruleDetail.linkName }"
                    >
                      <span>{{ ruleDetail.ruleDesc }}</span>
                    </div>
                    <el-button
                      v-if="!canHandle('poisoning_rule:update')"
                      type="primary"
                      @click="openDialog('update')"
                    >
                      {{ $t('cve.edit') }}
                    </el-button>
                  </div>
                  <div class="ci-detail-etime">
                    <ul>
                      <li v-if="hadnleRuleSeverity(ruleDetail.ruleSeverity, false)">
                        {{ $t('ruleConfigure.severity') }}：
                        <span>
                          <i :class="hadnleRuleSeverity(ruleDetail.ruleSeverity, true)"></i>
                          {{ $t( hadnleRuleSeverity(ruleDetail.ruleSeverity, false)) }}
                        </span>
                      </li>
                      <li v-if="ruleDetail.ruleLanguage">
                        {{ $t('ruleConfigure.language') }}：<span>{{ ruleDetail.ruleLanguage }}</span>
                      </li>
                      <li v-if="ruleDetail.tag">
                        {{ $t('ruleConfigure.tag') }}：<span class="cl-tag">{{ ruleDetail.tag }}</span>
                      </li>
                      <li v-if="ruleDetail.status">
                        {{ $t('staticCheck.state') }}：
                        <span>{{ ruleDetail.status === '1' ? $t('ruleConfigure.StartUsing') : $t('ruleConfigure.deactivated') }}</span>
                      </li>
                    </ul>
                  </div>
                </div>
                <div class="cl-detail-minddle">
                  <div class="cl-detail-dsc" v-if="false"><span></span></div>
                  <RuleDetailCode v-if="ruleDetail" :ruleDetail="ruleDetail" />
                </div>
              </div>
            </el-scrollbar>
            <div v-else class="nowrap">
              <empty></empty>
            </div>
          </el-container>
        </template>
      </split-pane>
    </el-container>
    <el-dialog
      v-if="showDialog"
      :visible.sync="showDialog"
      :width="'45%'"
      :title="dialogType === 'add' ? $t('ruleConfigure.AddRule') : $t('ruleConfigure.ModifyingRule')"
      custom-class="backendDialog"
    >
      <AddRule
        :formInfo="dialogInfo"
        :type="dialogType"
       @closeDialog="closeDialog"
      />
    </el-dialog>
  </div>
</template>

<script>
import RuleMenu from './RuleMenu.vue'
import splitPane from 'vue-splitpane'

import { loadMore } from '@/majun/src/utils/loading'
import { filterNodes } from './ruleConfig'
import { download, formatTime } from '@/majun/src/utils/common'

import { getPoisoningRuleList, exportPoisoningRule, getPoisoningRuleGroup } from '@/majun/src/api/ruleSet'
import Empty from '../../../../components/Empty.vue'
import AddRule from './AddRule.vue'
import RuleDetailCode from '../../createRules/children/RuleDetailCode.vue'
import storage from '@/majun/src/judge/storage'

const DEFLAULT_PERCENT_MAX = 18
const DEFLAULT_PERCENT_MIN = 0
const THRESHOLD = 8
export default {
  data () {
    return {
      ruleList: [],
      ruleGroup: [],
      ruleDetail: {},
      loading: false,
      exportRule: 'common.exportRules',
      exporting: true,
      defaultExpandKeys: ['languagesReport', 'severityReport'],
      // 规则查询参数
      formDatas: {
        type: '',
        ruleIds: '',
        ruleDesc: '',
        ruleSeverity: '', // [0:致命，1：严重，2：一般,3:提示]
        ruleLanguage: '',
        ruleTag: '',
        pageNum: 1,
        pageSize: 20
      },
      // 分组查询参数
      groupForm: {
        language: '',
        ruleSeverity: '',
        ruleTag: '',
        ruleDesc: ''
      },
      total: 0,
      severity: {
        critical: '0',
        major: '1',
        minor: '2',
        suggestion: '3'
      },
      defaultPercent: DEFLAULT_PERCENT_MAX,
      showDialog: false,
      dialogType: '',
      dialogInfo: {}
    }
  },

  components: {
    RuleMenu,
    splitPane,
    Empty,
    AddRule,
    RuleDetailCode
  },

  computed: {
    noMore () {
      return this.count >= 20
    },
    loadEnbled () {
      const { pageNum, pageSize } = this.formDatas
      const allPage = Math.ceil(this.total / pageSize)
      return pageNum < allPage
    }
  },

  created () {
    this.init()
  },
  beforeDestroy () {
    this.$refs['scrollbar'] && this.$refs['scrollbar'].wrap.removeEventListener('scroll', () => {})
  },

  methods: {
    async init () {
      this.getRuleGroup()
      await this.getRuleList()
      this.initRuleHighLight()

      this.handleListener()
    },

    handleListener () {
      this.$refs['scrollbar'] && this.$refs['scrollbar'].wrap.addEventListener('scroll', () => {
        this.scroll(this.$refs['scrollbar'].wrap)
      })
    },
    async handleExportRule () {
      if (!this.exporting) return
      this.exportRule = 'common.exporting'
      this.exporting = false
      let tableName = '防投毒规则集_' + formatTime()
      const { ruleIds, ruleLanguage, ruleDesc, ruleTag } = this.formDatas
      let result = await exportPoisoningRule({ ruleIds, ruleLanguage, ruleDesc, ruleTag })
      if (result) {
        let blob = new Blob([result])
        let url = URL.createObjectURL(blob)
        url && download(url, `${tableName}.xlsx`)
        URL.revokeObjectURL(url)
        this.exportRule = 'common.exportRules'
      }
      this.exporting = true
    },

    hadnleRuleSeverity (value, isClass) {
      if (value === '0') {
        return isClass ? 'deadly' : 'staticCheck.detail.question.terminal'
      } else if (value === '1') {
        return isClass ? 'serious' : 'staticCheck.detail.question.serious'
      } else if (value === '2') {
        return isClass ? 'general' : 'staticCheck.detail.question.normal'
      } else if (value === '3') {
        return isClass ? 'prompt' : 'staticCheck.detail.question.hint'
      } else {
        return ''
      }
    },

    handleItemDetail (ruleID) {
      let keyList = ['rightExample', 'errorExample', 'reviseOpinion']
      let title = ''
      let content = ''
      try {
        this.computedSelectItem(ruleID)
        let result = this.ruleList.find(k => k.ruleId === ruleID)
        this.ruleDetail = JSON.parse(JSON.stringify(result)) || {}
        const keys = Object.keys(result)
        keys.forEach(k => {
          if (keyList.includes(k)) {
            let index = result[k] && result[k].indexOf('</h2>')
            if (index > 0) {
              title = result[k].substring(0, index + 5)
              content = result[k].substring(index + 5)
              this.ruleDetail[k] = { title, content }
            } else {
              this.ruleDetail[k] = { title: '', content: result[k] }
            }
          }
        })
      } catch (error) {
        this.ruleDetail = {}
      }
    },
    handleShow (Value) {
      if (!Value) return false
      let isShow = !!Value.content
      return isShow
    },
    async handleSelectNode (node) {
      this.learSelect()
      if (node.length) {
        node.forEach(item => {
          let result = item.split('-|-')
          if (result[0] === 'languagesReport') {
            this.formDatas.ruleLanguage = result[1]
            this.groupForm.language = result[1]
          }
          if (result[0] === 'severityReport') {
            this.formDatas.ruleSeverity = this.severity[result[1]]
            this.groupForm.ruleSeverity = this.severity[result[1]]
          }
          if (result[0] === 'tagReport') {
            this.formDatas.ruleTag = result[1]
            this.groupForm.ruleTag = result[1]
          }
        })
        this.defaultExpandKeys = [
          'languagesReport',
          'severityReport',
          'tagReport'
        ]
      } else {
        this.defaultExpandKeys = ['languagesReport', 'severityReport']
      }
      this.ruleList = []
      await this.getRuleList()
      this.initRuleHighLight()
    },

    learSelect () {
      this.formDatas.ruleLanguage = ''
      this.formDatas.ruleSeverity = ''
      this.groupForm.language = ''
      this.groupForm.ruleSeverity = ''
      this.formDatas.ruleTag = ''
      this.groupForm.ruleTag = ''
      this.formDatas.pageNum = 1
    },
    handleSearch (searchKey) {
      if (searchKey.label === 'ruleName') {
        this.formDatas.ruleDesc = searchKey.value
        this.groupForm.ruleDesc = searchKey.value
        this.ruleList = []
        if (searchKey.value) {
          this.defaultExpandKeys = [
            'languagesReport',
            'severityReport',
            'tagReport'
          ]
        } else {
          this.defaultExpandKeys = [
            'languagesReport',
            'severityReport',
            'tagReport'
          ]
        }
        this.init()
      }
      try {
        if (searchKey.label === 'tagName') {
          let tempNode = this.tagReport
            .slice(1)
            .filter(item => item.type.includes(searchKey.value))
          this.ruleGroup[2].children = []
          this.ruleGroup[2].children = [
            {
              pType: 'tagReport',
              type: 'search',
              label: 'search',
              mode: 1
            },
            ...tempNode
          ]
        }
      } catch (error) {
        throw new Error(error)
      }
    },

    // 初始化高亮状态
    initRuleHighLight () {
      if (this.ruleList.length) {
        let preRuleId = this.$route.query.ruleInfo
        let reuslt = this.ruleList.find(item => item.ruleId === preRuleId)
        let highlightId = reuslt ? preRuleId : this.ruleList[0].ruleId
        this.handleItemDetail(highlightId)
      } else {
        this.handleItemDetail('')
      }
    },
    // 选中的rule添加高亮
    computedSelectItem (ruleID) {
      this.ruleList = this.ruleList.map(item => {
        if (item.ruleId === ruleID) {
          return { ...item, isSelect: true }
        } else {
          return { ...item, isSelect: false }
        }
      })
      this.$router.push({
        path: this.$route.path,
        query: { ...this.$route.query, ruleInfo: ruleID }
      })
    },
    scroll (e) {
      if (!this.loading) {
        this.$nextTick(() => {
          loadMore(e, this.loadMore)
        })
      }
    },
    async loadMore () {
      if (this.loading) return
      if (this.loadEnbled) {
        this.formDatas.pageNum++
        await this.getRuleList() // 后台加载数据
      }
    },
    async getRuleList () {
      if (this.loading) return
      this.loading = true
      let { result } = await getPoisoningRuleList(this.formDatas)
      if (result) {
        this.total = result.total
        result &&
          result.list &&
          result.list.forEach(item => {
            this.ruleList.push({ ...item, isSelect: false })
          })
        this.loading = false
      }
    },
    handlefilterNodes (result, nodeData) {
      const keys = Object.keys(result)
      keys.forEach(k => {
         if(nodeData.type !== k) {
          return
        }
        const subKeys = Object.keys(result[k])
        if (nodeData.children.length === 0) {
          if (nodeData.isHasInput) {
            nodeData.children.push({
              pType: k,
              type: 'search',
              label: 'search',
              mode: 1
            })
          }
          subKeys.forEach(i => {
            nodeData.children.push({
              pType: k,
              type: i,
              label: i,
              count: result[k][i],
              disabled: !result[k][i]
            })
          })
        } else {
          subKeys.forEach(i => {
            nodeData.children.forEach(x => {
              if (i === x.value) {
                x.count = result[k][i] || 0
              }
              x.disabled = !x.count
            })
          })
        }
      })
    },
    getRuleGroup () {
      let nodeData = JSON.parse(JSON.stringify(filterNodes))
      getPoisoningRuleGroup().then(res => {
        if (res && res.result) {
          const resData = {
            languagesReport: res.result,
            severityReport: {},
            tagReport: {}
          }
          nodeData.forEach(item => {
            this.handlefilterNodes(resData, item)
          })
          this.ruleGroup = nodeData
          this.tagReport = JSON.parse(
            JSON.stringify(this.ruleGroup[0].children)
          )
        }
      })
    },
    openDialog (type) {
      this.dialogType = type
      if (type === 'update') {
        const keyList = ['rightExample', 'errorExample', 'reviseOpinion']
        let info = {}
        keyList.forEach(key => {
          info[key] = this.ruleDetail[key] ? this.ruleDetail[key].content : ''
        })
        this.dialogInfo = {
          ...this.ruleDetail,
          ...info
        }
      } else {
        this.dialogInfo = {}
      }
      this.showDialog = true
    },
    closeDialog (value, type) {
      if (value && value === 'refresh') {
        if (type === 'add') {
          this.learSelect()
        }
        this.ruleGroup = []
        this.ruleList = []
        this.init()
      }
      this.showDialog = false
    },
    goToHelpCenter (linkName) {
      if (linkName) {
        this.goToHelpCenterPoisoning({ linkName: linkName })
      }
    }
  }
}
</script>
<style lang="less" scoped>
.cl-detail .cl-detail-top-spec{
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  .cl-detial-name{
    max-width: calc(100% - 100px);
    overflow: hidden;
    text-overflow: ellipsis;
    margin-bottom: 0;
    &.cursor{
      cursor: pointer;
    }
  }
}
</style>
