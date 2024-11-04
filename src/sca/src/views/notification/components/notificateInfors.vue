<template>
  <div class="notificate-infor">
    <div style="position: relative">
      <sca-combination-condition
        class="combination-condition"
        :condition="condition"
        :combination-condition="combinationCondition"
        :condition-str="conditionStr"
        @updateCondition="updateCondition"
      />
    </div>
    <div v-show="notificateLists.length > 0" class="infor-condition">
      <el-checkbox
        v-show="activeType !== 'history'"
        v-model="checkAll"
        :indeterminate="isIndeterminate"
        @change="handleCheckAllChange"
      >全选</el-checkbox>
      <!-- <el-button type="primary" plain size="small">批量转审</el-button> -->
      <div class="btns">
        <el-popconfirm
          v-show="activeType === 'confirm'"
          title="确认要执行此操作？"
          @confirm="cancelExmaine(true)"
        >
          <template v-slot:reference>
<el-button
            
            type="primary"
            :disabled="checkedNotificates.length === 0"
          >批量撤销</el-button>
</template>
        </el-popconfirm>
        <el-button
          v-show="activeType === 'review'"
          type="primary"
          :disabled="checkedNotificates.length === 0"
          @click="submitInfor('examine', false)"
        >批量审核</el-button>
      </div>
    </div>
    <Empty v-show="notificateLists.length === 0" />
    <div
      class="infor-content"
      :class="{ 'history-list': activeType === 'history' }"
    >
      <el-checkbox-group v-model="checkedNotificates">
        <el-checkbox
          v-for="item in notificateLists"
          :key="item.id"
          class="list-row-infor"
          :disabled="activeType === 'history'"
          :label="item"
          @change="handleCheckedNotificatesChange"
        >
          <div class="infor-detail">
            <div class="part">
              <div class="infor-list">
                <div class="item">
                  <span class="label">文件名</span>
                  <span class="value">{{ item.scanFile }}</span>
                </div>
                <div v-if="item.clarifyConfirmType" class="item">
                  <span class="label">屏蔽类型</span>
                  <span class="value">{{ item.clarifyConfirmType }}</span>
                </div>
                <div v-if="item.clarifySoft" class="item">
                  <span class="label">软件名称</span>
                  <span class="value">{{ item.clarifySoft }}</span>
                </div>
                <div v-if="item.clarifyEdition" class="item">
                  <span class="label">软件版本</span>
                  <span class="value">{{ item.clarifyEdition }}</span>
                </div>
                <div class="item">
                  <span class="label">社区</span>
                  <span class="value">{{ item.community }}</span>
                </div>
                <div class="item">
                  <span class="label">代码仓</span>
                  <span class="value">{{ item.repository }}</span>
                </div>
                <div class="item">
                  <span class="label">分析结果</span>
                  <span class="value">{{ item.clarifyType }}</span>
                </div>
                <div class="item">
                  <span class="label">分析说明</span>
                  <span
                    class="value"
                  ><span @click="viewClarifyRemark(item)">查看</span></span>
                </div>
                <div class="item">
                  <span class="label">代码片段</span>
                  <span
                    class="value"
                  ><span @click="queryMonacInfor(item)">查看</span></span>
                </div>
              </div>
              <div class="right">
                <img :src="getImg(item.reviewStatus, activeType)" alt="">
              </div>
            </div>
            <div class="part">
              <div class="list">
                <div class="item">
                  <img src="@/sca/src/assets/system/editor.png" alt="">
                  <span class="label">申请人</span>
                  <span class="value">{{ item.applyUserName }}</span>
                </div>
                <div class="item">
                  <img src="@/sca/src/assets/system/time.png" alt="">
                  <span class="label">申请时间</span>
                  <span class="value">{{ item.applyTime }}</span>
                </div>
                <div class="item">
                  <img src="@/sca/src/assets/system/reviewer1.png" alt="">
                  <span class="label">审核人</span>
                  <span class="value">{{ item.reviewUserName }}</span>
                </div>
                <div v-show="item.reviewTime" class="item">
                  <img src="@/sca/src/assets/system/time.png" alt="">
                  <span class="label">审核时间</span>
                  <span class="value">{{ item.reviewTime }}</span>
                </div>
              </div>
              <div class="right">
                <el-button
                  v-show="activeType === 'review'"
                  type="success"
                  @click="submitInfor('examine', item)"
                >审核</el-button>
                <!--转审-->
                <el-button
                  v-show="activeType === 'review'"
                  type="success"
                  @click="submitInfor('referral', item)"
                >转审</el-button>
                <el-popconfirm
                  v-show="activeType === 'confirm'"
                  title="确认要执行此操作？"
                  @confirm="cancelExmaine(false, item)"
                >
                  <template v-slot:reference>
<el-button  type="primary">撤销</el-button>
</template>
                </el-popconfirm>
              </div>
            </div>
          </div>
        </el-checkbox>
      </el-checkbox-group>
    </div>
    <div v-show="!loadingData && pagesConfig.total > 5" class="infor-page">
      <el-pagination
        v-model:current-page="pagesConfig.pageNo"
        :page-sizes="[5, 10, 50, 100, 1000]"
        :page-size="pagesConfig.pageSize"
        layout="total,sizes, prev, pager, next"
        :total="pagesConfig.total"
        @current-change="handleCurrentChange"
        @size-change="handleChangeSize"
      />
    </div>
    <submitCom
      v-if="showSubmitDia"
      :label="tipLabel"
      :select-row-data="selectRowData"
      :is-batch-update="isBatchUpdate"
      @closeSubmit="closeSubmit"
    />
    <referralCom
      v-if="showReferralView"
      :choose-obj="selectRowData"
      @closeSubmit="closeSubmit"
    />
    <!-- 文件对比片段查看 -->
    <el-drawer
      v-if="openCheckDetail"
      :title="selectRowData[0].scanFile"
      v-model:visible="openCheckDetail"
      class="detail-show-content"
      size="60%"
    >
      <div class="detail-tabs-content">
        <monacoComponent
          v-if="!serachLoading"
          :row="diffValueObj.row"
          :height="minHeight"
          :old-value="diffValueObj.oldValue"
          :value="diffValueObj.value"
        />
        <div v-else v-loading="true" class="loading-content" />
      </div>
    </el-drawer>
    <el-drawer
      v-if="clarifyRemarkShow"
      title="分析说明"
      v-model:visible="clarifyRemarkShow"
      class="detail-show-content"
      size="40%"
    >
      <div class="clarify-remark-show-content">
        <div v-html="xssFilter(currentData.clarifyRemark)" />
      </div>
    </el-drawer>
  </div>
</template>
<script>
import monacoComponent from '@/sca/src/views/component/monacoComponent'
import submitCom from './submitInforDia'
import referralCom from './referralComponent'
import softWareCompent from '@/sca/src/api/softWareCompent'
import systemConfigAPI from '@/sca/src/api/systemConfigAPI'
import util from '@/sca/src/utils/UtilCompent'
import mixinReqs from '@/sca/src/minixs/mixinReqs'
import Empty from '@/sca/src/components/Empty.vue'
const combinationCondition = [
  {
    label: '文件名',
    key: 'scanFile',
    type: 'input' // 文本条件
  },
  {
    label: '消息Id',
    key: 'dataId',
    type: 'input' // 文本条件
  },
  {
    label: '审核状态',
    key: 'reviewStatus',
    type: 'radio', // 单选条件
    valueList: [
      {
        label: '待审核',
        value: '待审核'
      },
      {
        label: '申请撤回',
        value: '申请撤回'
      },
      {
        label: '审核拒绝',
        value: '审核拒绝'
      },
      {
        label: '审核通过',
        value: '审核通过'
      }
    ]
  },
  {
    label: '审核时间',
    key: 'reviewTime',
    type: 'daterange' // 时间
  },
  {
    label: '申请时间',
    key: 'applyTime',
    type: 'daterange' // 时间
  }
]
export default {
  components: {
    submitCom,
    monacoComponent,
    referralCom,
    Empty
  },
  mixins: [mixinReqs],
  props: {
    activeType: {
      // 显示当前当前的数据tabs
      type: String,
      require: true,
      default: 'confirm'
    }
  },
  data() {
    return {
      currentData: {},
      clarifyRemarkShow: false,
      condition: {},
      conditionStr: 'examineCondition',
      combinationCondition,
      checkAll: false,
      isIndeterminate: true,
      pagesConfig: {
        pageNo: 1,
        pageSize: 5,
        pageSizes: [10, 20, 30, 50, 100],
        total: 0
      },
      checkedNotificates: [],
      notificateLists: [],
      tipLabel: '审核信息',
      reviewStatusMap: {
        // 审核状态映射
        '00': '未分析',
        10: '待审核',
        '-10': '未分析',
        30: '审核拒绝',
        40: '审核通过'
      },
      showSubmitDia: false,
      showReferralView: false, // 转审页面是否显示
      isBatchUpdate: false,
      diffValueObj: {
        // 不同文件的对比
        oldValue: '', // 本地代码仓的片段获取
        value: '' // 开源代码仓的片段获取
      },
      loadingData: false,
      selectRowData: {}, // 查看单个信息
      serachLoading: false, // 查询详情信息加载状态
      openCheckDetail: false, // 打开显示详情信息
      statusImgSrc: {
        '00': require('@/sca/src/assets/system/notAnalyzed.png'), // 未分析
        10: require('@/sca/src/assets/system/pendingReview.png'), // 待审核
        '-10': require('@/sca/src/assets/system/notAnalyzed.png'), // 未分析
        30: require('@/sca/src/assets/system/reject.png'), // 拒绝
        40: require('@/sca/src/assets/system/pass.png'), // 通过
        50: require('@/sca/src/assets/system/rescinded.png') // 已撤销
      }
    }
  },
  computed: {
    minHeight() {
      const height = window.innerHeight
      return height > 800 ? 700 : 600
    }
  },
  created() {
    this.initCondition()
  },
  mounted() {
    this.initData()
  },
  methods: {
    // 获取初始化信息
    initData() {
      let params = {
        pageNo: this.pagesConfig.pageNo,
        pageSize: this.pagesConfig.pageSize
      }
      if (this.activeType !== 'history') {
        params.type = this.activeType
      }
      params = this.adjustUpdateParams(params)
      this.notificateLists = []
      this.loadingData = true
      systemConfigAPI.queryNotificateInfor(params).then((res) => {
        this.loadingData = false
        const data = (res && res.data) || {}
        this.notificateLists = data.list || []
        this.pagesConfig.total = data.total || 0
      })
    },

    // 初始化选择的数据
    initChecked() {
      this.checkAll = false
      this.checkedNotificates = []
    },
    handleChangeSize(val) {
      this.pagesConfig.pageNo = 1
      this.pagesConfig.pageSize = val
      this.initData()
    },
    handleCurrentChange(val) {
      this.initData()
    },
    handleCheckAllChange(val) {
      this.checkedNotificates = val ? this.notificateLists : []
      this.isIndeterminate = false
    },
    handleCheckedNotificatesChange(value) {
      const checkedCount = value.length
      this.checkAll = checkedCount === this.notificateLists.length
      this.isIndeterminate =
        checkedCount > 0 && checkedCount < this.notificateLists.length
    },

    /**
     * 初始化筛选参数
     */
    initCondition() {
      const req = sessionStorage.getItem('examineCondition')
      if (!util.isEmptyValue(req)) {
        this.condition = JSON.parse(req)
      }
      let reviewId = ''
      const reqObj = this.parseReq()
      if (!util.isEmptyValue(reqObj) && reqObj.reviewId) {
        reviewId = (req && req.reviewId) || ''
      } else if (
        !util.isEmptyValue(this.$route.query) &&
        this.$route.query.reviewId
      ) {
        reviewId = this.$route.query.reviewId

        // 查询条件中没有需求默认查询添加添加
        this.req = {
          reviewId: reviewId,
          thirdParty: this.$route.query.thirdParty,
          community: this.$route.query.community
        }
        this.updateReq('reviewId', 'community')
      }
      if (reviewId) {
        this.condition['dataId'] = reviewId
      }
    },

    /**
     * 筛选参数适配选择
     */
    adjustUpdateParams(params) {
      const condition = this.condition || {}

      if (condition.reviewTime) { // 审核时间段
        const [reviewStart, reviewEnd] = condition.reviewTime
        if (reviewStart && reviewEnd) {
          params.reviewTimeStart = reviewStart
          params.reviewTime = reviewEnd
        }
      }

      if (condition.applyTime) { // 申请时间
        const [applyStart, applyEnd] = condition.applyTime
        if (applyStart && applyEnd) {
          params.applyTimeStart = applyStart
          params.applyTime = applyEnd
        }
      }

      if (condition.reviewStatus) { // 审核状态
        let val = ''
        switch (condition.reviewStatus) {
          case '申请撤回':
            val = '-10'
            break
          case '待审核':
            val = '10'
            break
          case '审核拒绝':
            val = '30'
            break
          default:
            val = '40'
            break
        }
        params.reviewStatus = val
      }

      Object.assign(params, condition)
      return params
    },
    updateCondition(params) {
      sessionStorage.setItem('examineCondition', JSON.stringify(params))
      this.condition = params
      this.pagesConfig.pageNo = 1
      this.initData()
    },
    submitInfor(key, row) {
      // 判断是否批量处理
      if (!row) {
        this.selectRowData = this.checkedNotificates
      } else {
        this.selectRowData = [row]
      }
      if (key === 'referral') {
        this.showSubmitDia = false
        this.showReferralView = true
      } else {
        this.showReferralView = false
        this.showSubmitDia = true
      }
    },
    closeSubmit(type) {
      this.showSubmitDia = false
      this.isBatchUpdate = false
      this.showReferralView = false
      if (type) {
        this.initChecked()
        this.initData()
      }
    },

    // 撤销审核
    cancelExmaine(isBatchSts, row) {
      const params = {
        ids: []
      }
      if (isBatchSts) {
        // 批量处理撤销操作
        this.checkedNotificates.forEach((it) => {
          params.ids.push(it.id)
        })
      } else {
        params.ids = [row.id]
      }
      systemConfigAPI.cancelExmaineList(params).then((res) => {
        this.$message({
          message: '撤销成功',
          type: 'success'
        })

        // 初始化申请列表信息
        if (isBatchSts) {
          this.initChecked()
        }
        this.pagesConfig.pageNo = 1
        this.initData()
        this.getSystemConfigCallBack()
      })
    },
    viewClarifyRemark(row) {
      this.currentData = row
      this.clarifyRemarkShow = true
    },

    // 查询代码片段对比数据信息
    queryMonacInfor(row) {
      this.selectRowData = [row]
      this.openCheckDetail = true
      const params = {
        fileHash: row.fileHash
      }
      this.diffValueObj.row = row.scanIssue
      this.serachLoading = true

      // 开源软件的代码片段获取
      softWareCompent
        .showFileHash(params)
        .then((res) => {
          if (res.code === 200) {
            this.diffValueObj.value = (res && res.data) || ''
            this.getLoaclCode(row)
          }
        })
        .catch((e) => {
          this.serachLoading = false
        })
    },
    getLoaclCode(row) {
      // 本地代码仓的片段获取
      const params = {
        scanId: row.scanIssue.scanId,
        file: row.scanFile
      }
      softWareCompent.queryReposContent(params).then((_res) => {
        this.diffValueObj.oldValue = (_res && _res.data) || ''
        this.serachLoading = false
      })
    },

    // 更新数据统计结果
    getSystemConfigCallBack() {
      systemConfigAPI
        .queryNotificateStatics({ type: 'confirm' })
        .then((res) => {
          this.$store.dispatch('user/setExamineStatistics', res.data)
        })
    },
    getImg(status, activeType) {
      if (!status) {
        return this.statusImgSrc['00']
      } else {
        if (activeType === 'history' && status === '-10') {
          return this.statusImgSrc['50']
        } else {
          return this.statusImgSrc[status] || ''
        }
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.notificate-infor {
  .infor-condition {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 10px;
    padding-left: 17px;
    .btns {
      display: flex;
      .el-button {
        padding: 9px 15px;
        font-size: 14px;
        border-radius: 4px;
        margin-left: 10px;
      }
    }
    &:deep .el-checkbox__label {
      padding-left: 25px;
      color: #000000;
    }
  }
  .infor-content {
    overflow: auto;
    .infor-detail {
      width: 100%;
      .part {
        display: flex;
        justify-content: space-between;
        width: 100%;
        &:last-child {
          border-top: 1px solid #eef0f1;
          padding-top: 20px;
        }
        .infor-list {
          .item {
            margin-bottom: 15px;
          }
        }
        .item {
          display: flex;
          font-size: 14px;
          align-items: center;
          .label {
            color: #999999;
            font-weight: bold;
            min-width: 80px;
            margin-right: 20px;
          }
          .value {
            color: #000000;
            a {
              color: #4971ff;
            }
            span{
              color: #4971ff;
            }
          }
        }
        .list {
          display: flex;
          align-items: center;
          .item {
            margin-right: 120px;
            .label {
              min-width: 0;
              margin-right: 14px;
            }
            img {
              margin-right: 7px;
            }
          }
        }
        .right {
          display: flex;
          align-items: center;
          .el-button {
            padding: 8px 14px;
            font-size: 14px;
            border-radius: 4px;
            margin-left: 10px;
            &.el-button--success {
              background-color: #41cf79;
              border-color: #41cf79;
            }
          }
        }
      }
      .infor-list {
        flex: 80%;
        color: #606266;
        p {
          margin: 7px 0;
        }
        .row-list-status {
          border: 1px solid #e6a23c;
          padding: 3px;
          border-radius: 2px;
          color: #e6a23c;
          background-color: #fef0f0;
          margin-left: 6px;
        }
        .row-mark-text {
          // color: #9a9a9a;
          .text-long {
            white-space: break-spaces;
          }
        }
        .row-link {
          text-decoration: underline;
          color: #1b8adb;
          cursor: pointer;
        }
      }
      .infor-opeator {
        flex: 20%;
        margin: auto;
        text-align: center;
      }
    }
  }
  .loading-content {
    height: 400px;
  }
  .clarify-remark-show-content {
    padding: 10px 20px;
    font-size: 14px;
  }
}
</style>
<style lang="scss">
.notificate-infor {
  .infor-content {
    .list-row-infor {
      display: block;
      width: 100%;
      margin-top: 20px;
      background-color: #ffffff;
      border: 1px solid #eef0f1;
      box-shadow: 0px 5px 20px 0px rgba(73, 113, 255, 0.1);
      border-radius: 12px;
      padding: 20px 16px;
      display: flex;
      justify-content: space-between;
      .el-checkbox__label {
        width: calc(100% - 40px);
        padding-left: 0px;
        user-select: text;
      }
    }
    &.history-list {
      .el-checkbox__input.is-disabled {
        display: none;
      }
      .el-checkbox__label {
        width: 100%;
      }
    }
  }
}
</style>
