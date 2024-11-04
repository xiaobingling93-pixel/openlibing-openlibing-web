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
            <el-dropdown-menu slot="dropdown" class="platformDropdown">
              <el-dropdown-item v-if="hasAuth('publish:update')">
                <div @click="openRoundDialog('update')"
                  >{{ $t('platformRelease.modify') }}</div
                >
              </el-dropdown-item>
              <el-dropdown-item v-if="hasAuth('publish:delete')">
                <div @click="showDeleteDialog = true"
                  >{{ $t('platformRelease.delete') }}</div
                >
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </div>
      <el-button type="primary" @click="openRoundDialog('add')">
        <i class="el-icon-plus"></i>
        {{ $t('platformRelease.addTask') }}
      </el-button>
    </div>
    <div class="testing-box" v-if="fieldRoundList && fieldRoundList.length">
      <div class="testing-left">
        <el-collapse v-model="activeCollapse">
          <el-collapse-item 
            v-for="collapse in fieldRoundList"
            :key="collapse.fieldName"
            :name="collapse.fieldName"
          >
            <div slot="title" class="collapse-header">
              <img src="@/majun/src/assets/images/release/star.png">
              {{ collapse.fieldName }}
            </div>
            <div
              v-for="item in collapse.fieldItemList"
              :key="item.itemName"
              :class="['content', { active: checkedFieldItem === item.itemName }]"
              @click="changeCollapse(item)"
            >
              {{ item.itemName }}
              <img
                v-if="showFieldStatus[item.itemName]"
               :src="scanImages[imageConfig[showFieldStatus[item.itemName]]]"
                alt=""
              >
            </div>
          </el-collapse-item>
        </el-collapse>
      </div>
      <div class="testing-right">
        <version-issue
          v-if="checkedFieldItem === '版本问题解决率'"
          :roundId="activeRoundId"
        />
        <health-indicators
          v-if="checkedFieldItem === '构建健康度'"
          :roundId="activeRoundId"
        />
        <at-pass-rate
          v-if="checkedFieldItem === 'AT通过率'"
          :roundId="activeRoundId"
        />
        <security-scanning
          v-if="checkedFieldItem === '安全扫描'"
          :roundId="activeRoundId"
          @getScanStatus="getScanStatus"
        />
      </div>
    </div>
    <add-task
      ref="transferTestingTaskForm"
      :reviewId="query.reviewId"
      @refresh="(id) => { getRoundData(id) }"
    />
    <el-dialog
      :visible.sync="showDeleteDialog"
      :title="$t('platformRelease.deletePrompt')"
      width="376px"
      custom-class="releaseDialog"
      :close-on-click-modal="false"
      @close="showDeleteDialog = false"
    >
      <DeleteConfirmBox
        @confirm="deleteRound"
        @cancel="showDeleteDialog = false"
      />
    </el-dialog>
  </div>
</template>

<script>

import securityScanning from './securityScanning.vue'
import addTask from './addTask.vue'
import DeleteConfirmBox from '@/majun/src/views/platformRelease/components/deleteConfirmBox.vue'
import versionIssue from './versionIssue.vue'
import healthIndicators from './healthIndicators.vue'
import atPassRate from './atPassRate.vue'
import {
  getRoundList,
  getRoundDetailByRoundId,
  deleteRoundByRoundId
} from '@/majun/src/api/platformRelease.ts'

export default {
  name: 'transferTesting',
  data () {
    return {
      activeRoundId: '',
      tabList: [],
      activeCollapse: ['issue解决', '安全扫描'],
      fieldRoundList: [],
      checkedFieldItem: '',
      scanImages: {
        "not_execut": require('@/majun/src/assets/images/release/scanNotStarted.png'), // 未开始
        "executing": require('@/majun/src/assets/images/release/scanning.png'), // 扫描中
        "execute_success": require('@/majun/src/assets/images/release/scanSuccess.png'), // 成功
      },
      showDeleteDialog: false,
      showFieldStatus: {
        '安全扫描': 'scanStatus'
      },
      imageConfig: {
        scanStatus: ''
      },
      query: {},
      roundDetail: {}
    }
  },
  components: {
    securityScanning,
    addTask,
    DeleteConfirmBox,
    versionIssue,
    healthIndicators,
    atPassRate
  },
  computed: {},
  mounted () {
    this.query = this.$route.query.query ? JSON.parse(decodeURIComponent(this.$route.query.query)) : {}
    this.checkedFieldItem = this.query.checkedItem || ''
    this.getRoundData()
  },
  created () {},
  watch: {},
  methods: {
    hasAuth (auth) {
      // return (!this.canHandle(auth)) && this.hasReleaseAuth
      return (!this.canHandle(auth))
    },
    getRoundData(id) {
      getRoundList(this.query.reviewId).then(res => {
        const { code, result } = res
        if(code === 200) {
          if(result && result.length) {
            this.activeRoundId = id || result[0].id
            this.getRoundDetail()
            this.tabList = result
          } else {
            this.activeRoundId = ''
            this.fieldRoundList = []
            this.checkedFieldItem = ''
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
      this.checkedFieldItem = ''
      this.activeRoundId = id
      this.getRoundDetail()
    },
    openRoundDialog(type) {
      const data = type === 'add' ? null : this.roundDetail
      this.$refs.transferTestingTaskForm.openDialog(data, type)
    },
    getRoundDetail() {
      this.fieldRoundList = []
      getRoundDetailByRoundId(this.activeRoundId).then(res => {
        if(res.code === 200) {
          const { fieldRoundList } = res.result
          this.fieldRoundList = fieldRoundList
          if(!this.checkedFieldItem) {
            const defaultCheckedFieldItem = 
              fieldRoundList.length 
                && fieldRoundList[0].fieldItemList 
                  && fieldRoundList[0].fieldItemList[0] 
                    ? fieldRoundList[0].fieldItemList[0].itemName 
                    : ''
            this.checkedFieldItem = defaultCheckedFieldItem
          }
          this.roundDetail = { ...res.result }
        } else {
          this.$message.error(res.message)
        }
      })
    },
    deleteRound() {
      deleteRoundByRoundId(this.activeRoundId).then(res => {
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
    getScanStatus(status) {
      this.imageConfig.scanStatus = status
    },
    changeCollapse(item) {
      this.checkedFieldItem = item.itemName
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
    height: 40px;
    .testing-tabs{
      display: flex;
      align-items: center;
      .tab{
        color: #333;
        font-weight: 700;
        border: 1px solid #eef0f1;
        border-top: 3px solid transparent;
        background-color: #f2f5fc;
        line-height: 35px;
        padding: 0 30px;
        cursor: pointer;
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
      }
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
            padding: 0 10px 0 30px;
            cursor: pointer;
            &.active{
              background-color: rgba(73, 113, 255, 0.06);
            }
          }
        }
      }
    }
  }
}
</style>
