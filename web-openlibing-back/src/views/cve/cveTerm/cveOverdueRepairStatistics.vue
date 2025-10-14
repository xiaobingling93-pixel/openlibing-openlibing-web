<template>
  <div class="overdue-repair-statistics">
    <div class="topBtns">
      <el-button
        v-if="canHandle('overdue_count:export')"
        type="primary"
        :loading="btnLoading"
        @click="downloadExcel"
      >
        {{ $t('common.exportRuleSet') }}
      </el-button>
    </div>
    <div class="overdue-table">
      <div class="head">
        <div
          v-for="col in columns"
          :key="col.prop"
          class="head-th"
        >
          {{ $t(col.label) }}
        </div>
      </div>
      <div v-loading="tableLoading">
        <template v-if="!tableData || !tableData.length">
          <Empty />
        </template>
        <template v-else>
          <div class="content">
            <div
              v-for="(item, index) in tableData"
              :key="index"
              class="content-row"
            >
              <div class="content-td">{{ item.personLabel }}</div>
              <div class="content-td">{{ item.overdueCount }}</div>
              <div class="content-td">{{ item.overdueRate }}</div>
              <div class="row-list">
                <div
                  v-for="(subItem, subIndex) in item.overdueCountModelList"
                  :key="subIndex"
                  class="row-item"
                >
                  <div class="content-td">{{ subItem.software }}</div>
                  <div class="content-td">{{ subItem.sig }}</div>
                  <div class="content-td">{{ subItem.overdueNoRepair }}</div>
                  <div class="content-td">{{ subItem.overdueRepair }}</div>
                  <div class="content-td">{{ subItem.lastWeekRepair }}</div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>
    <div class="overdue-pagination">
      <el-pagination
        background
        @size-change="sizeChange"
        @current-change="currentChange"
        :current-page="pagination.currentPage"
        :page-sizes="pagination.pageSizes"
        :page-size="pagination.pageSize"
        :layout="pagination.layout"
        :total="pagination.total"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { exportExcelData } from '../exportMethods';
import {
  OVERDUE_REPAIR_STATISTICS_COLUMNS,
  formatSeriesTime
} from '../columns';
import Empty from '@/components/Empty.vue'
import { apiClientInstant } from '@/api/api.ts';
import { vulnerabilityView } from '@/views/cve/constant.ts';

function paginationSetting () {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'total, sizes, prev, pager, next, jumper',
    total: 0
  }
}

export default {
  props: {
    formInline: {
      type: Object,
      default: () => {
        return {}
      }
    },
    active: {
      type: String,
      default: ''
    },
    subActive: {
      type: String,
      default: ''
    },
    contentWidth: {
      type: Number,
      default: 0
    }
  },
  components: {
    Empty
  },
  data () {
    return {
      tableData: [],
      columns: OVERDUE_REPAIR_STATISTICS_COLUMNS,
      changeScreen: true,
      tableLoading: false,
      btnLoading: false,
      pagination: paginationSetting(),
      queryList: {}
    }
  },
  watch: {
    formInline: {
      handler: function () {
        if (this.active === 'term' && this.subActive === 'overdueRepairStatistics') {
          this.initData()
        } else {
          this.changeScreen = true
        }
      },
      deep: true
    },
    subActive: function (newVal) {
      if (this.active === 'term' && newVal === 'overdueRepairStatistics') {
        if (this.changeScreen) {
          this.initData()
        }
      }
    },
    active: function (newVal) {
      if (newVal === 'term' && this.subActive === 'overdueRepairStatistics') {
        if (this.changeScreen) {
          this.initData()
        }
      }
    }
  },
  methods: {
    initData () {
      if (!this.formInline.community) {
        this.tableData = []
        return
      }
      this.getTableData()
      this.changeScreen = false
    },
    // 合并表格
    handleSpanMethod ({ row, column }) {
      const span = column['property'] + '-expand'
      if (row[span]) {
        return row[span]
      }
    },
    search() {
      this.pagination.currentPage = 1
      this.getTableData()
    },
    filter({ name, data }) {
      this.queryList[name] = data.map(item => item.value)
      this.search()
    },
    sizeChange(val) {
      this.pagination.pageSize = val
      this.search()
    },
    currentChange(val) {
      this.pagination.currentPage = val
      this.getTableData()
    },
    getTableData () {
      this.tableLoading = true
      const { community, version, repository, maintenance, year } = this.formInline
      const { pageSize, currentPage } = this.pagination
      apiClientInstant.post(
        `${vulnerabilityView}/cve-repair/get-overdue-count/${community}`,
        {
          data: {
            branchesName: version,
            repositoryType: repository,
            personLabel: maintenance,
            seriesTime: formatSeriesTime(year),
            pageNum: currentPage,
            pageSize,
            ...this.queryList
          }
        },
        { disabledLoading: true }
      ).then(res => {
        if (res.code === 200) {
          let arr = []
          const { size, list } = res.result
          this.tableData = list
          this.pagination.total = size
        } else {
          this.tableData = []
          this.pagination.total = 0
          this.$message.error(res.message)
        }
        this.tableLoading = false
      }).catch(() => {
        this.tableLoading = false
        this.tableData = []
        this.pagination.total = 0
      })
    },
    downloadExcel () {
      if (this.tableData.length) {
        this.btnLoading = true
        const { community, version, repository, maintenance, year } = this.formInline
        const options = {
          organization: community,
          branchesName: version,
          repositoryType: repository,
          personLabel: maintenance,
          seriesTime: formatSeriesTime(year),
          ...this.queryList
        }
        exportExcelData('cveRepair/export-overdue-statistic/details', options, '超期修复统计报表')
        this.btnLoading = false
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty')
        })
      }
    },
  },
  computed: {},
  mounted () {

  }
}
</script>
<style scoped lang="less">
  .overdue-repair-statistics{
    .topBtns{
      position: absolute;
      right: 20px;
      top: 16px;
      .el-button{
        padding: 10px 14px;
        border-radius: 4px;
      }
    }
    .overdue-table{
      border: 1px solid #ebeef5;
      .head{
        display: flex;
        background-color: #F2F5FC;
        .head-th{
          font-weight: bold;
          color: #191A36;
          border-right: 1px solid #EEF0F1;
        }
      }
      .content{
        max-height: calc(100vh - 472px);
        overflow: auto;
      }
      .content-row{
        display: flex;
        align-items: center;
        border-bottom: 1px solid #EEF0F1;
        .row-list{
          width: 62.5%;
          .row-item{
            display: flex;
            border-bottom: 1px solid #EEF0F1;
            .content-td{
              width: 20%;
            }
            &:last-child{
              border-bottom: none;
            }
          }
        }
        &:hover{
          background-color: #f5f7fa;
        }
      }
      .head-th,
      .content-td{
        width: 12.5%;
        min-height: 48px;
        padding: 4px 20px;
        font-size: 14px;
        display: flex;
        align-items: center;
        color: #000000;
      }
    }
    .overdue-pagination{
      display: flex;
      justify-content: flex-end;
      margin-top: 10px;
    }
  }
</style>
