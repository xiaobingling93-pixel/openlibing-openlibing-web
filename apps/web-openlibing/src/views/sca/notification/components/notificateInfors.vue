<template>
  <div class="notificate-infor">
    <div class="top-btn">
      <sca-combination-condition
        class="combination-condition"
        :condition="condition"
        :combination-condition="combinationCondition"
        :defaultIndex="6"
        placement="bottom-start"
        @updateCondition="updateCondition"
      />
    </div>
    <div v-show="notificateLists.length > 0" class="infor-condition">
      <el-checkbox
        v-show="activeType !== 'history'"
        v-model="checkAll"
        :indeterminate="isIndeterminate"
        @change="handleCheckAllChange"
        >全选</el-checkbox
      >
      <div class="btns">
        <el-popconfirm
          title="确认要执行此操作？"
          placement="left"
          @confirm="cancelExmaine(true)"
        >
          <template #reference>
            <el-button
              v-show="activeType === 'confirm'"
              type="primary"
              :disabled="checkedNotificates.length === 0"
              >批量撤销</el-button
            >
          </template>
        </el-popconfirm>
        <el-button
          v-show="activeType === 'review'"
          type="primary"
          :disabled="checkedNotificates.length === 0"
          @click="submitInfor('examine', false)"
          >批量审核</el-button
        >
      </div>
    </div>
    <Empty v-show="notificateLists.length === 0" />
    <div
      class="infor-content"
      :class="{ 'history-list': activeType === 'history' }"
    >
      <el-checkbox-group
        v-model="checkedNotificates"
        @change="handleCheckedNotificatesChange"
      >
        <el-checkbox
          v-for="item in notificateLists"
          :key="item.id"
          class="list-row-infor"
          :disabled="activeType === 'history'"
          :label="item"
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
                  <span class="label">供应商</span>
                  <span class="value">{{ item.scanIssue.vendor }}</span>
                </div>
                <div class="item">
                  <span class="label">组件</span>
                  <span class="value">{{ item.scanIssue.component }}</span>
                </div>
                <div class="item">
                  <span class="label">分析结果</span>
                  <span class="value">{{ item.clarifyType }}</span>
                </div>
                <div class="item">
                  <span class="label">分析说明</span>
                  <span class="value"
                    ><span @click="viewClarifyRemark(item)">查看</span></span
                  >
                </div>
                <div class="item">
                  <span class="label">代码片段</span>
                  <span class="value"
                    ><span @click="queryMonacInfor(item)">查看</span></span
                  >
                </div>
              </div>
              <div class="right">
                <img :src="getImg(item.reviewStatus, activeType)" alt="" />
              </div>
            </div>
            <div class="part">
              <div class="list">
                <div class="item">
                  <img src="@/assets/sca/system/editor.png" alt="" />
                  <span class="label">申请人</span>
                  <span class="value">{{ item.applyUserName }}</span>
                </div>
                <div class="item">
                  <img src="@/assets/sca/system/time.png" alt="" />
                  <span class="label">申请时间</span>
                  <span class="value">{{ item.applyTime }}</span>
                </div>
                <div class="item">
                  <img src="@/assets/sca/system/reviewer1.png" alt="" />
                  <span class="label">审核人</span>
                  <span class="value">{{ item.reviewUserName }}</span>
                </div>
                <div v-show="item.reviewTime" class="item">
                  <img src="@/assets/sca/system/time.png" alt="" />
                  <span class="label">审核时间</span>
                  <span class="value">{{ item.reviewTime }}</span>
                </div>
              </div>
              <div class="right">
                <el-button
                  v-show="activeType === 'review'"
                  type="success"
                  @click="submitInfor('examine', item)"
                  >审核</el-button
                >
                <el-button
                  v-show="activeType === 'review'"
                  type="success"
                  @click="submitInfor('referral', item)"
                  >转审</el-button
                >
                <el-button
                  v-show="activeType === 'confirm'"
                  type="success"
                  @click="copyLink(item)"
                  >复制审批链接</el-button
                >
                <el-popconfirm
                  title="确认要执行此操作？"
                  placement="left"
                  @confirm="cancelExmaine(false, item)"
                >
                  <template #reference>
                    <el-button v-show="activeType === 'confirm'" type="primary"
                      >撤销</el-button
                    >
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
    <!-- 审核 -->
    <submitCom
      v-if="showSubmitDia"
      label="审核信息"
      :select-row-data="selectRowData"
      @closeSubmit="closeSubmit"
    />
    <!-- 转审 -->
    <referralCom
      v-if="showReferralView"
      :choose-obj="selectRowData"
      @closeSubmit="closeSubmit"
    />
    <!-- 代码片段 -->
    <el-drawer
      v-if="openCheckDetail"
      :title="selectRowData[0].scanFile"
      v-model="openCheckDetail"
      class="detail-show-content"
      size="80%"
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
    <!-- 分析说明 -->
    <el-drawer
      v-if="clarifyRemarkShow"
      title="分析说明"
      v-model="clarifyRemarkShow"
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
import monacoComponent from '@/views/sca/component/monacoComponent';
import submitCom from './submitInforDia';
import referralCom from './referralComponent';
import softWareCompent from '@/api/scaApi/softWareCompent';
import systemConfigAPI from '@/api/scaApi/systemConfigAPI';
import Empty from '@/components/Empty.vue';
import { xssFilter } from '@/utils/until.js';
import notAnalyzedImg from '@/assets/sca/system/notAnalyzed.png';
import pendingReviewImg from '@/assets/sca/system/pendingReview.png';
import rejectImg from '@/assets/sca/system/reject.png';
import passImg from '@/assets/sca/system/pass.png';
import rescindedImg from '@/assets/sca/system/rescinded.png';
import { useAppStore } from '@/stores/app';
import ScaCombinationCondition from '@/views/sca/component/combinationCondition/index.vue';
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

const app = useAppStore();

export default {
  components: {
    submitCom,
    monacoComponent,
    referralCom,
    Empty,
    ScaCombinationCondition,
  },
  props: {
    activeType: {
      // 显示当前当前的数据tabs
      type: String,
      require: true,
      default: 'confirm',
    },
  },
  data() {
    return {
      currentData: {},
      checkAll: false,
      isIndeterminate: false,
      combinationCondition,
      pagesConfig: {
        pageNo: 1,
        pageSize: 5,
        pageSizes: [10, 20, 30, 50, 100],
        total: 0,
      },
      checkedNotificates: [], // 勾选的数据
      notificateLists: [],
      clarifyRemarkShow: false, // 显示分析说明
      showSubmitDia: false, // 显示审核页面
      showReferralView: false, // 显示转审页面
      openCheckDetail: false, // 打开显示详情信息
      diffValueObj: {
        row: {},
        oldValue: '', // 本地代码仓的片段获取
        value: '', // 开源代码仓的片段获取
      },
      loadingData: false,
      selectRowData: [], // 选择的数据（单条或多条）
      serachLoading: false, // 查询详情信息加载状态
      statusImgSrc: {
        '00': notAnalyzedImg, // 未分析
        10: pendingReviewImg, // 待审核
        '-10': notAnalyzedImg, // 未分析
        30: rejectImg, // 拒绝
        40: passImg, // 通过
        50: rescindedImg, // 已撤销
      },
      condition: {}
    };
  },
  computed: {
    minHeight() {
      const height = window.innerHeight;
      return height - 180;
    },
  },
  created() {},
  mounted() {
    this.initData();
  },
  methods: {
    xssFilter,
    updateCondition(val) {
      this.condition = { ...val };
      this.pagesConfig.pageNo = 1;
      this.initData();
    },

    // 获取初始化信息
    initData() {
      let params = {
        pageNo: this.pagesConfig.pageNo,
        pageSize: this.pagesConfig.pageSize
      };
      if (this.activeType !== 'history') {
        params.type = this.activeType;
      }
      params = this.adjustUpdateParams(params)
      this.notificateLists = [];
      this.loadingData = true;
      systemConfigAPI.queryNotificateInfor({ data: params }).then((res) => {
        this.loadingData = false;
        const data = (res && res.data) || {};
        this.notificateLists = data.list || [];
        this.pagesConfig.total = data.total || 0;
      });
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
    // 初始化选择的数据
    initChecked() {
      this.checkAll = false;
      this.checkedNotificates = [];
    },
    handleChangeSize(val) {
      this.pagesConfig.pageNo = 1;
      this.pagesConfig.pageSize = val;
      this.initData();
    },
    handleCurrentChange(val) {
      this.pagesConfig.pageNo = val;
      this.initData();
    },
    handleCheckAllChange(val) {
      this.checkedNotificates = val ? this.notificateLists : [];
      this.isIndeterminate = false;
    },
    handleCheckedNotificatesChange(value) {
      const checkedCount = value.length;
      this.checkAll = checkedCount === this.notificateLists.length;
      this.isIndeterminate =
        checkedCount > 0 && checkedCount < this.notificateLists.length;
    },
    // 审核|转审
    submitInfor(key, row) {
      // 判断是否批量处理
      if (!row) {
        this.selectRowData = this.checkedNotificates;
      } else {
        this.selectRowData = [row];
      }
      if (key === 'referral') {
        this.showSubmitDia = false;
        this.showReferralView = true;
      } else {
        this.showReferralView = false;
        this.showSubmitDia = true;
      }
    },
    closeSubmit(type) {
      this.showSubmitDia = false;
      this.showReferralView = false;
      if (type) {
        this.initChecked();
        this.initData();
      }
    },
    // 撤销申请
    cancelExmaine(isBatchSts, row) {
      const params = {
        ids: [],
      };
      if (isBatchSts) {
        // 批量处理撤销操作
        this.checkedNotificates.forEach((it) => {
          params.ids.push(it.id);
        });
      } else {
        params.ids = [row.id];
      }
      systemConfigAPI.cancelExmaineList({ data: params }).then((res) => {
        this.$message({
          message: '撤销成功',
          type: 'success',
        });

        // 初始化申请列表信息
        if (isBatchSts) {
          this.initChecked();
        }
        this.pagesConfig.pageNo = 1;
        this.initData();
        this.getSystemConfigCallBack();
      });
    },
    // 查看分析说明
    viewClarifyRemark(row) {
      this.currentData = row;
      this.clarifyRemarkShow = true;
    },
    // 查询代码片段
    queryMonacInfor(row) {
      this.selectRowData = [row];
      this.openCheckDetail = true;
      const params = {
        fileHash: row.fileHash || '',
      };
      this.diffValueObj.row = row.scanIssue || {};
      this.serachLoading = true;

      // 开源软件的代码片段获取
      softWareCompent
        .showFileHash({ params })
        .then((res) => {
          if (res.code === 200) {
            this.diffValueObj.value = (res && res.data) || '';
            this.getLoaclCode(row);
          }
        })
        .catch((e) => {
          this.serachLoading = false;
        });
    },
    getLoaclCode(row) {
      // 本地代码仓的片段获取
      const params = {
        scanId: row?.scanIssue?.scanId,
        file: row?.scanFile,
      };
      softWareCompent.queryReposContent({ params }).then((_res) => {
        this.diffValueObj.oldValue = (_res && _res.data) || '';
        this.serachLoading = false;
      });
    },
    // 更新数据统计结果
    getSystemConfigCallBack() {
      systemConfigAPI
        .queryNotificateStatics({ data: { type: 'confirm' } })
        .then((res) => {
          app.setScaNoticeData(res.data || { applyNum: 0, reviewNum: 0 });
        });
    },
    getImg(status, activeType) {
      if (!status) {
        return this.statusImgSrc['00'];
      } else {
        if (activeType === 'history' && status === '-10') {
          return this.statusImgSrc['50'];
        } else {
          return this.statusImgSrc[status] || '';
        }
      }
    },
    copyLink(item) {
      let domUrl = document.createElement('input');
      domUrl.value = item.copy;
      domUrl.id = 'creatDom';
      document.body.appendChild(domUrl);
      domUrl.select(); // 选择对象
      document.execCommand('Copy'); // 执行浏览器复制命令
      let creatDom = document.getElementById('creatDom');
      creatDom?.parentNode?.removeChild(creatDom);
      this.$message.success('已复制');
    },
  },
};
</script>

<style lang="less" scoped>
.notificate-infor {
  height: auto;
  min-height: calc(100vh - 250px);
  padding: 15px 20px;
  border-radius: 0 0 4px 4px;
  background-color: #fff;
  .top-btn{
    display: flex;
    align-items: center;
  }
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
      color: #191919;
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
            color: #191919;
            a {
              color: #5e7ce0;
            }
            span {
              color: #5e7ce0;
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

  .infor-page {
    margin-top: 15px;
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

<style lang="less">
.notificate-infor {
  .infor-content {
    .list-row-infor {
      display: block;
      width: 100%;
      margin-top: 20px;
      background-color: #ffffff;
      border: 1px solid #eef0f1;
      box-shadow: 0px 5px 20px 0px rgba(73, 113, 255, 0.1);
      border-radius: 8px;
      padding: 20px 16px;
      display: flex;
      justify-content: space-between;
      .el-checkbox__label {
        width: calc(100% - 40px);
        padding-left: 0px;
        user-select: text;
      }
    }
    .el-checkbox {
      height: unset;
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
