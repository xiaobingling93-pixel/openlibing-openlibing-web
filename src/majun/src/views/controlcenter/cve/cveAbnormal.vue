<template>
  <div class="tabContent">
    <div class="tableTop">
      <div class="title">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('cve.abnormal') }}
        <el-tooltip
          effect="dark"
          placement="top"
          popper-class="abnormalTipsTooltip"
        >
          <div slot="content">
            <div class="content">
              {{ $t('CVETable.abnormalTip1') }}：<br />1.{{ $t('CVETable.abnormalTip2') }}<br />2.{{ $t('CVETable.abnormalTip3') }}
            </div>
            <div class="content">{{ $t('CVETable.abnormalTip4') }}：<br />1.{{ $t('CVETable.abnormalTip5') }}</div>
          </div>
          <img src="@/majun/src/assets/images/release/question.png" alt="" class="imgIcon">
        </el-tooltip>
      </div>
      <div class="queryList">
        <el-form label-width="150px" :model="queryList">
          <el-form-item :label="$t('cve.abnormalReason')" class="formQueryItem">
            <el-input v-model="abnormalReason" @change="search" :placeholder="$t('cve.enterReason')"></el-input>
          </el-form-item>
          <el-form-item
            :label="$t('CVETable.abnormalCreateTime')"
            class="formQueryItem"
          >
            <el-date-picker
              style="width:300px"
              v-model="abnormalCreateTime"
              type="daterange"
              value-format="yyyy-MM-dd"
              format="yyyy-MM-dd"
              :range-separator="$t('cve.to')"
              :start-placeholder="$t('daily.start')"
              :end-placeholder="$t('daily.end')"
              @change="search"
            >
            </el-date-picker>
          </el-form-item>
          <el-form-item
            :label="$t('CVETable.planClosedTime')"
            class="formQueryItem"
          >
            <el-date-picker
              style="width:300px"
              v-model="issuePlanClosedTime"
              type="daterange"
              value-format="yyyy-MM-dd"
              format="yyyy-MM-dd"
              :range-separator="$t('cve.to')"
              :start-placeholder="$t('daily.start')"
              :end-placeholder="$t('daily.end')"
              @change="search"
            >
            </el-date-picker>
          </el-form-item>
        </el-form>
        <div class="topBtns">
          <el-button type="primary" v-if="!canHandle('abnormal_data:revoke')" @click="openDialog" size="small">
            {{ $t('CVETable.revoke') }}
          </el-button>
          <el-button
            v-if="!canHandle('abnormal_data:download')"
            type="primary"
            @click="downloadExcel"
            style="margin-right:auto;display:inline-block"
          >
            {{ $t('common.exportRuleSet') }}
          </el-button>
          <!-- <el-tooltip
            v-if="!canHandle('abnormal_data:download')"
            class="item"
            effect="dark"
            :content="$t('cve.dataReportExport')"
            placement="top"
          >
            <el-button
              type="text"
              @click="downloadExcel"
              style="margin:0 10px;"
              size="small"
            >
              <i class="iconfont icon-download1641806197857"></i>
            </el-button>
          </el-tooltip> -->
        </div>
      </div>
    </div>
    <my-table
      ref="table"
      v-loading="tableLoading"
      :dataList="abnormalList"
      :columns="abnormalColumns"
      :pagination="pagination"
      :options="{
        community: formInline.community,
        queryType: 'abnormal'
      }"
      border
      @sizeChange="handleSizeChange"
      @pageChange="handleCurrentChange"
      @filter="abnormalFilter"
      @selectionChange="handleSelectionChange"
      @getOptions="getOptions"
    />
    <my-dialog
      :showDialog="showDialog"
      :showConfirm="false"
      :showCancel="false"
      :title="$t('CVETable.revoke')"
      width="70%"
      @cancelClick="showDialog = false"
      @close="showDialog = false"
    >
      <el-form
        :model="revokeInfo"
        label-width="100px"
        :rules="ruleList"
        ref="abnormalInfoForm"
      >
        <el-form-item :label="$t('cve.revokeReason')" prop="reason">
          <el-input
            v-model="revokeInfo.reason"
            placeholder=""
            type="textarea"
          ></el-input>
        </el-form-item>
      </el-form>
      <div class="dialogBtns">
        <el-button type="primary" class="txt-btn" @click="revokeAbnormal">{{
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
import request from '@/majun/src/api/interceptor.ts'
import { getPersonInfo } from '@/majun/src/api/home'
import myTable from '@/majun/src/components/myTable.vue'
import myDialog from '@/majun/src/components/myDialog.vue'
import { filterData, downloadFile, exportExcelData } from './exportMethods'
import { vulnerabilityView } from '@/majun/src/api/apiConfig'
import {
  ABNORMAL_COLUMNS,
  formatQueryTime,
  OPERATION_TYPE,
  formatSeriesTime,
  baseCveUrl
} from './columns'
import { exportExcel } from '@/majun/src/utils/xlsx.js'
import { mapState, mapGetters } from 'pinia'
import { formatTime } from '@/majun/src/filters/filters.js'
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
  props: ['contentWidth', 'formInline', 'active'],
  components: {
    myTable,
    myDialog
  },
  data () {
    return {
      pagination: paginationSetting(),
      abnormalList: [],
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
        abnormalOperator: []
      },
      abnormalCreateTime: [],
      issuePlanClosedTime: [],
      abnormalReason: '',
      abnormalSelection: [],
      revokeInfo: {
        reason: ''
      },
      showDialog: false,
      ruleList: {
        reason: [{ required: true, message: '必填', trigger: 'blur' }]
      },
      tableLoading: false
    }
  },
  mounted () {},
  methods: {
    setOptions (data) {
      this.$refs.table.setOptions(data)
    },
    getOptions (info) {
      const data = {
        organization: this.formInline.community,
        queryField: info.queryField,
        pageSize: info.pageSize,
        pageNum: info.pageNum,
        screeningData: info.searchInfo
      }
      request({
        method: 'post',
        url: `${vulnerabilityView}/cve-repair/get-cve-screeningData`,
        data,
        headers: { hide: true }
      }).then(({ result, code }) => {
        if (code === 200) {
          result.type = info.queryField
          this.setOptions(result)
        } else {
          this.$message.error(res.message)
        }
      })
    },
    getAbnormalData () {
      this.tableLoading = true
      const url = '/cve-repair/query-abnormal-data'
      const params = {
        seriesTime: formatSeriesTime(this.formInline.year),
        pageNum: this.pagination.currentPage,
        pageSize: this.pagination.pageSize,
        organization: this.formInline.community,
        branchesName: this.formInline.version,
        repositoryType: this.formInline.repository,
        personLabel: this.formInline.maintenance,
        sort: 'abnormalCreateTimeDesc',
        ...this.queryList,
        abnormalReason: this.abnormalReason ? [this.abnormalReason] : [],
        abnormalCreateTime: formatQueryTime(this.abnormalCreateTime),
        issuePlanClosedTime: formatQueryTime(this.issuePlanClosedTime)
      }
      getPersonInfo(url, 'POST', params)
        .then(res => {
          if (res.code === 200) {
            this.abnormalList = res.result.list.map(item => {
              item.cveNumUrl = `${baseCveUrl}${item.cveNum}`
              return { ...item }
            })
            this.pagination.total = res.result.size
          } else {
            this.abnormalList = []
            this.pagination.total = 0
            this.$message.error(res.message)
          }
          this.tableLoading = false
        })
        .catch(() => {
          this.abnormalList = []
          this.tableLoading = false
        })
    },
    formatOption (data) {
      let res = []
      if (data && data.length) {
        res = data.map(d => {
          return { label: d, value: d }
        })
      }
      return res
    },
    search () {
      this.pagination.currentPage = 1
      this.getAbnormalData()
    },
    handleSizeChange (val) {
      this.pagination.currentPage = 1
      this.pagination.pageSize = val
      this.getAbnormalData()
    },
    handleCurrentChange (val) {
      this.pagination.currentPage = val
      this.getAbnormalData()
    },
    abnormalFilter ({ name, data }) {
      this.queryList[name] = data.map(item => item.value)
      this.pagination.currentPage = 1
      this.getAbnormalData()
    },
    initData () {
      if (!this.formInline.community) {
        this.abnormalList = []
        return
      }
      this.queryList = {}
      this.search()
      this.changeScreen = false
    },
    downloadExcel () {
      const header = {}
      if (this.abnormalList.length) {
        const options = {
          seriesTime: formatSeriesTime(this.formInline.year),
          organization: this.formInline.community,
          branchesName: this.formInline.version,
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          sort: 'abnormalCreateTimeDesc',
          ...this.queryList,
          abnormalCreateTime: formatQueryTime(this.abnormalCreateTime),
          issuePlanClosedTime: formatQueryTime(this.issuePlanClosedTime)
        }
        exportExcelData('cveRepair/export-abnormal-data', options, '异常数据报表')
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty')
        })
      }
    },
    handleSelectionChange (val) {
      this.abnormalSelection = val
    },
    openDialog () {
      if (!this.abnormalSelection || !this.abnormalSelection.length) {
        this.$message.warning('请选择！')
        return
      }
      if (this.$refs['abnormalInfoForm']) {
        this.$refs['abnormalInfoForm'].resetFields()
      }
      this.revokeInfo.reason = ''
      this.showDialog = true
    },
    revokeAbnormal () {
      this.$refs['abnormalInfoForm'].validate(valid => {
        if (valid) {
          const url = `/cve-repair/undo-abnormal/${this.formInline.community}`
          const data = {
            cveIds: this.abnormalSelection.map(item => item.id),
            undoReason: this.revokeInfo.reason
          }
          getPersonInfo(url, 'POST', data).then(res => {
            if (res.code === 200) {
              this.$message.success('已撤销！')
              this.search()
              this.showDialog = false
              this.$emit('refresh')
            } else {
              this.$message.error(res.message)
            }
          })
            .catch(error => {
              this.$message.error(error.message)
            })
        }
      })
    }
  },
  computed: {
    ...mapGetters(['getUser'])
  },
  watch: {
    formInline: {
      deep: true,
      handler: function () {
        if (this.active === 'abnormal') {
          this.initData()
        }
      }
    },
    active: function (newVal) {
      // if(newVal === 'abnormal' && this.changeScreen) {
      if (newVal === 'abnormal') {
        this.initData()
      }
    },
    '$i18n.locale': function () {
      this.initData()
    }
  }
}
</script>
<style lang="less" scoped>
.el-icon-question {
  color: #a7a8bc;
  font-size: 16px;
}
</style>
<style lang="less">
.abnormalTipsTooltip.el-tooltip__popper {
  .content {
    line-height: 24px;
    margin-bottom: 10px;
  }
}
</style>
