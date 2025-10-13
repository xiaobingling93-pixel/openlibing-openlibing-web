<template>
  <div class="tabContent">
    <div class="tableTop">
      <div class="title">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('CVETable.repository') }}
      </div>
      <div class="queryList">
        <div class="topBtns">
          <el-button
            v-if="canHandle('reposity-type:download')"
            type="primary"
            @click="downloadExcel"
          >
            {{ $t('common.exportRuleSet') }}
          </el-button>
        </div>
      </div>
    </div>
    <my-table
      v-loading="repositoryLoading"
      :dataList="repositoryList"
      :columns="repositoryColumns"
      @sizeChange="repositorySizeChange"
      @pageChange="repositoryCurrentChange"
      :pagination="repositoryPagination"
      @filter="softwareFilter"
      @getOptions="(info, qType) => getOptions($refs.table, info, qType)"
      :options="{
        community: formInline.community,
        queryType: 'repository_type',
      }"
      ref="table"
      height="calc(100vh - 420px)"
    />
  </div>
</template>
<script>
import { exportExcelData } from './exportMethods';
import { REPOSITORY_COLUMNS } from './columns';
import myTable from '@/components/myTable.vue';
import { apiClientInstant } from '@/api/api.ts';
import { getOptions } from './shared.ts';
import { vulnerabilityView } from '@/views/cve/constant.ts';

function paginationSetting() {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'total, sizes, prev, pager, next, jumper',
    total: 0,
  };
}

export default {
  setup() {
    return {
      getOptions
    }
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
      repoPagination: paginationSetting(),
      repositoryList: [],
      repositoryColumns: REPOSITORY_COLUMNS,
      repositoryPagination: paginationSetting(),
      filterWares: [],
      softwares: [],
      issueStatus: [],
      branchFroms: [],
      filterbranchFroms: [],
      branchTos: [],
      filterbranchTos: [],
      queryList: {},
      changeScreen: true,
      repositoryLoading: false,
    };
  },
  watch: {
    formInline: {
      handler: function () {
        if (this.active === 'configure' && this.cveActive === 'repository') {
          this.initData();
        } else {
          this.changeScreen = true;
        }
      },
      deep: true,
    },
    cveActive: function (newVal) {
      if (this.active === 'configure' && newVal === 'repository') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
    active: function (newVal) {
      if (newVal === 'configure' && this.cveActive === 'repository') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
  },
  methods: {
    initData(active) {
      if (!this.formInline.community) {
        this.repositoryList = [];
        return;
      }
      this.repositoryPagination.currentPage = 1;
      this.queryList = {};
      this.getRepository();
      this.changeScreen = false;
    },
    softwareFilter({ name, data }) {
      this.queryList[name] = data.map(item => item.value);
      this.repositoryPagination.currentPage = 1;
      this.getRepository();
    },
    repositoryCurrentChange(page) {
      this.repositoryPagination.currentPage = page;
      this.getRepository();
    },
    repositorySizeChange(size) {
      this.repositoryPagination.pageSize = size;
      this.repositoryPagination.currentPage = 1;
      this.getRepository();
    },
    getRepository() {
      this.repositoryLoading = true;
      apiClientInstant.post(
        `${vulnerabilityView}/cve-recognize/getRepositoryType`,
        {
          data: {
            organization: this.formInline.community,
            // name: this.filterWares,
            pageNum: this.repositoryPagination.currentPage,
            pageSize: this.repositoryPagination.pageSize,
            branchesName: this.formInline.version,
            repositoryType: this.formInline.repository,
            personLabel: this.formInline.maintenance,
            ...this.queryList,
          }
        },
        { disabledLoading: true }
      ).then(res => {
        if (res.code === 200) {
          this.repositoryList = res.result.data;
          this.repositoryPagination.total = res.result.size;
        } else {
          this.repositoryList = [];
          this.repositoryPagination.total = 0;
          this.$message.error(res.message);
        }
        this.repositoryLoading = false;
      })
      .catch(() => {
        this.repositoryLoading = false;
        this.repositoryPagination.total = 0;
        this.repositoryList = [];
      });
    },
    downloadExcel() {
      if (this.repositoryList.length) {
        const options = {
          organization: this.formInline.community,
          branchesName: this.formInline.version,
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          ...this.queryList,
        };
        exportExcelData('cveRepair/export-repository-type-info', options, '仓库标签报表');
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty'),
        });
      }
    },
  },
  computed: {
  },
  mounted() {}
};
</script>
<style scoped lang="less"></style>
