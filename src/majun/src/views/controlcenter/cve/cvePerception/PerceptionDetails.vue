<template>
  <div class="tabContent">
    <div class="tableTop">
      <div class="title">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('cve.awarenessDetail') }}
      </div>
      <div class="queryList">
        <div class="topBtns">
          <el-button
            type="info"
            @click="openDialog('stock')"
            v-if="!canHandle('loophole_perception_details:stock')"
          >
            {{ $t('cve.stockVulnerabilitySetting') }}
          </el-button>
          <el-button
            type="info"
            @click="openDialog('abnormal')"
            v-if="!canHandle('loophole_perception_details:update')"
          >
            {{ $t('cve.setting') }}
          </el-button>
          <el-button
            v-if="!canHandle('loophole_perception_details:download')"
            type="primary"
            @click="downloadAwareness"
          >
            {{ $t('common.exportRuleSet') }}
          </el-button>
        </div>
      </div>
    </div>
    <my-table
      v-loading="awarenessDetailLoading"
      @filter="filter"
      @sort="sortAwareness"
      :dataList="awarenessDetailList"
      :columns="awarenessDetailColumns"
      :pagination="awarenessDetailPagination"
      border
      @sizeChange="awarenessSizeChange"
      @pageChange="awarenessCurrentChange"
      @exportData="downloadAwareness"
      @selectionChange="awarenessSelectionChange"
      @getOptions="getOptions"
      :options="{
        community: formInline.community,
        queryType: 'perceive'
      }"
      ref="table"
    />

    <my-dialog
      :showDialog="showDialog"
      :showConfirm="false"
      :showCancel="false"
      :title="$t('cve.setting')"
      width="70%"
      @cancelClick="showDialog = false"
      @close="showDialog = false"
    >
      <el-form
        :model="abnormalInfo"
        label-width="auto"
        :rules="ruleList"
        ref="abnormalInfoForm"
      >
        <el-form-item
          :label="dialogType === 'stock'
            ? $t('CVETable.stockReason')
            : $t('cve.abnormalReason')"
          prop="reason"
        >
          <el-input
            v-model="abnormalInfo.reason"
            placeholder=""
            type="textarea"
          ></el-input>
        </el-form-item>
      </el-form>
      <div class="dialogBtns">
        <el-button type="primary" class="txt-btn" @click="saveInfo">{{
          $t('CVETable.save')
        }}</el-button>
        <el-button type="info" class="txt-btn" @click="showDialog = false">{{
          $t('platformRelease.cancel')
        }}</el-button>
      </div>
    </my-dialog>
  </div>
</template>
<script>
import {
  AWARENESS_DETAIL_COLUMNS,
  OPERATION_TYPE,
  formatSeriesTime,
  baseCveUrl
} from '../columns.js'
import myTable from '@/majun/src/components/myTable.vue'
import myDialog from '@/majun/src/components/myDialog.vue'
import axios from '@/majun/src/api/interceptor.ts'
import { exportExcelData } from '../exportMethods'
import { mapGetters } from 'pinia'
import { vulnerabilityView } from '@/majun/src/api/apiConfig'
import dayjs from 'dayjs'
import { CSV_RULE } from '@/majun/src/utils/until.js'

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
  name: 'PerceptionDetails',
  props: {
    formInline: {
      type: Object,
      required: true
    },
    active: String,
    contentWidth: Number,
    cveActive: String
  },
  components: {
    myTable, myDialog
  },
  data () {
    return {
      awarenessDetailList: [],
      awarenessDetailColumns: AWARENESS_DETAIL_COLUMNS,
      awarenessDetailPagination: paginationSetting(),
      awarenessSelection: [],
      showDialog: false,
      abnormalInfo: { reason: '' },
      ruleList: {
        reason: [
          { required: true, message: '必填', trigger: 'blur' },
          CSV_RULE
        ]
      },
      awarenessDetailLoading: false,
      dialogType: '',
      cveDataFilters: {},
      changeScreen: true

    }
  },
  watch: {
    formInline: {
      handler: function () {
        if (this.active === 'awareness' && this.cveActive === 'awarenessDetail') {
          this.initData()
        } else {
          this.changeScreen = true
        }
      },
      deep: true
    },
    cveActive: function (newVal) {
      if (this.active === 'awareness' && newVal === 'awarenessDetail') {
        if (this.changeScreen) {
          this.initData()
        }
      }
    },
    active: function (newVal) {
      if (newVal === 'awareness' && this.cveActive === 'awarenessDetail') {
        if (this.changeScreen) {
          this.initData()
        }
      }
    }
  },
  methods: {
    initData () {
      this.awarenessDetailPagination.currentPage = 1
      this.cveDataFilters = {}
      this.getAwareness()
      this.changeScreen = false
    },
    getAwareness (sort) {
      this.awarenessDetailLoading = true
      axios({
        method: 'post',
        url: `${vulnerabilityView}/cve-repair/details`,
        data: {
          branchesName: this.formInline.version,
          seriesTime: formatSeriesTime(this.formInline.year),
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          pageNum: this.awarenessDetailPagination.currentPage,
          pageSize: this.awarenessDetailPagination.pageSize,
          organization: this.formInline.community,
          sort: sort,
          queryType: 'perceive',
          userLogin: this.filterCreators,
          affectedSoftware: this.filterWares,
          ...this.cveDataFilters
        },
        headers: { hide: true }
      })
        .then(res => {
          if (res.code === 200) {
            this.awarenessDetailList = res.result.list.map(item => {
              item.cveNumUrl = `${baseCveUrl}${item.cveNum}`
              return { ...item }
            })
            this.awarenessDetailPagination.total = res.result.size
          } else {
            this.awarenessDetailList = []
            this.$message.error(res.message)
            this.awarenessDetailPagination.total = 0
          }
          this.awarenessDetailLoading = false
        })
        .catch(() => {
          this.awarenessDetailLoading = false
        })
    },
    awarenessCurrentChange (page) {
      this.awarenessDetailPagination.currentPage = page
      this.getAwareness()
    },
    awarenessSizeChange (size) {
      this.awarenessDetailPagination.pageSize = size
      this.awarenessDetailPagination.currentPage = 1
      this.getAwareness()
    },
    awarenessSelectionChange (val) {
      this.awarenessSelection = val
    },
    sortAwareness ({ order }) {
      this.getAwareness(order === 'descending' ? 'publicDesc' : 'publicAsc')
    },
    downloadAwareness () {
      if (this.awarenessDetailList.length) {
        const options = {
          branchesName: this.formInline.version,
          seriesTime: formatSeriesTime(this.formInline.year),
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          organization: this.formInline.community,
          queryType: 'perceive',
          userLogin: this.filterCreators,
          affectedSoftware: this.filterWares,
          ...this.cveDataFilters
        }
        exportExcelData(
          'cveRepair/export-cve-perceive-data',
          options,
          '漏洞感知详情报表'
        )
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty')
        })
      }
    },
    filter ({ name, data }) {
      this.cveDataFilters[name] = data.map(item => item.value)
      this.awarenessDetailPagination.currentPage = 1
      this.getAwareness()
    },
    openDialog (type) {
      if (!this.awarenessSelection.length) {
        this.$message.warning('请选择至少一条数据！')
        return
      }
      if (this.$refs['abnormalInfoForm']) {
        this.$refs['abnormalInfoForm'].resetFields()
      }
      this.abnormalInfo.reason = ''
      this.showDialog = true
      this.dialogType = type
    },
    saveInfo () {
      this.$refs['abnormalInfoForm'].validate(valid => {
        if (valid) {
          const cveIds = this.awarenessSelection.map(item => item.id)
          let data = {}
          let url = ''
          if (this.dialogType === 'stock') {
            url = `${vulnerabilityView}/cve-repair/add-lnventory-state/${this.formInline.community}`
            data = {
              cveIds,
              lnventoryState: '1',
              lnventoryReason: this.abnormalInfo.reason,
              lnventoryCreateTime: dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss')
            }
          } else {
            url = `${vulnerabilityView}/cve-repair/add-abnormal-state/${this.formInline.community}`
            data = {
              cveIds,
              abnormalState: '感知异常',
              abnormalReason: this.abnormalInfo.reason
            }
          }
          axios({
            method: 'post',
            url,
            data,
            headers: { hide: true }
          }).then(res => {
            if (res.code === 200) {
              this.awarenessDetailPagination.currentPage = 1
              this.getAwareness()
              this.$message.success('已设置')
              this.showDialog = false
              this.$emit('refresh')
            } else {
              this.$message.error(res.message)
            }
          }).catch((error) => {
            this.$message.error(error.message)
          })
        }
      })
    }
  },
  computed: {
    ...mapGetters(['getCommunity', 'getUser'])
  },
  mounted () {
  }
}
</script>
<style scoped lang="less">

</style>
