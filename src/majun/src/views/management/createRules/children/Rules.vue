<template>
  <div class="ruleconfigure-container">
    <div class="cl-export">
      <div class="subTitle">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('ruleConfigure.CodeCheckRuleDetails') }}
      </div>
      <div class="right">
        <el-form :model="formInfo" ref="ruleForm" label-width="auto" class="demo-ruleForm">
          <el-form-item :label="$t('communityPanel.community')" prop="projectName">
            <el-select
              v-model="formInfo.projectName"
              :placeholder="$t('communityPanel.community')"
              @change="handleProjectNameChange"
             >
              <el-option v-for="(item, index) in projectList" :label="renameProjectName(item)" :value="item" :key="index">
              </el-option>
            </el-select>
          </el-form-item>
        </el-form>
        <el-button
          type="primary"
          :loading="!exporting"
          style="display: flex"
          @click="handleExportRule"
        >
        <img src="@/majun/src/assets/images/management/export.png" alt="" v-if="exporting">
          {{ $t(exportRule) }}
        </el-button>
      </div>

      <!-- <i
        :class="[
          exporting ? 'iconfont icon-daochu' : 'el-icon-loading disable-export'
        ]"
      ></i>
      <span
        @click="handleExportRule"
        :class="[exporting ? '' : 'disable-export']"
        >{{ $t(exportRule) }}</span
      > -->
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
                ref="ruleTree"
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
              <div class="cl-item-list common " v-if="this.ruleList.length">
                <ul class="list">
                  <li
                    v-for="item in ruleList"
                    :class="[item.isSelect ? 'select' : '']"
                    class="list-item"
                    :key="item.ruleId"
                    @click="handleItemDetail(item.ruleId)"
                  >
                    <div>
                      <span>{{ item.ruleName }}</span>
                    </div>
                    <div v-if="hadnleRuleSeverity(item.ruleSeverity, false)">
                      <i
                        :class="hadnleRuleSeverity(item.ruleSeverity, true)"
                      ></i
                      >{{ $t(hadnleRuleSeverity(item.ruleSeverity, false)) }}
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
                  <div class="cl-detial-name">
                    <span>{{ ruleDetail.ruleName }}</span>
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
                      <li v-if="ruleDetail.ruleTages">
                        {{ $t('ruleConfigure.tag') }}：<span class="cl-tag">{{ ruleDetail.ruleTages }}</span>
                      </li>
                      <li v-if="ruleDetail.ruleLanguage">
                        {{ $t('ruleConfigure.language') }}：<span>{{ ruleDetail.ruleLanguage }}</span>
                      </li>
                    </ul>
                  </div>
                </div>
                <div class="cl-detail-minddle">
                  <div class="cl-detail-dsc" v-if="false"><span></span></div>
                  <RuleDetailCode :ruleDetail="ruleDetail" />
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
  </div>
</template>

<script>
import RuleMenu from './RuleMenu.vue'
import splitPane from 'vue-splitpane'

import { loadMore } from '@/majun/src/utils/loading'
import { filterNodes } from './ruleConfig'
import { download, formatTime, getRoleCommunity } from '@/majun/src/utils/common'

import { getCodecheckRuleList, getCodecheckRuleGroup, exportRule } from '@/majun/src/api/ruleSet'
import Empty from '../../../../components/Empty.vue'
import { communityAndDomain } from '@/majun/src/api/system'
import RuleDetailCode from './RuleDetailCode.vue'

const DEFLAULT_PERCENT_MAX = 18
export default {
  data () {
    return {
      ruleList: [],
      ruleGroup: [],
      ruleDetail: {},
      loading: false,
      exportRule: 'common.exportRules',
      exporting: true,
      defaultExpandKeys: ['languagesReport', 'severityReport', 'isCompileReport'],
      // 规则查询参数
      formDatas: {
        type: '',
        ruleIds: '',
        ruleName: '',
        ruleSeverity: '', // [0:致命，1：严重，2：一般,3:提示]
        language: '',
        ruleType: '',
        ruleTag: '',
        pageNum: 1,
        pageSize: 20
      },
      // 分组查询参数
      groupForm: {
        language: '',
        ruleSeverity: '',
        ruleTag: '',
        ruleType: '',
        ruleName: ''
      },
      total: 0,
      severity: {
        critical: '0',
        major: '1',
        minor: '2',
        suggestion: '3'
      },
      defaultPercent: DEFLAULT_PERCENT_MAX,
      formInfo: {
        projectName: ''
      },
      projectList: []
    }
  },

  components: {
    RuleMenu,
    splitPane,
    Empty,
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
    this.getProjectList()
  },
  beforeDestroy () {
    this.$refs['scrollbar'].wrap.removeEventListener('scroll', () => {})
  },

  methods: {
    async init () {
      this.getRuleGroup()
      await this.getRuleList()
      this.initRuleHighLight()

      this.handleListener()
    },

    handleListener () {
      this.$refs['scrollbar'].wrap.addEventListener('scroll', () => {
        this.scroll(this.$refs['scrollbar'].wrap)
      })
    },
    async handleExportRule () {
      if (!this.exporting) return
      this.exportRule = 'common.exporting'
      this.exporting = false
      let tableName = 'codecheck语言规则集' + formatTime()
      let result = await exportRule(tableName)
      let blob = new Blob([result])
      let url = URL.createObjectURL(blob)
      url && download(url, `${tableName}.xlsx`)
      URL.revokeObjectURL(url)
      this.exportRule = 'common.exportRules'
      this.exporting = true
    },

    hadnleRuleSeverity (value, isClass) {
      if (value === '0') {
        return isClass ? 'deadly' : 'staticCheck.detail.question.terminal'
      }
      if (value === '1') {
        return isClass ? 'serious' : 'staticCheck.detail.question.serious'
      }
      if (value === '2') {
        return isClass ? 'general' : 'staticCheck.detail.question.normal'
      }
      if (value === '3') {
        return isClass ? 'prompt' : 'staticCheck.detail.question.hint'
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
            this.formDatas.language = result[1]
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
          if (result[0] === 'isCompileReport') {
            this.formDatas.ruleType = result[1]
            this.groupForm.ruleType = result[1]
          }
        })
        this.defaultExpandKeys = [
          'languagesReport',
          'severityReport',
          'isCompileReport',
          'tagReport'
        ]
      } else {
        this.defaultExpandKeys = ['languagesReport', 'severityReport', 'isCompileReport']
      }
      this.ruleList = []
      await this.getRuleList()
      this.initRuleHighLight()
      this.getRuleGroup()
    },

    learSelect () {
      this.formDatas.language = ''
      this.formDatas.ruleSeverity = ''
      this.groupForm.language = ''
      this.groupForm.ruleSeverity = ''
      this.formDatas.ruleTag = ''
      this.groupForm.ruleTag = ''
      this.formDatas.ruleType = ''
      this.groupForm.ruleType = ''
      this.formDatas.pageNum = 1
    },
    handleSearch (searchKey) {
      if (searchKey.label === 'ruleName') {
        this.formDatas.ruleName = searchKey.value
        this.groupForm.ruleName = searchKey.value
        this.ruleList = []
        if (searchKey.value) {
          this.defaultExpandKeys = [
            'languagesReport',
            'severityReport',
            'isCompileReport',
            'tagReport'
          ]
        } else {
          this.defaultExpandKeys = [
            'languagesReport',
            'severityReport',
            'isCompileReport',
            'tagReport'
          ]
        }
        this.init()
      }
      try {
        if (searchKey.label === 'tagName') {
          const index = this.ruleGroup.find(tag => tag.type === 'tagReport')
          let tempNode = this.tagReport
            .slice(1)
            .filter(item => item.type.includes(searchKey.value))
          this.ruleGroup[index].children = []
          this.ruleGroup[index].children = [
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
        const highlightId = this.ruleList[0].ruleId || ''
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
      let { result, code, message } = await getCodecheckRuleList(this.formDatas, this.formInfo.projectName)
      if (code === 200) {
        this.total = result.count
        result &&
          result.codeCheckRuleVos &&
          result.codeCheckRuleVos.forEach(item => {
            this.ruleList.push({ ...item, isSelect: false })
          })
        this.loading = false
      } else {
        this.$message.error(message)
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
      getCodecheckRuleGroup(this.groupForm, this.formInfo.projectName).then(res => {
        if (res && res.result) {
          nodeData.forEach(item => {
            this.handlefilterNodes(res.result, item)
          })
          this.ruleGroup = nodeData
          console.log('this.ruleGroup', this.ruleGroup)
          const tagReport = this.ruleGroup.find(tag => tag.type === 'tagReport')
          this.tagReport = JSON.parse(
            JSON.stringify(tagReport)
          )
        } else {
          this.$message.error(res.message)
        }
      })
    },
    // 获取社区
    async getProjectList () {
      try {
        this.projectList = []
        let { result } = await communityAndDomain()
        if (!result) {
          // 获取登录用户信息
          let domainList = getRoleCommunity()
          domainList.forEach(item => {
            this.projectList = [...this.projectList, ...item.projectList]
          })
        } else {
          if (this.option === 'copy') {
            let targetDomain = result.find(
              i => i.projectName === this.ruleInForm.projectName
            )
            result = result.filter(i => i.domain === targetDomain.domain)
          }
          result.forEach(item => {
            if (!this.projectList.includes(item.projectName)) {
              this.projectList.push(item.projectName)
            }
          })
        }
        this.formInfo.projectName = this.projectList[0]
        this.init()
      } catch (error) {
        throw new Error(error)
      }
    },
    handleProjectNameChange () {
      this.learSelect()
      this.ruleGroup = []
      this.ruleList = []
      this.init()
      // 重置过滤条件
      this.$refs['ruleTree'].clear()
    }
  }
}
</script>
