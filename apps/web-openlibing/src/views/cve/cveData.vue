<template>
  <div class="tabContent">
    <div class="tableTop">
      <div class="queryList">
        <el-form label-width="auto" :model="queryList">
          <el-form-item
            :label="$t('CVETable.planClosedTime')"
            class="formQueryItem"
          >
            <el-date-picker
              v-model="issuePlanClosedTime"
              type="daterange"
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
              :range-separator="$t('cve.to')"
              :start-placeholder="$t('daily.start')"
              :end-placeholder="$t('daily.end')"
              @change="searchCVEData"
            >
            </el-date-picker>
          </el-form-item>
        </el-form>
      </div>
      <div class="setting-btns">
        <el-button
          v-if="canHandle('cve_data:download')"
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
      v-loading="cveDataLoading"
      @sort="sortCVE"
      border
      :dataList="CVEList"
      :options="{
        community: formInline.community,
        queryType: '',
      }"
      :columns="CVEColumns"
      @sizeChange="CVESizeChange"
      @pageChange="CVECurrentChange"
      :pagination="CVEPagination"
      @filter="cveFilter"
      @getOptions="(info, qType) => getOptions($refs.table, info, qType)"
      ref="table"
      height="calc(100vh - 440px)"
    />
  </div>
</template>
<script>
import myTable from '@/components/myTable.vue';
import { vulnerabilityView } from './constant.ts';
import {
  CVE_COLUMNS,
  formatQueryTime,
  formatSeriesTime,
  CVE_LEVEL_COLORS,
  baseCveUrl,
  ISSUE_STATE_FILTERS,
} from './columns';
import { exportExcelData } from './exportMethods';
import { apiClientInstant } from '@/api/api.ts';
import { getOptions } from './shared.ts';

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
    cveActive: {
      type: String,
      default: '',
    },
  },
  components: {
    myTable,
  },
  data() {
    return {
      CVEPagination: paginationSetting(),
      CVEColumns: CVE_COLUMNS,
      CVEList: [],
      filterWares: [],
      softwares: [],
      issueStatus: [],
      branchFroms: [],
      filterbranchFroms: [],
      branchTos: [],
      filterbranchTos: [],
      cveDataFilters: {},
      changeScreen: true,
      issuePlanClosedTime: [],
      cveDataLoading: false,
      queryList: {},
    };
  },
  watch: {
    formInline: {
      handler: function () {
        if (this.active === 'allView' && this.cveActive === 'cve') {
          this.initData();
        } else {
          this.changeScreen = true;
        }
      },
      deep: true,
    },
    cveActive: function (newVal) {
      if (this.active === 'allView' && newVal === 'cve') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
    active: function (newVal) {
      if (newVal === 'allView' && this.cveActive === 'cve') {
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
        this.CVEList = [];
        return;
      }
      this.CVEPagination.currentPage = 1;
      this.cveDataFilters = {};
      this.getCVEData();
      this.changeScreen = false;
    },
    cveFilter({ name, data }) {
      this.cveDataFilters[name] = data.map((item) => item.value);
      this.CVEPagination.currentPage = 1;
      this.getCVEData();
    },
    CVESizeChange(size) {
      this.CVEPagination.pageSize = size;
      this.CVEPagination.currentPage = 1;
      this.getCVEData();
    },
    searchCVEData() {
      this.CVEPagination.currentPage = 1;
      this.getCVEData();
    },
    CVECurrentChange(page) {
      this.CVEPagination.currentPage = page;
      this.getCVEData();
    },
    sortCVE({ order }) {
      this.getCVEData(order === 'ascending' ? 'createdTime' : '');
    },
    getCVEData(sort) {
      this.cveDataLoading = true;
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-repair/details`,
          {
            data: {
              branchesName: this.formInline.version,
              seriesTime: formatSeriesTime(this.formInline.year),
              pageNum: this.CVEPagination.currentPage,
              pageSize: this.CVEPagination.pageSize,
              repositoryType: this.formInline.repository,
              personLabel: this.formInline.maintenance,
              organization: this.formInline.community,
              state: this.issueStatus,
              sort: sort,
              ...this.cveDataFilters,
              issuePlanClosedTime: formatQueryTime(this.issuePlanClosedTime),
            },
          },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            this.CVEPagination.total = res.result.size;
            res.result.list.forEach((item) => {
              item.colorClass = item.cveLevel
                ? CVE_LEVEL_COLORS[item.cveLevel]
                : '';
              item.cveLevel = item.cveLevel
                ? this.$t(`CVETable.${item.cveLevel}`)
                : '';
              item.isSlo = item.isSlo
                ? this.$t('CVETable.yes')
                : this.$t('CVETable.no');
              item.cveNumUrl = `${baseCveUrl}${item.cveNum}`;
              const issueState = ISSUE_STATE_FILTERS.find(state => state.value === item.issueState);
              item.issueState = issueState ? issueState.label : item.issueState;
            });
            this.CVEList = res.result.list;
            this.cveDataLoading = false;
          } else {
            this.CVEList = [];
            this.CVEPagination.total = 0;
            this.$message.error(res.message);
          }
        })
        .catch(() => {
          this.CVEList = [];
          this.cveDataLoading = false;
        });
    },
    downloadExcel() {
      if (this.CVEList.length) {
        const options = {
          branchesName: this.formInline.version,
          seriesTime: formatSeriesTime(this.formInline.year),
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          organization: this.formInline.community,
          state: this.issueStatus,
          sort: '',
          ...this.cveDataFilters,
          issuePlanClosedTime: formatQueryTime(this.issuePlanClosedTime),
        };
        exportExcelData('cveRepair/exportCveDetails', options, 'CVE-DATA');
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty'),
        });
      }
    },
  },
  computed: {},
  mounted() {
    if (!this.formInline.community) return;
    if (this.active === 'allView' && this.cveActive === 'cve') {
      this.initData();
    }
  },
};
</script>
<style scoped lang="less"></style>
