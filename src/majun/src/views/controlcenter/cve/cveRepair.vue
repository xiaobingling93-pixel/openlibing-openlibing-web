<template>
  <div>
    <el-tabs tab-position="top" type="card" v-model="activeTabName" @tab-click="tabChange">
      <el-tab-pane
        v-if="!canHandle('loophole_repair_detail:query')"
        :label="$t('cve.repairDetails')"
        name="repairDetails"
      >
        <div class="tabContent">
          <div class="tableTop cus-tableTop">
            <div class="title">
              <div class="icons">
                <span class="blue"></span>
                <span class="black"></span>
              </div>
              {{ $t('cve.repairDetails') }}
            </div>
            <div
              class="m-queryList"
              :style="getLanguage === 'enUS' ? { height: '125px' } : { height: '90px' }"
            >
              <div class="form-list">
                <el-form label-width="auto" inline>
                  <el-form-item :label="$t('CVETable.rpmPublicTime')" class="formQueryItem">
                    <el-date-picker
                      v-model="rpmPublicTimeScope"
                      type="daterange"
                      value-format="yyyy-MM-dd"
                      format="yyyy-MM-dd"
                      :range-separator="$t('cve.to')"
                      :start-placeholder="$t('daily.start')"
                      :end-placeholder="$t('daily.end')"
                      @change="searchRepairDetail"
                    >
                    </el-date-picker>
                  </el-form-item>
                  <el-form-item :label="$t('cve.issueCreateMonth')" class="formQueryItem">
                    <el-date-picker
                      v-model="cveMonth"
                      @change="getCVEData()"
                      value-format="yyyy-MM"
                      type="month"
                      :picker-options="dateOptions"
                      :placeholder="$t('cve.monthTip')"
                    >
                    </el-date-picker>
                  </el-form-item>
                  <el-form-item :label="$t('CVETable.planClosedTime')" class="formQueryItem">
                    <el-date-picker
                      v-model="issuePlanClosedTime"
                      type="daterange"
                      value-format="yyyy-MM-dd"
                      format="yyyy-MM-dd"
                      :range-separator="$t('cve.to')"
                      :start-placeholder="$t('daily.start')"
                      :end-placeholder="$t('daily.end')"
                      @change="searchRepairDetail"
                    >
                    </el-date-picker>
                  </el-form-item>
                </el-form>
              </div>
              <div class="btn-list">
                <div class="topBtns">
                  <el-button
                    type="info"
                    @click="openDialog(null)"
                    v-if="!canHandle('loophole_repair_detail:update')"
                  >
                    {{ $t('cve.setting') }}
                  </el-button>
                  <el-button
                    type="info"
                    @click="openRemarkDialog('startTime')"
                    v-if="!canHandle('loophole_repair_detail:overdueStartTime')"
                  >
                    {{ $t('CVETable.repairStartTime') }}
                  </el-button>
                  <el-button
                    type="primary"
                    @click="openRemarkDialog('remark')"
                    v-if="!canHandle('loophole_repair_detail:overdueRemark')"
                  >
                    {{ $t('CVETable.overdueRemark') }}
                  </el-button>
                  <el-button
                    v-if="!canHandle('loophole_repair_detail:download')"
                    type="primary"
                    @click="downloadCVE"
                    :loading="downLoading"
                  >
                    {{ $t('common.exportRuleSet') }}
                  </el-button>
                </div>
              </div>
            </div>
          </div>
          <my-table
            v-loading="cveRepairDetailLoading"
            :dataList="cveRepairDetailData"
            @filter="softwareFilter"
            :columns="cveRepairDetailColumns"
            border
            @sizeChange="repairDetailSizeChange"
            @pageChange="repairDetailCurrentChange"
            :pagination="repairDetailPagination"
            @selectionChange="repairDetailSelectionChange"
            @sort="repairSort"
            @getOptions="getTableOptions"
            :options="{
              community: formInline.community,
              queryType: 'repair'
            }"
            ref="table"
          />
        </div>
      </el-tab-pane>
      <el-tab-pane
        v-if="!canHandle('slo_achievement_rate:query')"
        :label="$t('cve.sloAchievingRate')"
        name="sloAchievingRate"
      >
        <div class="tabContent">
          <div class="tabTopPart">
            <div class="tableTop">
              <div class="title">
                <div class="icons">
                  <span class="blue"></span>
                  <span class="black"></span>
                </div>
                {{ $t('CVETable.achievingRateList') }}
              </div>
              <div class="iconBtns">
                <div
                  v-if="!canHandle('software_achievement_rate:query')"
                  :class="{ activeTab: activeName === 'slo' }"
                  class="iconBtn"
                  @click="subTabChange('slo')"
                >
                  {{ $t('cve.sloAchievingRateTop20') }}
                </div>
                <div
                  :class="{ activeTab: activeName === 'sig' }"
                  v-if="!canHandle('sig_achievement_rate:query')"
                  @click="subTabChange('sig')"
                  class="iconBtn"
                >
                  {{ $t('cve.statisticsSIG') }}
                </div>
              </div>
              <div class="queryList">
                <el-form label-width="auto" :model="repairForm">
                  <el-form-item :label="$t('cve.status')">
                    <el-select
                      filterable
                      @change="
                        () => {
                          getSLOData()
                        }
                      "
                      v-model="repairForm.type"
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
                    v-if="
                      (activeName === 'slo' && !canHandle('software_achievement_rate:download')) ||
                        (activeName === 'sig' && !canHandle('sig_achievement_rate:download'))
                    "
                    type="primary"
                    @click="downloadTop20"
                  >
                    {{ $t('common.exportRuleSet') }}
                  </el-button>
                </div>
              </div>
            </div>
            <my-table
              v-loading="top20Loading"
              v-show="activeName === 'slo'"
              @sort="sortSLO"
              :dataList="top20DataList"
              :columns="top20Columns"
              :pagination="TopSLOPagination"
              @sizeChange="TopSizeChange"
              @pageChange="TopCurrentChange"
            />
            <my-table
              v-loading="SIGLoading"
              v-show="activeName === 'sig'"
              @sort="sortSIG"
              :dataList="SIGDataList"
              :columns="SIGColumns"
              :pagination="SIGPagination"
              @sizeChange="SIGSizeChange"
              @pageChange="SIGCurrentChange"
            />
          </div>
          <div class="tabCenterPart" v-if="!canHandle('slo_achievement_rate:query')">
            <div class="tableTop">
              <div class="title">
                <div class="icons">
                  <span class="blue"></span>
                  <span class="black"></span>
                </div>
                {{ $t('cve.sloAchievingRateAll') }}
              </div>
              <div class="queryList">
                <el-form label-width="auto" :model="repairForm">
                  <el-form-item :label="$t('cve.status')">
                    <el-select
                      filterable
                      @change="getSLOData"
                      v-model="repairForm.type"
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
                    v-if="!canHandle('slo_achievement_rate:download')"
                    type="primary"
                    @click="downloadSLO"
                  >
                    {{ $t('common.exportRuleSet') }}
                  </el-button>
                </div>
              </div>
            </div>
            <my-table
              v-loading="sloLoading"
              :dataList="sloTableData"
              :columns="sloRateColumns"
              :showPagination="false"
            />
          </div>
          <div class="tabBottomPart">
            <div class="tableTop">
              <div class="title">
                <div class="icons">
                  <span class="blue"></span>
                  <span class="black"></span>
                </div>
                {{ $t('cve.averageVulnerabilityRepairTime') }}
              </div>
              <div class="iconBtns">
                <div
                  :class="{ activeTab: appoint === 'monthly' }"
                  class="iconBtn"
                  @click="getSLOALL('monthly')"
                >
                  {{ $t('cve.monthly') }}
                </div>
                <div
                  :class="{ activeTab: appoint === 'whole' }"
                  @click="getSLOALL('whole')"
                  class="iconBtn"
                >
                  {{ $t('cve.whole') }}
                </div>
              </div>
              <div class="queryList">
                <el-form label-width="auto" :model="repairForm">
                  <el-form-item :label="$t('cve.status')">
                    <el-select
                      filterable
                      @change="getSLOData"
                      v-model="repairForm.type"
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
              </div>
            </div>
            <my-chart
              v-loading="sloLoading"
              height="450px"
              width="100%"
              style="height: 450px"
              chartId="SLO"
              :option="SLOOption"
            />
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane
        v-if="!canHandle('loophole_repair_status:query')"
        :label="$t('cve.monthlyVulnerabilityStatus')"
        name="monthlyVulnerabilityStatus"
      >
        <div class="tabContent lineAndPie">
          <div class="line">
            <div class="tableTop">
              <div class="title">
                <div class="icons">
                  <span class="blue"></span>
                  <span class="black"></span>
                </div>
                {{ $t('cve.monthlyVulnerabilityStatus') }}
              </div>
              <div class="queryList">
                <el-form label-width="auto">
                  <el-form-item :label="$t('cve.vulnerabilityMonth')">
                    <el-date-picker
                      v-model="statusMonth"
                      @change="getCVEStatus"
                      value-format="yyyy-MM"
                      type="month"
                      :picker-options="dateOptions"
                      :placeholder="$t('cve.monthTip')"
                    >
                    </el-date-picker>
                  </el-form-item>
                </el-form>
              </div>
            </div>
            <my-chart
              v-loading="cveStateLoading"
              chartId="cve-status"
              height="400px"
              width="100%"
              :option="cveStatusOption"
              @echartsClick="cveStatusEchartsClick"
            />
          </div>
          <div class="pie">
            <div class="tableTop">
              <div class="title">
                <div class="icons">
                  <span class="blue"></span>
                  <span class="black"></span>
                </div>
                {{ $t('cve.VulnerabilityStatusPercentage') }}
              </div>
              <span class="tipTxt" v-show="statusCurrentDate">
                {{ $t('CVETable.date') }}： {{ statusCurrentDate }}
              </span>
            </div>
            <my-chart
              chartId="cve-status-pie"
              height="400px"
              width="100%"
              :option="cveStatusPieOption"
            />
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane
        v-if="!canHandle('unpublished_cve_report:query')"
        :label="$t('cve.cvePendingReport')"
        name="cvePendingReport"
      >
        <cve-pending-report
          :contentWidth="contentWidth"
          :formInline="formInline"
          :active="active"
          :sub-active="activeTabName"
        />
      </el-tab-pane>
      <el-tab-pane
        v-if="!canHandle('duplicate_single_report:query')"
        :label="$t('cve.duplicateReport')"
        name="duplicateReport"
      >
        <cve-duplicate-report
          :contentWidth="contentWidth"
          :formInline="formInline"
          :active="active"
          :sub-active="activeTabName"
          :duplicateReportState="duplicateReportState"
          @setAbnormalReason="openDialog"
        />
      </el-tab-pane>
      <el-tab-pane :label="$t('cve.term')" name="term">
        <cve-term :formInline="formInline" :active="activeTabName" />
      </el-tab-pane>
    </el-tabs>
    <my-dialog
      :showDialog="showDialog"
      :showConfirm="false"
      :showCancel="false"
      :title="$t('cve.setting')"
      width="70%"
      @cancelClick="showDialog = false"
      @close="showDialog = false"
    >
      <el-form :model="abnormalInfo" label-width="100px" :rules="ruleList" ref="abnormalInfoForm">
        <el-form-item :label="$t('cve.abnormalReason')" prop="reason">
          <el-input v-model="abnormalInfo.reason" placeholder="" type="textarea"></el-input>
        </el-form-item>
      </el-form>
      <div class="dialogBtns">
        <el-button type="primary" class="txt-btn" @click="saveInfo">{{
          $t('CVETable.save')
        }}</el-button>
        <el-button type="info" class="txt-btn" @click="showDialog = false">{{
          $t('platformRelease.cancel')
        }}</el-button>
      </div>
    </my-dialog>
    <my-dialog
      v-if="showRemarkDialog"
      :showDialog="showRemarkDialog"
      :showConfirm="false"
      :showCancel="false"
      :title="
        repairStartTimeType === 'startTime'
          ? $t('CVETable.repairStartTime')
          : $t('CVETable.overdueRemarkSetting')
      "
      width="70%"
      append-to-body
      @cancelClick="showRemarkDialog = false"
      @close="showRemarkDialog = false"
    >
      <start-time-and-remark
        :dataList="repairDetailSelection"
        :type="repairStartTimeType"
        :community="formInline.community"
        :urls="{
          startTime: '/cve-repair/maintenance-cve-repair-start-time',
          remark: '/cve-repair/maintenance-overdue-remark'
        }"
        @submitSuccess="submitSuccess"
        @cancle="showRemarkDialog = false"
      >
      </start-time-and-remark>
    </my-dialog>
  </div>
</template>
<script>
import myTable from '@/majun/src/components/myTable.vue'
import myDialog from '@/majun/src/components/myDialog.vue'
import myChart from '@/majun/src/components/echart.vue'
import {
  CVE_REPAIR_DETAIL_COLUMNS,
  SLO_RATE_COLUMNS,
  TOP20_COLUMNS,
  SIG_COLUMNS,
  OPERATION_TYPE,
  formatQueryTime,
  formatSeriesTime,
  CVE_LEVEL_COLORS,
  baseCveUrl
} from './columns.js'
import axios from '@/majun/src/api/interceptor.ts'
import { formatTime } from '@/majun/src/filters/filters.js'
import { generateOption, generatePieOption } from './echartOption.ts'
import { exportExcel } from '@/majun/src/utils/xlsx.js'
import { mapGetters } from 'pinia'
import cvePendingReport from './cvePendingReport.vue'
import cveDuplicateReport from './cveDuplicateReport.vue'
import cveTerm from './cveTerm.vue'
import { vulnerabilityView } from '@/majun/src/api/apiConfig'
import { filterData, downloadFile, exportExcelData } from './exportMethods'
import startTimeAndRemark from './components/startTimeAndRemark.vue'
import { CSV_RULE } from '@/majun/src/utils/until.js'

function paginationSetting() {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'total, sizes, prev, pager, next, jumper',
    total: 0
  }
}

const repairForm = {
  type: '',
  timeRange: '',
  ignoreTime: []
}

const changeSubScreen = {
  repairDetails: true,
  sloAchievingRate: true,
  monthlyVulnerabilityStatus: true
}

const rules = {
  reason: [{ required: true, message: '必填', trigger: 'blur' }, CSV_RULE]
}

const baseConfig = {
  typeList: [],
  formatTime,
  statusMonth: '',
  softwares: [],
  filterWares: [],
  cveLevels: [],
  cveDataFilters: {},
  cveStatusData: [],
  activeTabName: 'repairDetails'
}

export default {
  // 为了提升效率，当active='repair'时才去发请求获取数据(发请求前判断repair是否等于repair)
  props: ['formInline', 'active', 'contentWidth'],
  components: {
    myTable,
    myChart,
    myDialog,
    cvePendingReport,
    cveDuplicateReport,
    startTimeAndRemark,
    cveTerm
  },
  data() {
    return {
      SIGDataList: [],
      TopSLOPagination: paginationSetting(),
      SIGPagination: paginationSetting(),
      activeName: 'slo',
      SIGColumns: SIG_COLUMNS,
      appoint: 'monthly',
      cveMonth: '',
      rpmPublicTimeScope: [],
      cveRepairDetailData: [],
      cveRepairDetailColumns: CVE_REPAIR_DETAIL_COLUMNS,
      repairDetailPagination: paginationSetting(),
      sloTableData: [],
      sloRateColumns: SLO_RATE_COLUMNS,
      SLOOption: null,
      cveStatusOption: null,
      cveStatusPieOption: null,
      top20Columns: TOP20_COLUMNS,
      top20DataList: [],
      dateOptions: {},
      changeScreen: true,
      repairForm: repairForm,
      ...baseConfig,
      changeSubScreen: changeSubScreen,
      repairDetailSelection: [],
      showDialog: false,
      abnormalInfo: { reason: '' },
      ruleList: rules,
      issuePlanClosedTime: [],
      downLoading: false,
      duplicateAbnormal: {},
      duplicateReportState: false,
      statusDict: [],
      showRemarkDialog: false,
      repairStartTimeType: '',
      cveRepairDetailLoading: false,
      top20Loading: false,
      SIGLoading: false,
      sloLoading: false,
      cveStateLoading: false,
      statusCurrentDate: ''
    }
  },
  mounted() {
    this.dateOptions = {
      disabledDate: now =>
        new Date(this.formInline.year[0]) >= new Date(now) ||
        new Date(now) >= new Date(this.formInline.year[1])
    }
  },
  watch: {
    formInline: {
      handler: function() {
        if (this.active === 'repair') {
          this.initData()
        } else {
          this.changeScreen = true
        }
      },
      deep: true
    },
    active: function(newVal) {
      if (newVal === 'repair') {
        if (this.changeScreen) {
          this.initData()
        }
      }
    },
    '$i18n.locale': function() {
      this.initData()
    }
  },
  computed: {
    ...mapGetters(['getUser', 'getLanguage'])
  },
  methods: {
    TopCurrentChange(page) {
      this.TopSLOPagination.currentPage = page
      this.getTop20()
    },
    TopSizeChange(size) {
      this.TopSLOPagination.pageSize = size
      this.TopSLOPagination.currentPage = 1
      this.getTop20()
    },
    SIGSizeChange(size) {
      this.SIGPagination.pageSize = size
      this.SIGPagination.currentPage = 1
      this.getSIGGroup()
    },
    SIGCurrentChange(page) {
      this.SIGPagination.currentPage = page
      this.getSIGGroup()
    },
    sortSIG({ order }) {
      this.getSIGGroup(order === 'ascending' ? 'sig' : '')
    },
    sortSLO({ order }) {
      this.getTop20(order === 'ascending' ? 'slo' : '')
    },
    getSIGGroup(sort) {
      this.SIGLoading = true
      axios({
        url: `${vulnerabilityView}/cve-repair/slo-info/sig`,
        method: 'post',
        data: {
          organization: this.formInline.community,
          branchesName: this.formatTime.version,
          seriesTime: formatSeriesTime(this.formInline.year),
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          sort,
          state: this.repairForm.type,
          pageNum: this.SIGPagination.currentPage,
          pageSize: this.SIGPagination.pageSize
        },
        headers: { hide: true }
      })
        .then(res => {
          if (res.code === 200) {
            this.SIGDataList = res.result.list
            this.SIGPagination.total = res.result.size
          } else {
            this.SIGDataList = []
            this.SIGPagination.total = 0
            this.$message.error(res.message)
          }
          this.SIGLoading = false
        })
        .catch(() => {
          this.SIGLoading = false
          this.SIGDataList = []
          this.SIGPagination.total = 0
        })
    },
    arrayRemoveItem(array, item) {
      array.splice(
        array.findIndex(i => i === item),
        1
      )
    },
    softwareFilter({ name, data }) {
      this.cveDataFilters[name] = data.map(item => item.value)
      this.repairDetailPagination.currentPage = 1
      this.getCVEData()
    },
    getSoftware() {
      const columns = CVE_REPAIR_DETAIL_COLUMNS
      axios({
        url: `${vulnerabilityView}/cve-repair/get-software`,
        method: 'post',
        data: {
          organization: this.formInline.community
        },
        headers: { hide: true }
      })
        .then(res => {
          if (res.code === 200) {
            if (Array.isArray(res.result.data)) {
              this.softwares = res.result.data.map((item, index) => {
                return { label: item, value: `software-${index}` }
              })
            }
            columns[1].filters = this.softwares
            columns[1].name = 'software'
            this.cveRepairDetailColumns = columns
          } else {
            this.cveRepairDetailColumns = CVE_REPAIR_DETAIL_COLUMNS
            this.$message.error(res.message)
          }
        })
        .catch(() => {
          this.cveRepairDetailColumns = CVE_REPAIR_DETAIL_COLUMNS
        })
    },
    downloadTop20() {
      let url
      let fileName
      const options = {
        seriesTime: formatSeriesTime(this.formInline.year),
        repositoryType: this.formInline.repository,
        personLabel: this.formInline.maintenance,
        branchesName: this.formInline.version,
        ignoreTime: this.repairForm.ignoreTime,
        organization: this.formInline.community,
        state: this.repairForm.type
      }
      if (this.activeName === 'slo' && this.sloTableData && this.sloTableData.length) {
        url = 'cveRepair/export-slo-info-top'
        fileName = this.$t('cve.sloAchievingRateTop20Fille')
      } else if (this.activeName === 'sig' && this.SIGDataList && this.SIGDataList.length) {
        url = 'cveRepair/export-slo-info-sig'
        fileName = this.$t('cve.statisticsSIG')
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty')
        })
        return false
      }
      exportExcelData(url, options, fileName)
      return true
    },
    getTop20(sort) {
      this.top20Loading = true
      axios({
        method: 'post',
        url: `${vulnerabilityView}/cve-repair/slo-info/top`,
        data: {
          seriesTime: formatSeriesTime(this.formInline.year),
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          branchesName: this.formInline.version,
          ignoreTime: this.repairForm.ignoreTime,
          organization: this.formInline.community,
          state: this.repairForm.type,
          pageNum: this.TopSLOPagination.currentPage,
          pageSize: this.TopSLOPagination.pageSize,
          sort
        },
        headers: { hide: true }
      })
        .then(res => {
          if (res.code === 200) {
            this.top20DataList = res.result.list
            this.TopSLOPagination.total = res.result.size
          } else {
            this.top20DataList = []
            this.TopSLOPagination.total = 0
            this.$message.error(res.message)
          }
          this.top20Loading = false
        })
        .catch(() => {
          this.top20Loading = false
          this.top20DataList = []
          this.TopSLOPagination.total = 0
        })
    },
    downloadCVE() {
      const header = {}
      if (this.cveRepairDetailData.length) {
        this.downLoading = true
        const options = {
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          organization: this.formInline.community,
          branchesName: this.formInline.version,
          seriesTime: formatSeriesTime(this.formInline.year),
          pageNum: 1,
          pageSize: this.repairDetailPagination.total,
          queryType: 'repair',
          yearMonth: this.cveMonth,
          affectedSoftware: this.filterWares,
          level: this.cveLevels,
          isSlo: [],
          ...this.cveDataFilters,
          issuePlanClosedTime: formatQueryTime(this.issuePlanClosedTime)
        }
        exportExcelData('cveRepair/export-cve-repair-data', options, '漏洞修复详情报表').then(
          res => {
            if (res) {
              this.downLoading = false
            } else {
              this.$message.error(res.message)
            }
          }
        )
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty')
        })
      }
    },
    downloadSLO() {
      axios({
        method: 'post',
        url: `${vulnerabilityView}/excel/v1/cveRepair/exportSlo`,
        data: {
          seriesTime: formatSeriesTime(this.formInline.year),
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          branchesName: this.formInline.version,
          organization: this.formInline.community
        },
        responseType: 'blob'
      }).then(res => {
        if (res) {
          downloadFile(res, `SLO-${this.formInline.year[0]}_${this.formInline.year[1]}`)
        } else {
          this.$message.error(res.message)
        }
      })
    },
    initData() {
      const keys = Object.keys(this.changeSubScreen)
      keys.forEach(key => {
        this.changeSubScreen[key] = true
      })
      this.repairForm.type = ''
      this.tabChange()
      this.changeScreen = false
    },
    resetData() {
      this.cveRepairDetailData = []
      this.sloTableData = []
      this.top20DataList = []
      this.SIGDataList = []
      this.cveStatusData = []
    },
    tabChange(activeName) {
      if (!this.formInline.community) {
        this.resetData()
        return
      }
      if (!this.changeSubScreen[this.activeTabName]) {
        return
      }
      if (this.activeTabName === 'repairDetails') {
        this.repairDetailPagination.currentPage = 1
        this.cveDataFilters = {}
        this.getCVEData()
      } else if (this.activeTabName === 'sloAchievingRate') {
        this.getSLOData()
      } else if (this.activeTabName === 'monthlyVulnerabilityStatus') {
        this.getCVEStatus()
      }
      this.changeSubScreen[this.activeTabName] = false
    },
    subTabChange(type) {
      if (type === 'sig') {
        this.getSIGGroup()
      } else {
        this.getTop20()
      }
      this.activeName = type || 'slo'
    },
    repairSort({ order }) {
      this.getCVEData(order === 'ascending' ? 'createdTime' : '')
    },
    getCVEData(sort) {
      this.cveRepairDetailLoading = true
      axios({
        method: 'post',
        url: `${vulnerabilityView}/cve-repair/details`,
        data: {
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          branchesName: this.formInline.version,
          seriesTime: formatSeriesTime(this.formInline.year),
          pageNum: this.repairDetailPagination.currentPage,
          pageSize: this.repairDetailPagination.pageSize,
          queryType: 'repair',
          organization: this.formInline.community,
          yearMonth: this.cveMonth,
          rpmPublicTimeScope: formatQueryTime(this.rpmPublicTimeScope),
          sort: sort && sort.split('-').length ? sort : '',
          affectedSoftware: this.filterWares,
          level: this.cveLevels,
          isSlo: [],
          ...this.cveDataFilters,
          issuePlanClosedTime: formatQueryTime(this.issuePlanClosedTime)
        },
        headers: { hide: true }
      })
        .then(res => {
          if (res.code === 200) {
            this.cveRepairDetailData = res.result.list
            this.repairDetailPagination.total = res.result.size
            this.cveRepairDetailData.forEach(item => {
              item.colorClass = item.cveLevel ? CVE_LEVEL_COLORS[item.cveLevel] : ''
              item.timeOutFlag = item.timeOutFlag ? this.$t('CVETable.yes') : this.$t('CVETable.no')
              item.isSlo = item.isSlo ? this.$t('CVETable.yes') : this.$t('CVETable.no')
              item.cveLevel = item.cveLevel ? this.$t(`CVETable.${item.cveLevel}`) : ''
              item.cveNumUrl = `${baseCveUrl}${item.cveNum}`
              item.affectedBranchesRepairs = this.arrayToString(item.affectedBranchesRepair)
              item.affectedBranchesOpens = this.arrayToString(item.affectedBranchesOpen)
              item.affectedBranchesUnRepairs = this.arrayToString(item.affectedBranchesUnRepair)
            })
          } else {
            this.cveRepairDetailData = []
            this.repairDetailPagination.total = 0
            this.$message.error(res.message)
          }
          this.cveRepairDetailLoading = false
        })
        .catch(() => {
          this.cveRepairDetailData = []
          this.cveRepairDetailLoading = false
          this.repairDetailPagination.total = 0
        })
    },
    arrayToString(arr) {
      let str = ''
      if (arr && arr.length) {
        str = arr.join(',')
      }
      return str
    },
    handleSLOData(data) {
      const [xAxis, series] = [
        [],
        [
          {
            name: this.$t('cve.averageVulnerabilityRepairTime9'),
            type: 'bar',
            data: []
          },
          {
            name: this.$t('cve.averageVulnerabilityRepairTime79'),
            type: 'bar',
            data: []
          },
          {
            name: this.$t('cve.averageVulnerabilityRepairTime7'),
            type: 'bar',
            data: []
          },
          {
            name: this.$t('cve.averageVulnerabilityRepairTimeAll'),
            type: 'bar',
            data: []
          }
        ]
      ]
      const seriesDict = {
        gteNineAvgRepairTime: 0,
        gteSevenAvgRepairTime: 1,
        ltSevenAvgRepairTime: 2,
        avgRepairTime: 3
      }
      const keys = Object.keys(seriesDict)
      for (const item of data) {
        xAxis.push(item.year_month)
        keys.forEach(i => {
          if (item[i]) {
            series[seriesDict[i]].data.push(item[i])
          } else {
            series[seriesDict[i]].data.push(0)
          }
        })
      }
      return { xAxis, series }
    },
    getSLOALL(appoint) {
      this.sloLoading = true
      this.appoint = appoint || 'monthly'
      axios({
        url: `${vulnerabilityView}/cve-repair/slo-info`,
        method: 'post',
        data: {
          seriesTime: formatSeriesTime(this.formInline.year),
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          branchesName: this.formInline.version,
          ignoreTime: this.repairForm.ignoreTime,
          state: this.repairForm.type,
          organization: this.formInline.community,
          appointFlag: appoint === 'whole' ? '1' : '0'
        },
        headers: { hide: true }
      })
        .then(res => {
          if (res.code === 200) {
            this.sloTableData = res.result.list
            this.typeList =
              res.result.allstate && res.result.allstate.length
                ? res.result.allstate.map(item => {
                    return {
                      value: item,
                      label:
                        this.$t('cve.' + item) === 'cve.' + item ? item : this.$t('cve.' + item)
                    }
                  })
                : []
            const { xAxis, series } = this.handleSLOData(res.result.list)
            this.SLOOption = generateOption(
              this.$t('cve.averageVulnerabilityRepairTime'),
              xAxis,
              series,
              true,
              false,
              ['#DF6979', '#F5D355', '#6CD7D8', '#6DCB80'],
              this.$t('cve.day')
            )
          } else {
            this.sloTableData = []
            this.$message.error(res.message)
          }
          this.sloLoading = false
        })
        .catch(() => {
          this.sloTableData = []
          this.sloLoading = false
        })
    },
    getSLOData() {
      this.getSLOALL()
      this.subTabChange()
    },
    getCVEStatus() {
      this.cveStateLoading = true
      const data = {
        seriesTime: formatSeriesTime(this.formInline.year),
        repositoryType: this.formInline.repository,
        personLabel: this.formInline.maintenance,
        state: this.repairForm.type,
        organization: this.formInline.community,
        branchesName: this.formInline.version
      }
      if (this.statusMonth) {
        data.yearMonth = this.statusMonth
      }
      axios({
        method: 'post',
        url: `${vulnerabilityView}/cve-repair/cve-state`,
        data,
        headers: { hide: true }
      })
        .then(res => {
          if (res.code === 200) {
            this.cveStatusData = res.result.list
            this.statusDict = res.result.allstate
            this.getCveStatusEchart(res.result.list)
          } else {
            this.cveStatusData = []
            this.$message.error(res.message)
          }
          this.cveStateLoading = false
        })
        .catch(() => {
          this.cveStatusData = []
          this.cveStateLoading = false
        })
    },
    getCveStatusEchart(list) {
      let series = []
      this.statusDict.forEach(item => {
        series.push({
          name: this.$t('cve.' + item) === 'cve.' + item ? item : this.$t('cve.' + item),
          data: [],
          type: 'line'
        })
      })
      const xAxis = list.map(item => item.day)
      for (let i = 0; i < xAxis.length; i++) {
        const dayInfo = list.find(item => {
          return item.day === xAxis[i]
        })
        if (dayInfo) {
          this.statusDict.forEach((item, index) => {
            if (dayInfo[item]) {
              series[index].data[i] = dayInfo[item]
            } else {
              series[index].data[i] = 0
            }
          })
        } else {
          series.forEach(item => {
            item.data[i] = 0
          })
        }
      }
      this.cveStatusOption = generateOption(
        this.$t('cve.monthlyVulnerabilityStatus'),
        xAxis,
        series,
        true,
        false,
        ['#41CF79', '#6CD7D8', '#3AA1FF', '#FCD132', '#DF6A7A'],
        this.$t('cve.acount')
      )
      this.cveStatusEchartsClick(xAxis[xAxis.length - 1])
    },
    cveStatusEchartsClick(params) {
      const data = this.cveStatusData.find(item => item.day === params)
      const statusDict = this.statusDict
      this.statusCurrentDate = data.day
      let res = []
      statusDict.forEach(key => {
        res.push({
          name: this.$t('cve.' + key) === 'cve.' + key ? key : this.$t('cve.' + key),
          value: data[key] || 0
        })
      })
      this.cveStatusPieOption = generatePieOption(
        null,
        res,
        true,
        true,
        ['#41CF79', '#6CD7D8', '#3AA1FF', '#FCD132', '#DF6A7A'],
        null,
        {
          bottom: 0,
          left: 'center'
        }
      )
    },
    searchRepairDetail() {
      this.repairDetailPagination.currentPage = 1
      this.getCVEData()
    },
    repairDetailSizeChange(size) {
      this.repairDetailPagination.pageSize = size
      this.repairDetailPagination.currentPage = 1
      this.getCVEData()
    },
    repairDetailCurrentChange(page) {
      this.repairDetailPagination.currentPage = page
      this.getCVEData()
    },
    repairDetailSelectionChange(val) {
      this.repairDetailSelection = val
    },
    openDialog(val) {
      if (val) {
        this.duplicateAbnormal = val
      } else {
        if (!this.repairDetailSelection.length) {
          this.$message.warning('请选择至少一条数据！')
          return
        }
      }
      if (this.$refs['abnormalInfoForm']) {
        this.$refs['abnormalInfoForm'].resetFields()
      }
      this.abnormalInfo.reason = ''
      this.showDialog = true
    },
    saveInfo() {
      this.$refs['abnormalInfoForm'].validate(valid => {
        if (valid) {
          const type =
            this.duplicateAbnormal.data && this.duplicateAbnormal.data.length
              ? this.duplicateAbnormal.type
              : 'repair'
          const cveIds =
            type === 'repair'
              ? this.repairDetailSelection.map(item => item.id)
              : this.duplicateAbnormal.data.map(item => item.id)
          const abnormalState = {
            duplicateReport: '重复单异常',
            repair: '修复异常'
          }
          axios({
            method: 'post',
            url: `${vulnerabilityView}/cve-repair/add-abnormal-state/${this.formInline.community}`,
            data: {
              cveIds,
              abnormalState: abnormalState[type],
              abnormalReason: this.abnormalInfo.reason
            },
            headers: { hide: true }
          })
            .then(res => {
              if (res.code && res.code === 200) {
                if (type === 'repair') {
                  this.repairDetailSelection = []
                  this.repairDetailPagination.currentPage = 1
                  this.getCVEData()
                  this.$emit('refresh')
                } else {
                  this.duplicateReportState = !this.duplicateReportState
                  this.duplicateAbnormal = {}
                }
                this.$message.success('已设置')
                this.showDialog = false
              } else {
                this.$message.error(res.message)
              }
            })
            .catch(error => {
              this.$message.error(error.message)
            })
        }
      })
    },
    openRemarkDialog(type) {
      if (!this.repairDetailSelection.length) {
        this.$message.warning('请选择至少一条数据！')
        return
      }
      this.showRemarkDialog = true
      this.repairStartTimeType = type
    },
    submitSuccess(params) {
      this.repairDetailSelection = []
      this.repairDetailPagination.currentPage = 1
      this.getCVEData()
      this.showRemarkDialog = false
    },
    getTableOptions(info, queryType) {
      if (info.prop === 'rpmPublicTime') {
        this.getOptions(info, queryType, {
          rpmPublicTimeScope: formatQueryTime(this.rpmPublicTimeScope)
        })
      } else {
        this.getOptions(info, queryType)
      }
    }
  }
}
</script>

<style lang="less" scoped>
.tabCenterPart {
  margin: 30px 0;
}
.lineAndPie.tabContent {
  display: flex;
  justify-content: space-between;
  .line {
    padding-right: 20px;
    width: calc(100% - 380px);
    border-right: 2px dashed #dee3ed;
  }
  .pie {
    padding-left: 20px;
    width: 380px;
    .tipTxt {
      font-size: 12px;
      color: #f06077;
    }
  }
}

.cus-tableTop {
  height: auto !important;
  align-items: flex-start !important;

  .m-queryList {
    .form-list {
      .el-form-item {
        margin-right: 5px;
      }
    }

    .btn-list {
      display: flex;
      justify-content: flex-end;
      margin: 10px 0;
    }
  }
}
</style>
