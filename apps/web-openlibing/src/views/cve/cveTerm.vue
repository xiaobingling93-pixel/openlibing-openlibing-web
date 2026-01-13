<template>
  <div class="tabContent">
    <el-radio-group v-model="activeName" @change="tabChange">
      <el-radio
        label="overdueStatistics"
        v-if="canHandle('overdue_statistics:query')"
        >{{ $t('cve.overdueStatistics') }}</el-radio
      >
      <el-radio
        label="overdueAlertReport"
        v-if="canHandle('overdue_alert_report:query')"
        >{{ $t('cve.overdueAlertReport') }}</el-radio
      >
      <el-radio
        label="overdueAlarmReport"
        v-if="canHandle('overdue_alarm_report:query')"
        >{{ $t('cve.overdueAlarmReport') }}</el-radio
      >
      <el-radio
        v-if="
          canHandle('cve_repair_rate:query') &&
          formInline?.community?.toLowerCase() === 'openeuler'
        "
        label="cveRepairRate"
      >
        {{ $t('cve.vulnerabilityRepairRate') }}
      </el-radio>
      <el-radio
        v-if="
          canHandle('branch_repair_rate:query') &&
          formInline?.community?.toLowerCase() === 'openeuler'
        "
        label="branchRepair"
      >
        {{ $t('cve.branchRepairStatistics') }}
      </el-radio>
      <el-radio
        v-if="
          canHandle('overdue_pending:query') &&
          formInline?.community?.toLowerCase() === 'openeuler'
        "
        label="suspendedReport"
      >
        {{ $t('cve.suspendedReport') }}
      </el-radio>
      <el-radio
        v-if="
          canHandle('overdue_count:query') &&
          formInline?.community?.toLowerCase() === 'openeuler'
        "
        label="overdueRepairStatistics"
      >
        {{ $t('cve.overdueRepairStatistics') }}
      </el-radio>
    </el-radio-group>
    <div v-show="activeName === 'overdueStatistics'" class="tableTop">
      <div class="queryList">
        <el-form label-width="auto" :model="queryList">
          <el-form-item :label="$t('cve.status')">
            <el-select
              filterable
              @change="getOverdueData"
              v-model="overdueType"
              clearable
              multiple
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
      <div class="setting-btns">
        <el-button
          v-if="canHandle('overdue_statistics:download')"
          text
          class="has-icon"
          :loading="downloadBtnLoading.term"
          @click="downloadTerm"
        >
          <span class="iconfont icon-daochu"></span>
          {{ $t('common.exportRuleSet') }}
        </el-button>
      </div>
    </div>
    <div v-show="activeName === 'cveRepairRate'" class="tableTop">
      <div class="queryList">
        <el-form label-width="auto" :model="queryList">
          <el-form-item :label="$t('home.sig')">
            <cve-sigs-pulldown-component
              ref="cveTermSigsPulldownComponent"
              @change="getRepairRateData"
            />
          </el-form-item>
        </el-form>
      </div>
      <div class="setting-btns">
        <el-button
          v-if="canHandle('cve_repair_rate:download')"
          text
          class="has-icon"
          :loading="downloadBtnLoading.rate"
          @click="downloadRepairRate"
        >
          <span class="iconfont icon-daochu"></span>
          {{ $t('common.exportRuleSet') }}
        </el-button>
      </div>
    </div>
    <div v-show="activeName === 'overdueAlertReport'" class="tableTop">
      <div class="queryList">
        <div class="topBtns">
          <el-button
            type="primary"
            :disabled="!overDueSelectionData.warning.length"
            @click="openDialog('warning', 'startTime')"
            v-if="canHandle('overdue_alert_report:overdueStartTime')"
          >
            {{ $t('CVETable.repairStartTime') }}
          </el-button>
          <el-button
            type="primary"
            :disabled="!overDueSelectionData.warning.length"
            @click="openDialog('warning', 'remark')"
            v-if="canHandle('overdue_alert_report:overdueRemark')"
          >
            {{ $t('CVETable.overdueRemark') }}
          </el-button>
        </div>
        <el-form label-width="auto" :model="queryList">
          <el-form-item :label="$t('CVETable.creationDate')">
            <el-date-picker
              v-model="warningIssueCreatedTime"
              type="daterange"
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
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
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
              :range-separator="$t('cve.to')"
              :start-placeholder="$t('daily.start')"
              :end-placeholder="$t('daily.end')"
              @change="searchWarningData"
            >
            </el-date-picker>
          </el-form-item>
          <el-form-item :label="$t('cve.status')" label-width="50px">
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
      </div>
      <div class="setting-btns">
        <el-button
          v-if="canHandle('overdue_alert_report:download')"
          text
          class="has-icon"
          :loading="downloadBtnLoading.warning"
          @click="downloadWarn"
        >
          <span class="iconfont icon-daochu"></span>
          {{ $t('common.exportRuleSet') }}
        </el-button>
      </div>
    </div>
    <div v-show="activeName === 'overdueAlarmReport'" class="tableTop">
      <div class="queryList">
        <div class="topBtns">
          <el-button
            type="primary"
            :disabled="!overDueSelectionData.alarm.length"
            @click="openDialog('alarm', 'startTime')"
            v-if="canHandle('overdue_alarm_report:overdueStartTime')"
          >
            {{ $t('CVETable.repairStartTime') }}
          </el-button>
          <el-button
            type="primary"
            :disabled="!overDueSelectionData.alarm.length"
            @click="openDialog('alarm', 'remark')"
            v-if="canHandle('overdue_alarm_report:overdueRemark')"
          >
            {{ $t('CVETable.overdueRemark') }}
          </el-button>
        </div>
        <el-form label-width="auto" :model="queryList">
          <el-form-item :label="$t('CVETable.creationDate')">
            <el-date-picker
              v-model="alarmIssueCreatedTime"
              type="daterange"
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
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
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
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
      </div>
      <div class="setting-btns">
        <el-button
          v-if="canHandle('overdue_alarm_report:download')"
          text
          class="has-icon"
          :loading="downloadBtnLoading.alarm"
          @click="downloadAlarm"
        >
          <span class="iconfont icon-daochu"></span>
          {{ $t('common.exportRuleSet') }}
        </el-button>
      </div>
    </div>

    <div
      class=""
      v-show="
        activeName === 'overdueStatistics' &&
        canHandle('overdue_statistics:query')
      "
    >
      <my-table
        v-loading="termLoading"
        :dataList="termTableData"
        :columns="termColumns"
        :showPagination="false"
        @downloadMonthExcel="downloadMonthExcel"
        class="overdue-table"
        height="calc(100vh - 435px)"
      />
    </div>
    <div
      class=""
      v-if="
        activeName === 'overdueAlertReport' &&
        canHandle('overdue_alert_report:query')
      "
    >
      <my-table
        v-loading="warningLoading"
        :dataList="overdueWarningTableData"
        :columns="overdueWarningColumns"
        @sizeChange="overDueDetailSizeChange"
        @pageChange="overDueDetailCurrentChange"
        :pagination="overDueWarningPagination"
        border
        @getOptions="(info, qType) => getOptions($refs.table, info, qType)"
        @filter="
          (val) => {
            overDueFilter(val, 'overdueAlertReport');
          }
        "
        @selectionChange="
          (val) => {
            overDueSelection(val, 'warning');
          }
        "
        :options="{
          community: formInline.community,
          queryType: 'overdueWarning',
        }"
        ref="table"
        class="alert-table"
        height="calc(100vh - 480px)"
      />
    </div>
    <div
      class=""
      v-if="
        activeName === 'overdueAlarmReport' &&
        canHandle('overdue_alarm_report:query')
      "
    >
      <my-table
        v-loading="alarmLoading"
        :dataList="overdueAlarmTableData"
        :columns="overdueAlarmColumns"
        @sizeChange="overDueAlarmSizeChange"
        @pageChange="overDueAlarmCurrentChange"
        :pagination="overdueAlarmPagination"
        border
        @getOptions="(info, qType) => getOptions($refs.table, info, qType)"
        @filter="
          (val) => {
            overDueFilter(val, 'overdueAlarmReport');
          }
        "
        @selectionChange="
          (val) => {
            overDueSelection(val, 'alarm');
          }
        "
        :options="{
          community: formInline.community,
          queryType: 'overdueAlarm',
        }"
        ref="table"
        class="alert-table"
        height="calc(100vh - 480px)"
      />
    </div>
    <div
      class=""
      v-show="
        activeName === 'cveRepairRate' && canHandle('cve_repair_rate:query')
      "
    >
      <my-table
        v-loading="repairRateLoading"
        :dataList="repairRateTableData"
        :columns="repairRateColumns"
        :showPagination="false"
        @downloadMonthExcel="downloadrRepairRateMonthExcel"
        height="calc(100vh - 445px)"
      />
    </div>
    <div
      class=""
      v-show="
        activeName === 'branchRepair' && canHandle('branch_repair_rate:query')
      "
    >
      <cve-branch-repair
        :formInline="formInline"
        :active="active"
        :sub-active="activeName"
      />
    </div>
    <div
      class=""
      v-show="
        activeName === 'suspendedReport' && canHandle('overdue_pending:query')
      "
    >
      <cve-suspended-report
        :formInline="formInline"
        :active="active"
        :sub-active="activeName"
      />
    </div>
    <div
      class=""
      v-show="
        activeName === 'overdueRepairStatistics' &&
        canHandle('overdue_count:query')
      "
    >
      <cve-overdue-repair-statistics
        :formInline="formInline"
        :active="active"
        :sub-active="activeName"
      />
    </div>
    <my-dialog
      v-if="showDialog"
      v-model:showDialog="showDialog"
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
import myTable from '@/components/myTable.vue';
import myDialog from '@/components/myDialog.vue';
import dayjs from 'dayjs';
import { exportExcelData, downloadFile } from './exportMethods';
import startTimeAndRemark from './components/startTimeAndRemark.vue';
import cveSigsPulldownComponent from './components/sigsPulldownComponent.vue';
import cveBranchRepair from './cveTerm/cveBranchRepair.vue';
import cveSuspendedReport from './cveTerm/cveSuspendedReport.vue';
import cveOverdueRepairStatistics from './cveTerm/cveOverdueRepairStatistics.vue';
import {
  TERM_COLUMNS,
  OVERDUE_WARNING_COLUMNS,
  OVERDUE_ALARM_COLUMNS,
  formatQueryTime,
  formatSeriesTime,
  addMonth,
  baseCveUrl,
  REPAIR_RATE_COLUMNS,
} from './columns';
import { getOptions } from './shared.ts';
import { apiClientInstant } from '@/api/api.ts';
import { vulnerabilityView } from '@/views/cve/constant.ts';
import { ElMessage, ElMessageBox } from 'element-plus';

function paginationSetting() {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'sizes, total, prev, pager, next',
    total: 0,
  };
}
export default {
  setup() {
    return {
      getOptions,
    };
  },
  props: ['formInline', 'active'],
  components: {
    myTable,
    myDialog,
    startTimeAndRemark,
    cveSigsPulldownComponent,
    cveBranchRepair,
    cveSuspendedReport,
    cveOverdueRepairStatistics,
  },
  data() {
    return {
      changeScreen: true,
      typeList: [],
      overdueTypeList: [],
      overdueType: [],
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
        overdueAlarmReport: true,
        cveRepairRate: false,
      },
      queryList: {
        overdueAlarmReport: {},
        overdueAlertReport: {},
        cveRepairRate: {},
      },
      warningIssueCreatedTime: [],
      warningIssuePlanClosedTime: [],
      alarmIssueCreatedTime: [],
      alarmIssuePlanClosedTime: [],
      showDialog: false,
      repairStartTimeInfo: {},
      overDueSelectionData: {
        alarm: [],
        warning: [],
      },
      repairStartTimeType: {
        type: '',
        subType: '',
      },
      termLoading: false,
      warningLoading: false,
      alarmLoading: false,
      repairRateLoading: false,
      repairRateColumns: REPAIR_RATE_COLUMNS,
      repairRateTableData: [],
      downloadBtnLoading: {
        term: false,
        warning: false,
        alarm: false,
        rate: false,
      },
    };
  },
  mounted() {
    this.formatActiveName();
  },
  methods: {
    formatActiveName() {
      let name = '';
      if (this.canHandle('overdue_statistics:query')) {
        name = 'overdueStatistics';
      } else if (this.canHandle('overdue_alert_report:query')) {
        name = 'overdueAlertReport';
      } else if (this.canHandle('overdue_alarm_report:query')) {
        name = 'overdueAlarmReport';
      } else {
        name = '';
      }
      this.activeName = name;
    },
    downloadTerm() {
      ElMessageBox.confirm('是否确定导出？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(() => {
          this.downloadBtnLoading.term = true;
          apiClientInstant
            .post(
              `${vulnerabilityView}/excel/v1/cveRepair/exportNoOverdue`,
              {
                data: {
                  seriesTime: formatSeriesTime(this.formInline.year),
                  repositoryType: this.formInline.repository,
                  personLabel: this.formInline.maintenance,
                  branchesName: this.formInline.version,
                  ignoreTime: [],
                  organization: this.formInline.community,
                  state: '',
                  stateList: this.overdueType,
                },
                responseType: 'blob',
              },
              {},
            )
            .then((res) => {
              if (res) {
                downloadFile(
                  res,
                  `未超期统计-${this.formInline.year[0]}_${this.formInline.year[1]}`,
                );
              } else {
                this.$message.error(res.message);
              }
              this.downloadBtnLoading.term = false;
            });
        })
        .catch(() => {
          ElMessage({
            type: 'info',
            message: '已取消',
          });
        });
    },
    downloadWarn() {
      if (this.overdueWarningTableData.length) {
        this.downloadBtnLoading.warning = true;
        const options = {
          seriesTime: formatSeriesTime(this.formInline.year),
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          branchesName: this.formInline.version,
          ignoreTime: [],
          organization: this.formInline.community,
          state: this.overdueReportType,
          ...this.queryList.overdueAlertReport,
        };
        exportExcelData(
          'cveRepair/export-overdue-warning-info',
          options,
          this.$t('cve.overdueAlertReport'),
        );
        this.downloadBtnLoading.warning = false;
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty'),
        });
      }
    },
    downloadAlarm() {
      if (this.overdueAlarmTableData.length) {
        this.downloadBtnLoading.alarm = true;
        const options = {
          seriesTime: formatSeriesTime(this.formInline.year),
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          branchesName: this.formInline.version,
          ignoreTime: [],
          organization: this.formInline.community,
          state: this.overdueAlarmType,
          ...this.queryList.overdueAlarmReport,
        };
        exportExcelData(
          'cveRepair/export-overdue-alarm-info',
          options,
          this.$t('cve.overdueAlarmReport'),
        );
        this.downloadBtnLoading.alarm = false;
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty'),
        });
      }
    },
    searchAlarmData() {
      this.overdueAlarmPagination.currentPage = 1;
      this.getOverdueAlarmData();
    },
    overDueAlarmCurrentChange(page) {
      this.overdueAlarmPagination.currentPage = page;
      this.getOverdueAlarmData();
    },
    overDueAlarmSizeChange(size) {
      this.overdueAlarmPagination.pageSize = size;
      this.overdueAlarmPagination.currentPage = 1;
      this.getOverdueAlarmData();
    },
    getOverdueAlarmData() {
      this.alarmLoading = true;
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-repair/get-overdue-info/1`,
          {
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
              state:
                this.overdueAlarmType ||
                this.queryList.overdueAlarmReport.state,
              issueCreatedTime: formatQueryTime(this.alarmIssueCreatedTime),
              issuePlanClosedTime: formatQueryTime(
                this.alarmIssuePlanClosedTime,
              ),
            },
          },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            this.overdueAlarmTableData = res.result.alarm.map((item) => {
              item.cveNumUrl = `${baseCveUrl}${item.cveNum}`;
              return { ...item };
            });
            this.overdueTypeList = this.formatTypes(res.result.allstate);
            this.overdueAlarmPagination.total = res.result.alarmSize;
          } else {
            this.overdueAlarmTableData = [];
            this.overdueAlarmPagination.total = 0;
            this.$message.error(res.message);
          }
          this.alarmLoading = false;
        })
        .catch(() => {
          this.overdueAlarmTableData = [];
          this.overdueAlarmPagination.total = 0;
          this.alarmLoading = false;
        });
    },
    searchWarningData() {
      this.overDueWarningPagination.currentPage = 1;
      this.getOverdueWarningData();
    },
    overDueDetailCurrentChange(page) {
      this.overDueWarningPagination.currentPage = page;
      this.getOverdueWarningData();
    },
    overDueDetailSizeChange(size) {
      this.overDueWarningPagination.pageSize = size;
      this.overDueWarningPagination.currentPage = 1;
      this.getOverdueWarningData();
    },
    getOverdueWarningData() {
      this.warningLoading = true;
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-repair/get-overdue-info/0`,
          {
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
              state:
                this.overdueReportType ||
                this.queryList.overdueAlertReport.state,
              issueCreatedTime: formatQueryTime(this.warningIssueCreatedTime),
              issuePlanClosedTime: formatQueryTime(
                this.warningIssuePlanClosedTime,
              ),
            },
          },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            this.overdueWarningTableData = res.result.warning.map((item) => {
              item.cveNumUrl = `${baseCveUrl}${item.cveNum}`;
              return { ...item };
            });
            this.overdueTypeList = this.formatTypes(res.result.allstate);
            this.overDueWarningPagination.total = res.result.warningSize;
          } else {
            this.overdueWarningTableData = [];
            this.overDueWarningPagination.total = 0;
            this.$message.error(res.message);
          }
          this.warningLoading = false;
        })
        .catch(() => {
          this.overdueWarningTableData = [];
          this.overDueWarningPagination.total = 0;
          this.warningLoading = false;
        });
    },
    getOverdueData() {
      this.termLoading = true;
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-repair/not-overdue-info`,
          {
            data: {
              seriesTime: formatSeriesTime(this.formInline.year),
              repositoryType: this.formInline.repository,
              personLabel: this.formInline.maintenance,
              branchesName: this.formInline.version,
              ignoreTime: [],
              organization: this.formInline.community,
              state: '',
              stateList: this.overdueType,
              sort: '1',
            },
          },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            this.typeList = this.formatTypes(res.result.allstate);
            this.termTableData = res.result.list;
          } else {
            this.termTableData = [];
            this.$message.error(res.message);
          }
          this.termLoading = false;
        })
        .catch(() => {
          this.termLoading = false;
          this.termTableData = [];
        });
    },
    formatTypes(list) {
      return list && list.length
        ? list.map((item) => {
            return {
              value: item,
              label:
                this.$t('cve.' + item) === 'cve.' + item
                  ? item
                  : this.$t('cve.' + item),
            };
          })
        : [];
    },
    initData() {
      const keys = Object.keys(this.changeSubScreen);
      keys.forEach((key) => {
        this.changeSubScreen[key] = true;
      });
      this.tabChange();
      this.changeScreen = false;
      this.overdueType = [];
      this.overdueReportType = '';
    },
    resetData() {
      this.termTableData = [];
      this.overdueWarningTableData = [];
      this.overdueAlarmTableData = [];
    },
    tabChange() {
      if (!this.formInline.community) {
        this.resetData();
        return;
      }
      this.overDueSelectionData = {
        alarm: [],
        warning: [],
      };
      const activeName = this.activeName;
      this.$refs.table && this.$refs.table.initOptions();
      const str =
        activeName === 'overdueStatistics'
          ? ''
          : JSON.stringify(this.queryList[activeName]);
      if (!this.changeSubScreen[this.activeName] && str === '{}') {
        return;
      }
      if (activeName === 'overdueStatistics') {
        this.getOverdueData();
      } else if (activeName === 'overdueAlertReport') {
        this.queryList.overdueAlertReport = {};
        this.searchWarningData();
      } else if (activeName === 'overdueAlarmReport') {
        this.queryList.overdueAlarmReport = {};
        this.searchAlarmData();
      } else if (activeName === 'cveRepairRate') {
        this.queryList.cveRepairRate = {};
        this.$refs.cveTermSigsPulldownComponent.init(this.formInline.community);
        this.getRepairRateData();
      }
      this.changeSubScreen[activeName] = false;
    },
    formatQuryList(dataList, colums) {
      const keys = Object.keys(dataList);
      if (keys && keys.length) {
        keys.forEach((key) => {
          const item = colums.find((col) => col.prop === key);
          if (item) {
            item.filters = this.formatOption(dataList[key]);
          }
        });
      }
      return colums;
    },
    formatOption(data) {
      let res = [];
      if (data && data.length) {
        data.forEach((d) => {
          if (d || d === 0) {
            res.push({ label: d, value: d });
          }
        });
      }
      return res;
    },
    overDueFilter({ name, data }, type) {
      if (name === 'state') {
        this.queryList[type][name] = data[0].value;
      } else {
        this.queryList[type][name] = data.map((item) => item.value);
      }
      if (type === 'overdueAlarmReport') {
        this.searchAlarmData();
      } else {
        this.searchWarningData();
      }
    },
    downloadMonthExcel(data) {
      ElMessageBox.confirm('是否确定下载？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(() => {
          const yearMonth = data.row['year_month'];
          if (!yearMonth) {
            this.$message.error('请选择月份！');
            return;
          }
          let fileName = yearMonth;
          let startTime = '';
          let endTime = '';
          if (yearMonth === '合计') {
            const { year } = this.formInline;
            if (year && year.length) {
              startTime = year[0];
              endTime = addMonth(year[1]);
              fileName = `${year[0]}至${year[1]}`;
            } else {
              fileName = '全部';
            }
          } else {
            startTime = yearMonth;
            endTime = addMonth(yearMonth);
          }
          apiClientInstant
            .post(
              `${vulnerabilityView}/excel/v1/cveRepair/exportNoOverdueDetails`,
              {
                data: {
                  seriesTime: [
                    {
                      startTime,
                      endTime,
                    },
                  ],
                  repositoryType: this.formInline.repository,
                  personLabel: this.formInline.maintenance,
                  branchesName: this.formInline.version,
                  ignoreTime: [],
                  organization: this.formInline.community,
                  state: '',
                  stateList: this.overdueType,
                },
                responseType: 'blob',
              },
              { disabledLoading: true },
            )
            .then((res) => {
              if (res) {
                downloadFile(res, `${fileName}未超期数据统计`);
              } else {
                this.$message.error(res.message);
              }
            });
          })
        .catch(() => {
          ElMessage({
            type: 'info',
            message: '已取消',
          });
        });
    },
    overDueSelection(data, type) {
      this.overDueSelectionData[type] = [...data];
    },
    openDialog(type, subType) {
      if (
        !this.overDueSelectionData[type] ||
        !this.overDueSelectionData[type].length
      ) {
        this.$message.warning('请选择数据！');
        return;
      }
      this.repairStartTimeInfo = {};
      this.repairStartTimeType = {
        type,
        subType,
      };
      this.showDialog = true;
    },
    submitSuccess(params) {
      const type = this.repairStartTimeType.type;
      const subType = this.repairStartTimeType.subType;
      this.overDueSelectionData[type] = [];
      if (subType === 'startTime') {
        this.searchWarningData();
        this.searchAlarmData();
      } else {
        if (type === 'warning') {
          this.searchWarningData();
        } else {
          this.searchAlarmData();
        }
      }
      this.showDialog = false;
    },
    getRepairRateData(sigs) {
      this.repairRateLoading = true;
      const { year, repository, maintenance, version, community } =
        this.formInline;
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-repair/sig/repair/rate`,
          {
            data: {
              seriesTime: formatSeriesTime(year),
              repositoryType: repository,
              personLabel: maintenance,
              branchesName: version,
              organization: community,
              sig: sigs || [],
            },
          },
          { disabledLoading: true },
        )
        .then((res) => {
          const { code, result, message } = res;
          if (code === 200) {
            this.repairRateTableData = result.data;
          } else {
            this.repairRateTableData = [];
            this.$message.error(message);
          }
          this.repairRateLoading = false;
        })
        .catch(() => {
          this.repairRateLoading = false;
          this.repairRateTableData = [];
        });
    },
    downloadrRepairRateMonthExcel(data) {
      ElMessageBox.confirm('是否确定导出？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(() => {
          let yearMonth = data.row.month || '';
          if (!yearMonth) {
            this.$message.error('请选择月份！');
            return;
          }
          let fileName = data.row.month;
          const { repository, maintenance, version, community, year } =
            this.formInline;
          if (yearMonth === '合计') {
            if (year && year.length) {
              yearMonth = `${year[0]},${addMonth(year[1])}`;
              fileName = `${year[0]}至${year[1]}`;
            } else {
              yearMonth = '';
              fileName = '全部';
            }
          }
          apiClientInstant
            .post(
              `${vulnerabilityView}/excel/v1/cveRepair/export-sig-repair-details`,
              {
                data: {
                  yearMonth,
                  repositoryType: repository,
                  personLabel: maintenance,
                  branchesName: version,
                  organization: community,
                  sig: this.sigs,
                },
                responseType: 'blob',
              },
              {},
            )
            .then((res) => {
              if (res) {
                downloadFile(
                  res,
                  `${fileName}漏洞修复率统计${dayjs().format('YYYYMMDDHHmmss')}`,
                );
              } else {
                this.$message.error(res.message);
              }
            });
          })
        .catch(() => {
          ElMessage({
            type: 'info',
            message: '已取消',
          });
        });
    },
    downloadRepairRate() {
      if (this.repairRateTableData.length) {
        this.downloadBtnLoading.rate = true;
        const { year, repository, maintenance, version, community } =
          this.formInline;
        const options = {
          seriesTime: formatSeriesTime(year),
          repositoryType: repository,
          personLabel: maintenance,
          branchesName: version,
          organization: community,
          sig: this.sigs,
        };
        exportExcelData(
          'cveRepair/export-sig-repair-info',
          options,
          this.$t('cve.vulnerabilityRepairRate'),
        );
        this.downloadBtnLoading.rate = false;
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty'),
        });
      }
    },
  },
  watch: {
    formInline: {
      handler: function () {
        if (this.active === 'term') {
          this.initData();
        } else {
          this.changeScreen = true;
        }
      },
      deep: true,
    },
    active: function (newVal) {
      if (newVal === 'term') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
    '$i18n.locale': function () {
      this.initData();
    },
  },
};
</script>
<style lang="less" scoped>
.el-radio-group {
  margin-bottom: 12px;
}
</style>
