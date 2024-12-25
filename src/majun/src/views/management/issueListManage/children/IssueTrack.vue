<template>
  <div class="issue">
    <div class="issue-form">
      <div class="subTitle">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('common.issueTrackManagement') }}
      </div>
      <el-form label-width="auto" :model="issueInForm">
        <el-form-item :label="$t('issueTrack.manager')">
          <el-select :placeholder="$t('issueTrack.plsSelectReviewer')" size="small" v-model="issueInForm.proManage" @change="getIssueList">
            <el-option :label="$t('CVETable.all')" value="5"></el-option>
            <el-option :label="getUser.giteeLogin" value="1"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('feedBack.serviceName')">
          <el-select :placeholder="$t('issueTrack.plsSelectModule')" size="small" clearable :disabled="disabledForm"
            v-model="issueInForm.serviceModule" @change="getIssueList">
            <el-option v-for="item in feedbackModules" :key="item.value" :label="item.name" :value="item.name">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('workbench.questionType')">
          <el-select :placeholder="$t('issueTrack.plsSelectQuestionType')" size="small" clearable :disabled="disabledForm"
            v-model="issueInForm.problemType" @change="getIssueList">
            <el-option v-for="item in feedbackTypeList" :key="item.value" :label="$t(item.label)" :value="item.name">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('issueTrack.currentStatus')">
          <el-select :placeholder="$t('feedBack.plzSelectTaskStatus')" size="small" clearable v-model="issueInForm.status" @change="getIssueList">
            <el-option :label="$t('feedBack.ToBeAllocated')" value="0"></el-option>
            <el-option :label="$t('cve.progressing')" value="1"></el-option>
            <el-option :label="$t('feedBack.ToBeVerified')" value="2"></el-option>
            <el-option :label="$t('cve.completed')" value="3"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('issueTrack.handler')">
          <el-select :placeholder="$t('issueTrack.plsSelectPerson')" size="small" clearable v-model="issueInForm.headerId" @change="getIssueList">
            <el-option v-for="item in supports" :key="item.id" :label="item.supportNickname" :value="item.supportId">
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
    </div>
    <div class="issue-table">
      <el-table :data="issueList" border style="width: 100%">
        <template slot="empty">
          <Empty />
        </template>
        <el-table-column v-for="(item, index) in colums" :key="index" :prop="item.prop" :label="$t(item.label)"
          :min-width="item.width" :show-overflow-tooltip="true">
          <template slot-scope="scope">
            <div
              v-if="scope.column.property === 'status'"
              :class="['statusResult', 'statusResult_'+scope.row[scope.column.property]]"
            >
              {{
              scope.row[scope.column.property]
              | formatStatus({
              '0': $t('feedBack.ToBeAllocated'),
              '1': $t('cve.progressing'),
              '2': $t('feedBack.ToBeVerified'),
              '3': $t('cve.completed')
              })
              }}
            </div>
            <el-progress
              style="width: 100%"
              :stroke-width="8"
              v-else-if="scope.column.property === 'progress'"
              :percentage="scope.row[scope.column.property]"
            ></el-progress>
            <span v-else>
              {{
              scope.column.property === 'progress' &&
              scope.row[scope.column.property]
              ? scope.row[scope.column.property] + '%'
              : scope.row[scope.column.property]
              }}
            </span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('feedBack.IsItTimeout')" min-width="100" fixed="right">
          <template slot-scope="{ row }">
            <div class="check-result" :class="row.timeoutClass" v-if="row.expectDate">
              <img :src="handleCheckResultIcon(row)" />
              <span>{{ row.isTimeOut }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('platformRelease.operation')" width="220" fixed="right">
          <template slot-scope="scope">
            <el-button @click="openDetailDrawer(scope.row)" type="text" size="small">{{ $t('staticCheck.scanning.detail') }}</el-button>
            <el-button v-show="isOwnBill(scope.row)" :disabled="scope.row.status !== 0"
              @click="scope.row.status === 0 && closeServiceList(scope.row)" type="text" size="small">{{ $t('issueTrack.closeServiceOrder') }}</el-button>
            <el-button v-show="isOwnBill(scope.row)" :disabled="scope.row.status !== 0"
              @click="scope.row.status === 0 && handleDeleted(scope.row.id)" type="text" size="small">{{ $t('common.deleted') }}</el-button>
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
        ></el-pagination>
      </div>
    </div>
    <div class="el-drawer-main" v-if="isOpenDrawer">
      <el-drawer
        :before-close="handleClose"
        :visible.sync="isOpenDrawer"
        :with-header="false"
        :size="800"
        direction="rtl"
        ref="drawer"
      >
        <div class="container">
          <div class="column">{{ $t('issueTrack.serviceOrderDetails') }}</div>
          <div class="service-detail">
            <!-- <span class="font-color">服务单标题</span> -->
            <div class="service-tl-cn">
              <span>{{ serviceListDetails.title || $t('CVETable.None') }}</span>
            </div>
            <div class="service-des">
              <div class="des-item">
                <div class="des-label">
                  <img src="@/majun/src/assets/images/management/createrName.png" alt="">
                  <span class="font-color">{{ $t('issueTrack.submitter') }}</span>
                </div>
                <div class="service-ds-cn">{{ serviceListDetails.createrName || '--' }}</div>
              </div>
              <div class="des-item">
                <div class="des-label">
                  <img src="@/majun/src/assets/images/management/createDate.png" alt="">
                  <span class="font-color">{{ $t('platformRelease.time') }}</span>
                </div>
                <div class="service-ds-cn">{{ serviceListDetails.createDate || '--' }}</div>
              </div>
              <div class="des-item">
                <div class="des-label">
                  <img src="@/majun/src/assets/images/management/contactWay.png" alt="">
                  <span class="font-color">{{ $t('feedBack.contact') }}</span>
                </div>
                <div class="service-ds-cn">{{ serviceListDetails.contactWay || '--' }}</div>
              </div>
              <div class="des-item">
                <div class="des-label">
                  <img src="@/majun/src/assets/images/management/status.png" alt="">
                  <span class="font-color">{{ $t('platformRelease.status') }}</span>
                </div>
                  <div class="statusResult" :class="'statusResult_'+serviceListDetails.status">
                    {{
                    serviceListDetails.status
                    | formatStatus({
                    '0': $t('feedBack.ToBeAllocated'),
                    '1': $t('cve.progressing'),
                    '2': $t('feedBack.ToBeVerified'),
                    '3': $t('cve.completed')
                    })
                    }}
                </div>
              </div>
              <div class="des-item">
                <div class="des-label">
                  <img src="@/majun/src/assets/images/management/header.png" alt="">
                  <span class="font-color">{{ $t('issueTrack.feedbackType') }}</span>
                </div>
                <div class="service-ds-cn">{{ serviceListDetails.problemType || '--' }}</div>
              </div>
              <div class="des-item">
                <div class="des-label">
                  <img src="@/majun/src/assets/images/management/content.png" alt="">
                  <span class="font-color">{{ $t('daily.description') }}</span>
                </div>
                <div class="service-ds-cn">
                  <span v-html="handleBillDes(serviceListDetails.content)" @click.stop="enlargeImages($event)"></span>
                </div>
              </div>
              <div class="des-item">
                <div class="des-label">
                  <img src="@/majun/src/assets/images/management/result.png" alt="">
                  <span class="font-color">{{ $t('feedBack.ProcessingResults') }}</span>
                </div>
                <div class="service-ds-cn result">
                  <p>
                    <span>【{{ $t('feedBack.problemReason') }}】:</span>
                    <span>{{ serviceListDetails.cause }}</span>
                  </p>
                  <p style="margin-top: 10px">
                    <span>【{{ $t('feedBack.Solution') }}】:</span>
                    <span>{{ serviceListDetails.solution }}</span>
                  </p>
                  <p style="margin-top: 10px">
                    <span>【{{ $t('feedBack.ProcessingResults') }}】:</span>
                    <span>{{ serviceListDetails.resolved }}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div class="seivice-duty">
            <div class="des-item" v-if="serviceListDetails.serviceLevel !== null">
              <div class="des-label">
                <img src="@/majun/src/assets/images/management/header.png" alt="">
                <span class="font-color">{{ $t('feedBack.ServiceEvaluation') }}</span>
              </div>
              <div class="service-ds-cn serviceLevel">
                <span>{{ $t('feedBack.ServiceEvaluationTip') }}</span>
                <el-rate v-model="serviceListDetails.serviceLevel" disabled></el-rate>
              </div>
            </div>
            <template v-if="
                isOwnBill(serviceListDetails) && serviceListDetails.status < 2
              ">
              <div class="des-item elForm">
                <div class="des-label">
                  <img src="@/majun/src/assets/images/management/expectDate.png" alt="">
                  <span class="font-color">{{ $t('issueTrack.serviceOrderAllocation') }}</span>
                </div>
                <el-form label-width="124px" :model="dutyInForm" :rules="dutyInRule" ref="dutyInForm">
                  <el-form-item :label="$t('issueTrack.developPerson')" prop="headerId">
                    <el-select v-model="dutyInForm.headerId" :placeholder="$t('common.pleaseSlect')" size="mini" filterable>
                      <el-option v-for="item in supports" :key="item.id" :label="item.supportNickname"
                        :value="item.supportId"></el-option>
                    </el-select>
                  </el-form-item>
                  <el-form-item :label="$t('issueTrack.expectDate')" prop="expectDate">
                    <el-date-picker size="mini" type="date" :placeholder="$t('issueTrack.selectDate')" style="width: 100%"
                      value-format="yyyy-MM-dd" :picker-options="handleDate" v-model="dutyInForm.expectDate">
                    </el-date-picker>
                  </el-form-item>
                  <el-button size="mini" type="primary" @click="assignResponsibility(serviceListDetails.id)">保存</el-button>
                </el-form>
              </div>
            </template>
            <template v-else>
              <div class="des-item">
                <div class="des-label">
                  <img src="@/majun/src/assets/images/management/header.png" alt="">
                  <span class="font-color">{{ $t('issueTrack.developPerson') }}</span>
                </div>
                <div class="service-ds-cn">{{ serviceListDetails.header || '--' }}</div>
              </div>
              <div class="des-item">
                <div class="des-label">
                  <img src="@/majun/src/assets/images/management/expectDate.png" alt="">
                  <span class="font-color">{{ $t('issueTrack.expectedCompletionTime') }}</span>
                </div>
                <div class="service-ds-cn">{{ serviceListDetails.expectDate || '--' }}</div>
              </div>
              <div class="des-item">
                <div class="des-label">
                  <img src="@/majun/src/assets/images/management/expectDate.png" alt="">
                  <span class="font-color">{{ $t('issueTrack.actualCompletionTime') }}</span>
                </div>
                <div class="service-ds-cn">{{ serviceListDetails.endDate || '--' }}</div>
              </div>
            </template>
            <div class="des-item comments">
              <div class="des-label">
                <img src="@/majun/src/assets/images/management/status.png" alt="">
                <span class="font-color">{{ $t('feedBack.UserComments') }}</span>
              </div>
              <div class="service-ds-cn">
                <comment :commentContents.sync="serviceListDetails.commentContents" :id="serviceListDetails.id" />
              </div>
            </div>
          </div>
        </div>
      </el-drawer>
    </div>
    <el-dialog
      v-if="showDialog"
      :visible.sync="showDialog"
      :width="'30%'"
      :title="$t('daily.close')"
      custom-class="backendDialog"
    >
      <el-form :model="progressForm" :rules="progressRules" ref="progressForm" label-position="left"
        label-width="100px">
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
      <div class="dialogBtns">
        <el-button @click="submit" type="primary"
          >{{ $t('common.confirm') }}</el-button
        >
        <el-button @click="closeDialog" type="info">{{ $t('feedBack.cancel') }}</el-button>
      </div>
    </el-dialog>
    <img-preview v-if="imgPreview.show" :url="imgPreview.imgUrl" :show.sync="imgPreview.show"></img-preview>
  </div>
</template>
<script>
import { colums } from './column'
import dayjs from 'dayjs'
import {
  getFeedBackBackground,
  closeFeedbackByManager,
  updateFeedbackValidflag,
  allocationFeedbackByManager,
  getSupportSelect
} from '@/majun/src/api/home'
import { feedbackTypeList } from '@/majun/src/mock/data'
import MyDialog from '@/majun/src/components/myDialog.vue'
import { mapActions } from 'pinia'
import ImgPreview from '../../../../components/ImgPreview.vue'
import DownLoad from '@/majun/src/views/feedBack/DownLoad.vue'
import { handleContent } from '@/majun/src/utils/until.js'
import Empty from '@/majun/src/components/Empty.vue'
import Comment from '@/majun/src/views/feedBack/Comment'
export default {
  props: {},
  data () {
    return {
      imgPreview: { imgUrl: '', show: false },
      colums,
      feedbackTypeList,
      total: 0,
      issueInForm: {
        serviceModule: '',
        problemType: '',
        status: '',
        headerId: '',
        proManage: '1',
        pageNum: 1,
        pageSize: 10
      },
      dutyInForm: {
        headerId: '',
        expectDate: ''
      },
      dutyInRule: {
        headerId: [
          { required: true, message: '请选择负责人', trigger: 'blur' }
        ],
        expectDate: [
          { required: true, message: '请选择计划完成时间', trigger: 'blur' }
        ]
      },
      showDialog: false,
      progressForm: {
        id: '',
        cause: '',
        solution: '',
        resolved: ''
      },
      progressRules: {
        cause: [{ required: true, message: '请输入问题原因', trigger: 'blur' }]
      },
      activeName: 'issueDetail',
      issueList: [],
      showOperated: false,
      isOpenDrawer: false,
      serviceListDetails: {},
      createTime: '',
      handleDate: {},
      disabledForm: false,
      feedbackModules: [],
      supports: []
    }
  },

  components: { MyDialog, ImgPreview, DownLoad, Empty, Comment },

  computed: {},

  async mounted () {
    if (Object.keys(this.$route.query).length) {
      this.issueInForm = { ...this.issueInForm, ...this.$route.query }
      this.disabledForm = true
      if(this.$route.query.id) {
        this.openDetailDrawer(this.$route.query)
      }
    } else {
      this.disabledForm = false
    }
    this.init()
  },

  methods: {

    async init () {
      this.getSupports()
      this.getModuleList()
      this.getIssueList()
    },
    handleBillDes (des) {
      const filterHtml = handleContent(des)
      return filterHtml
    },
    handleDeleted (id) {
      this.$confirm('确定删除服务单?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        updateFeedbackValidflag({ validFlag: 0 }, id).then(res => {
          if (res.code && res.code === 200) {
            this.$message({ type: 'success', message: res.message })
            this.getIssueList()
          } else {
            this.$message.error(res.message)
          }
        }).catch(error => {
          throw new Error(error.message)
        })
      })
    },
    enlargeImages (e) {
      if (e.target.tagName === 'IMG') {
        this.imgPreview.imgUrl = e.target.src
        this.imgPreview.show = true
      }
    },
    isOwnBill (row) {
      return this.getUser.userId === row.managerId
    },
    disabledDate (value) {
      return (
        dayjs(value).diff(dayjs(this.createTime).format('YYYY-MM-DD'), 'day') <
        0
      )
    },

    handleCheckResultIcon (row) {
      let waitVerifyTime = dayjs(row.waitVerifyTime).format('YYYY-MM-DD')
      let expectTime = row.expectDate
      let currentTime = dayjs(new Date()).format('YYYY-MM-DD')
      const time = row.waitVerifyTime ? waitVerifyTime : currentTime
      if (dayjs(time).diff(dayjs(expectTime), 'day') <= 0) {
        row.isTimeOut = this.$t('issueTrack.notTimedOut')
        row.timeoutClass = 'unovertime'
        return require('@/majun/src/assets/images/management/unovertime.png')
      } else {
        row.isTimeOut = this.$t('issueTrack.timedOut')
        row.timeoutClass = 'overtime'
        return require('@/majun/src/assets/images/management/overtime.png')
      }
    },
    async getIssueList () {
      const { proManage } = this.issueInForm
      const data = {
        ...this.issueInForm,
        managerId: proManage && proManage === '1' ? '我的服务单' : ''
      }
      delete data.proManage
      try {
        const res = await getFeedBackBackground(data)
        if (res.code !== 200) {
          this.$message.error(res.message)
          return
        }
        const { result, count } = res
        this.issueList = []
        result &&
          result.feedbackContents.forEach(item => {
            item.endDate = item.endDate
              ? dayjs(item.endDate).format('YYYY-MM-DD')
              : '--'
            this.issueList.push(item)
          })
        this.total = result.count || 0
        result.admin && (this.showOperated = true)
      } catch (error) {
        throw new Error(error.message)
      }
    },
    assignResponsibility (id) {
      this.$refs['dutyInForm'].validate(valid => {
        if (valid) {
          allocationFeedbackByManager(this.dutyInForm, id).then(res => {
            if (res.code && res.code === 200) {
              this.$message({ type: 'success', message: res.message })
              this.isOpenDrawer = false
              this.getIssueList()
            } else {
              this.$message.error(res.message)
            }
          }).catch(error => {
            throw new Error(error.message)
          })
        }
      })
    },
    closeDialog () {
      this.showDialog = false
      this.progressForm = {
        id: '',
        cause: '',
        solution: '',
        resolved: ''
      }
    },
    submit () {
      this.$refs['progressForm'].validate(valid => {
        if (valid) {
          let data = { ...this.progressForm, status: 3 }
          closeFeedbackByManager(data, data.id).then(res => {
            if (res.code && res.code === 200) {
              this.$message({ type: 'success', message: res.message })
              this.closeDialog()
              this.getIssueList()
            } else {
              this.$message.error(res.message)
            }
          }).catch(error => {
            throw new Error(error.message)
          })
        }
      })
    },
    closeServiceList (data) {
      this.showDialog = true
      this.progressForm.id = data.id
    },
    async openDetailDrawer (row) {
      const result = await this.getFeedbackById(row.id)
      this.serviceListDetails = { ...result }
      this.dutyInForm.headerId = result.headerId
      this.dutyInForm.expectDate = result.expectDate
      this.createTime = result.createDate
      this.handleDate.disabledDate = this.disabledDate
      this.isOpenDrawer = true
    },
    handleClose () {
      this.isOpenDrawer = false
      if(this.$route.query.id) {
        this.$router.push({ query: {} })
      }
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
    async getModuleList () {
      this.feedbackModules = await this.getServiceModules()
    },
    getSupports () {
      getSupportSelect({}).then(res => {
        if (res && res.code === 200) {
          this.supports = res.result
        } else {
          this.supports = []
        }
      }).catch(() => {
        this.supports = []
      })
    }
  }
}
</script>
<style lang="less" scoped>
.issue {
  width: 100%;
  min-height: 100%;
  background: #fff;
  padding: 0 20px 20px 20px;
  box-sizing: border-box;
  .issue-form {
    width: 100%;
    .el-form {
      display: flex;
      align-items: center;
      .el-form-item {
        margin: 0 20px 16px;
        &:first-child {
          margin-left: 0;
        }
      }
    }
    .subTitle{
      margin-bottom: 16px;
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
      &.unovertime{
        color: #DFDFE6;
      }
      &.overtime{
        color: #EF124B;
      }
    }
  }
  .statusResult{
    padding: 2px 7px;
    font-size: 14px;
    border-radius: 11px;
    &.statusResult_0{
      background-color: rgba(255, 201, 54, 0.1);
      color: #FFC936;
    }
    &.statusResult_1{
      background-color: rgba(0, 156, 255, 0.1);
      color: #009CFF;
    }
    &.statusResult_2{
      background-color: rgba(215, 166, 218, 0.1);
      color: #D7A6DA;
    }
    &.statusResult_3{
      background-color: rgba(26, 183, 103, 0.1);
      color: #1AB767;
    }
  }
  .el-drawer-main {
    width: 100%;
    height: 100%;
    // overflow-y: auto;
    .container {
      width: 100%;
      box-sizing: border-box;
      overflow-y: auto;
      .el-divider {
        margin: 5px 0;
      }
      .column {
        height: 65px;
        display: flex;
        align-items: center;
        padding: 0 20px;
        font-size: 16px;
        font-weight: 600;
        color: #000000;
        border-bottom: 1px solid #DEDEDF;
      }
      .service-detail {
        padding: 20px;
        .service-tl-cn {
          font-size: 22px;
          background-color: #F2F4FC;
          border: 1px dashed #4971FF;
          line-height: 36px;
          min-height: 68px;
          padding: 10px 20px;
          color: #000000;
          font-weight: bold;
        }
        .service {
          margin: 15px 0;
          padding: 0px 10px;
          box-sizing: border-box;
        }
        .service-submit {
          margin-top: 10px;
          padding: 10px;
        }
        .service-des {
          padding-top: 20px;
          border-bottom: 2px dashed #CFD5E3;
        }
      }
      .des-item{
        display: flex;
        flex-wrap: nowrap;
        margin-bottom: 24px;
        .des-label{
          display: flex;
          img{
            height: 16px;
            width: 16px;
            margin-right: 12px;
          }
          span.font-color{
            color: #999999;
            font-size: 14px;
            width: 129px;
          }
        }
        .service-ds-cn {
          font-size: 14px;
          color: #000000;
          line-height: 24px;
          font-weight: 600;
          width: calc(100% - 150px);
          /deep/p{
            margin-bottom: 10px;
          }
          &.serviceLevel{
            display: flex;
            align-items: center;
          }
          &.result{
            padding: 12px 10px;
            border: 1px solid #CFD5E3;
            border-radius: 4px;
          }
        }
        &.comments{
          display: block;
          .service-ds-cn{
            width: 100%;
            margin-top: 20px;
          }
        }
      }
      .seivice-duty {
        padding: 0 20px;
        box-sizing: border-box;
        .des-item.elForm{
          display: block;
        }
        .el-form {
          display: flex;
          justify-content: flex-start;
          align-items: center;
          margin-top: 10px;
          .el-form-item {
            margin: 0 20px 0 0;
            /deep/.el-form-item__label{
              color: #666666;
              line-height: 36px;
            }
            /deep/.el-form-item__content{
              line-height: 36px;
              .el-input__inner{
                background-color: #ffffff;
                border-radius: 4px;
                border: 1px solid #CFD5E3;
                color: #000000;
                &::placeholder {
                  color: #CFD5E3;
                  font-size: 14px;
                }
                .el-range-input{
                  background-color: #ffffff;
                  color: #000000;
                  &::placeholder {
                    color: #CFD5E3;
                    font-size: 14px;
                  }
                }
              }
              .el-input__prefix{
                // color:@iconColor;
                .el-input__icon {
                  height: 36px;
                  line-height: 36px;
                }
              }
              .el-input__inner{
                height: 36px;
                line-height: 36px;
              }
            }
          }
        }
      }
    }
  }
  .pagination {
    text-align: right;
    margin-top: 20px;
  }
}
</style>
<style lang="less">
.v-modal{
  background-color: rgba(51, 71, 98, 0.5);
}
</style>
