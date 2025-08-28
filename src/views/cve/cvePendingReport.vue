<template>
  <div class="tabContent">
    <div class="tableTop">
      <div class="title">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('cve.cvePendingReport') }}
      </div>
      <div class="queryList">
        <el-form label-width="auto" :model="queryList">
          <el-form-item
            :label="$t('cve.issueCreateMonth')"
            class="formQueryItem"
          >
            <el-date-picker
              v-model="cveMonth"
              @change="getpendingReportData"
              value-format="yyyy-MM"
              type="month"
              :picker-options="dateOptions"
              :placeholder="$t('cve.monthTip')"
            >
            </el-date-picker>
          </el-form-item>
          <el-form-item
            :label="$t('CVETable.planClosedTime')"
            class="formQueryItem"
          >
            <el-date-picker
              v-model="issuePlanClosedTime"
              type="daterange"
              value-format="yyyy-MM-dd"
              format="yyyy-MM-dd"
              :range-separator="$t('cve.to')"
              :start-placeholder="$t('daily.start')"
              :end-placeholder="$t('daily.end')"
              @change="getpendingReportData"
            >
            </el-date-picker>
          </el-form-item>
          <!--原代码中注释↓-->
          <!-- <el-form-item :label="$t('cve.type')" class="formQueryItem">
            <el-select
              v-model="queryList.getToBeReleasedDetails"
              :placeholder="$t('cve.selectType')"
              @change="getpendingReportData"
              clearable
            >
              <el-option label="待办的" value="待办的"></el-option>
              <el-option label="已完成" value="已完成"></el-option>
            </el-select>
          </el-form-item> -->
        </el-form>
        <div class="topBtns">
          <el-button
            v-if="canHandle('unpublished_cve_report:download')"
            type="primary"
            @click="downloadExcel"
          >
            {{ $t('common.exportRuleSet') }}
          </el-button>
        </div>
      </div>
    </div>
    <my-table
      ref="table"
      height="calc(100vh - 420px)"
      v-loading="tableLoading"
      :dataList="pendingReportDataList"
      :columns="cvePendingReportColumns"
      :pagination="pagination"
      border
      @sizeChange="handleSizeChange"
      @pageChange="handleCurrentChange"
      @filter="pendingReportFilter"
      :options="{
        community: formInline.community,
        queryType: 'toBeReleased'
      }"
      @getOptions="(info, qType) => getOptions($refs.table, info, qType)"
    />
  </div>
</template>
<script>
import myTable from '@/components/myTable.vue'
import { exportExcelData } from './exportMethods'
import {
  CVE_PENDING_REPORT_COLUMNS,
  formatQueryTime,
  formatSeriesTime,
  baseCveUrl
} from './columns'
import { getOptions } from './shared.ts'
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
  setup() {
    return {
      getOptions
    }
  },
  props: ['contentWidth', 'formInline', 'active', 'subActive'],
  components: {
    myTable
  },
  data () {
    return {
      pagination: paginationSetting(),
      pendingReportDataList: [],
      cvePendingReportColumns: CVE_PENDING_REPORT_COLUMNS,
      changeScreen: true,
      queryList: {
        // 下面一片都是原代码注释的，意义不明
        // getToBeReleasedDetails: ''
        // cveLevel: [],
        // IssueState: [],
        // affectedSoftware: [],
        // cveNum: [],
        // issueId: [],
        // issueLabels: [],
        // sig: [],
        // person: [],
        // userLogin: [],
        // PersonLabel: [],
        // IssueCustomizeState: [],
        // pendingReportState: [],
        // pendingReportOperatorId: [],
        // pendingReportOperator: [],
      },
      pendingReportCreateTime: [],
      issuePlanClosedTime: [],
      cveMonth: '',
      dateOptions: {
        disabledDate: now =>
          new Date(this.formInline.year[0]) >= new Date(now) ||
          new Date(now) >= new Date(this.formInline.year[1])
      },
      tableLoading: false
    }
  },
  mounted () {
    if (
      this.active === 'repair' &&
      this.subActive === 'cvePendingReport' &&
      this.changeScreen
    ) {
      this.initData()
    }
  },
  methods: {
    getpendingReportData () {
      this.tableLoading = true
      const url = '/cve-repair/get-toBeReleased-details'
      const params = {
        repositoryType: this.formInline.repository,
        personLabel: this.formInline.maintenance,
        branchesName: this.formInline.version,
        seriesTime: formatSeriesTime(this.formInline.year),
        pageNum: this.pagination.currentPage,
        pageSize: this.pagination.pageSize,
        queryType: 'toBeReleased',
        organization: this.formInline.community,
        yearMonth: this.cveMonth,
        sort: '',
        affectedSoftware: [],
        level: [],
        isSlo: [],
        ...this.queryList,
        issuePlanClosedTime: formatQueryTime(this.issuePlanClosedTime)
      }
      apiClientInstant.post(
        `${vulnerabilityView}${url}`,
        { data: params },
        { disabledLoading: true }
      ).then(res => {
        if (res.code === 200) {
          this.pendingReportDataList = res.result.list.map(item => {
            item.cveNumUrl = `${baseCveUrl}${item.cveNum}`
            return { ...item }
          })
          this.pagination.total = res.result.size
        } else {
          this.pendingReportDataList = []
          this.pagination.total = 0
          this.$message.error(res.message)
        }
        this.tableLoading = false
      })
      .catch(() => {
        this.pendingReportDataList = []
        this.pagination.total = 0
        this.tableLoading = false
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
    handleSizeChange (val) {
      this.pagination.currentPage = 1
      this.pagination.pageSize = val
      this.getpendingReportData()
    },
    handleCurrentChange (val) {
      this.pagination.currentPage = val
      this.getpendingReportData()
    },
    pendingReportFilter ({ name, data }) {
      this.queryList[name] = data.map(item => item.value)
      this.pagination.currentPage = 1
      this.getpendingReportData()
    },
    initData () {
      if (!this.formInline.community) {
        this.pendingReportDataList = []
        return
      }
      this.queryList = {}
      this.getpendingReportData()
      this.changeScreen = false
    },
    downloadExcel () {
      const header = {}
      if (this.pendingReportDataList.length) {
        const options = {
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          branchesName: this.formInline.version,
          seriesTime: formatSeriesTime(this.formInline.year),
          queryType: 'toBeReleased',
          organization: this.formInline.community,
          yearMonth: this.cveMonth,
          sort: '',
          affectedSoftware: [],
          level: [],
          isSlo: [],
          ...this.queryList,
          issuePlanClosedTime: formatQueryTime(this.issuePlanClosedTime)
        }
        exportExcelData('cveRepair/export-toBeReleased-details', options, '待发布CVE报表')
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty')
        })
      }
    }
  },
  computed: {
  },
  watch: {
    formInline: {
      deep: true,
      handler: function () {
        if (this.active === 'repair' && this.subActive === 'cvePendingReport') {
          this.initData()
        } else {
          this.changeScreen = true
        }
      }
    },
    subActive: function (newVal) {
      if (
        this.active === 'repair' &&
        newVal === 'cvePendingReport' &&
        this.changeScreen
      ) {
        this.initData()
      }
    },
    '$i18n.locale': function () {
      this.initData()
    }
  }
}
</script>
<style lang="less" scoped></style>
<style lang="less">
.pendingReportTipsTooltip {
  line-height: 24px;
  .content {
    margin-bottom: 10px;
  }
}
</style>
