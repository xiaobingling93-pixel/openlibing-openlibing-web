<template>
  <div class="tabContent">
    <div class="tableTop">
      <div class="title">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('cve.term') }}
        <el-radio-group v-model="activeName" @change="tabChange">
          <el-radio label="overdueStatistics" v-if="!canHandle('overdue_statistics:query')">{{
            $t('cve.overdueStatistics')
          }}</el-radio>
          <el-radio label="overdueAlertReport" v-if="!canHandle('overdue_alert_report:query')">{{
            $t('cve.overdueAlertReport')
          }}</el-radio>
          <el-radio label="overdueAlarmReport" v-if="!canHandle('overdue_alarm_report:query')">{{
            $t('cve.overdueAlarmReport')
          }}</el-radio>
        </el-radio-group>
      </div>
      <div v-show="activeName === 'overdueStatistics'">
        <div class="queryList">
          <el-form label-width="auto" :model="queryList">
            <el-form-item :label="$t('cve.status')" label-width="50px">
              <el-select
                filterable
                @change="getOverdueData"
                v-model="overdueType"
                clearable
                :placeholder="$t('cve.typeSelect')"
              >
                <el-option
                  v-for="(item, index) in typeList"
                  :key="index"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-form>
          <div class="topBtns">
            <el-button
              v-if="!canHandle('overdue_statistics:download')"
              type="primary"
              @click="downloadTerm"
            >
              {{ $t('common.exportRuleSet') }}
            </el-button>
          </div>
        </div>
      </div>
    </div>
    <div class="tableTop" v-show="activeName !== 'overdueStatistics'">
      <div
        class="queryList"
        style="width: 100%;justify-content: space-between;"
      >
        <template v-if="activeName === 'overdueAlertReport'">
          <el-form label-width="auto" :model="queryList">
            <el-form-item :label="$t('CVETable.creationDate')">
              <el-date-picker
                v-model="warningIssueCreatedTime"
                type="daterange"
                value-format="yyyy-MM-dd"
                format="yyyy-MM-dd"
                :range-separator="$t('cve.to')"
                :start-placeholder="$t('daily.start')"
                :end-placeholder="$t('daily.end')"
                @change="searchWarningData"
              >
              </el-date-picker>
            </el-form-item>
            <el-form-item :label="$t('CVETable.plannedSettlementDate')">
              <el-date-picker
                v-model="warningIssuePlanClosedTime"
                type="daterange"
                value-format="yyyy-MM-dd"
                format="yyyy-MM-dd"
                :range-separator="$t('cve.to')"
                :start-placeholder="$t('daily.start')"
                :end-placeholder="$t('daily.end')"
                @change="searchWarningData"
              >
              </el-date-picker>
            </el-form-item>
            <el-form-item :label="$t('cve.status')">
              <el-select
                filterable
                @change="getOverdueWarningData"
                v-model="overdueReportType"
                clearable
                :placeholder="$t('cve.typeSelect')"
              >
                <el-option
                  v-for="(item, index) in overdueTypeList"
                  :key="index"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-form>
          <div class="topBtns">
            <el-button
              type="info"
              @click="openDialog('warning', 'startTime')"
              v-if="!canHandle('overdue_alert_report:overdueStartTime')"
            >
              {{ $t('CVETable.repairStartTime') }}
            </el-button>
            <el-button
              type="primary"
              @click="openDialog('warning', 'remark')"
              v-if="!canHandle('overdue_alert_report:overdueRemark')"
            >
              {{ $t('CVETable.overdueRemark') }}
            </el-button>
            <el-button
              v-if="!canHandle('overdue_alert_report:download')"
              type="primary"
              @click="downloadWarn"
            >
              {{ $t('common.exportRuleSet') }}
            </el-button>
          </div>
        </template>
        <template v-if="activeName === 'overdueAlarmReport'">
          <el-form label-width="auto" :model="queryList">
            <el-form-item :label="$t('CVETable.creationDate')">
              <el-date-picker
                v-model="alarmIssueCreatedTime"
                type="daterange"
                value-format="yyyy-MM-dd"
                format="yyyy-MM-dd"
                :range-separator="$t('cve.to')"
                :start-placeholder="$t('daily.start')"
                :end-placeholder="$t('daily.end')"
                @change="searchAlarmData"
              >
              </el-date-picker>
            </el-form-item>
            <el-form-item :label="$t('CVETable.plannedSettlementDate')">
              <el-date-picker
                v-model="alarmIssuePlanClosedTime"
                type="daterange"
                value-format="yyyy-MM-dd"
                format="yyyy-MM-dd"
                :range-separator="$t('cve.to')"
                :start-placeholder="$t('daily.start')"
                :end-placeholder="$t('daily.end')"
                @change="searchAlarmData"
              >
              </el-date-picker>
            </el-form-item>
            <el-form-item :label="$t('cve.status')">
              <el-select
                filterable
                @change="getOverdueAlarmData"
                v-model="overdueAlarmType"
                clearable
                :placeholder="$t('cve.typeSelect')"
              >
                <el-option
                  v-for="(item, index) in overdueTypeList"
                  :key="index"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-form>
          <div class="topBtns">
            <el-button
              type="info"
              @click="openDialog('alarm', 'startTime')"
              v-if="!canHandle('overdue_alarm_report:overdueStartTime')"
            >
              {{ $t('CVETable.repairStartTime') }}
            </el-button>
            <el-button
              type="primary"
              @click="openDialog('alarm', 'remark')"
              v-if="!canHandle('overdue_alarm_report:overdueRemark')"
            >
              {{ $t('CVETable.overdueRemark') }}
            </el-button>
            <el-button
              v-if="!canHandle('overdue_alarm_report:download')"
              type="primary"
              @click="downloadAlarm"
            >
              {{ $t('common.exportRuleSet') }}
            </el-button>
          </div>
        </template>
      </div>
    </div>

    <div class="" v-show="activeName === 'overdueStatistics' && !canHandle('overdue_statistics:query')">
      <my-table
        v-loading="termLoading"
        :dataList="termTableData"
        :columns="termColumns"
        :showPagination="false"
        @downloadMonthExcel="downloadMonthExcel"
      />
    </div>
    <div class="" v-if="activeName === 'overdueAlertReport' && !canHandle('overdue_alert_report:query')">
      <my-table
        v-loading="warningLoading"
        :dataList="overdueWarningTableData"
        :columns="overdueWarningColumns"
        @sizeChange="overDueDetailSizeChange"
        @pageChange="overDueDetailCurrentChange"
        :pagination="overDueWarningPagination"
        border
        @getOptions="getOptions"
        @filter="
          val => {
            overDueFilter(val, 'overdueAlertReport')
          }
        "
        @selectionChange="
          val => {
            overDueSelection(val, 'warning')
          }
        "
        :options="{
          community: formInline.community,
          queryType: 'overdueWarning'
        }"
        ref="table"
      />
    </div>
    <div class="" v-if="activeName === 'overdueAlarmReport' && !canHandle('overdue_alarm_report:query')">
      <my-table
        v-loading="alarmLoading"
        :dataList="overdueAlarmTableData"
        :columns="overdueAlarmColumns"
        @sizeChange="overDueAlarmSizeChange"
        @pageChange="overDueAlarmCurrentChange"
        :pagination="overdueAlarmPagination"
        border
        @getOptions="getOptions"
        @filter="
          val => {
            overDueFilter(val, 'overdueAlarmReport')
          }
        "
        @selectionChange="
          val => {
            overDueSelection(val, 'alarm')
          }
        "
        :options="{
          community: formInline.community,
          queryType: 'overdueAlarm'
        }"
        ref="table"
      />
    </div>
    <my-dialog
      v-if="showDialog"
      :showDialog="showDialog"
      :showConfirm="false"
      :showCancel="false"
      :title="
        repairStartTimeType.subType === 'startTime'
          ? $t('CVETable.repairStartTime')
          : $t('CVETable.overdueRemarkSetting')
      "
      width="70%"
      @close="showDialog = false"
    >
      <start-time-and-remark
        :dataList="overDueSelectionData[repairStartTimeType.type]"
        :type="repairStartTimeType.subType"
        :community="formInline.community"
        @submitSuccess="submitSuccess"
        @cancle="showDialog = false"
      >
      </start-time-and-remark>
    </my-dialog>
  </div>
</template>
<script>
import axios from '@/majun/src/api/interceptor.ts'
import myTable from '@/majun/src/components/myTable.vue'
import myDialog from '@/majun/src/components/myDialog.vue'
import dayjs from 'dayjs'
import { filterData, exportExcelData, downloadFile } from './exportMethods'
import startTimeAndRemark from './components/startTimeAndRemark.vue'
import {
  TERM_COLUMNS,
  OVERDUE_WARNING_COLUMNS,
  OVERDUE_ALARM_COLUMNS,
  formatQueryTime,
  formatSeriesTime,
  addMonth,
  baseCveUrl
} from './columns'
import { exportExcel } from '@/majun/src/utils/xlsx.js'
import { getPersonInfo } from '@/majun/src/api/home.ts'
import { formatTime } from '@/majun/src/filters/filters.js'
import { vulnerabilityView } from '@/majun/src/api/apiConfig'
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
  props: ['formInline', 'active', 'contentWidth'],
  components: {
    myTable,
    myDialog,
    startTimeAndRemark
  },
  data () {
    return {
      changeScreen: true,
      typeList: [],
      overdueTypeList: [],
      overdueType: '',
      termColumns: TERM_COLUMNS,
      termTableData: [],
      overdueWarningColumns: OVERDUE_WARNING_COLUMNS,
      overDueWarningPagination: paginationSetting(),
      overdueReportType: '',
      overdueWarningTableData: [],
      overdueAlarmType: '',
      overdueAlarmTableData: [],
      overdueAlarmPagination: paginationSetting(),
      overdueAlarmColumns: OVERDUE_ALARM_COLUMNS,
      activeName: '',
      changeSubScreen: {
        overdueStatistics: true,
        overdueAlertReport: true,
        overdueAlarmReport: true
      },
      queryList: {
        overdueAlarmReport: {},
        overdueAlertReport: {}
      },
      warningIssueCreatedTime: [],
      warningIssuePlanClosedTime: [],
      alarmIssueCreatedTime: [],
      alarmIssuePlanClosedTime: [],
      showDialog: false,
      repairStartTimeInfo: {},
      overDueSelectionData: {
        alarm: [],
        warning: []
      },
      repairStartTimeType: {
        type: '',
        subType: ''
      },
      termLoading: false,
      warningLoading: false,
      alarmLoading: false
    }
  },
  mounted () {
    this.formatActiveName()
  },
  methods: {
    formatActiveName () {
      let name = ''
      if (!this.canHandle('overdue_statistics:query')) {
        name = 'overdueStatistics'
      } else if (!this.canHandle('overdue_alert_report:query')) {
        name = 'overdueAlertReport'
      } else if (!this.canHandle('overdue_alarm_report:query')) {
        name = 'overdueAlarmReport'
      } else {
        name = ''
      }
      this.activeName = name
    },
    downloadTerm () {
      axios({
        method: 'post',
        url: `${vulnerabilityView}/excel/v1/cveRepair/exportNoOverdue`,
        data: {
          seriesTime: formatSeriesTime(this.formInline.year),
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          branchesName: this.formInline.version,
          ignoreTime: [],
          organization: this.formInline.community,
          state: this.overdueType
        },
        responseType: 'blob'
      })
        .then(res => {
          if (res) {
            downloadFile(
              res,
              `未超期统计-${this.formInline.year[0]}_${this.formInline.year[1]}`
            )
          } else {
            this.$message.error(res.message)
          }
        })
    },
    downloadWarn () {
      if (this.overdueWarningTableData.length) {
        const options = {
          seriesTime: formatSeriesTime(this.formInline.year),
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          branchesName: this.formInline.version,
          ignoreTime: [],
          organization: this.formInline.community,
          state: this.overdueReportType
        }
        exportExcelData(
          'cveRepair/export-overdue-warning-info',
          options,
          this.$t('cve.overdueAlertReport')
        )
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty')
        })
      }
    },
    downloadAlarm () {
      if (this.overdueAlarmTableData.length) {
        const options = {
          seriesTime: formatSeriesTime(this.formInline.year),
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          branchesName: this.formInline.version,
          ignoreTime: [],
          organization: this.formInline.community,
          state: this.overdueAlarmType
        }
        exportExcelData(
          'cveRepair/export-overdue-alarm-info',
          options,
          this.$t('cve.overdueAlarmReport')
        )
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty')
        })
      }
    },
    searchAlarmData () {
      this.overdueAlarmPagination.currentPage = 1
      this.getOverdueAlarmData()
    },
    overDueAlarmCurrentChange (page) {
      this.overdueAlarmPagination.currentPage = page
      this.getOverdueAlarmData()
    },
    overDueAlarmSizeChange (size) {
      this.overdueAlarmPagination.pageSize = size
      this.overdueAlarmPagination.currentPage = 1
      this.getOverdueAlarmData()
    },
    getOverdueAlarmData () {
      this.alarmLoading = true
      axios({
        method: 'post',
        url: `${vulnerabilityView}/cve-repair/get-overdue-info/1`,
        data: {
          seriesTime: formatSeriesTime(this.formInline.year),
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          branchesName: this.formInline.version,
          ignoreTime: [],
          organization: this.formInline.community,
          pageNum: this.overdueAlarmPagination.currentPage,
          pageSize: this.overdueAlarmPagination.pageSize,
          ...this.queryList.overdueAlarmReport,
          state: this.overdueAlarmType || this.queryList.overdueAlarmReport.state,
          issueCreatedTime: formatQueryTime(this.alarmIssueCreatedTime),
          issuePlanClosedTime: formatQueryTime(this.alarmIssuePlanClosedTime)
        },
        headers: { hide: true }
      })
        .then(res => {
          if (res.code === 200) {
            this.overdueAlarmTableData = res.result.alarm.map(item => {
              item.cveNumUrl = `${baseCveUrl}${item.cveNum}`
              return { ...item }
            })
            this.overdueTypeList = this.formatTypes(res.result.allstate)
            this.overdueAlarmPagination.total = res.result.alarmSize
          } else {
            this.overdueAlarmTableData = []
            this.overdueAlarmPagination.total = 0
            this.$message.error(res.message)
          }
          this.alarmLoading = false
        })
        .catch(() => {
          this.overdueAlarmTableData = []
          this.overdueAlarmPagination.total = 0
          this.alarmLoading = false
        })
    },
    searchWarningData () {
      this.overDueWarningPagination.currentPage = 1
      this.getOverdueWarningData()
    },
    overDueDetailCurrentChange (page) {
      this.overDueWarningPagination.currentPage = page
      this.getOverdueWarningData()
    },
    overDueDetailSizeChange (size) {
      this.overDueWarningPagination.pageSize = size
      this.overDueWarningPagination.currentPage = 1
      this.getOverdueWarningData()
    },
    getOverdueWarningData () {
      this.warningLoading = true
      axios({
        method: 'post',
        url: `${vulnerabilityView}/cve-repair/get-overdue-info/0`,
        data: {
          seriesTime: formatSeriesTime(this.formInline.year),
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          branchesName: this.formInline.version,
          ignoreTime: [],
          organization: this.formInline.community,
          pageNum: this.overDueWarningPagination.currentPage,
          pageSize: this.overDueWarningPagination.pageSize,
          ...this.queryList.overdueAlertReport,
          state: this.overdueReportType || this.queryList.overdueAlertReport.state,
          issueCreatedTime: formatQueryTime(this.warningIssueCreatedTime),
          issuePlanClosedTime: formatQueryTime(this.warningIssuePlanClosedTime)
        },
        headers: { hide: true }
      })
        .then(res => {
          if (res.code === 200) {
            this.overdueWarningTableData = res.result.warning.map(item => {
              item.cveNumUrl = `${baseCveUrl}${item.cveNum}`
              return { ...item }
            })
            this.overdueTypeList = this.formatTypes(res.result.allstate)
            this.overDueWarningPagination.total = res.result.warningSize
          } else {
            this.overdueWarningTableData = []
            this.overDueWarningPagination.total = 0
            this.$message.error(res.message)
          }
          this.warningLoading = false
        })
        .catch(() => {
          this.overdueWarningTableData = []
          this.overDueWarningPagination.total = 0
          this.warningLoading = false
        })
    },
    getOverdueData () {
      this.termLoading = true
      axios({
        method: 'post',
        url: `${vulnerabilityView}/cve-repair/not-overdue-info`,
        data: {
          seriesTime: formatSeriesTime(this.formInline.year),
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          branchesName: this.formInline.version,
          ignoreTime: [],
          organization: this.formInline.community,
          state: this.overdueType
        },
        headers: { hide: true }
      })
        .then(res => {
          if (res.code === 200) {
            this.typeList = this.formatTypes(res.result.allstate)
            this.termTableData = res.result.list
          } else {
            this.termTableData = []
            this.$message.error(res.message)
          }
          this.termLoading = false
        })
        .catch(() => {
          this.termLoading = false
          this.termTableData = []
        })
    },
    formatTypes (list) {
      return list && list.length
        ? list.map(item => {
          return {
            value: item,
            label:
                this.$t('cve.' + item) === 'cve.' + item
                  ? item
                  : this.$t('cve.' + item)
          }
        })
        : []
    },
    initData () {
      const keys = Object.keys(this.changeSubScreen)
      keys.forEach(key => {
        this.changeSubScreen[key] = true
      })
      this.tabChange()
      this.changeScreen = false
      this.overdueType = ''
      this.overdueReportType = ''
    },
    resetData () {
      this.termTableData = []
      this.overdueWarningTableData = []
      this.overdueAlarmTableData = []
    },
    tabChange () {
      if (!this.formInline.community) {
        this.resetData()
        return
      }
      const activeName = this.activeName
      this.$refs.table && this.$refs.table.initOptions()
      const str = activeName === 'overdueStatistics' ? '' : JSON.stringify(this.queryList[activeName])
      if (!this.changeSubScreen[this.activeName] && str === '{}') {
        return
      }
      if (activeName === 'overdueStatistics') {
        this.getOverdueData()
      } else if (activeName === 'overdueAlertReport') {
        this.queryList.overdueAlertReport = {}
        this.searchWarningData()
      } else if (activeName === 'overdueAlarmReport') {
        this.queryList.overdueAlarmReport = {}
        this.searchAlarmData()
      }
      this.changeSubScreen[activeName] = false
    },
    formatQuryList (dataList, colums) {
      const keys = Object.keys(dataList)
      if (keys && keys.length) {
        keys.forEach(key => {
          const item = colums.find(col => col.prop === key)
          if (item) {
            item.filters = this.formatOption(dataList[key])
          }
        })
      }
      return colums
    },
    formatOption (data) {
      let res = []
      if (data && data.length) {
        data.forEach(d => {
          if (d || d === 0) {
            res.push({ label: d, value: d })
          }
        })
      }
      return res
    },
    overDueFilter ({ name, data }, type) {
      if (name === 'state') {
        this.queryList[type][name] = data[0].value
      } else {
        this.queryList[type][name] = data.map(item => item.value)
      }
      if (type === 'overdueAlarmReport') {
        this.searchAlarmData()
      } else {
        this.searchWarningData()
      }
    },
    downloadMonthExcel (data) {
      const date = data.row['year_month']
      if (!date) {
        this.$message.error('请选择月份！')
        return
      }
      axios({
        method: 'post',
        url: `${vulnerabilityView}/excel/v1/cveRepair/exportNoOverdueDetails`,
        data: {
          seriesTime: [
            {
              startTime: date,
              endTime: addMonth(date)
            }
          ],
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          branchesName: this.formInline.version,
          ignoreTime: [],
          organization: this.formInline.community,
          state: this.overdueType
        },
        responseType: 'blob'
      }).then(res => {
        if (res) {
          downloadFile(res, `${date}未超期数据统计`)
        } else {
          this.$message.error(res.message)
        }
      })
    },
    overDueSelection (data, type) {
      this.overDueSelectionData[type] = [...data]
    },
    openDialog (type, subType) {
      if (
        !this.overDueSelectionData[type] ||
        !this.overDueSelectionData[type].length
      ) {
        this.$message.warning('请选择数据！')
        return
      }
      this.repairStartTimeInfo = {}
      this.repairStartTimeType = {
        type,
        subType
      }
      this.showDialog = true
    },
    submitSuccess (params) {
      const type = this.repairStartTimeType.type
      const subType = this.repairStartTimeType.subType
      this.overDueSelectionData[type] = []
      if (subType === 'startTime') {
        this.searchWarningData()
        this.searchAlarmData()
      } else {
        if (type === 'warning') {
          this.searchWarningData()
        } else {
          this.searchAlarmData()
        }
      }
      this.showDialog = false
    }
  },
  watch: {
    formInline: {
      handler: function () {
        if (this.active === 'term') {
          this.initData()
        } else {
          this.changeScreen = true
        }
      },
      deep: true
    },
    active: function (newVal) {
      if (newVal === 'term') {
        if (this.changeScreen) {
          this.initData()
        }
      }
    },
    '$i18n.locale': function () {
      this.initData()
    }
  }
}
</script>
<style lang="less" scoped>
.el-radio-group {
  margin-left: 70px;
}
</style>
