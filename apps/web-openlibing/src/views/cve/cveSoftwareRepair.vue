<template>
  <div class="tabContent">
    <div class="tableTop">
      <div class="queryList">
        <div class="query-tab">
          <div class="iconBtns">
            <div
              v-if="canHandle('software_repair_branch_score:query')"
              :class="{ activeTab: activeTab === 'software' }"
              class="iconBtn"
              @click="tabChange('software')"
            >
              {{ $t('CVETable.softwarePackage') }}
            </div>
            <div
              v-if="canHandle('sig_cve_repair:query')"
              :class="{ activeTab: activeTab === 'sig' }"
              @click="tabChange('sig')"
              class="iconBtn"
            >
              {{ $t('CVETable.SIG') }}
            </div>
          </div>
          <div v-show="activeTab === 'software'" style="display: flex">
            <el-form label-width="auto" label-position="right" :model="queryList">
              <el-form-item :label="$t('common.branch')">
                <el-select
                  v-model="queryList.branches"
                  style="width: 300px"
                  clearable
                  multiple
                  :placeholder="$t('home.hint.plzSelectBranch')"
                  collapse-tags
                  @change="handleBranchChange"
                >
                  <el-option
                    v-for="(item, key) in branchList"
                    :key="key"
                    :label="item"
                    :value="item"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-form>
          </div>
          <div v-show="activeTab === 'sig'" style="display: flex">
            <el-form label-width="auto" label-position="right" :model="queryList">
              <el-form-item :label="$t('cve.statisticsSIG')">
                <cve-sigs-pulldown-component
                  ref="cveSoftwareSigsPulldownComponent"
                  @change="getSigs"
                />
              </el-form-item>
            </el-form>
          </div>
        </div>
      </div>
      <div class="setting-btns">
        <el-button
          v-if="
            canHandle('unpublished_cve_report:download') && activeTab === 'sig'
          "
          text
          class="has-icon"
          :loading="downLoading.sig"
          @click="downloadSigExcel"
        >
          <span class="iconfont icon-daochu"></span>
          {{ $t('common.exportRuleSet') }}
        </el-button>
      </div>
    </div>
    <template v-if="activeTab === 'software'">
      <my-table
        v-loading="softwareLoading"
        border
        :dataList="softwareTableData"
        :options="{
          community: formInline.community,
          queryType: '',
        }"
        :columns="softwareColumns"
        @sizeChange="sizeChange"
        @pageChange="currentChange"
        :pagination="pagination"
        @filter="filter"
        @getOptions="getSoftwareOptions"
        @openDialog="
          (data) => {
            openCveDialog(data, 'software');
          }
        "
        height="calc(100vh - 445px)"
        ref="softwareRepairTable"
      />
      <div class="table-list">
        <div
          v-for="(table, index) in tablesConfig"
          :key="index"
          class="table-item"
          :class="[table.className]"
        >
          <div class="top-part">
            <div class="title">
              <div class="icons">
                <span class="black"></span>
                <span class="blue"></span>
              </div>
              {{ $t(table.title) }}
            </div>
            <div class="btns">
              <el-button
                v-if="table.downloadFn && canHandle(table.downloadAuth)"
                text
                class="has-icon"
                @click="
                  () => {
                    handleDownloadFn(table.dataProp);
                  }
                "
                :loading="downLoading[table.dataProp]"
              >
                <span class="iconfont icon-daochu"></span>
                {{ $t('common.exportRuleSet') }}
              </el-button>
            </div>
          </div>
          <my-table
            v-loading="tableLoading[table.dataProp]"
            border
            :dataList="tablesData[table.dataProp]"
            :columns="table.columns"
            :showPagination="table.showPagination"
            :pagination="tablePagination[table.dataProp]"
            @sizeChange="
              (val) => {
                tableSizeChange(val, table.dataProp);
              }
            "
            @pageChange="
              (val) => {
                tableCurrentChange(val, table.dataProp);
              }
            "
            @filter="
              (val) => {
                partnerFilter(val, table.dataProp);
              }
            "
            @getOptions="
              (info) => {
                getPartnerOptions(info, table.dataProp);
              }
            "
            @openDialog="
              (data) => {
                handleTableFn(table.openDialogFn, data, table.dataProp);
              }
            "
            @sort="
              (sort) => {
                handleTableSort(sort, table.dataProp);
              }
            "
            :ref="`${table.dataProp}_tables`"
            height="calc(100vh - 445px)"
          />
        </div>
        <div class="table-item line">
          <unrepairedPackageSorting
            :formInline="formInline"
            :active="active"
            :sub-active="subActive"
          />
        </div>
      </div>
    </template>
    <template v-if="activeTab === 'sig'">
      <my-table
        v-loading="sigTableLoading"
        border
        :dataList="sigTableData"
        :columns="sigTableColumns"
        :pagination="sigPagination"
        @sizeChange="sigSizeChange"
        @pageChange="sigCurrentChange"
        height="calc(100vh - 445px)"
      />
    </template>

    <my-dialog
      v-if="showDialog"
      v-model:showDialog="showDialog"
      :showConfirm="false"
      :showCancel="false"
      :title="dialogTitle"
      width="70%"
      :closeOnClickModal="false"
      @cancelClick="showDialog = false"
      @close="showDialog = false"
    >
      <div v-if="dialogType === 'partner'" class="dialog-top">
        <div class="dialog-title">
          {{ $t('CVETable.softwarePackage') }}:
          {{ dialogSelected.row.software }}
        </div>
        <div class="btns">
          <el-button
            v-if="canHandle('kpi_software_comparer_detail:download')"
            text
            class="has-icon"
            @click="downloadPartnerDetailExcel"
            :loading="downLoading.partnerDetail"
          >
            <span class="iconfont icon-daochu"></span>
            {{ $t('common.exportRuleSet') }}
          </el-button>
        </div>
      </div>
      <my-table
        ref="repairDialogDetailTable"
        border
        :dataList="dialogTableData"
        :columns="dialogTableColumns"
        :pagination="dialogPagination"
        @filter="dialogTableFilter"
        @getOptions="getDialogTableOptions"
        @sizeChange="dialogSizeChange"
        @pageChange="dialogCurrentChange"
        height="calc(100vh - 445px)"
      />
    </my-dialog>
  </div>
</template>
<script>
import {
  SOFTWARE_REPAIR_COLUMNS,
  BRANCH_REPAIR_STATISTICS_COLUMNS,
  ISSUE_STATUS_STATISTICS_COLUMNS,
  VULNERABILITY_LEVEL_STATISTICS_COLUMNS,
  PK_STATISTICS_COLUMNS,
  CVE_DETAIL_COLUMNS,
  formatSeriesTime,
  CVE_LEVEL_COLORS,
  PK_STATISTICS_DETAIL_COLUMNS,
  SIG_REPAIR_COLUMNS,
  PK_REPAIR_STATISTICS_SCORE_COLUMNS,
  PK_REPAIR_STATISTICS_DAYS_COLUMNS,
} from './columns';
import myTable from '@/components/myTable.vue';
import myDialog from '@/components/myDialog.vue';
import cveSigsPulldownComponent from './components/sigsPulldownComponent.vue';
import unrepairedPackageSorting from './components/unrepairedPackageSorting.vue';
import { downloadFile } from './exportMethods';
import dayjs from 'dayjs';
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
let timestap;
const vulnLevelProp = {
  zero: 'none',
  nine: 'critical',
  zeroFour: 'low',
  fourSeven: 'medium',
  sevenNine: 'high',
};
const branchRepairProp = {
  unAffected: '不受影响',
  repair: '已修复',
  noAnalyze: '未分析',
  repairing: '修复中',
  noRepair: '未修复',
  unRepair: '不修复',
};
const urls = {
  software: 'cve-recognize/kpiSoftware/software/details',
  repair: 'cve-recognize/kpiSoftware/repair/details',
  vuln: 'cve-recognize/kpiSoftware/score/details',
};

const tablesConfig = [
  {
    title: 'cve.branchRepairStatistics',
    columns: BRANCH_REPAIR_STATISTICS_COLUMNS,
    dataProp: 'repair',
    showPagination: false,
    openDialogFn: 'openCveDialog',
  },
  {
    title: 'cve.issueStatusStatistics',
    columns: ISSUE_STATUS_STATISTICS_COLUMNS,
    dataProp: 'issue',
    showPagination: false,
    openDialogFn: 'openCveDialog',
  },
  {
    title: 'cve.vulnLevelStatistics',
    columns: VULNERABILITY_LEVEL_STATISTICS_COLUMNS,
    dataProp: 'vuln',
    showPagination: false,
    openDialogFn: 'openCveDialog',
  },
  {
    title: 'cve.friendlyPKStatistics',
    columns: PK_STATISTICS_COLUMNS,
    dataProp: 'partner',
    showPagination: true,
    openDialogFn: 'openCveDialog',
    downloadFn: 'handleDownloadFn',
    downloadAuth: 'kpi_software_comparer_summary:download',
  },
  {
    title: 'cve.friendRepairScore',
    columns: PK_REPAIR_STATISTICS_SCORE_COLUMNS,
    dataProp: 'pkRepairScore',
    showPagination: true,
    className: 'line',
    downloadFn: 'handleDownloadFn',
    downloadAuth: 'kpi_software_comparer_summary:download',
  },
  {
    title: 'cve.friendRepairDays',
    columns: PK_REPAIR_STATISTICS_DAYS_COLUMNS,
    dataProp: 'pkRepairDays',
    showPagination: true,
    className: 'line',
    downloadFn: 'handleDownloadFn',
    downloadAuth: 'kpi_software_comparer_summary:download',
  },
];

const changeSubScreen = {
  software: true,
  sig: true,
};

const partnerProps = ['partner', 'pkRepairScore', 'pkRepairDays'];

export default {
  name: 'cveSoftwareRepair',
  props: {
    formInline: {
      type: Object,
      default: () => {
        return {};
      },
    },
    active: {
      type: String,
      default: '',
    },
    subActive: {
      type: String,
      default: '',
    },
  },
  components: {
    myTable,
    myDialog,
    cveSigsPulldownComponent,
    unrepairedPackageSorting,
  },
  data() {
    return {
      branchList: [],
      pagination: paginationSetting(),
      tablePagination: {
        partner: paginationSetting(),
        pkRepairScore: paginationSetting(),
        pkRepairDays: paginationSetting(),
      },
      softwareColumns: SOFTWARE_REPAIR_COLUMNS,
      softwareTableData: [],
      softwareDataFilters: {
        softwareList: [],
        sigList: [],
        labelList: [],
      },
      partnerDataFilters: {
        partner: {
          softwareList: [],
          isSort: 'asc',
        },
        pkRepairScore: {
          softwareList: [],
          isSort: 'asc',
        },
        pkRepairDays: {
          softwareList: [],
          isSort: 'asc',
        },
      },
      changeScreen: true,
      softwareLoading: false,
      queryList: {
        branches: [],
      },
      tablesData: {
        repair: [],
        issue: [],
        vuln: [],
        partner: [],
        pkRepairScore: [],
        pkRepairDays: [],
      },
      tableLoading: {
        repair: false,
        issue: false,
        vuln: false,
        partner: false,
        pkRepairScore: false,
        pkRepairDays: false,
      },
      tablesConfig: tablesConfig,
      showDialog: false,
      dialogTableData: [],
      dialogTableColumns: [],
      dialogPagination: paginationSetting(),
      dialogSelected: {},
      dialogTitle: '',
      dialogType: '',
      activeTab: 'software',
      sigs: [],
      sigTableLoading: false,
      sigTableData: [],
      sigTableColumns: SIG_REPAIR_COLUMNS,
      sigPagination: paginationSetting(),
      changeSubScreen: changeSubScreen,
      downLoading: {
        sig: false,
        partner: false,
        partnerDetail: false,
        pkRepairScore: false,
        pkRepairDays: false,
      },
      partnerDataDetailFilters: {},
    };
  },
  watch: {
    formInline: {
      handler: function () {
        if (this.active === 'repair' && this.subActive === 'softwareRepair') {
          this.initData();
        } else {
          this.changeScreen = true;
        }
      },
      deep: true,
    },
    subActive: function (newVal) {
      if (this.active === 'repair' && newVal === 'softwareRepair') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
    active: function (newVal) {
      if (newVal === 'repair' && this.subActive === 'softwareRepair') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
    '$i18n.locale': function () {
      this.initData();
    },
  },
  methods: {
    initData() {
      if (!this.formInline.community) {
        this.softwareTableData = [];
        this.sigTableData = [];
        return;
      }

      const keys = Object.keys(this.changeSubScreen);
      keys.forEach((key) => {
        this.changeSubScreen[key] = true;
      });
      this.tabChange();
      this.changeScreen = false;
    },

    tabChange(type) {
      this.activeTab = type || this.activeTab;
      if (!this.changeSubScreen[this.activeTab]) {
        return;
      }
      if (this.activeTab === 'sig') {
        this.$refs.cveSoftwareSigsPulldownComponent.init(
          this.formInline.community,
        );
        this.searchSigData();
      } else {
        this.softwareDataFilters = {};
        partnerProps.forEach((p) => {
          this.partnerDataFilters[p] = {
            isSort: 'asc',
          };
        });
        this.searchSoftwareData();
        this.getIssueStateData();
        this.searchPartnerData();
        this.getFilterOptions('branch');
      }
      this.changeSubScreen[this.activeTab] = false;
    },
    getFilterOptions(type, params, prop) {
      const currentTimestap = Date.now();
      timestap = currentTimestap;
      let data = {};
      const queryType =
        type === 'partner' ||
        type === 'pkRepairScore' ||
        type === 'pkRepairDays'
          ? 'repair'
          : type;
      if (params) {
        data = {
          queryType,
          ...params,
        };
      } else {
        data = {
          queryType: type,
        };
      }
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-recognize/kpiSoftware/branch/${this.formInline.community}`,
          { data },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            const { data, count } = res.result;
            if (type === 'branch') {
              this.branchList = data;
            } else {
              const resultData = {
                type: prop,
                count: count || 0,
                data: data || [],
              };
              // 判断是否最新请求
              if (timestap === currentTimestap) {
                if (type === 'software') {
                  this.$refs['softwareRepairTable'].setOptions(resultData);
                } else {
                  this.$refs[`${type}_tables`][0].setOptions(resultData);
                }
              }
            }
          }
        });
    },

    getSoftwareOptions(info) {
      const { pageNum, pageSize, queryField, searchInfo, prop } = info;
      const params = {
        pageNum: pageNum,
        pageSize,
        queryField,
        screeningData: searchInfo,
      };
      this.getFilterOptions('software', params, prop);
    },
    filter({ name, data }) {
      const baseConfig = {
        _id: 'softwareList',
        sig: 'sigList',
      };
      this.softwareDataFilters[baseConfig[name]] = data.map(
        (item) => item.value,
      );
      this.searchSoftwareData();
    },
    partnerFilter({ name, data }, prop) {
      this.partnerDataFilters[prop][name] = data.map((item) => item.value);
      this.searchPartnerData(prop);
    },
    sizeChange(size) {
      this.pagination.pageSize = size;
      this.searchSoftwareData();
    },
    searchSoftwareData() {
      this.pagination.currentPage = 1;
      this.getSoftwareRepairData();
    },
    currentChange(page) {
      this.pagination.currentPage = page;
      this.getSoftwareRepairData();
    },
    getSoftwareRepairData() {
      this.softwareLoading = true;
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-recognize/kpiSoftware/software/total/${this.formInline.community}`,
          {
            data: {
              branchList: this.queryList.branches,
              // seriesTime: formatSeriesTime(this.formInline.year),
              pageNum: this.pagination.currentPage,
              pageSize: this.pagination.pageSize,
              ...this.softwareDataFilters,
            },
          },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            const { repairList, scoreCount, softData } = res.result;
            this.pagination.total = softData.count;
            this.softwareTableData = softData.list;
            this.tablesData.repair = repairList
              ? this.formateTableData(repairList)
              : [];
            this.tablesData.vuln = scoreCount
              ? this.formateTableData(scoreCount)
              : [];
            this.softwareLoading = false;
          } else {
            this.softwareTableData = [];
            this.pagination.total = 0;
            this.softwareLoading = false;
            this.$message.error(res.message);
          }
        })
        .catch(() => {
          this.softwareTableData = [];
          this.pagination.total = 0;
          this.softwareLoading = false;
        });
    },
    formateTableData(data) {
      const keys = Object.keys(data);
      return keys.map((key) => {
        return {
          ...data[key],
          branch: key,
        };
      });
    },
    handleBranchChange() {
      this.searchSoftwareData();
      this.getIssueStateData();
      this.searchPartnerData();
    },
    getIssueStateData() {
      this.tableLoading.issue = true;
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-recognize/kpiSoftware/branch/issueCustomizeStateCount/${this.formInline.community}`,
          {
            data: {
              branches: this.queryList.branches,
            },
          },
          { disabledLoading: true },
        )
        .then((res) => {
          const { result, code, message } = res;
          if (code === 200) {
            this.tablesData.issue = [result];
            this.tableLoading.issue = false;
          } else {
            this.tablesData.issue = [];
            this.tableLoading.issue = false;
            this.$message.error(res.message);
          }
        })
        .catch(() => {
          this.tablesData.issue = [];
          this.tableLoading.issue = false;
        });
    },
    tableSizeChange(size, prop) {
      this.tablePagination[prop].pageSize = size;
      this.searchPartnerData(prop);
    },
    searchPartnerData(prop) {
      if (prop) {
        this.tablePagination[prop].currentPage = 1;
      } else {
        partnerProps.forEach((p) => {
          this.tablePagination[p].currentPage = 1;
        });
      }
      this.getPartnerTableAllData(prop);
    },
    tableCurrentChange(page, prop) {
      this.tablePagination[prop].currentPage = page;
      this.getPartnerTableAllData(prop);
    },
    async getPartnerTableAllData(prop) {
      let params = {};
      if (!prop) {
        params = {
          pageSize: 10,
          pageNum: 1,
          isSort: 'asc',
        };
        partnerProps.forEach((p) => {
          this.tableLoading[p] = true;
        });
      } else {
        const { pageSize, currentPage } = this.tablePagination[prop];
        params = {
          pageSize,
          pageNum: currentPage,
          ...this.partnerDataFilters[prop],
        };
        this.tableLoading[prop] = true;
      }
      const { count, data } = await this.getPartnerData(params);
      data &&
        data.length &&
        data.forEach((item) => {
          Object.keys(item).forEach((key) => {
            item[`${key}Color`] = item[key] < 0 ? 'txtRed' : '';
          });
        });
      if (!prop) {
        partnerProps.forEach((p) => {
          this.tablesData[p] = data || [];
          this.tablePagination[p].total = count || 0;
          this.tableLoading[p] = false;
        });
      } else {
        this.tablesData[prop] = data || [];
        this.tablePagination[prop].total = count || 0;
        this.tableLoading[prop] = false;
      }
    },
    async getPartnerData(params) {
      const { result, code, message } = await apiClientInstant.post(
        `${vulnerabilityView}/cve-recognize/kpiSoftware/software/repair/${this.formInline.community}`,
        {
          data: {
            branches: this.queryList.branches,
            ...params,
          },
        },
        { disabledLoading: true },
      );
      if (code === 200) {
        const { data, count } = result;
        return {
          data,
          count,
        };
      } else {
        this.$message.error(message);
        return {
          data: [],
          count: 0,
        };
      }
    },
    getPartnerOptions(info, type) {
      const { pageNum, pageSize, queryField, searchInfo, prop } = info;
      const params = {
        pageNum: pageNum,
        pageSize,
        queryField,
        screeningData: searchInfo,
      };
      this.getFilterOptions(type, params, prop);
    },
    handleTableFn(fnName, data, type) {
      this[fnName](data, type);
    },
    handleTableSort(sort, prop) {
      this.partnerDataFilters[prop].isSort =
        sort && sort.order === 'descending' ? 'desc' : 'asc';
      this.searchPartnerData(prop);
    },
    openCveDialog(data, type) {
      this.dialogType = type;
      this.dialogTableData = [];
      this.dialogPagination.total = 0;
      if (type === 'partner') {
        this.dialogTableColumns = PK_STATISTICS_DETAIL_COLUMNS;
        this.partnerDataDetailFilters = {};
        this.dialogTitle = this.$t('cve.friendlyPKStatistics');
      } else {
        this.dialogTableColumns = CVE_DETAIL_COLUMNS;
        this.dialogTitle = this.$t(
          'vulnerabilityScanning.vulnerabilityDetails',
        );
      }
      this.showDialog = true;
      this.dialogSelected = {
        ...data,
      };
      this.searchDialogTableData();
    },
    searchDialogTableData() {
      this.dialogPagination.currentPage = 1;
      this.getDialogTableData();
    },
    dialogCurrentChange(val) {
      this.dialogPagination.currentPage = val;
      this.getDialogTableData();
    },
    dialogSizeChange(val) {
      this.dialogPagination.pageSize = val;
      this.searchDialogTableData();
    },
    getDialogTableData() {
      if (this.dialogType === 'issue') {
        this.getIssueDetails();
      } else if (this.dialogType === 'partner') {
        this.getPartnerDetails();
      } else {
        this.getCveDetails();
      }
    },
    getCveDetails() {
      const { prop, row } = this.dialogSelected;
      const url = urls[this.dialogType];
      apiClientInstant
        .post(
          `${vulnerabilityView}/${url}/${this.formInline.community}`,
          {
            data: {
              ...this.getCveParams(row, prop, this.dialogType),
              pageNum: this.dialogPagination.currentPage,
              pageSize: this.dialogPagination.pageSize,
            },
          },
          {},
        )
        .then((res) => {
          const { result, code, message } = res;
          if (code === 200) {
            result.data.forEach((item) => {
              item.colorClass = item['cveLevel']
                ? CVE_LEVEL_COLORS[item['cveLevel']]
                : '';
              item.cveLevel = item.cveLevel
                ? this.$t(`CVETable.${item.cveLevel}`)
                : '';
            });
            this.dialogPagination.total = result.count;
            this.dialogTableData = result.data;
          } else {
            this.dialogPagination.total = 0;
            this.dialogTableData = [];
            this.$message.error(res.message);
          }
        })
        .catch(() => {
          this.dialogPagination.total = 0;
          this.dialogTableData = [];
        });
    },
    getCveParams(data, prop, type) {
      if (type === 'software') {
        return {
          softwareName: data['_id'],
        };
      } else if (type === 'repair') {
        return {
          branchName: data.branch,
          repairStatus: branchRepairProp[prop],
        };
      } else if (type === 'vuln') {
        return {
          branchName: data.branch,
          level: vulnLevelProp[prop],
        };
      } else {
        return {};
      }
    },
    getIssueDetails() {
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-recognize/kpiSoftware/branch/issueCustomizeStateDetail/${this.formInline.community}`,
          {
            data: {
              branches: this.queryList.branches,
              issueCustomizeState: this.dialogSelected.prop,
              pageNum: this.dialogPagination.currentPage,
              pageSize: this.dialogPagination.pageSize,
            },
          },
          {},
        )
        .then((res) => {
          const { result, code } = res;
          if (code === 200) {
            result.list.forEach((item) => {
              const cveLevel = item['cveLevel'];
              item.colorClass = cveLevel ? CVE_LEVEL_COLORS[cveLevel] : '';
              item.cveLevel = cveLevel ? this.$t(`CVETable.${cveLevel}`) : '';
            });
            this.dialogPagination.total = result.size;
            this.dialogTableData = result.list;
          } else {
            this.dialogPagination.total = 0;
            this.dialogTableData = [];
            this.$message.error(res.message);
          }
        })
        .catch(() => {
          this.dialogPagination.total = 0;
          this.dialogTableData = [];
        });
    },
    getPartnerDetails() {
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-recognize/kpiSoftware/software/repair/compare/${this.formInline.community}`,
          {
            data: {
              software: this.dialogSelected.row.software,
              pageNum: this.dialogPagination.currentPage,
              pageSize: this.dialogPagination.pageSize,
              ...this.partnerDataDetailFilters,
            },
          },
          {},
        )
        .then((res) => {
          const { result, code } = res;
          if (code === 200) {
            this.dialogPagination.total = result.count;
            this.dialogTableData = result.data;
          } else {
            this.dialogPagination.total = 0;
            this.dialogTableData = [];
            this.$message.error(res.message);
          }
        })
        .catch(() => {
          this.dialogPagination.total = 0;
          this.dialogTableData = [];
        });
    },
    getSigs(value) {
      this.sigs = value;
      this.searchSigData();
    },
    searchSigData() {
      this.sigPagination.currentPage = 1;
      this.getSigTableData();
    },
    sigSizeChange(val) {
      this.sigPagination.pageSize = val;
      this.searchSigData();
    },
    sigCurrentChange(val) {
      this.sigPagination.currentPage = val;
      this.getSigTableData();
    },
    getSigTableData() {
      this.sigTableLoading = true;
      const { year, repository, version, community } = this.formInline;
      const { pageSize, currentPage } = this.sigPagination;
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-recognize/kpiSoftware/sig/sigCveSummary/${community}`,
          {
            data: {
              pageSize,
              pageNum: currentPage,
              organization: community,
              branchList: version,
              sigList: this.sigs,
              labelList: repository,
              seriesTime: formatSeriesTime(year),
            },
          },
          {},
        )
        .then((res) => {
          const { result, code, message } = res;
          if (code === 200) {
            this.sigTableData = result.list;
            this.sigPagination.total = result.size;
          } else {
            this.sigTableData = [];
            this.sigPagination.total = 0;
          }
          this.sigTableLoading = false;
        })
        .catch(() => {
          this.sigTableData = [];
          this.sigPagination.total = 0;
          this.sigTableLoading = false;
        });
    },
    downloadSigExcel() {
      if (this.sigTableData.length) {
        ElMessageBox.confirm('是否确定导出？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        })
          .then(() => {
            this.downLoading.sig = true;
            const { year, repository, version, community } = this.formInline;
            const options = {
              organization: community,
              branchList: version,
              sigList: this.sigs,
              labelList: repository,
              seriesTime: formatSeriesTime(year),
            };
            apiClientInstant
              .post(
                `${vulnerabilityView}/excel/v1/cveRepair/export-cve-repair-info-sig`,
                {
                  params: { organization: community },
                  data: options,
                  responseType: 'blob',
                },
                {},
              )
              .then((res) => {
                if (res) {
                  downloadFile(
                    res,
                    `SIG组漏洞修复情况报表${dayjs().format('YYYYMMDDHHmmss')}`,
                  );
                } else {
                  this.$message.error(res.message);
                }
                this.downLoading.sig = false;
              });
          })
          .catch(() => {
            ElMessage({
              type: 'info',
              message: '已取消',
            });
          });
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty'),
        });
      }
    },
    handleDownloadFn(prop) {
      if (this.tablesData[prop].length) {
        ElMessageBox.confirm('是否确定导出？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        })
          .then(() => {
            this.downLoading[prop] = true;
            const { community } = this.formInline;
            const options = {
              branches: this.queryList.branches,
              ...this.partnerDataFilters[prop],
              exportFlag:
                prop === 'pkRepairScore'
                  ? 'score'
                  : prop === 'pkRepairDays'
                    ? 'day'
                    : 'repair',
            };
            apiClientInstant
              .post(
                `${vulnerabilityView}/excel/v1/cveRepair/exportComparerSummary`,
                {
                  params: { organization: community },
                  data: options,
                  responseType: 'blob',
                },
                {},
              )
              .then((res) => {
                if (res) {
                  const fileName =
                    prop === 'pkRepairScore'
                      ? '友商修复PK统计（分数）'
                      : prop === 'pkRepairDays'
                        ? '友商修复PK统计（天数）'
                        : '友商PK统计';
                  downloadFile(
                    res,
                    `${fileName}报表${dayjs().format('YYYYMMDDHHmmss')}`,
                  );
                } else {
                  this.$message.error(res.message);
                }
                this.downLoading[prop] = false;
              })
              .catch(() => {
                this.downLoading[prop] = false;
              });
            })
          .catch(() => {
            ElMessage({
              type: 'info',
              message: '已取消',
            });
          });
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty'),
        });
      }
    },
    downloadPartnerDetailExcel() {
      if (this.dialogTableData.length) {
        ElMessageBox.confirm('是否确定导出？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        })
          .then(() => {
            this.downLoading.partnerDetail = true;
            const { community } = this.formInline;
            const software =
              this.dialogSelected && this.dialogSelected.row
                ? this.dialogSelected.row.software
                : '';
            const options = {
              branches: this.queryList.branches,
              software,
              ...this.partnerDataDetailFilters,
            };
            apiClientInstant
              .post(
                `${vulnerabilityView}/excel/v1/cveRepair/exportComparerDetails`,
                {
                  params: { organization: community },
                  data: options,
                  responseType: 'blob',
                },
                {},
              )
              .then((res) => {
                if (res) {
                  downloadFile(
                    res,
                    `软件包${software}_友商PK统计详情报表${dayjs().format('YYYYMMDDHHmmss')}`,
                  );
                } else {
                  this.$message.error(res.message);
                }
                this.downLoading.partnerDetail = false;
              })
              .catch(() => {
                this.downLoading.partnerDetail = false;
              });
          })
        .catch(() => {
          ElMessage({
            type: 'info',
            message: '已取消',
          });
        });
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty'),
        });
      }
    },
    getDialogTableOptions(info) {
      const { pageNum, pageSize, queryField, searchInfo, prop } = info;
      const currentTimestap = Date.now();
      timestap = currentTimestap;
      const data = {
        queryType: queryField,
        pageNum: pageNum,
        pageSize,
        screeningData: searchInfo,
      };
      const params = {
        software:
          this.dialogSelected && this.dialogSelected.row
            ? this.dialogSelected.row.software
            : '',
      };
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-recognize/kpiSoftware/repair/compare/option/${this.formInline.community}`,
          { data, params },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            const { data, count } = res.result;
            const resultData = {
              type: prop,
              count: count || 0,
              data: data || [],
            };
            // 判断是否最新请求
            if (timestap === currentTimestap) {
              this.$refs.repairDialogDetailTable.setOptions(resultData);
            }
          }
        });
    },
    dialogTableFilter({ name, data }) {
      this.partnerDataDetailFilters[name] = data.map((item) => item.value);
      this.searchDialogTableData();
    },
  },
  computed: {},
  mounted() {},
};
</script>
<style scoped lang="less">
.table-list {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  border-top: 1px solid #d9e0ed;
  margin-top: 30px;
  padding-top: 30px;
  .table-item {
    width: 50%;
    &:first-child {
      border-bottom: 2px dashed #d9e0ed;
      border-right: 2px dashed #d9e0ed;
      padding: 0 16px 16px 0;
    }
    &:nth-child(2) {
      border-bottom: 2px dashed #d9e0ed;
      padding: 0 0px 16px 16px;
    }
    &:nth-child(3) {
      border-right: 2px dashed #d9e0ed;
      padding: 16px 16px 0px 0;
    }
    &:nth-child(4) {
      padding: 16px 0px 0px 16px;
    }
    .top-part {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      height: 36px;
      .btns {
        display: flex;
        align-items: center;
        .el-button {
          padding: 10px 14px;
          border-radius: 4px;
        }
      }
    }
    .title {
      font-size: 15px;
      font-weight: bold;
      color: #191a35;
      flex: none;
      .icons {
        display: inline-block;
        span {
          display: inline-block;
          height: 14px;
          width: 14px;
          border-radius: 50%;
          &.blue {
            background-color: #aab8ff;
            margin-left: -7px;
          }
          &.black {
            background-color: #4971ff;
          }
        }
      }
    }
    &.line {
      width: 100%;
      padding-top: 20px;
    }
  }
}
.cve-container .cve-main .tabContent .query-tab{
  display: flex;
  align-items: center;
  .iconBtns{
    margin-right: 20px;
    .iconBtn{
      height: 32px;
      line-height: 32px;
    }
  }
}
</style>
