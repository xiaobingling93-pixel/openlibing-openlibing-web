<template>
  <div class="version-issue-container">
    <div class="version-top">
      <div
        v-for="item in config"
        :key="item.prop"
        class="rate-item"
      >
        <div class="rate">
          <div class="num">{{ rateInfo[item.prop].rate }}</div>
          <div class="label">{{ $t(item.label) }}</div>
        </div>
        <div class="progress">
          <el-progress
            :stroke-width="18" 
            :percentage="getPercentage(rateInfo[item.prop].rate)"
            :format="(val) => { return `${rateInfo[item.prop].complete}/${rateInfo[item.prop].total}` }"
            color="#67c23a"
          >
          </el-progress>
          <div class="num-list">
            <div class="num-item">
              <span class="txt">{{ $t('CVETable.total') }}：</span>
              <span>{{ rateInfo[item.prop].total }}</span>
            </div>
            <div class="num-item">
              <span class="txt">{{ $t('staticCheck.detail.question.handled') }}：</span>
              <span>{{ rateInfo[item.prop].complete }}</span>
            </div>
            <div class="num-item">
              <span class="txt">{{ $t('platformRelease.surplus') }}：</span>
              <span>{{ rateInfo[item.prop].incomplete }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="version-table">
      <platform-table
        hasBorder
        :tableData="tableData"
        :columns="columns"
        :pagination="pagination"
        @sizeChange="sizeChange"
        @currentPageChange="currentPageChange"
        @goPath="goPath"
      />
    </div>
  </div>
</template>

<script>

const config = [
  { label: 'platformRelease.totalRate', prop: 'all' },
  { label: 'platformRelease.seriousRate', prop: 'severity' },
]

function defaultPagination () {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'total, sizes, prev, pager, next, jumper',
    total: 0
  }
}

const statusColors = {
  '待办的': 'yellow',
  '进行中': 'darkBlue',
  '已完成': 'lightGray',
  '已拒绝': 'red',
  '已确认': 'yellow',
  '设计中': 'darkBlue',
  '开发中': 'lightBlue',
  '已验收': 'lightGreen',
  '修复中': 'darkBlue',
  '已取消': 'red',
  '已挂起': 'lightGray',
  '新建': 'orange',
  '已接纳': 'lightGreen',

}

const priorityColors = {
  '严重': 'red',
  '主要': 'yellow',
  '次要': 'darkBlue',
  '不重要': 'lightGreen',
  '无优先级': 'lightGray',
  '不指定': 'lightGray',
}

import PlatformTable from '@/majun/src/views/platformRelease/components/platformTable.vue'
import { versionIssueColumn } from '@/majun/src/views/platformRelease/officialVersionComponents/columns.js'
import {
  getProblemSolveSum,
  getProblemSolveList
} from '@/majun/src/api/platformRelease.ts'
import { windowOpenNewTab } from "@/majun/src/utils/until"

export default {
  name: 'versionIssueRate',
  props: {
    roundId: {
      type: String,
      default: ''
    }
  },
  data () {
    return {
      pagination: defaultPagination(),
      config,
      tableData: [],
      columns: versionIssueColumn,
      rateInfo: {
        all: {},
        severity: {}
      }
    }
  },
  components: {
    PlatformTable
  },
  computed: {},
  mounted () {
    this.getProblemSolveRate()
    this.getTableData()
  },
  created () {},
  watch: {},
  methods: {
    getPercentage(percent) {
      return percent ? parseFloat(percent.replace('%', '')) : 0
    },
    getProblemSolveRate() {
      getProblemSolveSum(this.roundId).then(res => {
        const { code, result } = res
        if(code === 200) {
          this.rateInfo = { ...result }
        } else {
          this.rateInfo = {
            all: {},
            severity: {}
          }
          this.$message.error(res.message)
        }
      }).catch(error => {
        this.rateInfo = {
          all: {},
          severity: {}
        }
        this.$message.error(error.message)
      })
    },
    getTableData() {
      const data = {
        currentPage: this.pagination.currentPage,
        pageSize: this.pagination.pageSize,
        roundId: this.roundId
      }
      getProblemSolveList(data).then(res => {
        if(res.code === 200) {
          const { totalNumber, list } = res.result
          list.forEach(item => {
            item.statusColor = statusColors[item.issue_state]
            item.priorityColor = priorityColors[item.priority]
          })
          this.pagination.total = totalNumber
          this.tableData = list
        } else {
          this.$message.error(res.message)
        }
      }).catch(error => {
        this.$message.error(error.message)
      })
    },
    sizeChange(val) {
      this.pagination.pageSize = val
      this.pagination.currentPage = 1
      this.getTableData()
    },
    currentPageChange(val) {
      this.pagination.currentPage = val
      this.getTableData()
    },
    goPath({ data }) {
      if (data.link) {
        windowOpenNewTab(data.link);
      }
    }
  }
}
</script>
<style lang="less" scoped>
.version-issue-container{
  .version-top{
    display: flex;
    justify-content: space-between;
    .rate-item{
      width: calc(50% - 20px);
      height: 115px;
      box-shadow: 0px 3px 8px 0px rgba(140,140,140,0.2);
      border-radius: 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 30px;
      .rate{
        .num{
          font-weight: 800;
          font-size: 28px;
          color: #333663;
        }
        .label{
          margin-top: 6px;
          font-size: 14px;
          color: #666666;
        }
      }
      .progress{
        width: 65%;
        .el-progress{
          display: flex;
          align-items: center;
          /deep/.el-progress__text{
            font-size: 14px !important;
            margin-left: 15px;
          }
        }
        .num-list{
          margin-top: 10px;
          display: flex;
          align-items: center;
          .num-item{
            margin-right: 20px;
            color: #333663;
            .txt{
              color: #666666;
            }
          }
        }
      }
    }
  }
  .version-table{
    margin-top: 20px;
  }
}
</style>
