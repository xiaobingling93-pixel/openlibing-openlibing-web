<template>
  <div class="unrepaired-package-sorting">
    <div class="top-part">
      <div class="title">
        <div class="icons">
          <span class="black"></span>
          <span class="blue"></span>
        </div>
        {{ $t('cve.unrepairedPackageSorting') }}
      </div>
      <div class="top-btns">
        <el-button
          v-if="canHandle('software_repair_branch_score:query')"
          type="primary"
          :loading="btnLoading"
          @click="downloadExcel"
        >
          {{ $t('common.exportRuleSet') }}
        </el-button>
      </div>
    </div>
    <div class="overdue-table">
      <div class="head">
        <div
          v-for="col in columns"
          :key="col.prop"
          class="head-th"
        >
          {{ $t(col.label) }}
        </div>
      </div>
      <div v-loading="tableLoading">
        <template v-if="!tableData || !tableData.length">
          <Empty />
        </template>
        <template v-else>
          <div class="content">
            <div
              v-for="(item, index) in tableData"
              :key="index"
              class="content-row"
            >
              <div class="content-td">{{ item.personLabel }}</div>
              <div class="row-list">
                <div
                  v-for="(subItem, subIndex) in item.softwareCountList"
                  :key="subIndex"
                  class="row-item"
                >
                  <div class="content-td">{{ subItem.software }}</div>
                  <div class="content-td">{{ subItem.sig }}</div>
                  <div class="content-td">{{ subItem.overdueCount }}</div>
                  <div class="content-td">{{ subItem.suspendedCount }}</div>
                  <div class="content-td">{{ subItem.count }}</div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>
    <div class="overdue-pagination">
      <el-pagination
        background
        @size-change="sizeChange"
        @current-change="currentChange"
        :current-page="pagination.currentPage"
        :page-sizes="pagination.pageSizes"
        :page-size="pagination.pageSize"
        :layout="pagination.layout"
        :total="pagination.total"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { exportExcelData } from '../exportMethods';
import {
  UNREPAIRED_PACKAGE_SORTING_COLUMNS,
  formatSeriesTime,
} from '../columns';
import Empty from '@/components/Empty.vue'
import { apiClientInstant } from '@/api/api.ts';
import { vulnerabilityView } from '@/views/cve/constant.ts';

function paginationSetting () {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'total, sizes, prev, pager, next, jumper',
    total: 0
  }
}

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
    Empty
  },
  data () {
    return {
      tableData: [],
      columns: UNREPAIRED_PACKAGE_SORTING_COLUMNS,
      changeScreen: true,
      tableLoading: false,
      btnLoading: false,
      pagination: paginationSetting(),
    }
  },
  watch: {
    formInline: {
      handler: function () {
        if (this.active === 'repair' && this.subActive === 'softwareRepair') {
          this.initData()
        } else {
          this.changeScreen = true
        }
      },
      deep: true
    },
    subActive: function (newVal) {
      if (this.active === 'repair' && newVal === 'softwareRepair') {
        if (this.changeScreen) {
          this.initData()
        }
      }
    },
    active: function (newVal) {
      if (newVal === 'repair' && this.subActive === 'softwareRepair') {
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
    search() {
      this.pagination.currentPage = 1
      this.getTableData()
    },
    sizeChange(val) {
      this.pagination.pageSize = val
      this.search()
    },
    currentChange(val) {
      this.pagination.currentPage = val
      this.getTableData()
    },
    getTableData () {
      this.tableLoading = true
      const { community, version, repository, maintenance, year } = this.formInline
      const { pageSize, currentPage } = this.pagination
      apiClientInstant.post(
        `${vulnerabilityView}/cve-repair/get-software-charts/${community}`,
        {
          data: {
            branchesName: version,
            repositoryType: repository,
            personLabel: maintenance,
            seriesTime: formatSeriesTime(year),
            pageNum: currentPage,
            pageSize,
          }
        },
        { disabledLoading: true }
      ).then(res => {
        if (res.code === 200) {
          let arr = []
          const { size, list } = res.result
          this.tableData = list
          this.pagination.total = size
        } else {
          this.tableData = []
          this.pagination.total = 0
          this.$message.error(res.message)
        }
        this.tableLoading = false
      }).catch(() => {
        this.tableLoading = false
        this.tableData = []
        this.pagination.total = 0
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
        exportExcelData('cveRepair/export-software-charts/details', options, '未修复软件包排行报表')
        this.btnLoading = false
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty')
        })
      }
    },
  },
  computed: {},
  mounted () {

  }
}
</script>
<style scoped lang="less">
  .unrepaired-package-sorting{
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
      .top-btns{
        display: flex;
        align-items: center;
        .el-button{
          padding: 10px 14px;
          border-radius: 4px
        }
      }
    }
    .overdue-table{
      border: 1px solid #ebeef5;
      .head{
        display: flex;
        background-color: #F2F5FC;
        .head-th{
          font-weight: bold;
          color: #191A36;
          border-right: 1px solid #EEF0F1;
        }
      }
      .content{
        max-height: calc(100vh - 472px);
        overflow: auto;
      }
      .content-row{
        display: flex;
        align-items: center;
        border-bottom: 1px solid #EEF0F1;
        .row-list{
          width: 83.3%;
          .row-item{
            display: flex;
            border-bottom: 1px solid #EEF0F1;
            .content-td{
              width: 20%;
            }
            &:last-child{
              border-bottom: none;
            }
          }
        }
        &:hover{
          background-color: #f5f7fa;
        }
      }
      .head-th,
      .content-td{
        width: 16.6%;
        min-height: 48px;
        padding: 4px 20px;
        font-size: 14px;
        display: flex;
        align-items: center;
        color: #000000;
      }
    }
    .overdue-pagination{
      display: flex;
      justify-content: flex-end;
      margin-top: 10px;
    }
  }
</style>
