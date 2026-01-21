<template>
  <div class="tabContent">
    <el-radio-group v-model="activeName" @change="tabChange">
      <el-radio
        label="overdueStatistics"
        v-if="canHandle('overdue_statistics_by_branch:query')"
        >{{ $t('cve.overdueStatistics') }}</el-radio
      >
      <el-radio
        label="overdueAlertReport"
        v-if="canHandle('overdue_details_by_branch:query')"
        >{{ $t('cve.overdueAlertReport') }}</el-radio
      >
      <el-radio
        label="overdueAlarmReport"
        v-if="canHandle('overdue_details_by_branch:query')"
        >{{ $t('cve.overdueAlarmReport') }}</el-radio
      >
      <el-radio
        v-if="
          canHandle('cve_repair_rate_by_branch:query') &&
          formInline?.community?.toLowerCase() === 'openeuler'
        "
        label="cveRepairRate"
      >
        {{ $t('cve.vulnerabilityRepairRate') }}
      </el-radio>
      <el-radio
        v-if="
          canHandle('branch_repair_rate_by_branch:queryy') &&
          formInline?.community?.toLowerCase() === 'openeuler'
        "
        label="branchRepair"
      >
        {{ $t('cve.branchRepairStatistics') }}
      </el-radio>
    </el-radio-group>
    <div v-show="activeName === 'overdueStatistics'" class="tableTop">
      <div class="queryList">
        <el-form label-width="auto" :model="queryList">
          <el-form-item label="Issue修复分支">
            <el-select
              filterable
              @change="getOverdueData"
              v-model="branch"
              placeholder="请选择"
            >
              <el-option
                v-for="(item, index) in versionList"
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
          v-if="canHandle('overdue_statistics_by_branch:query')"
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
          <el-form-item label="Issue修复分支">
            <el-select
              filterable
              @change="getRepairRateData"
              v-model="repairRateBranch"
              placeholder="请选择"
            >
              <el-option
                v-for="(item, index) in versionList"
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
          v-if="canHandle('cve_repair_rate_by_branch:download')"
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
        <el-form label-width="auto" :model="queryList">
          <el-form-item label="Issue修复分支">
            <el-select
              filterable
              @change="searchWarningData"
              v-model="alertBranch"
              placeholder="请选择"
            >
              <el-option
                v-for="(item, index) in versionList"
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
          v-if="canHandle('overdue_alert_report_by_branch:download')"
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
        <el-form label-width="auto" :model="queryList">
          <el-form-item label="Issue修复分支">
            <el-select
              filterable
              @change="searchAlarmData"
              v-model="alarmBranch"
              placeholder="请选择"
            >
              <el-option
                v-for="(item, index) in versionList"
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
          v-if="canHandle('overdue_alarm_report_by_branch:download')"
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
        canHandle('overdue_statistics_by_branch:query')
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
        canHandle('overdue_details_by_branch:query')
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
        ref="table"
        class="alert-table"
        height="calc(100vh - 480px)"
      />
    </div>
    <div
      class=""
      v-if="
        activeName === 'overdueAlarmReport' &&
        canHandle('overdue_details_by_branch:query')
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
        ref="table"
        class="alert-table"
        height="calc(100vh - 480px)"
      />
    </div>
    <div
      class=""
      v-show="
        activeName === 'cveRepairRate' && canHandle('cve_repair_rate_by_branch:query')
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
        activeName === 'branchRepair' && canHandle('branch_repair_rate_by_branch:query')
      "
    >
      <cve-branch-repair-version
        :formInline="formInline"
        :active="active"
        :sub-active="activeName"
      />
    </div>
  </div>
</template>
<script>
import myTable from '@/components/myTable.vue';
import dayjs from 'dayjs';
import { exportExcelData, downloadFile } from './exportMethods';
import cveBranchRepairVersion from './cveTerm/cveBranchRepairVersion.vue';
import {
  TERM_COLUMNS,
  VERSION_OVERDUE_WARNING_COLUMNS,
  VERSION_OVERDUE_ALARM_COLUMNS,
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
  props: ['formInline', 'active', 'versionList'],
  components: {
    myTable,
    cveBranchRepairVersion,
  },
  data() {
    return {
      changeScreen: true,
      typeList: [],
      overdueTypeList: [],
      branch: '',
      termColumns: TERM_COLUMNS,
      termTableData: [],
      overdueWarningColumns: VERSION_OVERDUE_WARNING_COLUMNS,
      overDueWarningPagination: paginationSetting(),
      alertBranch: '',
      overdueWarningTableData: [],
      alarmBranch: '',
      overdueAlarmTableData: [],
      overdueAlarmPagination: paginationSetting(),
      overdueAlarmColumns: VERSION_OVERDUE_ALARM_COLUMNS,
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
      repairStartTimeInfo: {},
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
      repairRateBranch: '',
    };
  },
  mounted() {
    this.formatActiveName();
  },
  methods: {
    formatActiveName() {
      let name = '';
      if (this.canHandle('overdue_statistics_by_branch:query')) {
        name = 'overdueStatistics';
      } else if (this.canHandle('overdue_details_by_branch:query')) {
        name = 'overdueAlertReport';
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
              `${vulnerabilityView}/excel/v1/cveRepair/exportNoOverdue/by/branch`,
              {
                data: {
                  seriesTime: formatSeriesTime(this.formInline.year),
                  repositoryType: this.formInline.repository,
                  personLabel: this.formInline.maintenance,
                  branchesName: this.formInline.version,
                  ignoreTime: [],
                  organization: this.formInline.community,
                  branch: this.branch,
                },
                responseType: 'blob',
              },
              {},
            )
            .then((res) => {
              if (res) {
                downloadFile(
                  res,
                  `（版本维度）未超期统计-${this.formInline.year[0]}_${this.formInline.year[1]}`,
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
          branch: this.alertBranch,
          ...this.queryList.overdueAlertReport,
        };
        exportExcelData(
          'cveRepair/export-overdue-warning-info/by/branch',
          options,
          this.$t('cve.overdueAlertReportVersion'),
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
          branch: this.alarmBranch,
          ...this.queryList.overdueAlarmReport,
        };
        exportExcelData(
          'cveRepair/export-overdue-alarm-info/by/branch',
          options,
          this.$t('cve.overdueAlarmReportVersion'),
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
          `${vulnerabilityView}/cve-repair/get-overdue-info/by/branch/1`,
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
              branch: this.alarmBranch,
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
          `${vulnerabilityView}/cve-repair/get-overdue-info/by/branch/0`,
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
              branch: this.alertBranch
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
          `${vulnerabilityView}/cve-repair/not-overdue-info/by/branch`,
          {
            data: {
              seriesTime: formatSeriesTime(this.formInline.year),
              repositoryType: this.formInline.repository,
              personLabel: this.formInline.maintenance,
              branchesName: this.formInline.version,
              ignoreTime: [],
              organization: this.formInline.community,
              branch: this.branch,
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
      const defaultBranch = this.versionList.length ? this.versionList[0].value : '';
      this.branch = defaultBranch;
      this.alertBranch = defaultBranch;
      this.alarmBranch = defaultBranch;
      this.repairRateBranch = defaultBranch;
      this.tabChange();
      this.changeScreen = false;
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
              `${vulnerabilityView}/excel/v1/cveRepair/exportNoOverdueDetails/by/branch`,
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
                  branch: this.branch,
                },
                responseType: 'blob',
              },
              { disabledLoading: true },
            )
            .then((res) => {
              if (res) {
                downloadFile(res, `${fileName}（版本维度）未超期数据统计`);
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
    getRepairRateData() {
      this.repairRateLoading = true;
      const { year, repository, maintenance, version, community } =
        this.formInline;
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-repair/sig/repair/rate/by/branch`,
          {
            data: {
              seriesTime: formatSeriesTime(year),
              repositoryType: repository,
              personLabel: maintenance,
              branchesName: version,
              organization: community,
              branchName: this.repairRateBranch,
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
              `${vulnerabilityView}/excel/v1/cveRepair/export-sig-repair-details/by/branch`,
              {
                data: {
                  yearMonth,
                  repositoryType: repository,
                  personLabel: maintenance,
                  branchesName: version,
                  organization: community,
                  branchName: this.repairRateBranch,
                },
                responseType: 'blob',
              },
              {},
            )
            .then((res) => {
              if (res) {
                downloadFile(
                  res,
                  `${fileName}（版本维度）漏洞修复率统计${dayjs().format('YYYYMMDDHHmmss')}`,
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
          branchName: this.repairRateBranch,
        };
        exportExcelData(
          'cveRepair/export-sig-repair-info/by/branch',
          options,
          `（版本维度）${this.$t('cve.vulnerabilityRepairRate')}`,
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
        if (this.active === 'termVersion') {
          this.initData();
        } else {
          this.changeScreen = true;
        }
      },
      deep: true,
    },
    active: function (newVal) {
      if (newVal === 'termVersion') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
  },
};
</script>
<style lang="less" scoped>
.el-radio-group {
  margin-bottom: 12px;
}
</style>
