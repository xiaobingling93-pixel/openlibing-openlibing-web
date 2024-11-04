<template>
  <div class="release-container">
    <div class="release-main">
      <div class="release-top">
        <div class="search">
          <el-input
            v-model="keyword"
            :placeholder="$t('platformRelease.keyword')"
            prefix-icon="el-icon-search"
            clearable
            @change="search"
            class="input"
          >
          </el-input>
          <div class="select">
            <span class="txt">{{ $t('platformRelease.ReviewTasks') }}</span>
            <el-select v-model="task" @change="search" clearable>
              <el-option
                v-for="option in taskList"
                :key="option.value"
                :label="$t(option.label)"
                :value="option.value"
              ></el-option>
            </el-select>
          </div>
        </div>
        <div class="btns">
          <el-button
            v-if="(!canHandle('publish:add')) && hasReleaseAuth"
            type="primary"
            @click="openDialog('release', 'add')"
            >{{ $t('platformRelease.add') }}</el-button
          >
          <el-button
            v-if="(!canHandle('publish:delete')) && hasReleaseAuth"
            @click="openDialog('delete', 'items')"
            >{{ $t('platformRelease.deleteItems') }}</el-button
          >
          <el-dropdown
            v-if="(!canHandle('publish:review')) && hasReleaseAuth"
            :hide-on-click="false"
            trigger="click"
          >
            <el-button>
              {{ $t('platformRelease.more') }}
              <i class="el-icon-arrow-down el-icon--right"></i>
            </el-button>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item
               v-for="(button, index) in dropdownButtons"
               :key="index"
              >
                <div v-if="button.type === 'email'" @click="openTransferTestEmailDialog(button.prop)">
                  {{ $t(button.label) }}
                </div>
                <div v-else @click="handleBatchOperation(button.prop)">
                  {{ $t(button.label) }}
                </div>
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </div>
      <div class="release-main">
        <PlatformTable
          :tableData="releaseData"
          :columns="releaseColumns"
          :pagination="pagination"
          :hasReleaseAuth="hasReleaseAuth"
          @sizeChange="sizeChange"
          @currentPageChange="currentPageChange"
          @selectionChange="selectionChange"
          @filter="filter"
          @handleEdit="
            val => {
              openDialog('release', 'update', val)
            }
          "
          @handleDelete="
            val => {
              openDialog('delete', 'item', val)
            }
          "
          @handlePublish="openDrawer"
          @openHistoryDialog="openHistoryDialog"
          @downloadFile="downloadReleaseFile"
          multiple
        />
      </div>
    </div>
    <el-dialog
      :visible.sync="showDialog"
      v-if="showDialog"
      :title="dialogTitle"
      :width="dialogType === 'delete' ? '376px' : '75%'"
      custom-class="releaseDialog"
      :close-on-click-modal="false"
      @close="showDialog = false"
    >
      <template v-if="dialogType === 'release'">
        <ReleaseAdd
          :reviewId="reviewId"
          @cancel="addCancel"
          :disabled="isDisabled"
          :projectId="projectId"
          :expertList="expertList"
          :isOpeneuler="isOpeneuler"
          :isMindspore="isMindspore"
        />
      </template>
      <template v-if="dialogType === 'delete'">
        <DeleteConfirmBox 
          @confirm="saveInfo"
          @cancel="cancel"
        />
      </template>
    </el-dialog>
    <el-drawer
      v-if="showDrawer"
      :title="$t('platformRelease.postReviewDetails')"
      :visible.sync="showDrawer"
      :size="1400"
      :wrapperClosable="false"
      custom-class="releaseDrawer"
      @close="detailCancel"
     >
      <ReleaseDetail
        @cancel="detailCancel"
        :projectId="projectId"
        :reviewId="reviewId"
        :expertList="expertList"
        :isOpeneuler="isOpeneuler"
        :isMindspore="isMindspore"
        :hasReleaseAuth="hasReleaseAuth"
        @getProjectId="(val) => { $emit('getProjectId', val) }"
      />
    </el-drawer>
    <el-dialog
      :visible.sync="showPublishResultDialog"
      v-if="showPublishResultDialog"
      :title="$t('platformRelease.publishDetail')"
      width="75%"
      custom-class="releaseDialog"
      :close-on-click-modal="false"
      @close="showPublishResultDialog = false"
    >
      <div class="publishResultPart">
        <div class="topTip">
          <div class="part" v-for="(value, key) in publishResultCounts" :key="key">
            <div class="item" v-for="(subValue, subKey, index) in value" :key="index">
              <div class="count" :class="{zero: publishResultCounts[key][subKey]===0}">
                <div class="num">{{ publishResultCounts[key][subKey] }}</div>
                <div class="txt">
                  {{ key === 'publish' ? $t('platformRelease.publishResult') : $t('platformRelease.verifyResult') }}
                  <span :class="{success: subKey==='success',failed:subKey==='failed'}">
                    {{'(' + (subKey==='success'? $t('home.success') : $t('home.failed')) + ')'}}
                  </span>
                 </div>
              </div>
              <div class="icon">
                <img :src="publishResultCounts[key][subKey] === 0 ? publishResultZeroImgs[subKey] : publishResultImgs[subKey]" alt="">
              </div>
            </div>
          </div>
        </div>
        <PlatformTable
          :tableData="publishResultData"
          :columns="publishResultColumns"
          :pagination="publishResultPagination"
          :hasReleaseAuth="hasReleaseAuth"
          @handleSbomRefClick="handleSbomRefClick"
          @sizeChange="publishResultSizeChange"
          @currentPageChange="publishResultCurrentPageChange"
        />
      </div>
    </el-dialog>
    <el-dialog
      :visible.sync='showHistoryDialog'
      v-if="showHistoryDialog"
      :title="$t('platformRelease.OperationDetails')"
      width="63%"
      custom-class="releaseDialog"
      :close-on-click-modal="false"
      @close="showHistoryDialog=false"
    >
      <div class="historyListPart" v-if="historyList && historyList.length">
        <div class="historyItem" v-for="(item,itemIndex) in historyList" :key="itemIndex">
          <div class="part1">
            <div class="list">
              <div class="item">
                <div class="itemLeft">{{ $t('platformRelease.operationRecords') }}</div>
                <div class="itemRight">
                  <div> {{ item.content }} </div>
                </div>
              </div>
              <div class="item">
                <div class="itemLeft">{{ $t('platformRelease.operationResult') }}</div>
                <div :class="['txt2', item.statusColor]">
                  {{ formatStatus( item.status) }}
                </div>
              </div>
            </div>
          </div>
          <div class="part2">
            <div class="item">
              <div class="img"><img src="@/majun/src/assets/images/release/applicationTime.png" alt=""></div>
              <div class="txt1">{{ $t('platformRelease.OperationTime') }}：</div>
              <div class="txt2">{{ item.operateTime }}</div>
            </div>
            <div class="item">
              <div class="img"><img src="@/majun/src/assets/images/release/applicant.png" alt=""></div>
              <div class="txt1">{{ $t('platformRelease.operator') }}：</div>
              <div class="txt2">{{ filterExport(item.operateId) }}</div>
            </div>
          </div>
        </div>
      </div>
      <div v-else>
        <Empty />
      </div>
    </el-dialog>

    <transferTestEmail ref="transferTestEmail" />
  </div>
</template>

<script>
import PlatformTable from './platformTable'
import DeleteConfirmBox from './deleteConfirmBox'
import {
  releaseColumns,
  publishResultColumns,
  exportFile,
  reviewStatusList
} from './columns'
import { getPlatformReleaseInfo } from '@/majun/src/api/home'
import { platformRelease } from '@/majun/src/api/apiConfig'
import ReleaseAdd from './releaseComponents/add.vue'
import ReleaseDetail from './releaseComponents/detail.vue'
import { mapGetters } from 'pinia'
import axios from '@/majun/src/api/interceptor.ts'
import Empty from '@/majun/src/components/Empty.vue'
import { windowOpenNewTab } from '@/majun/src/utils/until'
import transferTestEmail from './releaseComponents/transferTestEmail.vue'

function defaultPagination () {
  return {
    currentPage: 1,
    pageSizes: [5, 10, 20, 50, 100],
    pageSize: 10,
    layout: 'total, sizes, prev, pager, next, jumper',
    total: 0
  }
}

const taskList = [
  { label: 'platformRelease.myReview', value: 'myTask' },
  { label: 'platformRelease.allReview', value: 'allTask' }
]

const dialogTitleList = {
  release: {
    add: 'platformRelease.releaseReviewAdd',
    update: 'platformRelease.releaseReviewUpdate'
  },
  delete: {
    items: 'platformRelease.deletePrompt',
    item: 'platformRelease.deletePrompt'
  }
}

const statusColor = {
  评审中: 'lightBlue',
  测试中: 'darkBlue',
  驳回: 'red',
  通过: 'darkBlue',
  发布中: 'yellow',
  已发布: 'orange',
  完成: 'lightGreen'
}

const publishResultColor = {
  失败: 'red',
  成功: 'lightGreen',
  发布中: 'lightBlue'
}

const publishResultInsideColor = {
  normal: 'lightGreen',
  skip: 'lightGreen',
  cover: 'lightGreen'
}

const statusColors = {
  '00': 'orange',
  '01': 'lightGreen',
  '02': 'red',
  '03': 'lightGray',
  '04': 'darkBlue',
  'execute_success': 'lightGreen',
  'execute_failed': 'red',
  'executing': 'orange'
}

const publishResultCounts = {
  publish: {
    success: 0,
    failed: 0
  },
  verify: {
    success: 0,
    failed: 0
  }
}

const publishResultImgs = {
  success: require('@/majun/src/assets/images/release/success.png'),
  failed: require('@/majun/src/assets/images/release/failed.png')
}

const publishResultZeroImgs = {
  success: require('@/majun/src/assets/images/release/successGray.png'),
  failed: require('@/majun/src/assets/images/release/failedGray.png')
}

const historyStatusImgs = {
  '01': require('@/majun/src/assets/images/release/pass.png'),
  '02': require('@/majun/src/assets/images/release/failStatus.png'),
  '03': require('@/majun/src/assets/images/release/notInvolving.png')
}

const dropdownButtons = [
  { label: 'platformRelease.SendTransferTestEmail', prop: 'transferTest', type: 'email' },
  { label: 'platformRelease.SendPublishingEmail', prop: 'release', type: 'email' },
  { label: 'platformRelease.GenerateAnnouncements', prop: 'generate' },
  { label: 'platformRelease.GenerateDefectAnnouncements', prop: 'defect' },
  { label: 'platformRelease.Announcement', prop: 'release' },
  { label: 'platformRelease.fileArchiving', prop: 'archive' },
]

export default {
  props: {
    projectId: {
      type: String,
      default: ''
    },
    isOpeneuler: {
      type: Boolean,
      default: false
    },
    isMindspore: {
      type: Boolean,
      default: false
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false
    }
  },
  data () {
    return {
      pagination: defaultPagination(),
      keyword: '',
      task: 'myTask',
      taskList,
      releaseData: [],
      releaseColumns,
      showDialog: false,
      dialogType: '',
      dialogSubType: '',
      dialogTitle: '',
      selectedData: [],
      dialogTitleList,
      showDrawer: false,
      isDisabled: false,
      reviewId: '',
      checkedData: {},
      statusColor,
      publishResultColor,
      issueStateColor: {
        'closed': 'lightGreen'
      },
      publishResultInsideColor,
      verifyResultColor: {
        success: 'lightGreen',
        null: 'white'
      },
      showPublishResultDialog: false,
      publishResultColumns,
      publishResultData: [],
      publishResultAllData: [],
      publishResultPagination: defaultPagination(),
      publishResultCounts,
      publishResultImgs,
      publishResultZeroImgs,
      showHistoryDialog: false,
      historyList: [],
      historyStatusImgs,
      statusColors,
      expertList: [],
      publishStatus: '',
      dropdownButtons
    }
  },
  components: {
    PlatformTable,
    ReleaseAdd,
    ReleaseDetail,
    Empty,
    transferTestEmail,
    DeleteConfirmBox
  },
  computed: {
    ...mapGetters(['getUser'])
  },
  mounted () {
    this.getReleaseData()
    if (this.$route.query.reviewId) {
      this.reviewId = this.$route.query.reviewId
      this.showDrawer = true
      this.getExpertList()
    } else {
      this.showDrawer = false
    }
  },
  watch: {
    projectId: function (val) {
      this.getReleaseData()
      this.expertList = []
    }
  },
  methods: {
    formatStatus (val) {
      if (!val) return '---'
      return reviewStatusList[val] ? this.$t(reviewStatusList[val]) : val
    },
    filterExport (val) {
      let res = val
      if (this.expertList.length) {
        const tmp = this.expertList.find(ex => ex.userId === val)
        if (tmp) {
          res = tmp.userName
        }
      }
      return res
    },

    // 获取专家列表
    getExpertList () {
      if (this.canHandle('publish:review') || !this.hasReleaseAuth) {
        return
      }
      if (this.expertList.length) {
        return
      }
      const url = '/publish/review/getReviewExperts'
      const param = {
        projectName: this.projectId
      }
      getPlatformReleaseInfo(url, 'POST', {}, param).then(res => {
        if (res.code === 200 && res.result.length) {
          this.expertList = res.result
        } else {
          this.expertList = []
        }
      }).catch(error => {
        this.expertList = []
        this.$message.error(error.message)
      })
    },
    openDialog (type, subType, info) {
      // 打开删除弹出框
      if (type === 'delete') {
        if (subType === 'items') {
          if (!this.selectedData || !this.selectedData.length) {
            this.$message.warning('请选择需删除的数据！')
            return
          }
        } else if (subType === 'item') {
          this.checkedData = { ...info }
          this.reviewId = info.data.id
        }
        // 打开新增/修改弹出框
      } else if (type === 'release') {
        this.getExpertList()
        if (subType === 'add') {
          this.reviewId = ''
          this.isDisabled = false
        } else if (subType === 'update') {
          this.reviewId = info.data.id
          this.isDisabled = true
        }
      }
      this.dialogType = type
      this.dialogSubType = subType
      this.showDialog = true
      this.dialogTitle = this.$t(this.dialogTitleList[type][subType])
    },
    cancel () {
      this.deleteInfo = {}
      this.showDialog = false
    },
    getReleaseData () {
      if (!this.projectId) {
        return
      }
      const { currentPage, pageSize } = this.pagination
      const data = {
        versionNum: this.keyword,
        mainReviewer: this.task === 'myTask' ? '我的评审单' : '',
        currentPage,
        projectId: this.projectId,
        pageSize,
        status: this.publishStatus
      }
      const url = '/publish/review/getReviews'
      getPlatformReleaseInfo(url, 'POST', data, {}).then(res => {
        if (res.code === 200) {
          this.pagination.total = res.result.totalNumber
          this.releaseData = res.result.reviews.length
            ? res.result.reviews.map(item => {
              item.canEditAndDelete = !(item.status && (item.status === '通过' || item.status === '完成'))
              item.canDownload = item.publishResult && item.publishResult === '成功'
              item.statusColor = this.statusColor[item.status] || ''
              item.publishResultColor =
                  this.publishResultColor[item.publishResult] || 'red'
              return { ...item }
            })
            : []
        } else {
          this.releaseData = []
          this.$message.error(res.message)
        }
      }).catch(() => {
        this.releaseData = []
        this.pagination.total = 0
      })
    },
    sizeChange (val) {
      this.pagination.currentPage = 1
      this.pagination.pageSize = val
      this.getReleaseData()
    },
    currentPageChange (val) {
      this.pagination.currentPage = val
      this.getReleaseData()
    },
    selectionChange (val) {
      this.selectedData = val
    },
    search () {
      this.pagination.currentPage = 1
      this.getReleaseData()
    },
    saveInfo () {
      let reviewId = ''
      if (
        this.dialogSubType === 'item' &&
        JSON.stringify(this.checkedData) !== {}
      ) {
        reviewId = this.reviewId
      } else if (this.dialogSubType === 'items') {
        reviewId = this.selectedData.map(item => item.id).join(',')
      }
      let url = '/publish/review/deleteReviewByReviewId'
      getPlatformReleaseInfo(url, 'POST', {}, { reviewId, projectId: this.projectId }).then(res => {
        if (res.code === 200) {
          this.$message.success(this.$t('ruleConfigure.DeleteSuccessfully'))
          this.getReleaseData()
          this.showDialog = false
          this.deleteInfo = {}
          this.reviewId = ''
        } else {
          this.$message.error(res.message)
        }
      }).catch(error => {
        this.$message.error(error.message)
      })
    },
    openDrawer (item) {
      this.showDrawer = true
      this.getExpertList()
      this.reviewId = item.data.id
    },
    detailCancel (val) {
      this.showDrawer = false
      if (val && val === 'update') {
        this.getReleaseData()
      }
      if (this.$route.query.reviewId) {
        this.$router.push({ query: {} })
      }
    },
    addCancel (val) {
      this.showDialog = false
      if (val === 'update') {
        this.getReleaseData()
      }
    },
    getPublishResultDetail (url, rowInfo) {
      getPlatformReleaseInfo(url, 'GET').then(res => {
        if (res.code === 200) {
          if (res.result && res.result.length) {
            res.result.forEach((item, index) => {
              item.index = (index + 1)
              item.verifyResultColor = this.verifyResultColor[item.verifyResult] || 'red'
              item.publishResultInsideColor = this.publishResultInsideColor[item.publishResult] || 'red'
              if (item.publishResultInsideColor === 'lightGreen') {
                this.publishResultCounts.publish.success += 1
              } else {
                this.publishResultCounts.publish.failed += 1
              }
              if (item.verifyResult) {
                if (item.verifyResultColor === 'lightGreen') {
                  this.publishResultCounts.verify.success += 1
                } else {
                  this.publishResultCounts.verify.failed += 1
                }
              }
            })
            this.publishResultAllData = res.result
            this.publishResultPagination.total = res.result.length
            this.getPublishResultData()
            this.showPublishResultDialog = true
          } else {
            if (rowInfo.data.publishResult === '成功') {
              this.showPublishResultDialog = true
            }
          }
        }
      })
    },
    // 获取发布详情表格数据
    getPublishResultData () {
      const { currentPage, pageSize } = this.publishResultPagination
      this.publishResultData = this.publishResultAllData.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
      )
    },
    publishResultSizeChange (val) {
      this.publishResultPagination.pageSize = val
      this.publishResultPagination.currentPage = 1
      this.getPublishResultData()
    },
    publishResultCurrentPageChange (val) {
      this.publishResultPagination.currentPage = val
      this.getPublishResultData()
    },
    openHistoryDialog (rowInfo) {
      this.showHistoryDialog = true
      this.getExpertList()
      this.historyList = []
      const url = '/publish/review/queryReviewHistory'
      getPlatformReleaseInfo(url, 'GET', {}, { reviewId: rowInfo.data.id }).then(res => {
        if (res.code === 200 && res.result && res.result.length) {
          res.result.forEach(item => {
            const comments = item.reviewComment ? JSON.parse(item.reviewComment) : []
            const tmpItem = comments.length && comments.find(com => com.userId === item.operatorId)
            item.comment = tmpItem ? tmpItem.comment : ''
            item.statusColor = item.status ? this.statusColors[item.status] : ''
          })
          this.historyList = res.result
        }
      })
    },
    handleSbomRefClick (value) {
      const url = value.data.sbomRef
      if (url) {
        windowOpenNewTab(url)
      }
    },
    downloadReleaseFile (rowInfo) {
      axios({
        url: `${platformRelease}/file/reviewDetail/download`,
        method: 'post',
        responseType: 'blob',
        params: {
          reviewId: rowInfo.data.id
          // reviewId: '6409c3ad131bed2549f81edd'
        },
        headers: { hide: true }
      }).then(res => {
        if (res) {
          exportFile(res, `${rowInfo.data.versionNum}发布详情.md`)
        }
      })
    },
    filter ({ name, data, label }) {
      if (label === 'status') {
        this.publishStatus = (data && data.length) ? data[0].value : ''
        this.search()
      }
    },
    openTransferTestEmailDialog (type) {
      if (!this.selectedData || !this.selectedData.length) {
        this.$message.warning(this.$t('platformRelease.PleaseSelectData'))
        return
      }
      let reviewIds = []
      let versions = []
      this.selectedData.forEach(item => {
        reviewIds.push(item.id)
        versions.push(item.versionNum)
      })
      this.$refs.transferTestEmail.showDialog = true
      this.$refs.transferTestEmail.getEmailInfo(type, reviewIds.join(','), versions)
    },
    // 生成CVE公告 生成缺陷公告 发布公告  文件归档
    handleBatchOperation(type) {
      if (!this.selectedData || !this.selectedData.length) {
        this.$message.warning(this.$t('platformRelease.PleaseSelectData'))
        return
      }
      const urls = {
        generate: '/publish/platformRelease/generateNotice',
        defect: '/publish/platformRelease/generateBugfixNotice',
        release: '/publish/platformRelease/releaseNotice',
        archive: '/publish/platformRelease/fileArchive'
      }
      const tips = {
        generate: this.$t('platformRelease.GenerateAnnouncements'),
        defect: this.$t('platformRelease.GenerateDefectAnnouncements'),
        release: this.$t('platformRelease.Announcement'),
        archive: this.$t('platformRelease.fileArchiving')
      }
      this.$confirm(`${this.$t('platformRelease.announcementConfirm')} ${tips[type]} ？`, this.$t('staticCheck.detail.question.hint'), {
        confirmButtonText: this.$t('platformRelease.confirm'),
        cancelButtonText: this.$t('platformRelease.cancel'),
        type: "warning",
      }).then(() => {
        const url = urls[type]
        getPlatformReleaseInfo(
          url,
          'post',
          {},
          { reviewId: this.selectedData.map(item => item.id).join(',') }
        ).then((res) => {
          if (res.code === 200) {
            const msg = {
              generate: this.$t('platformRelease.generated'),
              defect: this.$t('platformRelease.generated'),
              release: this.$t('platformRelease.announced'),
              archive:  this.$t('platformRelease.archived')
            }
            this.$message.success(msg[type])
            this.getReleaseData()
          } else {
            this.$message.error(res.message);
          }
        });
      }).catch(() => {});
    },
  }
}
</script>
<style lang="less" scoped>
@import './common.less';
.release-container {
  background-color: #ffffff;
  .release-main {
    width: 100%;
    .release-top {
      display: flex;
      justify-content: space-between;
      .search {
        width: auto;
        display: flex;
        .input {
          width: 272px;
          margin-right: 48px;
        }
        .select {
          .txt {
            font-size: 14px;
            color: @elFormItemLabelColor;
            margin-right: 8px;
          }
          .el-select {
            width: 125px;
          }
        }
      }
      .btns {
        .el-button {
          // padding: 12px 26px;
          padding: @elTableButtonPadding;
          font-size: @elButtonFontSize;
          border-radius: @elButtonBorderRadius;
          margin-left:12px;
        }
      }
    }
    .release-main {
      margin-top: 16px;
    }
  }
}
</style>

<style lang="less">
@import './common.less';
.release-container {
  .el-input{
    .el-input__inner {
      height: @elFormItemHeight;
      line-height: @elFormItemHeight;
      border-radius: @elFormItemBorderRadius;
      border: @elFormItemBorder;
      color: @elFormColor;
    }
    .el-input__prefix{
      color:#191a35;
    }
    .el-input__icon {
      height: @elFormItemHeight;
      line-height: @elFormItemHeight;
    }
  }

  .el-dialog__wrapper,
  .el-drawer__wrapper {
    background-color: @maskBgColor;
  }
}
.el-tooltip__popper.reviewComment{
  max-width: 50%;
  line-height: 24px;
}
</style>
