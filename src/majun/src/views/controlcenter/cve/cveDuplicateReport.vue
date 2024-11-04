<template>
  <div class="tabContent">
    <div class="tableTop">
      <div class="title">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('cve.duplicateReport') }}
      </div>
      <div class="queryList">
        <div class="topBtns">
          <el-button
            v-if="!canHandle('duplicate_single_report:update')"
            type="info"
            @click="openDialog"
          >
            {{ $t('cve.setting') }}
          </el-button>
          <el-button
            v-if="!canHandle('duplicate_single_report:download')"
            type="primary"
            @click="downloadExcel"
          >
            {{ $t('common.exportRuleSet') }}
          </el-button>
        </div>
      </div>
    </div>
    <my-table
      v-loading="tableLoading"
      :dataList="duplicateReportDataList"
      :columns="abnormalColumns"
      :pagination="pagination"
      border
      @sizeChange="handleSizeChange"
      @pageChange="handleCurrentChange"
      @filter="duplicateReportFilter"
      @selectionChange="handleSelectionChange"
      @getOptions="getOptions"
      ref="table"
      :options="{
        community: formInline.community,
        queryType: 'duplicateCveNum'
      }"
    />
  </div>
</template>
<script>
import request from '@/majun/src/api/interceptor.ts'
import { getPersonInfo } from '@/majun/src/api/home'
import myTable from '@/majun/src/components/myTable.vue'
import myDialog from '@/majun/src/components/myDialog.vue'
import { filterData, exportExcelData } from './exportMethods'
import { ABNORMAL_COLUMNS, formatQueryTime, formatSeriesTime, baseCveUrl } from './columns'
import { exportExcel } from '@/majun/src/utils/xlsx.js'
import { mapGetters } from 'pinia'
import { formatTime } from '@/majun/src/filters/filters.js'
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
  props: [
    'contentWidth',
    'formInline',
    'active',
    'subActive',
    'duplicateReportState'
  ],
  components: {
    myTable,
    myDialog
  },
  data () {
    return {
      pagination: paginationSetting(),
      duplicateReportDataList: [],
      abnormalColumns: ABNORMAL_COLUMNS,
      changeScreen: true,
      queryList: {
        cveLevel: [],
        IssueState: [],
        affectedSoftware: [],
        cveNum: [],
        issueId: [],
        issueLabels: [],
        sig: [],
        person: [],
        userLogin: [],
        PersonLabel: [],
        IssueCustomizeState: [],
        abnormalState: [],
        abnormalOperatorId: [],
        abnormalOperator: []
      },
      duplicateReportCreateTime: [],
      issuePlanClosedTime: [],
      duplicateReportReason: '',
      duplicateReportSelection: [],
      abnormalInfo: {
        reason: ''
      },
      showDialog: false,
      ruleList: {
        reason: [{ required: true, message: '必填', trigger: 'blur' }]
      },
      tableLoading: false
    }
  },
  mounted () {
    if (this.subActive === 'duplicateReport' && this.changeScreen) {
      this.initData()
    }
  },
  methods: {
    getduplicateReportData () {
      this.tableLoading = true
      const url = '/cve-repair/get-duplicate-cveNum-details'
      const params = {
        seriesTime: formatSeriesTime(this.formInline.year),
        pageNum: this.pagination.currentPage,
        pageSize: this.pagination.pageSize,
        organization: this.formInline.community,
        branchesName: this.formInline.version,
        repositoryType: this.formInline.repository,
        personLabel: this.formInline.maintenance,
        sort: '',
        ...this.queryList,
        abnormalReason: this.abnormalReason ? [this.abnormalReason] : [],
        abnormalCreateTime: formatQueryTime(this.abnormalCreateTime),
        issuePlanClosedTime: formatQueryTime(this.issuePlanClosedTime)
      }
      getPersonInfo(url, 'POST', params)
        .then(res => {
          if (res.code === 200) {
            this.duplicateReportDataList = res.result.data.map(item => {
              item.cveNumUrl = `${baseCveUrl}${item.cveNum}`
              return { ...item }
            })
            this.pagination.total = res.result.count
          } else {
            this.duplicateReportDataList = []
            this.pagination.total = 0
            this.$message.error(res.message)
          }
          this.tableLoading = false
        })
        .catch(() => {
          this.tableLoading = false
          this.duplicateReportDataList = []
        })
    },
    formatOption (data) {
      let res = []
      if (data && data.length) {
        res = data.map(d => {
          return { label: d, value: d }
        })
      }
      return res
    },
    search () {
      this.pagination.currentPage = 1
      this.getduplicateReportData()
    },
    handleSizeChange (val) {
      this.pagination.currentPage = 1
      this.pagination.pageSize = val
      this.getduplicateReportData()
    },
    handleCurrentChange (val) {
      this.pagination.currentPage = val
      this.getduplicateReportData()
    },
    duplicateReportFilter ({ name, data }) {
      this.queryList[name] = data.map(item => item.value)
      this.pagination.currentPage = 1
      this.getduplicateReportData()
    },
    initData () {
      if (!this.formInline.community) {
        this.duplicateReportDataList = []
        return
      }
      this.queryList = {}
      this.search()
      this.changeScreen = false
    },
    downloadExcel () {
      if (this.duplicateReportDataList.length) {
        const options = {
          seriesTime: formatSeriesTime(this.formInline.year),
          organization: this.formInline.community,
          branchesName: this.formInline.version,
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          sort: '',
          ...this.queryList,
          duplicateReportCreateTime: formatQueryTime(
            this.duplicateReportCreateTime
          ),
          issuePlanClosedTime: formatQueryTime(this.issuePlanClosedTime)
        }
        exportExcelData('cveRepair/export-duplicate-cveNum-details', options, '重复单报表')
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty')
        })
      }
    },
    handleSelectionChange (val) {
      this.duplicateReportSelection = val
    },
    openDialog () {
      if (
        !this.duplicateReportSelection ||
        !this.duplicateReportSelection.length
      ) {
        this.$message.warning('请选择！')
        return
      }
      this.$emit('setAbnormalReason', {
        data: this.duplicateReportSelection,
        type: 'duplicateReport'
      })
    }
  },
  computed: {
    ...mapGetters(['getUser'])
  },
  watch: {
    formInline: {
      deep: true,
      handler: function () {
        if (this.active === 'repair' && this.subActive === 'duplicateReport') {
          this.initData()
        } else {
          this.changeScreen = true
        }
      }
    },
    subActive: function (newVal) {
      if (this.active === 'repair' && newVal === 'duplicateReport' && this.changeScreen) {
        this.initData()
      }
    },
    '$i18n.locale': function () {
      this.initData()
    },
    duplicateReportState: function () {
      this.search()
    }
  }
}
</script>
<style lang="less" scoped></style>
<style lang="less">
.duplicateReportTipsTooltip {
  line-height: 24px;
  .content {
    margin-bottom: 10px;
  }
}
</style>
