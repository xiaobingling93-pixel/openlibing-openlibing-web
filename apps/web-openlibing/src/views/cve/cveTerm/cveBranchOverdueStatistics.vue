<template>
  <div class="branch-overdue">
    <div class="top-part">
      <div class="title">
        <div class="icons">
          <span class="black"></span>
          <span class="blue"></span>
        </div>
        {{ $t('cve.branchOverdueStatistics') }}
      </div>
      <div class="btns">
        <el-button
          v-if="canHandle('branch_repair_rate:count')"
          type="primary"
          :loading="btnLoading"
          @click="downloadExcel"
        >
          {{ $t('common.exportRuleSet') }}
        </el-button>
      </div>
    </div>
    <my-table
      v-loading="tableLoading"
      :dataList="tableData"
      :columns="columns"
      :showPagination="false"
      :border="true"
      @handleDownload="handleDownload"
      ref="table"
      class="branch-overdue-table"
      height="calc(100vh - 420px)"
    />
  </div>
</template>
<script>
import myTable from '@/components/myTable.vue';
import { exportExcelData } from '../exportMethods';
import {
  BRANCH_OVERDUE_COLUMNS,
  formatSeriesTime
} from '../columns';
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
      tableData: [],
      columns: BRANCH_OVERDUE_COLUMNS,
      changeScreen: true,
      tableLoading: false,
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
        this.tableData = []
        return
      }
      this.getTableData()
      this.changeScreen = false
    },
    getTableData () {
      this.tableLoading = true
      const { community, version, repository, maintenance, year } = this.formInline
      apiClientInstant.post(
        `${vulnerabilityView}/cve-repair/branch-not-overdue-info`,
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
          this.tableData = res.result
        } else {
          this.tableData = []
          this.$message.error(res.message)
        }
        this.tableLoading = false
      }).catch(() => {
        this.tableLoading = false
        this.tableData = []
      })
    },
    downloadExcel () {
      if (this.tableData.length) {
        this.btnLoading = true
        const { community, version, repository, maintenance, year } = this.formInline
        const options = {
          organization: community,
          branchesName: version,
          repositoryType: repository,
          personLabel: maintenance,
          seriesTime: formatSeriesTime(year),
        }
        exportExcelData('cveRepair/export-overdue-branch/count', options, '分支超期统计报表')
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
      const { branch } = row
      const options = {
        organization: community,
        repositoryType: repository,
        personLabel: maintenance,
        seriesTime: formatSeriesTime(year),
        branchesName: [branch],
      }
      exportExcelData('cveRepair/export-overdue-branch/details', options, `${branch}_分支超期统计报表`)
    }
  },
  computed: {},
  mounted () {

  }
}
</script>
<style scoped lang="less">
  .branch-overdue{
    margin-top: 30px;
    .top-part{
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      height: 36px;
      .title{
        font-size: 15px;
        font-weight: bold;
        color: #191A35;
        flex: none;
        .icons{
          display: inline-block;
          span{
            display: inline-block;
            height: 14px;
            width: 14px;
            border-radius: 50%;
            &.blue{
              background-color: #AAB8FF;
              margin-left: -10px;
            }
            &.black{
              background-color: #4971FF;
            }
          }
        }
      }
      .btns{
        display: flex;
        align-items: center;
        .el-button{
          padding: 10px 14px;
          border-radius: 4px
        }
      }
    }
  }
</style>

<style lang="less">
.cve-container .cve-table.branch-overdue-table .el-table__body-wrapper{
  max-height: calc(100vh - 530px)
}
</style>
