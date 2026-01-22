<template>
  <div>
    <div class="branch-repair">
      <div class="top-part">
        <div class="title">
          <div class="icons">
            <span class="black"></span>
            <span class="blue"></span>
          </div>
          {{ $t('cve.branchRepairStatistics') }}
        </div>
        <el-button
          v-if="canHandle('branch_repair_rate_by_branch:count')"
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
        v-loading="branchLoading"
        :dataList="repairList"
        :columns="branchRepairColumns"
        :showPagination="false"
        :border="true"
        @handleDownload="handleDownload"
        @handleDownloadByVersion="handleDownloadByVersion"
        ref="table"
        class="branch-repair-table"
        height="calc(100vh - 445px)"
      />
    </div>
    <cveBranchOverdueStatisticsVersion
      v-if="canHandle('branch_overdue_rate_by_branch:count')"
      :formInline="formInline"
      :active="active"
      :subActive="subActive"
    />
  </div>
</template>
<script>
import { exportExcelData } from '../exportMethods';
import { BRANCH_REPAIR_RATE_VERSION_COLUMNS, formatSeriesTime } from '../columns';
import cveBranchOverdueStatisticsVersion from './cveBranchOverdueStatisticsVersion.vue';
import myTable from '@/components/myTable.vue';
import { apiClientInstant } from '@/api/api.ts';
import { vulnerabilityView } from '@/views/cve/constant.ts';

export default {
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
    cveBranchOverdueStatisticsVersion,
    myTable,
  },
  data() {
    return {
      repairList: [],
      branchRepairColumns: BRANCH_REPAIR_RATE_VERSION_COLUMNS,
      changeScreen: true,
      branchLoading: false,
      btnLoading: false,
    };
  },
  watch: {
    formInline: {
      handler: function () {
        if (this.active === 'termVersion' && this.subActive === 'branchRepair') {
          this.initData();
        } else {
          this.changeScreen = true;
        }
      },
      deep: true,
    },
    subActive: function (newVal) {
      if (this.active === 'termVersion' && newVal === 'branchRepair') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
    active: function (newVal) {
      if (newVal === 'termVersion' && this.subActive === 'branchRepair') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
  },
  methods: {
    initData() {
      if (!this.formInline.community) {
        this.repairList = [];
        return;
      }
      this.getBranchRepairData();
      this.changeScreen = false;
    },
    getBranchRepairData() {
      this.branchLoading = true;
      const { community, version, repository, maintenance, year } =
        this.formInline;
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-repair/branch/repair/rate/by/branch`,
          {
            data: {
              organization: community,
              branchesName: version,
              repositoryType: repository,
              personLabel: maintenance,
              seriesTime: formatSeriesTime(year),
            },
          },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            this.repairList = res.result;
          } else {
            this.repairList = [];
            this.$message.error(res.message);
          }
          this.branchLoading = false;
        })
        .catch(() => {
          this.branchLoading = false;
          this.repairList = [];
        });
    },
    downloadExcel() {
      if (this.repairList.length) {
        this.btnLoading = true;
        const { community, version, repository, maintenance, year } =
          this.formInline;
        const options = {
          organization: community,
          branchesName: version,
          repositoryType: repository,
          personLabel: maintenance,
          seriesTime: formatSeriesTime(year),
        };
        exportExcelData(
          'cveRepair/export-branch-repair-rate/by/branch',
          options,
          '（版本维度）分支修复率统计报表',
        );
        this.btnLoading = false;
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty'),
        });
      }
    },
    handleDownload({ prop, row }) {
      const { community, repository, maintenance, year } = this.formInline;
      const { branchName } = row;
      const options = {
        organization: community,
        repositoryType: repository,
        personLabel: maintenance,
        seriesTime: formatSeriesTime(year),
        branchName,
        queryType: prop,
      };
      exportExcelData(
        'cveRepair/export-branch-repair-rate/details/by/branch',
        options,
        `${branchName}_（版本维度）分支修复率统计报表`,
      );
    },
    handleDownloadByVersion({ prop, row }) {
      const { community, repository, maintenance, year } = this.formInline;
      const { branchName } = row;
      const options = {
        organization: community,
        repositoryType: repository,
        personLabel: maintenance,
        seriesTime: formatSeriesTime(year),
        branchName,
        queryType: prop,
      };
      exportExcelData(
        'cveRepair/export-branch-repair-rate/all/details/by/branch',
        options,
        `${branchName}_（版本维度）分支修复率统计总报表`,
      );
    },
  },
  computed: {},
  mounted() {},
};
</script>
<style scoped lang="less">
.branch-repair {
  .top-part {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 4px;
    height: 32px;
    .title {
      font-size: 14px;
      font-weight: bold;
      color: #191919;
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
  }
}
</style>
