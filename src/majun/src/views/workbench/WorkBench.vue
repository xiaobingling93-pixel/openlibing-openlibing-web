<template>
  <el-container class="work-bench cve-container">
    <el-aside width="255px">
      <el-scrollbar style="height: 100%; width: 100%">
        <div class="left-tree">
          <el-tree :data="treeNode" node-key="id" :default-expanded-keys="defaultNode" :expand-on-click-node="true"
            :current-node-key="'1-1-1'" @node-click="handleNodeClick">
            <template slot-scope="{ node, data }">
              <div :class="['tree-content', { currennode: node.isCurrent }]">
                <img :src="data.icon" alt v-if="data.icon" :style="treeStyleConfig[node.level]['imgStyle']" />
                <span :style="[treeStyleConfig[node.level]['style']]" :class="[
                    'item-title',
                    {
                      active: isNodeActive(node, data),
                      labeldata: node.level === 3
                    }
                  ]">{{ $t(data.label) }}</span>
                <span :class="[node.level === 2 ? 'count' : 'countlevel']" v-if="data.value">
                  {{
                  data.value > 999 && node.level === 2 ? '999+' : data.value
                  }}
                </span>
              </div>
            </template>
          </el-tree>
        </div>
      </el-scrollbar>
    </el-aside>
    <el-main v-loading="loading" class="cve-table" element-loading-background="rgba(0, 0, 0, 0.6)">
      <div class="issue-header" v-if="isIssue">
        <tab-box :tabList='tabList' @getCommunity='handleCommunity'></tab-box>
        <div class="center">
          <div class="center">
            <img src="@/majun/src/assets/images/style.png" alt="">
            <span>{{ $t('workbench.issueData') }}</span>
          </div>
          <div :span="6">
            <BasisInput @handleSearch='handleSearchFn'></BasisInput>
          </div>
        </div>
      </div>
      <div v-if="isIssue">
        <issueTable :heander="tableHeader" :tableData="tableData" @filter='handleColFilter'></issueTable>
      </div>
      <el-table :data="tableData" v-else border height="auto">
        <template slot="empty">
          <Empty />
        </template>
        <el-table-column v-for="item in tableHeader" :prop="item.props" :label="$t(item.label)" :fixed="item.fixed"
          :min-width="item.width || 180" :key="item.id" :show-overflow-tooltip="item.isTip">
          <template slot-scope="{ row }">
            <div v-if="!item.button" style="width: 100%">
              <div style="padding-right:20px;display:flex;" v-if="item.props === 'status' || item.props === 'state'">
                <el-tag :type="statusFormat(row, item.props).color">
                  {{ statusFormat(row, item.props).value }}</el-tag>
              </div>
              <div style="padding-right:20px" v-else-if="item.props === 'progress'">
                <el-progress :percentage="row[item.props] || 0"></el-progress>
              </div>
              <span v-else style="width: 100%;display: inline-block">
                {{
                item.time
                ? formatTime(row[item.props], item.formatString)
                : row[item.props]
                }}
              </span>
            </div>
            <div v-else>
              <el-button type="text" :disabled="row.turn" @click="item.fnName(row, title)">
                {{ $t(item.buttonName) }}</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination background @size-change="handleSizeChange" @current-change="handleCurrentChange"
          :current-page="pageNum" :page-sizes="[10, 20, 50,100]" :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper" :total="total"></el-pagination>
      </div>
    </el-main>
  </el-container>
</template>

<script>
import {
  treeNode,
  treeStyleConfig,
  codeTableHeader,
  prTableHeader,
  billTableHeader,
  publishTableHeader,
  issueTableHeader,
  TYPE_CODE,
  TYPE_BILL,
  TYPE_SCA,
  PR,
  TYPE_PUBLISH,
  TYPE_ISSUE,
  ISSUE
} from './workConfig'

import {
  getWaiteDealCount,
  getCodeDetail,
  getPrCodeDetail,
  getFeedBackDetail,
  getPlatformPublishDetail,
  getIssueTabList,
  getIssueDetail
} from '@/majun/src/api/workbench'
import dayjs from 'dayjs'
import TabBox from './component/TabBox.vue'
import BasisInput from './component/BasisInput.vue'
import issueTable from './component/issueTable.vue'
import Empty from '@/majun/src/components/Empty.vue'
import { reviewStatusList } from '@/majun/src/views/platformRelease/components/columns.js'
const level = [
  {
    num: 0,
    value: '待受理',
    color: 'danger'
  },
  {
    num: 1,
    value: '处理中',
    color: 'success'
  },
  {
    num: 2,
    value: '待验证',
    color: 'warning'
  },
  {
    num: 3,
    value: '已关闭',
    color: 'info'
  },

  {
    num: 'open',
    value: '待合入',
    color: 'danger'
  },
  {
    num: 'merged',
    value: '已合并',
    color: 'success'
  },
  {
    num: 'closed',
    value: '已关闭',
    color: 'info'
  },
  {
    num: '待处理',
    value: '待处理',
    color: 'danger'
  },
  {
    num: '已关闭',
    value: '已关闭',
    color: 'info'
  },
  {
    num: '已转审',
    value: '已转审',
    color: ''
  }
]
const INIT_PAGE_NUM = 1
const INIT_PAGE_SIZE = 10
const statusType = {
  '评审中': 'warning',
  '测试中': 'info',
  '驳回': 'danger',
  '通过': 'success',
  '发布中': 'warning',
  '已发布': 'orange',
  '不通过': 'danger',
  '不涉及': 'info'
}
const params = {
  model: '',
  enterpriseName: '',
  issueState: '',
  issueType: '',
  priority: '',
  title: '',
  projectName: '',
  pageNum: INIT_PAGE_NUM,
  pageSize: INIT_PAGE_SIZE
}
let moduleFnMap = new Map()
export default {
  data () {
    return {
      treeNode: JSON.parse(JSON.stringify(treeNode)),
      treeStyleConfig,
      tableHeader: '',
      title: 'back',
      tableData: [],
      formInWork: {
        type: '', // 查询系统，门禁为inc，版本级为full，sca为sca
        model: '' // 待办为back，申请为apply，历史为history,
      },
      total: 0,
      pageNum: INIT_PAGE_NUM,
      pageSize: INIT_PAGE_SIZE,
      hightlightNodeClass: ['backCode_inc'],
      defaultNode: ['1', '2', '3', '1-1'],
      activeNode: '',
      topNode: '',
      role: '', // 服务单角色，用于跳转对应界面,
      loading: false,
      tabList: [],
      isIssue: false,
      issueParams: JSON.parse(JSON.stringify(params)),
      isReflesh: false // 表头筛选不刷新筛选项
    }
  },

  components: { TabBox, BasisInput, issueTable, Empty },

  computed: {
  },
  created () {
    this.getWaiteDealCount()
  },
  mounted () {
    this.init()
  },

  methods: {
    init () {
      this.formInWork = {
        type: 'inc',
        model: 'back',
        pageNum: this.pageNum,
        pageSize: this.pageSize
      }
      this.tableHeader = this.filterTableColumn(codeTableHeader, 'reviewerName')
      this.getCodeDetail()
    },
    formatTime (time, type) {
      return dayjs(time).format(type)
    },
    statusFormat (row, key) {
      let { type } = row
      let num = row[key]
      if (type === 'sca') {
        num = row.turn ? '已转审' : row[key]
      }
      if (type === 'publish') {
        return {
          value: num || '--',
          color: statusType[num] || 'black'
        }
      } else {
        let data = level.find((item) => item.num === num)
        return {
          value: data ? data.value : '--',
          color: data ? data.color : 'black'
        }
      }
    },
    computedNodeClass (node, data) {
      const { parent } = node
      return `${parent.data.propName}_${data.type}`
    },
    isNodeActive (node, data) {
      const nodeClass = this.computedNodeClass(node, data)
      return this.hightlightNodeClass.includes(nodeClass)
    },
    handleNodeClick (data, node) {
      if (node.isLeaf) {
        this.hightlightNodeClass = [this.computedNodeClass(node, data)]
        let stack = node
        while (stack.parent) {
          this.topNode = stack
          stack = stack.parent
        }
        this.activeNode = node
        this.title = this.topNode.data.model
        this.pageNum = INIT_PAGE_NUM
        this.pageSize = INIT_PAGE_SIZE
        this.handleRightTable(data, node, this.topNode)
      }
    },
    filterTableColumn (codeTableHeader, prop) {
      if (typeof prop === 'string') {
        return codeTableHeader.filter(k => k.props !== prop)
      }
      if (prop instanceof Array) {
        return codeTableHeader.filter(k => !prop.includes(k.props))
      }
    },
    handleRightTable (data, node, topNode) {
      this.isIssue = false
      this.isReflesh = false
      const code = () => {
        if (data.type === PR) {
          this.tableHeader = prTableHeader
        } else {
          if (topNode.data.model === 'back') {
            this.tableHeader = this.filterTableColumn(
              codeTableHeader,
              'reviewerName'
            )
          } else if (topNode.data.model === 'apply') {
            this.tableHeader = this.filterTableColumn(codeTableHeader, [
              'userName',
              'status'
            ])
          } else {
            this.tableHeader = codeTableHeader
          }
        }
        this.formInWork.type = data.type
        this.formInWork.model = topNode.data.model
        this.getCodeDetail(node)
      }
      const bill = () => {
        this.tableHeader = billTableHeader
        this.getFeedBackDetail()
      }
      const publish = () => {
        this.tableHeader = publishTableHeader
        this.getPlatformPublishDetail()
      }
      const issue = async () => {
        this.issueParams = JSON.parse(JSON.stringify(params))
        await this.getIssueTabList()
        await this.getIssueDetail()
      }
      moduleFnMap.set(TYPE_CODE, code)
      moduleFnMap.set(TYPE_SCA, code)
      moduleFnMap.set(TYPE_BILL, bill)
      moduleFnMap.set(TYPE_PUBLISH, publish)
      moduleFnMap.set(TYPE_ISSUE, issue)
      let targetFn = moduleFnMap.get(node.parent.data.model)
      targetFn(node)
    },
    handleSizeChange (pageSize) {
      this.pageNum = 1
      this.pageSize = pageSize
      this.handlePagination()
    },
    handleCurrentChange (pageNum) {
      this.pageNum = pageNum
      this.handlePagination()
    },
    handlePagination () {
      const nodeParentType = this.activeNode.parent.data.model
      switch (nodeParentType) {
        case TYPE_CODE:
          this.getCodeDetail(this.activeNode)
          break
        case TYPE_SCA:
          this.getCodeDetail(this.activeNode)
          break
        case TYPE_BILL:
          this.getFeedBackDetail()
          break
        case TYPE_PUBLISH:
          this.getPlatformPublishDetail()
          break
        case TYPE_ISSUE:
          this.getIssueDetail()
          break
        default:
          Error('匹配错误')
      }
    },

    handleCommunity (value) {
      this.issueParams.enterpriseName = value
      this.isReflesh = false
      this.getIssueDetail()
    },
    handleSearchFn (value) {
      this.issueParams.title = value
      this.getIssueDetail()
    },
    handleColFilter (filter) {
      let { data, label } = filter
      switch (label) {
        case 'issueState': this.issueParams.issueState = data[0] ? data[0].value : ''; break
        case 'issueType': this.issueParams.issueType = data[0] ? data[0].value : ''; break
        case 'priority': this.issueParams.priority = data[0] ? data[0].value : ''; break
        case 'projectName': this.issueParams.projectName = data[0] ? data[0].value : ''; break
      }
      this.getIssueDetail()
    },
    // 动态设置issue社区筛选值
    handelFilter (result) {
      this.isReflesh = true
      // 动态添加表头筛选值，key：列props，value：条件数组
      let dynamicFilter = {
        projectName: result.projectNames,
        issueState: result.issueState,
        issueType: result.issueType
      }
      const keys = Object.keys(dynamicFilter)
      keys.forEach(i => {
        let findResult = issueTableHeader.find(item => item.props === i)
        findResult.filters = []
        findResult.filters = dynamicFilter[i].map(item => {
          if (item) {
            return { label: item, value: item }
          } else {
            return { label: '其他', value: 'others' }
          }
        })
      })
      this.tableHeader = issueTableHeader
    },
    // 获取待办总数
    async getWaiteDealCount () {
      try {

      } catch (error) {
        throw new Error(error.message)
      }
    },
    handleNodeItemCount (node, result) {
      let stack = [...node]
      while (stack.length) {
        let nodeItem = stack.pop()
        if (nodeItem.propName) {
          nodeItem.value = result[nodeItem.propName]
        }
        if (nodeItem.children && nodeItem.children.length) {
          stack.push(...nodeItem.children)
        }
      }
    },
    // 获取待办、申请、历史表格详情
    async getCodeDetail (node) {
      try {
        this.loading = true
        this.tableData = []
        this.formInWork = {
          ...this.formInWork,
          pageNum: this.pageNum,
          pageSize: this.pageSize
        }
        if (node && node.data.type === 'pr') {
          let { code, result } = await getPrCodeDetail(this.formInWork)
          if (code === 200 && result) {
            this.total = result.count
            let status = ''
            if (this.formInWork.model === 'back') {
              status = '待处理'
            } else if (this.formInWork.model === 'history') {
              status = '已关闭'
            }
            this.tableData = status
              ? result.messageApplyList.map(item => {
                return { ...item, status }
              })
              : result.messageApplyList
          }
        } else {
          let { code, result } = await getCodeDetail(this.formInWork)
          if (code === 200 && result) {
            this.total = result.count
            let status = ''
            if (this.formInWork.model === 'back') {
              status = '待处理'
            } else if (this.formInWork.model === 'history') {
              status = '已关闭'
            }
            this.tableData = status
              ? result.messageApplyList.map(item => {
                return { ...item, status }
              })
              : result.messageApplyList
          }
        }
        this.loading = false
      } catch (error) {
        this.loading = false
        throw new Error(error.message)
      }
    },
    // 获取服务单详情
    async getFeedBackDetail () {
      try {
        this.role = ''
        this.tableData = []
        this.loading = true
        let data = {
          model: this.topNode.data.model,
          type: this.activeNode.data.type,
          pageSize: this.pageSize,
          pageNum: this.pageNum
        }
        let { code, result } = await getFeedBackDetail(data)
        this.addLogGlobal({
          operationModule: '工作台',
          tableName: 'workBench_log',
          operation: '工作台查询',
          remark: '',
          projectName: '',
          repoName: '',
          branchName: ''
        })
        if (code === 200 && result) {
          this.total = result.count
          this.role = result.role
          this.tableData = result.feedbackContents
        }
        this.loading = false
      } catch (error) {
        this.loading = false
        throw new Error(error.message)
      }
    },
    // 获取平台发布表格详情
    async getPlatformPublishDetail () {
      try {
        this.loading = true
        this.tableData = []
        let params = {}
        const { model } = this.topNode.data
        const data = {
          currentPage: this.pageNum,
          pageSize: this.pageSize,
          reviewStatus: model === 'back' ? '评审中' : model === 'history' ? '通过,驳回' : '',
          reviewItemStatus: model === 'back' ? '评审中' : model === 'history' ? '01,02,03' : '',
          isCreatorId: model === 'apply'
        }
        const { code, result } = await getPlatformPublishDetail(data)
        const statusList = {
          ...reviewStatusList,
          '评审中': 'platformRelease.underReview'
        }
        if (code === 200 && result) {
          this.total = result.totalNumber
          this.tableData = result.reviewTaskInfo.map(item => {
            return {
              ...item,
              type: 'publish',
              status: statusList[item.status] ? this.$t(reviewStatusList[item.status]) : item.status
            }
          })
        }
        this.loading = false
      } catch (error) {
        this.loading = false
        throw new Error(error.message)
      }
    },
    // 获取issue详情信息
    async getIssueDetail () {
      try {
        this.issueParams.model = this.topNode.data.model
        this.issueParams.pageNum = this.pageNum
        this.issueParams.pageSize = this.pageSize
        this.tableData = []
        const { result, code, message } = await getIssueDetail(this.issueParams)
        if (code === 200) {
          this.tableData = result.pageVo.list.map(item => {
            const rowData = this.initPageVoItem(item)
            rowData.assigne = item.assignee
              ? item.assignee.userName
              : (item.collaborators && item.collaborators.length)
                ? item.collaborators.reduce((cur, next) => {
                  if (!cur) {
                    return next.userName + '|'
                  } else {
                    return cur + '|' + next.userName
                  }
                }, '')
                : '--'
            let diffDay = dayjs(item.finishedAt).diff(dayjs(item.planEndAt), 'days')
            rowData.overdueDays = diffDay > 0 ? diffDay + '天' : '--'
            return rowData
          })
          this.total = result.pageVo.total
          !this.isReflesh && this.handelFilter(result)
          this.isIssue = true
        } else {
          this.$message({ type: 'error', message })
        }
      } catch (error) {
        throw new Error(error)
      }
    },
    initPageVoItem (item) {
      return {
        issueNumber: item.issueNumber,
        title: item.title,
        projectName: item.projectName || '--',
        issueState: item.issueState.title,
        issueStateColor: item.issueState.color,
        priority: item.priority,
        issueType: item.issueType,
        author: item.author.userName,
        assigne: '',
        overdueDays: '',
        state: item.state,
        planStartTime: item.planStartedAt,
        planEndTime: item.planEndAt,
        htmlUrl: item.htmlUrl,
        milestoneTitle: (item.milestone && item.milestone.title) || '--',
        milestoneCreatedAt: (item.milestone && item.milestone.createdAt) || '',
        milestoneDueOn: (item.milestone && item.milestone.dueOn) || ''
      }
    },
    // 获取issue的社区信息
    async getIssueTabList () {
      try {
        this.tabList = []
        let { result, code, message } = await getIssueTabList(this.topNode.data.model)
        if (code === 200) {
          this.tabList = (result.length && result) || ['enterprise']
          this.issueParams.enterpriseName = result[0]
        } else {
          this.$message({ type: 'error', message })
        }
      } catch (error) {
        throw new Error(error)
      }
    }
  }
}
</script>
<style lang="less" scoped>
.work-bench {
  background: #f5f5f5;
  width: 100%;
  height: 100%;
  .el-main {
    height: 100%;
    background: #fff;
    border-radius: 12px;
    .title {
      font-size: 16px;
      font-weight: 700;
      margin-bottom: 20px;
      border-bottom: 1px solid #eef0f1;
      padding: 20px;
      box-sizing: border-box;
      span {
        font-size: 18px;
        font-weight: bold;
        color: #191a35;
      }
    }
    .pagination {
      margin-top: 20px;
      text-align: right;
    }
  }
}
</style>
<style lang="less">
.work-bench {
  .el-aside {
    height: 100%;
    background: #fff;
    margin-right: 10px;
    border-radius: 12px;
    .left-tree {
      padding: 20px;
      box-sizing: border-box;
      .el-tree {
        > .el-tree-node {
          margin-bottom: 12px;
          .el-tree-node {
            .el-tree-node__content {
              padding-left: 31px !important;
            }
          }
        }
        // .is-current{
        //   >div{
        //   background: #f2f4fc;
        //   }
        // }
        .el-tree-node:focus > .el-tree-node__content {
          background: transparent;
        }
        .el-tree-node__content {
          height: 40px;
          border-radius: 4px;
          // margin-bottom: 6px;
          &:hover {
            background-color: #fff;
            color: #4971ff;
            .labeldata::before {
              background: #4971ff;
            }
          }
        }

        .tree-content {
          display: flex;
          justify-content: flex-start;
          align-items: center;
          height: 100%;
          width: 100%;
          .item-title {
            flex: 1;
          }
          .count {
            display: inline-block;
            height: 20px;
            background: #f06077;
            border-radius: 20px;
            color: #fff;
            padding: 0 6px;
            line-height: 20px;
            margin-right: 9px;
          }
          .countlevel {
            display: inline-block;
            height: 20px;
            color: #f06077;
            padding: 0 6px;
            line-height: 20px;
            margin-right: 9px;
          }
          .labeldata {
            position: relative;
            &::before {
              content: '';
              display: block;
              position: absolute;
              top: 50%;
              left: -18px;
              transform: translateY(-50%);
              width: 6px;
              height: 6px;
              border-radius: 50%;
              background: #a4aabe;
            }
          }
        }
        .currennode {
          background: #f2f4fc;
          color: #4971ff;
          font-weight: bold;
          .labeldata::before {
            background: #4971ff;
          }
        }
      }
    }
  }
  .el-table {
    .el-table__body-wrapper{
      max-height: calc(100vh - 250px);
      height: auto !important;
    }
    tbody {
      tr:hover > td {
        background-color: #f2f4fc !important;
      }
      .el-tag {
        border-radius: 24px;
        font-size: 14px;
      }
    }
  }
  .el-main {
    .center {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .issue-header {
      margin-bottom: 14px;
      > div {
        img {
          margin-right: 8px;
        }
        span {
          font-weight: 600;
        }
      }
    }
  }
}
</style>
