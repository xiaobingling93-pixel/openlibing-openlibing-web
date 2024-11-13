<template>
  <div class="tabContent">
    <div class="tableTop">
      <div class="title">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t("cve.submitIssueBills") }}
      </div>
    </div>
    <div class="tableTop">
      <div class="queryList" style="width:100%; justify-content: space-between">
        <el-form label-width="96px" :model="queryList">
          <el-form-item :label="$t('CVETable.vulnerabilityNo')">
            <el-input v-model="queryList.cveId" @change="search" clearable></el-input>
          </el-form-item>
          <el-form-item :label="$t('CVETable.issueBillSn')">
            <el-input v-model="queryList.issueBillSn" @change="search" clearable></el-input>
          </el-form-item>
          <el-form-item :label="$t('CVETable.softwarePackage')">
            <el-input v-model="queryList.software" @change="search" clearable></el-input>
          </el-form-item>
          <el-form-item :label="$t('CVETable.date')">
            <el-date-picker
              style="width:300px"
              v-model="issueCreatedTime"
              type="daterange"
              value-format="yyyy-MM-dd HH:mm:ss"
              format="yyyy-MM-dd"
              :range-separator="$t('cve.to')"
              :start-placeholder="$t('daily.start')"
              :end-placeholder="$t('daily.end')"
              clearable
              @change="search"
            >
            </el-date-picker>
          </el-form-item>
        </el-form>
        <div class="topBtns">
          <el-button
            v-if="!canHandle('submit_issue_bills:upload')"
            type="primary"
            @click="openDialog"
          >
            一键提单
          </el-button>
        </div>
      </div>
    </div>
    <my-table
      v-loading="tableLoading"
      :dataList="tableList"
      :columns="columns"
      :pagination="pagination"
      border
      @sizeChange="handleSizeChange"
      @pageChange="handleCurrentChange"
    />
    <my-dialog
      :showDialog="showEncrptyDialog"
      :showConfirm="false"
      :showCancel="false"
      title="一键提单数据"
      width="70%"
      :close-on-click-modal="false"
      @close="showEncrptyDialog = false"
    >
      <div v-if="submitSucceed" class="dataBox">
        <div class="box">
          <div class="txt">重复提交数据</div>
          <my-table
            :dataList="existsData"
            :columns="dialogColumns"
            :show-pagination="false"
          />
        </div>
        <div>
          <div class="txt">成功提交数据</div>
          <my-table
            :dataList="succeededData"
            :columns="dialogColumns"
            :show-pagination="false"
          />
        </div>
      </div>
      <template v-else>
        <div class="part1">
          <el-input
            type="textarea"
            v-model="code"
            placeholder="粘贴加密字符串"
            :autosize="{ minRows: 4}"
            clearable
          >
          </el-input>
          <el-button type="primary" @click="decrypt">解密</el-button>
        </div>
        <div class="part2">
          <my-table
            v-loading="dialogLoading"
            :dataList="dataList"
            :columns="dialogPendingColumns"
            :show-pagination="false"
          />
          <el-button type="primary" @click="submit" :loading="submitLoading">提交</el-button>
        </div>
      </template>
    </my-dialog>
  </div>
</template>
<script>
import { getPersonInfo } from '@/majun/src/api/home'
import { mapGetters } from 'pinia'
import myTable from '@/majun/src/components/myTable.vue'
import myDialog from '@/majun/src/components/myDialog.vue'
import { CVE_SUBMIT_COLUMNS, OPERATION_TYPE } from './columns'
import dayjs from 'dayjs'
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
  props: ['formInline', 'cveActive', 'active'],
  components: { myTable, myDialog },
  data () {
    return {
      pagination: paginationSetting(),
      showEncrptyDialog: false,
      code: '',
      dataList: [],
      columns: [],
      dialogPendingColumns: [],
      tableList: [],
      issueCreatedTime: [],
      queryList: {},
      changeScreen: true,
      existsData: [],
      succeededData: [],
      tableLoading: false,
      dialogLoading: false,
      submitSucceed: false,
      submitLoading: false,
      dialogColumns: CVE_SUBMIT_COLUMNS
    }
  },
  mounted () {
    if (this.$route.query && this.$route.query.code) {
      this.getSubmitData()
    }
    this.columns = JSON.parse(JSON.stringify(CVE_SUBMIT_COLUMNS)).slice(0, CVE_SUBMIT_COLUMNS.length - 1)
    this.dialogPendingColumns = JSON.parse(JSON.stringify(CVE_SUBMIT_COLUMNS)).slice(0, CVE_SUBMIT_COLUMNS.length - 3)
  },
  methods: {
    getSubmitData () {
      this.code = this.$route.query.code
      this.decrypt()
      this.showEncrptyDialog = true
    },
    getDataList () {
      if (!this.formInline.community) {
        return
      }
      this.tableLoading = true
      const url = '/cve-manager/query-issue-bill'
      const data = {
        organization: this.formInline.community,
        pageSize: this.pagination.pageSize,
        pageNum: this.pagination.currentPage,
        ...this.queryList,
        startTime: this.issueCreatedTime && this.issueCreatedTime.length ? this.issueCreatedTime[0] : '',
        endTime: this.issueCreatedTime && this.issueCreatedTime.length ? this.addDate(this.issueCreatedTime[1]) : ''
      }
      getPersonInfo(url, 'POST', data, {}).then(res => {
        if (res.code === 200) {
          res.result.list.forEach(item => {
            item.issueBillStatus = item.issueBillStatus === 0
              ? '成功'
              : item.issueBillStatus === 1
                ? '失败'
                : ''
          })
          this.tableList = res.result.list
          this.pagination.total = res.result.size
        } else {
          this.tableList = []
          this.pagination.total = 0
          this.$message.error(res.message)
        }
        this.tableLoading = false
      }).catch(() => {
        this.tableLoading = false
        this.tableList = []
        this.pagination.total = 0
      })
    },
    addDate (date) {
      return dayjs(date)
        .add(1, 'day')
        .format('YYYY-MM-DD HH:mm:ss')
    },
    openDialog () {
      this.showEncrptyDialog = true
      this.submitSucceed = false
      this.existsData = []
      this.succeededData = []
    },
    decrypt () {
      if (!this.code) {
        this.$message.warning('请粘贴加密字符串！')
        return
      }
      const url = '/cve-manager/parsing-copy-data'
      const data = {
        copyDataStr: this.code
      }
      this.dialogLoading = true
      getPersonInfo(url, 'POST', data, {}).then(res => {
        if (res.code === 200) {
          this.dataList = res.result
        } else {
          this.$message.error(res.message)
        }
        this.dialogLoading = false
      }).catch((error) => {
        this.dialogLoading = false
        this.$message.error(error.message)
      })
    },
    submit () {
      this.submitLoading = true
      const url = '/cve-manager/upload-cve-data'
      const data = {
        organization: this.formInline.community,
        infoVos: this.dataList
      }
      getPersonInfo(url, 'POST', data).then(res => {
        if (res.code === 200) {
          this.submitSucceed = true
          const { existsData, executableData } = res.result
          this.existsData = this.formatSubmitData(existsData)
          this.succeededData = this.formatSubmitData(executableData)
          this.search()
          this.$message.success('提单成功！')
        } else {
          this.$message.error(res.message)
        }
        this.submitLoading = false
      }).catch((error) => {
        this.$message.error(error.message)
        this.submitLoading = false
      })
    },
    formatSubmitData (data) {
      let res = data
      if (res.length) {
        res.forEach(item => {
          item.flag = item.flag === '0' ? '其他' : item.flag === '1' ? 'MaJun' : ''
          item.issueBillStatus = item.issueBillStatus === '0'
            ? '成功'
            : item.issueBillStatus === '1'
              ? '失败'
              : ''
        })
      } else {
        res = []
      }
      return res || []
    },
    handleSizeChange (val) {
      this.pagination.pageSize = val
      this.getDataList()
    },
    handleCurrentChange (val) {
      this.pagination.currentPage = val
      this.getDataList()
    },
    search () {
      this.pagination.currentPage = 1
      this.getDataList()
      this.changeScreen = false
    }
  },
  computed: {
    ...mapGetters(['getUser'])
  },
  watch: {
    formInline: {
      handler: function () {
        if (this.active === 'allView' && this.cveActive === 'submitIssueBills') {
          this.search()
        } else {
          this.changeScreen = true
        }
      },
      deep: true
    },
    cveActive: function (newVal) {
      if (newVal === 'submitIssueBills') {
        if (this.changeScreen) {
          this.search()
        }
      }
    },
    active: function (newVal) {
      if (newVal === 'allView' && this.cveActive === 'submitIssueBills') {
        if (this.changeScreen) {
          this.search()
        }
      }
    },
    '$i18n.locale': function () {
      this.search()
    }
  }
}
</script>
<style lang="less" scoped>

</style>
<style lang="less">
.el-dialog__wrapper .el-dialog__body{
  .part1{
    margin-bottom: 30px;
    .el-textarea{
      display: inline-block;
      width: 90%;
    }
    .el-button{
      float: right;
    }
  }
  .part2{
    text-align: center;
    .el-button{
      margin-top:30px;
    }
    .txt{
      text-align: left;
      margin-bottom: 20px;
      font-size: 16px;
      color: #000;
      font-weight: bold;
    }
  }
  .dataBox{
    .el-table__body-wrapper{
      max-height: calc(80vh - 470px);
    }
    .box{
      margin-bottom: 20px;
      padding-bottom: 20px;
      border-bottom: 2px dashed #DEE3ED;
    }
    .txt{
      font-size: 16px;
      margin-bottom: 15px;
    }
  }
}
</style>
