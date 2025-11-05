<template>
  <div class="suspended-report">
    <div class="topBtns">
      <el-button
        v-if="canHandle('overdue_pending:export')"
        text
        class="has-icon"
        :loading="btnLoading"
        @click="downloadExcel"
      >
        <span class="iconfont icon-daochu"></span>
        {{ $t('common.exportRuleSet') }}
      </el-button>
    </div>
    <my-table
      v-loading="tableLoading"
      :dataList="tableData"
      :columns="columns"
      :pagination="pagination"
      :border="true"
      ref="table"
      class="suspended-report-table"
      @sizeChange="sizeChange"
      @pageChange="currentChange"
      @getOptions="(info, qType) => getOptions($refs.table, info, qType)"
      @filter="filter"
      :options="{
        community: formInline.community,
        queryType: 'overdueWarning',
      }"
      height="calc(100vh - 490px)"
    />
  </div>
</template>
<script>
import { exportExcelData } from '../exportMethods';
import {
  SUSPENDED_REPORT_COLUMNS,
  formatSeriesTime,
  baseCveUrl,
} from '../columns';
import myTable from '@/components/myTable.vue';
import { getOptions } from '../shared.ts';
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
    contentWidth: {
      type: Number,
      default: 0,
    },
  },
  components: {
    myTable,
  },
  data() {
    return {
      tableData: [],
      columns: SUSPENDED_REPORT_COLUMNS,
      changeScreen: true,
      tableLoading: false,
      btnLoading: false,
      pagination: paginationSetting(),
      queryList: {},
    };
  },
  watch: {
    formInline: {
      handler: function () {
        if (this.active === 'term' && this.subActive === 'suspendedReport') {
          this.initData();
        } else {
          this.changeScreen = true;
        }
      },
      deep: true,
    },
    subActive: function (newVal) {
      if (this.active === 'term' && newVal === 'suspendedReport') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
    active: function (newVal) {
      if (newVal === 'term' && this.subActive === 'suspendedReport') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
  },
  methods: {
    initData() {
      if (!this.formInline.community) {
        this.tableData = [];
        return;
      }
      this.getTableData();
      this.changeScreen = false;
    },
    search() {
      this.pagination.currentPage = 1;
      this.getTableData();
    },
    filter({ name, data }) {
      this.queryList[name] = data.map((item) => item.value);
      this.search();
    },
    sizeChange(val) {
      this.pagination.pageSize = val;
      this.search();
    },
    currentChange(val) {
      this.pagination.currentPage = val;
      this.getTableData();
    },
    getTableData() {
      this.tableLoading = true;
      const { community, version, repository, maintenance, year } =
        this.formInline;
      const { pageSize, currentPage } = this.pagination;
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-repair/pend/info/details`,
          {
            data: {
              organization: community,
              branchesName: version,
              repositoryType: repository,
              personLabel: maintenance,
              seriesTime: formatSeriesTime(year),
              pageNum: currentPage,
              pageSize,
              ...this.queryList,
            },
          },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            const { size, list } = res.result;
            this.tableData = list.map((item) => {
              item.cveNumUrl = `${baseCveUrl}${item.cveNum}`;
              return { ...item };
            });
            this.pagination.total = size;
          } else {
            this.tableData = [];
            this.pagination.total = 0;
            this.$message.error(res.message);
          }
          this.tableLoading = false;
        })
        .catch(() => {
          this.tableLoading = false;
          this.tableData = [];
          this.pagination.total = 0;
        });
    },
    downloadExcel() {
      if (this.tableData.length) {
        this.btnLoading = true;
        const { community, version, repository, maintenance, year } =
          this.formInline;
        const options = {
          organization: community,
          branchesName: version,
          repositoryType: repository,
          personLabel: maintenance,
          seriesTime: formatSeriesTime(year),
          ...this.queryList,
        };
        exportExcelData(
          'cveRepair/exportPendingDetails',
          options,
          '已挂起漏洞统计报表',
        );
        this.btnLoading = false;
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty'),
        });
      }
    },
  },
  computed: {},
  mounted() {},
};
</script>
<style scoped lang="less">
.suspended-report {
  .topBtns {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 4px;
  }
}
</style>
