<template>
  <div class="branch-repair">
    <div class="topBtns">
      <el-button
        v-if="canHandle('branch_repair_rate:export')"
        type="primary"
        :loading="btnLoading"
        @click="downloadExcel"
      >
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
      ref="table"
      class="branch-repair-table"
      height="calc(100vh - 420px)"
    />
  </div>
</template>
<script>
import { exportExcelData } from '../exportMethods';
import {
  BRANCH_REPAIR_RATE_COLUMNS,
  formatSeriesTime
} from '../columns';
import myTable from '@/components/myTable.vue'
import { apiClientInstant } from '@/api/api.ts';
import { vulnerabilityView } from '@/views/cve/constant.ts';

export default {
  props: {
    formInline: {
      type: Object,
      default: () => {
        return {}
      }
    },
    active: {
      type: String,
      default: ''
    },
    subActive: {
      type: String,
      default: ''
    },
    contentWidth: {
      type: Number,
      default: 0
    }
  },
  components: {
    myTable
  },
  data () {
    return {
      repairList: [],
      branchRepairColumns: BRANCH_REPAIR_RATE_COLUMNS,
      changeScreen: true,
      branchLoading: false,
      btnLoading: false
    }
  },
  watch: {
    formInline: {
      handler: function () {
        if (this.active === 'term' && this.subActive === 'branchRepair') {
          this.initData()
        } else {
          this.changeScreen = true
        }
      },
      deep: true
    },
    subActive: function (newVal) {
      if (this.active === 'term' && newVal === 'branchRepair') {
        if (this.changeScreen) {
          this.initData()
        }
      }
    },
    active: function (newVal) {
      if (newVal === 'term' && this.subActive === 'branchRepair') {
        if (this.changeScreen) {
          this.initData()
        }
      }
    }
  },
  methods: {
    initData () {
      if (!this.formInline.community) {
        this.repairList = []
        return
      }
      this.getBranchRepairData()
      this.changeScreen = false
    },
    getBranchRepairData () {
      this.branchLoading = true
      const { community, version, repository, maintenance, year } = this.formInline
      apiClientInstant.post(
        `${vulnerabilityView}/cve-repair/branch/repair/rate`,
        {
          data: {
            organization: community,
            branchesName: version,
            repositoryType: repository,
            personLabel: maintenance,
            seriesTime: formatSeriesTime(year),
          }
        },
        { disabledLoading: true }
      ).then(res => {
        if (res.code === 200) {
          this.repairList = res.result
        } else {
          this.repairList = []
          this.$message.error(res.message)
        }
        this.branchLoading = false
      }).catch(() => {
        this.branchLoading = false
        this.repairList = []
      })
    },
    downloadExcel () {
      if (this.repairList.length) {
        this.btnLoading = true
        const { community, version, repository, maintenance, year } = this.formInline
        const options = {
          organization: community,
          branchesName: version,
          repositoryType: repository,
          personLabel: maintenance,
          seriesTime: formatSeriesTime(year),
        }
        exportExcelData('cveRepair/export-branch-repair-rate', options, '分支修复率统计报表')
        this.btnLoading = false
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty')
        })
      }
    },
    handleDownload({ prop, row }) {
      const { community, repository, maintenance, year } = this.formInline
      const { branchName } = row
      const options = {
        organization: community,
        repositoryType: repository,
        personLabel: maintenance,
        seriesTime: formatSeriesTime(year),
        branchName,
        queryType: prop
      }
      exportExcelData('cveRepair/export-branch-repair-rate/details', options, `${branchName}_分支修复率统计报表`)
    }
  },
  computed: {},
  mounted () {

  }
}
</script>
<style scoped lang="less">
  .branch-repair{
    .topBtns{
      position: absolute;
      right: 20px;
      top: 16px;
      .el-button{
        padding: 10px 14px;
        border-radius: 4px;
      }
    }
  }
</style>

<style lang="less">
.cve-container .cve-table.branch-repair-table .el-table__body-wrapper{
  max-height: calc(100vh - 530px)
}
</style>
