<template>
  <div class="tabContent">
    <div class="tableTop">
      <div class="queryList">
        <div class="topBtns">
          <el-button
            v-if="canHandle('duplicate_single_report:update')"
            type="primary"
            :disabled="!duplicateReportSelection.length"
            @click="openDialog"
          >
            {{ $t('cve.setting') }}
          </el-button>
        </div>
      </div>
      <div class="setting-btns">
        <el-button
          v-if="canHandle('duplicate_single_report:download')"
          text
          class="has-icon"
          @click="downloadExcel"
        >
          <span class="iconfont icon-daochu"></span>
          {{ $t('common.exportRuleSet') }}
        </el-button>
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
      @getOptions="(info, qType) => getOptions($refs.table, info, qType)"
      ref="table"
      height="calc(100vh - 445px)"
      :options="{
        community: formInline.community,
        queryType: 'duplicateCveNum',
      }"
    />
  </div>
</template>
<script>
import myTable from '@/components/myTable.vue';
import { exportExcelData } from './exportMethods';
import {
  ABNORMAL_COLUMNS,
  formatQueryTime,
  formatSeriesTime,
  baseCveUrl,
  CVE_LEVEL_COLORS,
} from './columns';
import { getOptions } from './shared.ts';
import { apiClientInstant } from '@/api/api.ts';
import { vulnerabilityView } from '@/views/cve/constant.ts';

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
  props: [
    'formInline',
    'active',
    'subActive',
    'duplicateReportState',
  ],
  components: {
    myTable,
  },
  data() {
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
        abnormalOperator: [],
      },
      duplicateReportCreateTime: [],
      issuePlanClosedTime: [],
      duplicateReportReason: '',
      duplicateReportSelection: [],
      abnormalInfo: {
        reason: '',
      },
      showDialog: false,
      ruleList: {
        reason: [{ required: true, message: '必填', trigger: 'blur' }],
      },
      tableLoading: false,
    };
  },
  mounted() {
    if (this.subActive === 'duplicateReport' && this.changeScreen) {
      this.initData();
    }
  },
  methods: {
    getduplicateReportData() {
      this.tableLoading = true;
      const url = '/cve-repair/get-duplicate-cveNum-details';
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
        issuePlanClosedTime: formatQueryTime(this.issuePlanClosedTime),
      };
      apiClientInstant
        .post(
          `${vulnerabilityView}${url}`,
          { data: params },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            this.duplicateReportDataList = res.result.data.map((item) => {
              item.cveNumUrl = `${baseCveUrl}${item.cveNum}`;
              item.colorClass = item.cveLevel
                ? CVE_LEVEL_COLORS[item.cveLevel]
                : '';
              item.cveLevel = item.cveLevel
                ? this.$t(`CVETable.${item.cveLevel}`)
                : '';
              item.isSlo = item.isSlo
                ? this.$t('CVETable.yes')
                : this.$t('CVETable.no');
              return { ...item };
            });
            this.pagination.total = res.result.count;
          } else {
            this.duplicateReportDataList = [];
            this.pagination.total = 0;
            this.$message.error(res.message);
          }
          this.tableLoading = false;
        })
        .catch(() => {
          this.tableLoading = false;
          this.duplicateReportDataList = [];
        });
    },
    formatOption(data) {
      let res = [];
      if (data && data.length) {
        res = data.map((d) => {
          return { label: d, value: d };
        });
      }
      return res;
    },
    search() {
      this.pagination.currentPage = 1;
      this.getduplicateReportData();
    },
    handleSizeChange(val) {
      this.pagination.currentPage = 1;
      this.pagination.pageSize = val;
      this.getduplicateReportData();
    },
    handleCurrentChange(val) {
      this.pagination.currentPage = val;
      this.getduplicateReportData();
    },
    duplicateReportFilter({ name, data }) {
      this.queryList[name] = data.map((item) => item.value);
      this.pagination.currentPage = 1;
      this.getduplicateReportData();
    },
    initData() {
      if (!this.formInline.community) {
        this.duplicateReportDataList = [];
        return;
      }
      this.queryList = {};
      this.search();
      this.changeScreen = false;
    },
    downloadExcel() {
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
            this.duplicateReportCreateTime,
          ),
          issuePlanClosedTime: formatQueryTime(this.issuePlanClosedTime),
        };
        exportExcelData(
          'cveRepair/export-duplicate-cveNum-details',
          options,
          '重复单报表',
        );
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty'),
        });
      }
    },
    handleSelectionChange(val) {
      this.duplicateReportSelection = val;
    },
    openDialog() {
      if (
        !this.duplicateReportSelection ||
        !this.duplicateReportSelection.length
      ) {
        this.$message.warning('请选择！');
        return;
      }
      this.$emit('setAbnormalReason', {
        data: this.duplicateReportSelection,
        type: 'duplicateReport',
      });
    },
  },
  computed: {},
  watch: {
    formInline: {
      deep: true,
      handler: function () {
        if (this.active === 'repair' && this.subActive === 'duplicateReport') {
          this.initData();
        } else {
          this.changeScreen = true;
        }
      },
    },
    subActive: function (newVal) {
      if (
        this.active === 'repair' &&
        newVal === 'duplicateReport' &&
        this.changeScreen
      ) {
        this.initData();
      }
    },
    '$i18n.locale': function () {
      this.initData();
    },
    duplicateReportState: function () {
      this.search();
    },
  },
};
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
