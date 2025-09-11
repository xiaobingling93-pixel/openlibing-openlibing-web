<template>
  <div class="publishReviewDetail-testing-container">
    <div class="testing-top">
      <div class="testing-tabs">
        <div
          v-for="tab in tabList"
          :key="tab.roundId"
          :class="['tab', { active: activeRoundId === tab.id }]"
          @click="tabChange(tab.id)"
        >
          {{ tab.roundName }}
          <el-dropdown v-if="activeRoundId === tab.id">
            <span class="el-dropdown-link">
              <i class="iconfont icon-disanfangjicheng"></i>
            </span>
              <template #dropdown>
                <el-dropdown-menu class="platformDropdown">
                  <el-dropdown-item v-if="hasAuth('publish:lts:round')">
                    <div @click="openRoundDialog('update')"
                      >{{ $t('platformRelease.modify') }}</div
                    >
                  </el-dropdown-item>
                  <el-dropdown-item v-if="hasAuth('publish:lts:round')">
                    <div @click="showDeleteDialog = true"
                      >{{ $t('platformRelease.delete') }}</div
                    >
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
          </el-dropdown>
          <div :class="['icon-status', `bg_${tab.approvalStatus}`]">
            <i class="icon" :class="getIconClass(tab.approvalStatus)"></i>
          </div>
        </div>
      </div>
      <div class="testing-buttons">
        <el-button type="primary" @click="openRoundDialog('add')">
          <i class="el-icon-plus"></i>
          {{ $t('platformRelease.addTask') }}
        </el-button>
        <el-button
          v-if="roundDetail.haveApproval && roundDetail.haveApproval === '1'"
          type=""
          @click="openDecisionDialog"
        >
          {{ $t('platformRelease.decisionMake') }}
        </el-button>
        <el-button
          v-if="hasAuth('publish:lts:round')"
          type=""
          @click="openEmailDialog"
        >
          {{ $t('platformRelease.transferTestEmail') }}
        </el-button>
      </div>
    </div>
    <div class="testing-box" v-if="fieldRoundList && fieldRoundList.length">
      <div class="testing-left">
        <el-collapse v-model="activeCollapse">
          <el-collapse-item 
            v-for="collapse in fieldRoundList"
            :key="collapse.fieldName"
            :name="collapse.fieldName"
          >
            <template #title>
              <div class="collapse-header">
                <img src="@/assets/images/release/star.png">
                {{ collapse.fieldName }}
              </div>
            </template>
            <div
              v-for="item in collapse.fieldItemList"
              :key="item.itemName"
              :class="['content', { active: checkedFieldItemName === item.itemName }]"
              @click="changeCollapse(item)"
            >
              {{ item.itemName }}
              <div class="icons">
                <el-tooltip
                  v-if="hasLogDetail(item)"
                  placement="top"
                >
                  <template #content>
                    <div>{{ $t('common.operationLog') }}</div>
                  </template>
                  <i
                    class="iconfont icon-shijianchuo"
                    @click.stop="openLogDialog(item)"
                  ></i>
                </el-tooltip>
                <div :class="['icon-status', `bg_${item.approvalStatus}`]">
                  <i class="icon" :class="getIconClass(item.approvalStatus)"></i>
                </div>
              </div>
            </div> 
          </el-collapse-item>
        </el-collapse>
      </div>
      <div class="testing-right">
        <version-issue
          v-if="checkedFieldItemName === '版本问题解决率'"
          :roundId="activeRoundId"
        />
        <requirement-list
          v-if="checkedFieldItemName === '版本新增需求清单'"
          :reviewId="query.reviewId"
        />
        <health-indicators
          v-if="checkedFieldItemName === '构建健康度'"
          :roundId="activeRoundId"
        />
        <at-pass-rate
          v-if="checkedFieldItemName === 'AT通过率'"
          :roundId="activeRoundId"
        />
        <security-scanning
          v-if="checkedFieldItemName === '安全扫描'"
          :roundId="activeRoundId"
        />
        <open-source-compliance
          v-if="checkedFieldItemName === '发布软件包开源合规满足度'"
          :roundId="activeRoundId"
        />
        <div
          v-if="checkedFieldItemDetail.haveApproval && checkedFieldItemDetail.haveApproval === '1'"
          class="right-bottom-button"
        >
          <el-button
            type="primary"
            @click="openReviewDialog"
          >
            {{ $t('platformRelease.review') }}
          </el-button>
        </div>
      </div>
    </div>
    <add-task
      ref="transferTestingTaskForm"
      :reviewId="query.reviewId"
      @refresh="(id) => { getRoundData(id) }"
    />
    <review-comment-dialog
      ref="reviewCommentDialog"
      @refresh="getRoundDetail"
    />
    <review-and-decision-dialog
      ref="reviewAndDecisionDialog"
      @refresh="(id) => { getRoundData(id) }"
    />
    <log-detail-dialog
      ref="logDetailDialog"
    />
    <el-dialog
      v-model="showDeleteDialog"
      :title="$t('platformRelease.deletePrompt')"
      width="376px"
      class="releaseDialog"
      :close-on-click-modal="false"
      @close="showDeleteDialog = false"
    >
      <DeleteConfirmBox
        @confirm="deleteRound"
        @cancel="showDeleteDialog = false"
      />
    </el-dialog>
    <transferTestEmail ref="ltsTransferTestEmail" />
  </div>
</template>

<script>

import securityScanning from './securityScanning.vue';
import addTask from './addTask.vue';
import DeleteConfirmBox from '@/views/Publish/platformRelease/updateComponents/deleteConfirmBox.vue';
import versionIssue from './versionIssue.vue';
import healthIndicators from './healthIndicators.vue';
import atPassRate from './atPassRate.vue';
import requirementList from './requirementList.vue';
import openSourceCompliance from './openSourceCompliance.vue';
import reviewCommentDialog from './reviewCommentDialog.vue';
import reviewAndDecisionDialog from './reviewAndDecisionDialog.vue';
import transferTestEmail from './transferTestEmail.vue';
import logDetailDialog from './logDetailDialog.vue';
import {
  getRoundList,
  getRoundDetailByRoundId,
  deleteRoundByRoundId
} from '@/api/apiPlatformRelease';
import scanNotStarted from '@/assets/images/release/scanNotStarted.png';
import scanning from '@/assets/images/release/scanning.png';
import scanSuccess from '@/assets/images/release/scanSuccess.png';

export default {
  name: 'transferTesting',
  data () {
    return {
      activeRoundId: '',
      tabList: [],
      activeCollapse: ['issue解决', '安全扫描'],
      fieldRoundList: [],
      checkedFieldItemName: '',
      scanImages: {
        "not_execut": scanNotStarted, // 驳回
        "executing": scanning, // 评审中
        "execute_success": scanSuccess, // 通过
      },
      showDeleteDialog: false,
      imageConfig: {
        scanStatus: ''
      },
      query: {},
      roundDetail: {},
      checkedFieldItemDetail: {}
    }
  },
  components: {
    securityScanning,
    addTask,
    DeleteConfirmBox,
    versionIssue,
    healthIndicators,
    atPassRate,
    requirementList,
    openSourceCompliance,
    reviewCommentDialog,
    reviewAndDecisionDialog,
    transferTestEmail,
    logDetailDialog,
  },
  computed: {},
  mounted () {
    this.query = this.$route.query.query ? JSON.parse(decodeURIComponent(this.$route.query.query)) : {}
    this.checkedFieldItemName = this.query.checkedItem || ''
    this.getRoundData()
  },
  created () {},
  watch: {},
  methods: {
    hasAuth (auth) {
      // return (!this.canHandle(auth)) && this.hasReleaseAuth
      return (!this.canHandle(auth))
    },
    getIconClass(status) {
      if (status === '1') {
        return "el-icon-check";
      } else if (status === '2') {
        return "el-icon-close";
      } else {
        return "el-icon-loading";
      }
    },
    getRoundData(id) {
      getRoundList(
        {
          params: {
            reviewId: this.query.reviewId
          }
        }
      ).then(res => {
        const { code, result } = res
        if(code === 200) {
          if(result && result.length) {
            this.activeRoundId = id || result[0].id
            this.getRoundDetail()
            this.tabList = result
          } else {
            this.activeRoundId = ''
            this.fieldRoundList = []
            this.checkedFieldItemName = ''
            this.tabList = []
          }
        } else {
          this.$message.error(res.message)
          this.tabList = []
        }
      }).catch(error => {
        this.$message.error(error.response.data.message)
        this.tabList = []
      })
    },
    tabChange(id) {
      if(this.activeRoundId === id) return
      this.checkedFieldItemName = ''
      this.activeRoundId = id
      this.getRoundDetail()
    },
    openRoundDialog(type) {
      const data = type === 'add' ? null : this.roundDetail
      this.$refs.transferTestingTaskForm.openDialog(data, type)
    },
    getRoundDetail() {
      this.fieldRoundList = []
      getRoundDetailByRoundId(
        {
          params: {
            roundId: this.activeRoundId
          }
        }
      ).then(res => {
        if(res.code === 200) {
          const { fieldRoundList } = res.result
          this.fieldRoundList = fieldRoundList
          this.getCheckedFieldItemDetail(fieldRoundList)
          this.roundDetail = { ...res.result }
        } else {
          this.$message.error(res.message)
        }
      })
    },
    getCheckedFieldItemDetail(fieldRoundList) {
      let checkedItem = {}
      if(!this.checkedFieldItemName) {
        checkedItem = 
          fieldRoundList.length 
            && fieldRoundList[0].fieldItemList 
              && fieldRoundList[0].fieldItemList[0] 
                ? fieldRoundList[0].fieldItemList[0] 
                : {}
        this.checkedFieldItemName = checkedItem.itemName
      } else {
        fieldRoundList.forEach(field => {
          field && field.fieldItemList && field.fieldItemList.forEach(item => {
            if(item.itemName === this.checkedFieldItemName) {
              checkedItem = item
            }
          })
        })
      }
      this.checkedFieldItemDetail = checkedItem
    },
    deleteRound() {
      deleteRoundByRoundId(
        {
          params: {
            roundId: this.activeRoundId
          }
        }
      ).then(res => {
        if(res.code === 200) {
          this.getRoundData()
          this.$message.success(this.$t('ruleConfigure.DeleteSuccessfully'))
          this.showDeleteDialog = false
        } else {
          this.$message.error(res.message)
        }
      }).catch(error => {
        this.$message.error(error.response.data.message)
      })
    },
    changeCollapse(item) {
      this.checkedFieldItemDetail = { ...item }
      this.checkedFieldItemName = item.itemName
    },
    openReviewDialog() {
      this.$refs.reviewCommentDialog.openDialog(this.checkedFieldItemDetail)
    },
    openDecisionDialog() {
      this.$refs.reviewAndDecisionDialog.openDialog(this.roundDetail)
    },
    openEmailDialog() {
      this.$refs.ltsTransferTestEmail.showDialog = true
      const { roundName } = this.tabList.find(tab => tab.id === this.activeRoundId)
      const version = `${this.query.reviewName}_${roundName}`
      this.$refs.ltsTransferTestEmail.getEmailInfo(this.activeRoundId, version)
    },
    hasLogDetail(item) {
      const hasLog = ['构建健康度', 'AT通过率'];
      return hasLog.includes(item.itemName);
    },
    openLogDialog(item) {
      this.$refs.logDetailDialog.openDialog(item);
    }
  }
}
</script>
<style lang="less" scoped>
.publishReviewDetail-testing-container {
  height: 100%;
  .testing-top{
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: auto;
    .testing-tabs{
      display: flex;
      align-items: center;
      .tab{
        color: #000;
        font-weight: 700;
        border: 1px solid #eef0f1;
        border-top: 3px solid transparent;
        background-color: #f2f5fc;
        line-height: 35px;
        padding: 0 30px;
        cursor: pointer;
        display: flex;
        align-items: center;
        &.active{
          border-bottom-color: transparent;
          border-top-color: #4971ff;
          background-color: #fff;
          color: #4971ff;
        }
        .el-dropdown-link{
          .iconfont{
            font-size: 11px;
          }
        }
        .icon-status{
          margin-left: 8px;
        }
      }
    }
    .testing-buttons{
      display: flex;
      align-items: center;
    }
  }
  .testing-box{
    display: flex;
    justify-content: space-between;
    flex-wrap: nowrap;
    margin-top: 20px;
    .testing-left{
      width: 255px;
      border-right: 1px solid #eef0f1;
      padding-right: 20px;
      min-height: calc(100vh - 330px);
    }
    .testing-right{
      width: calc(100% - 275px);
      position: relative;
      padding-bottom: 60px;
      .right-bottom-button{
        border-top: 1px solid #EEF0F1;
        width: calc(100% - 550px);
        position: fixed;
        text-align: center;
        bottom: 20px;
        z-index: 11;
        background: #fff;
        padding: 10px 0;
      }
    }
  }
  .icon-status{
    width: 17px;
    height: 17px;
    border: 1px solid #fff;
    box-shadow: 0 1px 3px 0 hsla(0, 0%, 54.9%, .32);
    border-radius: 50%;
    color: #fff;
    font-size: 14px;
    text-align: center;
    line-height: 17px;
    &.bg_0{
      background-color: #4971ff
    }
    &.bg_1{
      background-color: #47ba89
    }
    &.bg_2{
      background-color: #df6979
    }
  }
}
</style>
<style lang="less">
.publishReviewDetail-testing-container {
  .el-collapse{
    border: none;
    .el-collapse-item{
      .el-collapse-item__header{
        border: none;
        font-weight: bold;
        font-size: 16px;
        color: #191A35;
        padding-right: 7px;
        .collapse-header{
          display: flex;
          align-items: center;
          img{
            margin-right: 15px;
          }
        }
      }
      .el-collapse-item__wrap{
        border: none;
        .el-collapse-item__content{
          padding-bottom: 0;
          .content{
            height: 40px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 15px 0 30px;
            cursor: pointer;
            &.active{
              background-color: rgba(73, 113, 255, 0.06);
            }
            .icons{
              display: flex;
              align-items: center;
              .iconfont{
                font-size: 16px;
                cursor: pointer;
                margin-right: 16px;
                &:hover{
                  color: #4971ff;
                }
              }
            }
          }
        }
      }
    }
  }
}
</style>
