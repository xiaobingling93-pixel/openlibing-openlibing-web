<template>
  <div class="rule-config-container">
    <div class="rule-config-breadcrumb">
      <el-breadcrumb :separator-icon="ArrowRight">
        <el-breadcrumb-item>
          <span class="crumb-link" @click.stop="$emit('close-config')">
            {{ $t('ruleConfigure.SensitiveWordSet') }}
          </span>
        </el-breadcrumb-item>
        <el-breadcrumb-item>{{
          $t('common.SensitiveConfig')
        }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <div class="config-main">
      <div class="rule-config-head">
        <div class="subTitle">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          {{ $t('ruleConfigure.basicInformation') }}
        </div>
        <el-form
          :model="ruleInForm"
          :rules="rules"
          ref="ruleForm"
          label-width="auto"
          class="demo-ruleForm"
        >
          <el-form-item
            :label="$t('communityPanel.community')"
            prop="projectName"
            :class="[option === 'copy' ? 'copy' : '']"
          >
            <el-select
              v-model="ruleInForm.projectName"
              :placeholder="$t('communityPanel.community')"
              :disabled="isDisabled"
              @change="clearBaseRuleSet"
            >
              <el-option
                v-for="item in projectList"
                :label="item"
                :value="item"
                :key="item"
              >
              </el-option>
            </el-select>
            <span class="copy-to" v-if="option === 'copy'">{{ $t('ruleConfigure.copyTo') }}</span>
            <el-select
              v-if="option === 'copy'"
              v-model="copyProjectName"
              :placeholder="$t('communityPanel.community')"
            >
              <el-option label="none" value></el-option>
              <el-option
                v-for="item in projectList"
                :label="item"
                :value="item"
                :key="item"
                :disabled="item === ruleInForm.projectName"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item
            :label="$t('ruleConfigure.SensitivesName')"
            prop="sensitiveSetName"
            label-width="120px"
          >
            <el-input
              v-model="ruleInForm.sensitiveSetName"
              :disabled="isDisabled && option !== 'copy'"
              :placeholder="$t('ruleConfigure.repeat')"
            ></el-input>
          </el-form-item>
          <el-form-item :label="$t('ruleConfigure.base')" prop="defaultSetId">
            <el-select
              v-model="ruleInForm.defaultSetId"
              clearable
              :disabled="isDisabled"
              @change="handleBaseDefault"
            >
              <el-option
                v-for="item in baseList"
                :label="item['sensitive_set_name']"
                :value="item['sensitive_rule_set_id']"
                :key="item['sensitive_rule_set_id']"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <div class="rule-config-main">
        <div class="subTitle">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          {{ $t('common.SensitiveConfig') }}
        </div>
        <el-container>
          <Splitpanes
            ref="splitPane"
            :min-percent="0"
            :default-percent="defaultPercent"
            split="vertical"
            style="width: 100%"
          >
            <Pane>
              <!-- <el-scrollbar style="height: 100%"> -->
              <div style="height: 100%;width: 100%;">
                <rule-menu
                  :filterNodes="ruleNodes"
                  :showCheckbox="false"
                  :defaultNodeClass="hightlightNodeClass"
                  @handleSelectNode="handleSelectNode"
                  @handleSearch="handleSearch"
                  @handleClear="handleClear"
                  ref="menutree"
                ></rule-menu>
              </div>
              <!-- </el-scrollbar> -->
            </Pane>
            <Pane>
              <div class="cl-config-cnt">
                <div class="cl-config-table">
                  <el-table
                    ref="sensitiveTable"
                    :data="ruleList"
                    tooltip-effect="dark"
                    style="width: 100%"
                    height="100%"
                    border
                    @select="handleSelectionChange"
                    @select-all="handleSelectAll"
                  >
                    <template #empty>
                      <Empty />
                    </template>
                    <el-table-column
                      type="selection"
                      width="55"
                      :selectable="isSelection"
                    ></el-table-column>
                    <el-table-column
                      prop="sensitiveId"
                      :label="$t('ruleConfigure.uniqueIdentification')"
                      width="180"
                    ></el-table-column>
                    <el-table-column
                      prop="sensitiveValue"
                      :label="$t('ruleConfigure.SensitiveReg')"
                    >
                    </el-table-column>
                    <el-table-column
                      prop="sensitiveDesc"
                      :label="$t('ruleConfigure.SensitiveDesc')"
                    >
                    </el-table-column>
                    <el-table-column
                      prop="type"
                      :label="$t('cve.type')"
                      width="180"
                    >
                      <template #default="scope">
                        <span>{{ sensitiveTypes[scope.row.type] }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column
                      :label="$t('ruleConfigure.useStatus')"
                      prop="status"
                      width="180px"
                    >
                      <template #default="scope">
                        <div class="center" :class="scope.row.status === '1' ? 'use-bg' : 'not-use-bg'">
                          <span class="dot"></span>
                          <span class="txt">{{ formatStatus(scope.row.status) }}</span>
                        </div>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
                <div class="cl-submit">
                  <el-button
                    type="primary"
                    :disabled="isSave"
                    @click="submitForm"
                  >
                    {{ $t('ruleConfigure.save') }}
                  </el-button>
                  <div class="cl-new-num" v-if="newRule.length || oldRule.length">
                    <span v-if="newRule.length">
                      {{ $t('ruleConfigure.newOpen') }} {{ newRule.length }}
                      {{ $t('ruleConfigure.twig') }},
                    </span>
                    <span v-if="oldRule.length">
                      {{ $t('ruleConfigure.newClose') }} {{ oldRule.length
                      }} {{ $t('ruleConfigure.twig') }}
                    </span>
                  </div>
                </div>
              </div>
            </Pane>
          </Splitpanes>
        </el-container>
      </div>
    </div>
  </div>
</template>

<script>
import { ArrowRight } from '@element-plus/icons-vue';
import RuleMenu from './RuleMenu.vue'
import { Splitpanes, Pane } from 'splitpanes'
import Empty from '@/components/Empty.vue'
// import { communityAndDomain } from '@/api/system'
// import {
//   getSensitiveConfigById,
//   getSensitiveSetByProjectName,
//   getSensitiveSetsById,
//   addOrUpdateSensitiveRuleSet
// } from '@/api/ruleSet'
import { RuleConfigNodes } from './ruleConfig'
// import { loadMore } from '@/utils/loading'
// import { getRoleCommunity } from '@/utils/common'
import {
  loadMore,
  communityAndDomain,
  getSensitiveTypes,
  getSensitiveConfigById,
  getSensitiveSetByProjectName,
  getSensitiveSetsById,
  addOrUpdateSensitiveRuleSet
} from './common.js'

const DEFAULT_PERCENT_MAX = 18
// const DEFAULT_PERCENT_MIN = 0
// const THRESHOLD = 8
const sensitiveSetItem = {
  // 规则查询条件
  sensitiveId: '',
  type: '',
  pageNum: 1,
  pageSize: 20,
  status: ''
}

export default {
  setup() {
    return {
      ArrowRight
    }
  },
  props: {
    config: {
      type: String,
      default: () => {
        return '{}'
      }
    },
    option: {
      type: String,
      default: () => {
        return 'add'
      }
    }
  },
  data () {
    return {
      isShow: false,
      ruleNodes: [],
      hightlightNodeClass: [],
      projectList: [],
      baseList: [],
      ruleList: [],
      selectRule: [],
      tagReport: [],
      ruleDetail: {},
      copyProjectName: '',
      isDisabled: false,
      isSave: true,
      drawer: false,
      isEmpty: true,
      lgEmptyTip: '',
      ruleInForm: {
        // 表单
        sensitiveSetName: '',
        defaultSetId: '',
        projectName: '',
        ruleSetId: ''
      },
      rules: {
        sensitiveSetName: [
          {
            required: true,
            message: this.$t('ruleConfigure.SensitiveCannotEmpty'),
            trigger: 'blur'
          },
          { min: 3, message: this.$t('ruleConfigure.greaterThan3'), trigger: 'blur' }
        ],
        projectName: [
          {
            required: true,
            message: this.$t('ruleConfigure.CommunityCannotEmpty'),
            trigger: 'change'
          }
        ]
      },
      sensitiveSetItem,
      ruleTotal: 0,
      allTotal: 0,
      newRule: [],
      oldRule: [],
      defaultPercent: DEFAULT_PERCENT_MAX,
      sensitiveTypes: {},
      query: {},
      selectedSensitives: [],
      enabledSensitiveIds: []
    }
  },
  components: {
    RuleMenu,
    Splitpanes,
    Pane,
    Empty
  },

  computed: {
    loadEnbled () {
      const { pageNum, pageSize } = this.sensitiveSetItem
      const allPage = Math.ceil(this.ruleTotal / pageSize)
      return pageNum < allPage
    },
    // option () {
    //   return this.$route.params.option
    // },
    ruleSet () {
      return this.baseList.find(item => item.id === this.ruleInForm.defaultSetId)
    }
  },
  async mounted () {
    this.formatQuery()
    await this.init()
    // todo： fix
    // this.$refs.sensitiveTable.bodyWrapper.addEventListener('scroll', () => {
    //   this.scroll(this.$refs.sensitiveTable.bodyWrapper)
    // })
  },
  // beforeUnmount () {
  //   this.$refs.sensitiveTable.bodyWrapper.removeEventListener('scroll', () => {})
  // },
  methods: {
    formatStatus (status) {
      const statusObject = {
        '0': this.$t('ruleConfigure.disEnable'),
        '1': this.$t('ruleConfigure.enable')
      }
      return (status || status === 0) && status.toString() ? statusObject[status] : '--'
    },
    formatQuery () {
      const query = JSON.parse(decodeURIComponent(this.config))
      const { projectName, sensitiveSetName, ruleSetId, defaultSetId } = query
      this.ruleInForm.projectName = projectName
      this.ruleInForm.sensitiveSetName = sensitiveSetName
      this.ruleInForm.ruleSetId = ruleSetId
      this.ruleInForm.defaultSetId = defaultSetId
      this.query = { ...query }
      this.isDisabled = this.query && this.query.isDisabled === '1'
      if (this.option === 'config' || this.option === 'copy') {
        this.ruleInForm.defaultSetId = ruleSetId
      }
    },
    async init () {
      this.getProjectList()
      this.sensitiveTypes = await getSensitiveTypes()
      this.getSensitiveConfig()
    },

    async getSensitiveConfig () {
      const { ruleSetId, projectName } = this.ruleInForm
      const params = {
        ruleSetId: ruleSetId || '',
        projectName
      }
      const { code, message, result } = await getSensitiveConfigById(params)
      if (code === 200) {
        const { typeCount } = result
        const data = JSON.parse(JSON.stringify(RuleConfigNodes))
        const keys = Object.keys(typeCount)
        let typeData = []
        let statusData = data[1].children
        keys.map(key => {
          typeData.push({
            label: this.sensitiveTypes[key],
            count: typeCount[key],
            nodeValue: key,
            nodeKey: 'type',
            disabled: false
          })
        })
        data[0].children = [ ...typeData ]
        statusData.forEach(item => {
          item.count = result[item.nodeValue]
          item.nodeKey = 'status'
        })
        data[1].children = statusData
        this.ruleNodes = data
        this.handleRuleList()
      } else {
        this.$message.error(message)
      }
    },

    getSensitiveBaseSets () {
      getSensitiveSetByProjectName({
        projectName: this.ruleInForm.projectName
      }).then(res => {
        const { code, result } = res
        if (code === 200) {
          this.baseList = result
        }
      })
    },

    clearBaseRuleSet () {
      this.ruleInForm.defaultSetId = ''
      this.baseList = []
      this.getSensitiveBaseSets()
    },
    isSelection () {
      return !this.isDisabled || this.option !== 'config'
    },
    // 获取社区
    async getProjectList () {
      try {
        this.projectList = []
        let { result } = await communityAndDomain()
        if (!result) {
          // getRoleCommunity:
          // const raw = majun-F12-userPermission 返回值中的repoFullName
          // return Array<{domain: [[keyof raw]], projectList: raw[domain]}>
          let domainList = [] // getRoleCommunity() // todo: get from store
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
        if (!this.ruleInForm.projectName) {
          this.ruleInForm.projectName = this.projectList[0]
        }
        this.getSensitiveBaseSets()
      } catch (error) {
        this.projectList = []
      }
    },
    // 标签和规则名搜索
    async handleSearch (searchKey) {
      const { label, value } = searchKey
      this.sensitiveSetItem[label] = value
      this.sensitiveSetItem.pageNum = 1
      this.ruleList = []
      this.handleRuleList()
    },
    handleClear () {
      this.sensitiveSetItem = {
        sensitiveId: '',
        type: '',
        pageNum: 1,
        pageSize: 20,
        status: ''
      }
      this.ruleList = []
      this.handleRuleList()
    },
    // 点击节点搜索规则
    async handleSelectNode (prop, value) {
      this.sensitiveSetItem[prop] = value || ''
      this.sensitiveSetItem.pageNum = 1
      this.ruleList = []
      this.handleRuleList()
    },

    handleSelectAll (selection) {
      if (
        this.enabledSensitiveIds &&
        this.sensitiveSetItem.status !== 'notEnabled'
      ) {
        this.oldRule = this.ruleList.map((item) => item.sensitiveId)
        selection.length && (this.oldRule = [])
        this.ruleList.forEach((item) => {
          if (this.oldRule.length) {
            item.isEnable = false
          } else {
            item.isEnable = true
          }
        })
      } else {
        this.newRule = selection.map(item => item.sensitiveId)
        this.ruleList.forEach(item => {
          if (this.newRule.includes(item.sensitiveId)) {
            item.isEnable = !item.isEnable
          }
        })
      }
      this.handleIsSave(this.enabledSensitiveIds)
    },

    // 计算启用和关闭规则数
    handleSelectionChange (selection, row) {
      let isEnableRule = this.enabledSensitiveIds.includes(row.sensitiveId)
      if (isEnableRule) {
        if (row.isEnable) {
          this.oldRule.push(row.sensitiveId)
        } else {
          this.oldRule = this.oldRule.filter(k => k !== row.sensitiveId)
        }
      } else {
        if (!row.isEnable) {
          this.newRule.push(row.sensitiveId)
        } else {
          this.newRule = this.newRule.filter(k => k !== row.sensitiveId)
        }
      }
      this.ruleList.forEach(item => {
        if (item.sensitiveId === row.sensitiveId) {
          item.isEnable = !item.isEnable
        }
      })
      this.handleIsSave(this.enabledSensitiveIds)
    },
    handleIsSave (value) {
      if (value && value.length && (this.option === 'add' || this.option === 'copy' || this.option === 'edit')) {
        this.isSave = false
      } else {
        if (this.newRule.length || this.oldRule.length) {
          this.isSave = false
        } else {
          this.isSave = true
        }
      }
    },
    // 滚动加载更多
    scroll (e) {
      this.$nextTick(() => {
        loadMore(e, this.loadMore)
      })
    },
    async loadMore () {
      if (this.loadEnbled) {
        this.sensitiveSetItem.pageNum++
        await this.handleRuleList()
      }
    },
    // 表格默认选中
    handleRowSelection () {
      this.$nextTick(() => {
        this.ruleList.forEach(item => {
          if (item.isEnable) {
            this.$refs.sensitiveTable.toggleRowSelection(item, true)
          }
        })
        this.handleIsSave(this.ruleList)
      })
    },

    handleBaseDefault () {
      if (!this.isDisabled) {
        this.ruleInForm.ruleSetId = this.ruleInForm.defaultSetId
        this.getSensitiveConfig()
      }
    },

    // 更改规则标识：true-启用，false:未启用
    async handleRuleList () {
      const {
        sensitiveId,
        type,
        pageSize,
        pageNum,
        status
      } = this.sensitiveSetItem
      const { code, message, result } = await getSensitiveSetsById({
        ruleSetId: this.ruleInForm.ruleSetId,
        sensitiveId,
        type,
        status: status === 'notEnabled' ? '0' : status === 'enableCount' ? '1' : '',
        pageSize,
        pageNum
      })
      if (code === 200) {
        let { data, count, enabledSensitiveIds } = result
        this.enabledSensitiveIds = enabledSensitiveIds
        data = this.getRuleParam(enabledSensitiveIds, data)
        this.ruleList = this.ruleList.concat(data)
        this.ruleTotal = count
        this.handleRowSelection()
      }
    },
    getRuleParam (enabledSensitiveIds, list) {
      let data = [ ...list ]
      if (enabledSensitiveIds && enabledSensitiveIds.length) {
        data.forEach(item => {
          if (enabledSensitiveIds.includes(item.sensitiveId)) {
            item.isEnable = true
          } else {
            item.isEnable = false
          }
        })
      }
      if (this.oldRule.length) {
        this.oldRule.forEach(k => {
          let isExit = data.findIndex(item => item.sensitiveId === k)
          if (isExit >= 0) {
            data[isExit].isEnable = false
          }
        })
      }
      if (this.newRule.length) {
        this.newRule.forEach(k => {
          let isExit = data.findIndex(item => item.sensitiveId === k)
          if (isExit >= 0) {
            data[isExit].isEnable = true
          }
        })
      }
      return data
    },
    // 表单提交前，数据处理
    handleSubmitData () {
      let sensitiveIds = this.enabledSensitiveIds
      if (this.oldRule.length) {
        this.oldRule.forEach(id => {
          const index = sensitiveIds.findIndex(item => item === id)
          if (index > -1) {
            sensitiveIds.splice(index, 1)
          }
        })
      }
      sensitiveIds = sensitiveIds.concat(this.newRule)
      let data = {
        id: this.ruleInForm.ruleSetId || '',
        sensitiveSetName: this.ruleInForm.sensitiveSetName,
        sensitiveIds,
        defaultSetId: this.ruleInForm.defaultSetId
      }
      return data
    },
    handleSubmit (data, isCopyTo) {
      data.projectName = isCopyTo
      if (this.option === 'add' || this.option === 'copy') {
        delete data.id
      }
      data.remark = this.handleOperateLog()
      this.$refs['ruleForm'].validate(valid => {
        if (valid) {
          data &&
            addOrUpdateSensitiveRuleSet(data, this.option).then(res => {
              if (res.code === 200) {
                this.$message({
                  type: 'success',
                  message: res.message || 'success'
                })
                this.ruleList = []
                this.newRule = []
                this.oldRule = []
                this.init()
              } else {
                this.$message.error(res.message)
              }
            }).catch(err => {
              this.$message({
                type: 'error',
                message: err.message + ',请检查规则集名称是否已存在'
              })
            })
        } else {
          return false
        }
      })
    },
    // 表单提交
    submitForm () {
      const data = this.handleSubmitData()
      const { projectName } = this.ruleInForm
      const isCopyTo = this.copyProjectName ? this.copyProjectName : projectName
      if (this.copyProjectName) {
        this.$confirm(
          `确认将规则集复制到${this.copyProjectName}社区?`,
          '提示',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        ).then(() => {
          this.handleSubmit(data, isCopyTo)
        })
      } else {
        this.handleSubmit(data, isCopyTo)
      }
    },
    handleOperateLog () {
      let remark = ''
      if (this.option === 'add') {
        remark = `新增了【${this.ruleInForm.sensitiveSetName}】敏感词集`
      }
      if (this.option === 'config') {
        let newRuleId =
          this.newRule.length &&
          this.newRule.reduce((pre, cur) => {
            return pre + ',' + cur
          })
        let closeRuleId =
          this.oldRule.length &&
          this.oldRule.reduce((pre, cur) => {
            return pre + ',' + cur
          })
        remark = `修改敏感词集【${this.ruleInForm.sensitiveSetName}】,
        新开启:【${newRuleId}】规则,关闭了:【${closeRuleId}】规则`
      } else if (this.option === 'copy') {
        let newRuleId =
          this.newRule.length &&
          this.newRule.reduce((pre, cur) => pre + ',' + cur)
        let closeRuleId =
          this.oldRule.length &&
          this.oldRule.reduce((pre, cur) => pre + ',' + cur)
        if (this.copyProjectName) {
          remark = `社区【${this.copyProjectName}】
          复制了社区【${this.ruleInForm.projectName}】
          的【${this.ruleInForm.sensitiveSetName}】敏感词集,
          并且新开启了:【${newRuleId}】规则,关闭了:【${closeRuleId}】规则`
        } else {
          remark = `敏感词集复制了【${this.ruleInForm.sensitiveSetName}】敏感词集集,
           并且新开启了:【${newRuleId}】规则,关闭了:【${closeRuleId}】规则`
        }
      }
      return remark
    }
  }
}
</script>
<style lang="less" scoped>
@import 'splitpanes/dist/splitpanes.css';
@import '@/assets/css/shared/splitpanes_scoped_fix.less';

//规则集配置页面
.rule-config-container {
  height: 100%;
  .config-main {
    width: 100%;
    min-height: calc(100% - 40px);
    height: auto;
    background-color: #ffffff;
    border-radius: 4px;
    padding: 20px 20px 0 20px;
    margin-top: 10px;
  }
  .rule-config-breadcrumb {
    // border-bottom: 1px solid #999;
    padding-bottom: 10px;
  }
  .crumb-link {
    font-weight: bold;
    cursor: pointer;
    &:hover {
      color: var(--el-color-primary)
    }
  }

  .rule-config-head {
    .el-form {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      flex-wrap: wrap;
      .el-form-item{
        margin-bottom: 20px;
      }
    }
  }

  .rule-config-main {
    box-sizing: border-box;
    height: calc(100% - 163px);
    border-top: 2px dashed #CFD5E3;
    padding-top: 20px;
    padding-bottom: 20px;
    .el-tabs {
      height: 100%;
      :deep(.el-tabs__header) {
        padding: 0;
      }
      :deep(.el-tabs__content) {
        height: calc(100% - 55px);
        overflow-y: auto;
        .el-tab-pane:last-child {
          height: 100%;
        }
      }
    }
    .el-container {
      height: 500px;
      .el-scrollbar__view{
        height: 100%;
      }
      .el-aside {
        width: 100% !important;
        height: 100%;
      }
      .splitter-pane.vertical.splitter-paneL{
        border: 1px solid #E3E4E7;
        border-radius: 4px;
      }
      .cl-config-cnt {
        width: 100%;
        height: 100%;
        position: relative;
        .cl-config-table {
          padding: 0 20px 20px;
          height: calc(100% - 49px);
          overflow: auto;
          box-sizing: border-box;
        }

        .cl-submit {
          display: flex;
          justify-content: center;
          align-items: center;
          background-color: #fff;
          width: 100%;
          position: relative;
          bottom: 0px;
          z-index: 999;
          box-sizing: border-box;
          .cl-new-num {
            padding: 0 15px;
            box-sizing: border-box;
            height: 36px;
            line-height: 36px;
            margin-left: 15px;
            border: 1px solid #faebcc;
            background-color: rgb(252, 248, 227);
            border-radius: 4px;
            font-size: 14px;
            color: #8a6d3b;
          }

        }
      }
    }
    .el-table .el-table__body-wrapper{
      max-height: calc(100vh - 200px);
    }
    .threshold{
      .el-form .el-form-item .el-input-group--append{
        .el-input__inner{
          border-top-right-radius: 0;
          border-bottom-right-radius: 0;
        }
        .el-input-group__append{
          color: #000;
          border-color: #CFD5E3;
        }
      }
    }
  }
  :deep(.is-horizontal) {
    display: none;
  }
  .icon-image {
    display: inline-block;
    margin-right: 5px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
  }
  .critical {
    background-color: rgb(250, 44, 38);
  }
  .major {
    background-color: rgb(249, 95, 91);
  }
  .minor {
    background-color: rgb(236, 140, 69);
  }
  .suggestion {
    background-color: rgb(229, 186, 122);
  }
  .link {
    color: #4971FF;
    cursor: pointer;
  }
  .el-drawer__body{
    padding: 20px;
    .header {
      box-sizing: border-box;
      // background-color: #F4F7FF;
      background-color: #F2F4FC;
      border-radius: 8px;
      padding: 12px 20px 16px 20px;
      .rule-title {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        margin-bottom: 16px;
        font-size: 20px;
        font-weight: 700;
        // color: #4971FF;
        color: #000;
        // border-bottom: 2px solid #4971FF;
        display: inline-block;
        width: 100%;
      }
      .rule-desc {
        ul {
          display: flex;
          justify-content: flex-start;
          align-items: center;
          font-size: 14px;
          li{
            background-color: #FFFFFF;
            border-radius: 4px;
            padding: 6px 8px;
            color: #999999;
            margin-right: 20px;
            i{
              display: inline-block;
              width: 8px;
              height: 8px;
              border-radius: 50%;
              margin-right: 3px;
            }
            span{
              color: #333;
            }
          }
        }
      }
    }
    .scroll-wrap {
      // height: 900px;
      .drawer-mian {
        padding: 20px 0 20px 0;
        .cl-detail-example {
          font-weight: bold;
          color: #191A35;
          font-size: 14px;
          position: relative;
          display: flex;
          align-items: center;
          span {
            margin-left: 10px;
          }
        }
        .cl-pdetail-code {
          margin: 12px  0 20px 0;
          padding: 20px;
          background-color: #F4F4F4;
          border: 1px solid #E7EAF3;
          border-radius: 8px;
          box-sizing: border-box;
          word-break: break-all;
          white-space: pre-line;
          font-size: 12px;
          line-height: 22px;
          color: #000;
          font-family: PingFang SC, Helvetica Neue, helvetica, arial, Hiragino Sans GB, Heiti SC, Microsoft YaHei, WenQuanYi Micro Hei, sans-serif;
          &.update{
            background-color: #FFFFFF;
            border: 1px solid #CFD5E3;
          }
        }
        :deep(h2) {
          margin: 20px 0 10px 0;
          font-size: 14px !important;
        }
      }
    }
  }
  .my-dialog {
    :deep(.el-dialog__body) {
      > div {
        width: 100% !important;
      }
    }
  }
  .e-row {
    width: 100%;
    height: 320px;
    position: relative;
    .el-col-1 {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      > div {
        width: 50%;
      }
      .el-tip {
        display: flex;
        align-items: center;
        > div {
          display: flex;
          align-items: center;
        }
        &:first-child {
          span {
            margin-right: 60px;
            margin-left: 6px;
            font-weight: 500;
            color: #666666;
            line-height: 24px;
          }
        }
        .tip-text {
          color: #f97c39;
          font-size: 16px;
          span {
            margin-left: 6px;
            font-weight: 500;
            line-height: 24px;
            font-size: 12px;
            color: #f97c39;
          }
        }
      }
      .el-search {
        text-align: right;
        .el-input {
          width: 60%;
        }
      }
    }
    .el-col-2 {
      position: relative;
      width: 100%;
      margin: 12px 0 5px 0;
      height: 256px;
      background: #f7f8fc;
      border: 1px solid #e5e5e5;
      border-radius: 8px;
      padding: 8px;
      box-sizing: border-box;
      overflow: auto;
      outline: none;

      :deep(.light) {
        color: #2878ff;
      }
      :deep(.error-key) {
        color: #f06077;
      }
    }
    .add-word {
      position: absolute;
      top: 62%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 125px;
      height: 47px;
      background: #ffffff;
      border: 2px solid #e5e5e5;
      border-radius: 8px;
      text-align: center;
      line-height: 47px;
      color: #409eff;
      font-size: 14px;
      cursor: pointer;
    }
    .limit {
      position: absolute;
      right: 10px;
      bottom: 15px;
      z-index: 99;

      font-size: 12px;
      color: #999999;
    }
    .error {
      display: flex;
      height: 20px;
      width: 100%;
      align-items: center;
      color: #f06077;
      font-size: 14px;
      span {
        margin-left: 8px;
      }
    }

    .error-border {
      border: 1px solid #f06077;
    }
  }
  .el-scrollbar .el-scrollbar__wrap {
    overflow-x: hidden;
  }
}

.el-table{
  .center{
    display: flex;
    align-items: center;
    color: #BFC4D3;
    .dot{
      width: 8px;
      height: 8px;
      background-color: #BFC4D3;
      border-radius: 50%;
      margin-right: 3px;
    }
    &.use-bg{
      color: #6ECC82;
      .dot{
        background-color: #6ECC82;
      }
    }
  }
}
</style>
