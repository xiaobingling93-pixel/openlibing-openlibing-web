<template>
  <div class="issue cve-container">
    <div class="issue-form">
      <div class="title">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('feedBack.service') }}
      </div>
      <el-form label-width="auto" :model="issueInForm">
        <el-form-item :label="$t('feedBack.serviceName')">
          <el-select
            :placeholder="$t('feedBack.plzSelectModule')"
            size="small"
            clearable
            v-model="issueInForm.serviceModule"
            @change="getIssueList"
          >
            <el-option
              v-for="item in feedbackModuleList"
              :key="item.value"
              :label="item.name"
              :value="item.name"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('workbench.questionType')">
          <el-select
            :placeholder="$t('feedBack.plzSelectApplicationType')"
            size="small"
            clearable
            v-model="issueInForm.problemType"
            @change="getIssueList"
          >
            <el-option
              v-for="item in feedbackTypeList"
              :key="item.value"
              :label="$t(item.label)"
              :value="item.name"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('issueTrack.currentStatus')">
          <el-select
            :placeholder="$t('feedBack.plzSelectTaskStatus')"
            size="small"
            clearable
            v-model="issueInForm.status"
            @change="getIssueList"
          >
            <el-option
              v-for="(item, index) in statusList"
              :key="index"
              :label="item.name" :value="item.value"
            >
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
    </div>
    <div class="issue-table cve-table">
      <el-table :data="issueList" border height="auto">
        <template slot="empty">
          <Empty />
        </template>
        <el-table-column v-for="(item, index) in devColums" :key="index" :prop="item.prop" :label="$t(item.label)"
          :min-width="item.width" :show-overflow-tooltip="true">
          <template slot-scope="scope">
            <span v-if="scope.column.property === 'status'">{{
              scope.row[scope.column.property]
                | formatStatus({
                  '0': $t('feedBack.ToBeAllocated'),
                  '1': $t('cve.progressing'),
                  '2': $t('feedBack.ToBeVerified'),
                  '3': $t('cve.completed')
                })
            }}</span>
            <div v-else>
              <span>
                {{
                  scope.column.property === 'progress' &&
                  scope.row[scope.column.property]
                    ? scope.row[scope.column.property] + '%'
                    : scope.row[scope.column.property]
                }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('feedBack.IsItTimeout')" width="120">
          <template slot-scope="{ row }">
            <div class="check-result" v-if="row.expectDate">
              <img :src="handleCheckResultIcon(row)" />
              <span>{{ row.isTimeOut }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('CVETable.operate')" width="180" fixed="right">
          <template slot-scope="scope">
            <el-button @click.stop="handleClick(scope.row)" type="text" size="small">{{ $t('feedBack.QueryDetails') }}</el-button>
            <el-button @click.stop="updateProgress(scope.row)" type="text" size="small"
              :disabled="isDisabled(scope.row)">{{ $t('feedBack.updateProgress') }}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination
          background
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="issueInForm.pageNum"
          :page-sizes="[10, 20, 50,100]"
          :page-size="issueInForm.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
        >
        </el-pagination>
      </div>
    </div>
    <div class="el-drawer-main" v-if="isOpenDrawer">
      <el-drawer :before-close="handleClose" :visible.sync="isOpenDrawer" :with-header="false" size="45%"
        direction="rtl" ref="drawer">
        <dev-service-detail :serviceListDetails="serviceListDetails" />
      </el-drawer>
    </div>
    <div>
      <my-dialog
        v-if="showDialog"
        :showDialog="showDialog"
        :width="'30%'"
        :title="$t('feedBack.ModifyOrderProgress')"
        @confirmClick="submit"
        @cancelClick="closeDialog"
        @close="closeDialog"
      >
        <el-form
          :model="progressForm"
          :rules="progressRules"
          ref="progressForm"
          label-position="left"
          label-width="100px"
        >
          <el-form-item :label="$t('feedBack.progressRate')" prop="progress" :rules="[
              {
                required: true,
                type: 'number',
                min: 0,
                max: 100,
                message: $t('feedBack.plzEnterProgress'),
                trigger: 'blur'
              }
            ]">
            <el-input v-model.number="progressForm.progress"></el-input>
          </el-form-item>
          <el-form-item :label="$t('feedBack.problemReason')" prop="cause">
            <el-input type="textarea" v-model="progressForm.cause"></el-input>
          </el-form-item>
          <el-form-item :label="$t('feedBack.Solution')" prop="solution">
            <el-input type="textarea" v-model="progressForm.solution"></el-input>
          </el-form-item>
          <el-form-item :label="$t('feedBack.ProcessingResults')" prop="resolved">
            <el-input type="textarea" v-model="progressForm.resolved"></el-input>
          </el-form-item>
        </el-form>
      </my-dialog>
    </div>
    <img-preview :url="imgPreview.imgUrl" v-if="imgPreview.show" :show.sync="imgPreview.show"></img-preview>
  </div>
</template>
<script>
import { devColums } from '@/majun/src/views/management/issueListManage/children/column'
import {
  getFeedBackHeader,
  handleFeedbackByHeader,
  updateBill
} from '@/majun/src/api/home'
import { feedbackTypeList } from '@/majun/src/mock/data'
import dayjs from 'dayjs'

import MyDialog from '@/majun/src/components/myDialog.vue'
import Comment from './Comment.vue'
import ImgPreview from '@/majun/src/components/ImgPreview.vue'
import DownLoad from './DownLoad.vue'
import { handleContent } from '@/majun/src/utils/until.js'
import Empty from '@/majun/src/components/Empty.vue'
import { mapState } from 'pinia'
import devServiceDetail from './devServiceDetail.vue'

export default {
  data () {
    return {
      feedbackModuleList: [],
      feedbackTypeList,
      devColums,
      total: 1,
      issueInForm: {
        serviceModule: '',
        problemType: '',
        status: '',
        pageNum: 1,
        pageSize: 10,
        id: ''
      },
      progressForm: {
        id: '',
        progress: '',
        cause: '',
        solution: '',
        resolved: ''
      },
      progressRules: {},
      errorMessage: '',
      issueList: [],
      showOperated: false,
      isOpenDrawer: false,
      serviceListDetails: {},
      supporList: [],
      isDetail: true,
      showDialog: false,
      imgPreview: {
        imgUrl: '',
        show: false
      },
      disabledForm: false,
      isOpenDetail: false,
      statusList: [
        // { name: this.$t('feedBack.ToBeAllocated'), value: '0' },
        { name: this.$t('cve.progressing'), value: '1' },
        { name: this.$t('feedBack.ToBeVerified'), value: '2' },
        { name: this.$t('cve.completed'), value: '3' }
      ]
    }
  },

  components: {
    MyDialog,
    ImgPreview,
    Comment,
    DownLoad,
    Empty,
    devServiceDetail
  },

  computed: {},
  watch: {
    '$route.query': {
      immediate: true,
      deep: true,
      handler (query) {
        if (Object.keys(query).length) {
          this.issueInForm = { ...this.issueInForm, ...query }
          this.disabledForm = true
        } else {
          this.disabledForm = false
          this.issueInForm = {
            serviceModule: '',
            problemType: '',
            status: '',
            pageNum: 1,
            pageSize: 10,
            id: ''
          }
        }
        this.isOpenDetail = query.isOpenDetail === '1'
        this.getIssueList()
      }
    }
  },
  methods: {
    handleBillDes (des) {
      const filterHtml = handleContent(des)
      return filterHtml
    },
    isDisabled (row) {
      // if (row.problemType === '咨询类') {
      //   return row.status >= 1
      // } else {
      //   return row.status >= 2
      // }
      return row.status >= 2
    },
    enlargeImages (e) {
      if (e.target.tagName === 'IMG') {
        this.imgPreview.imgUrl = e.target.src
        this.imgPreview.show = true
      }
    },
    async getIssueList () {
      this.issueList = []
      this.total = 0
      try {
        let { result } = await getFeedBackHeader(this.issueInForm)
        result && (this.issueList = result.feedbackContents)
        this.total = result.count || 0
        result.admin && (this.showOperated = true)
        if (this.isOpenDetail) {
          this.handleClick(result.feedbackContents[0])
          this.isOpenDetail = false
        }
      } catch (error) {
        throw new Error(error.message)
      }
    },
    async updateServiceList (data, id, type) {
      try {
        let res = await updateBill(data, id, type)
        res.code === 200 &&
          this.$message({ type: 'success', message: res.message })
        this.isOpenDrawer = false
        this.getIssueList()
        this.closeDialog()
      } catch (error) {
        throw new Error(error.message)
      }
    },
    handleCheckResultIcon (row) {
      let endTime = dayjs(row.endDate).format('YYYY-MM-DD')
      let expectTime = row.expectDate
      let currentTime = dayjs(new Date()).format('YYYY-MM-DD')
      if (row.status === 3) {
        if (dayjs(endTime).diff(dayjs(expectTime), 'day') <= 0) {
          row.isTimeOut = this.$t('CVETable.no')
          return require('@/majun/src/assets/images/success.png')
        } else {
          row.isTimeOut = this.$t('CVETable.yes')
          return require('@/majun/src/assets/images/falid.png')
        }
      } else {
        if (dayjs(currentTime).diff(dayjs(expectTime), 'day') <= 0) {
          row.isTimeOut = this.$t('CVETable.no')
          return require('@/majun/src/assets/images/success.png')
        } else {
          row.isTimeOut = this.$t('CVETable.yes')
          return require('@/majun/src/assets/images/falid.png')
        }
      }
    },
    async handleClick (row) {
      const result = await this.getFeedbackById(row.id)
      this.serviceListDetails = { ...result }
      this.isOpenDrawer = true
    },
    handleClose () {
      this.isOpenDrawer = false
    },
    handleSizeChange (pageSize) {
      this.issueInForm.pageSize = pageSize
      this.issueInForm.pageNum = 1
      this.getIssueList()
    },
    handleCurrentChange (pageNUmer) {
      this.issueInForm.pageNum = pageNUmer
      this.getIssueList()
    },
    handleCause (val) {
      if (val === '100') {
        this.isDisplayCause = true
      } else {
        this.isDisplayCause = false
      }
    },
    async submit () {
      this.$refs['progressForm'].validate(valid => {
        if (valid) {
          let { id } = this.progressForm
          handleFeedbackByHeader(this.progressForm, id).then(res => {
            if (res.code && res.code === 200) {
              this.$message({ type: 'success', message: res.message })
              this.closeDialog()
              this.getIssueList()
              this.setRefreshFeedbackCount(true)
            } else {
              this.$message.error(res.message)
            }
          }).catch(error => {
            throw new Error(error.message)
          })
        }
      })
    },
    updateProgress (row) {
      if (row.problemType === '咨询类') {
        this.progressRules = {}
      } else {
        this.progressRules = {
          cause: [{ required: true, message: this.$t('feedBack.plzEnterProblemReason'), trigger: 'blur' }],
          solution: [
            { required: true, message: this.$t('feedBack.plzEnterSolution'), trigger: 'blur' }
          ],
          resolved: [
            { required: true, message: this.$t('feedBack.plzEnterResult'), trigger: 'blur' }
          ]
        }
      }
      this.showDialog = true
      this.progressForm = { ...row }
    },
    closeDialog () {
      this.showDialog && this.$refs['progressForm'].resetFields()
      this.showDialog = false
      this.isDisplayCause = false
    },
    ...mapState(['setRefreshFeedbackCount'])
  },
  async mounted () {
    this.feedbackModuleList = await this.getServiceModules()
    const { status } = this.$route.query
    this.issueInForm.status = status || ''
  }
}
</script>
<style lang="less" scoped>
.issue {
  width: 100%;
  height: 100%;
  background: #fff;
  padding: 20px;
  box-sizing: border-box;
  overflow-y: auto;
  .issue-form {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    .title {
      font-size: 16px;
      font-weight: bold;
      color: #191a35;
      .icons {
        display: inline-block;
        span {
          display: inline-block;
          height: 14px;
          width: 14px;
          border-radius: 50%;
          &.blue {
            background-color: #4971ff;
          }
          &.black {
            background-color: #021457;
            margin-left: -10px;
          }
        }
      }
    }
    .el-form {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      &:first-child {
        margin-left: 0;
      }
      .el-form-item {
        margin: 0px 0px 0px 20px;
      }
    }
  }
  .issue-table {
    .check-result {
      display: flex;
      align-items: center;
      img {
        width: 16px;
        height: 16px;
        margin-right: 5px;
      }
    }
    /deep/.el-table__body-wrapper{
      max-height: calc(100vh - 310px);
      height: auto !important;
    }
  }
  .el-drawer-main {
    width: 100%;
    height: 100%;
    /deep/.el-drawer{
      border-radius: 4px 0 0 4px;
    }
    /deep/.el-drawer__body {
      overflow-y: auto;
    }
    .container {
      width: 100%;
      padding: 20px;
      box-sizing: border-box;
      .el-divider {
        margin: 5px 0;
      }
      .column {
        font-size: 16px;
        font-weight: bold;
        color: #000000;
      }
      .font-color {
        color: #999;
      }
      .service-detail {
        .service {
          margin: 15px 0;
          box-sizing: border-box;
          .service-tl-cn {
            margin-top: 10px;
          }
        }
        .service-submit {
          margin-top: 10px;
          padding: 10px 0px;
          border-top: 1px dashed #ccc;
          border-bottom: 1px dashed #ccc;
        }
        .service-des {
          margin: 5px 0;
          padding: 10px 0px;
          .service-ds-cn {
            margin-top: 10px;
            color: #000000;
          }
        }
        .txt{
          color: #000000;
          font-size: 16px;
        }
      }
      ul {
        list-style: none;
        display: flex;
        li {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          span {
            width: 100%;
            margin: 5px 0;
            padding-left: 5px;
          }
        }
      }
    }
  }
  .pagination {
    text-align: right;
    margin-top: 20px;
  }

  .issue-form {
    .el-form-item {
      margin-bottom: 0;
    }
    .el-input {
      width: 80%;
    }
  }
}
</style>
