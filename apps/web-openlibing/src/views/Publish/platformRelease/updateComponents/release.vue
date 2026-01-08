<template>
  <div class="release-container">
    <div class="release-main">
      <div class="release-top">
        <div class="search">
          <el-button
            v-if="hasReleaseAuth"
            type="primary"
            @click="openDialog('release', 'add')"
            >{{ $t('platformRelease.add') }}</el-button
          >
          <el-button
            v-if="hasReleaseAuth"
            type="primary"
            @click="openDialog('delete', 'items')"
            >{{ $t('platformRelease.deleteItems') }}</el-button
          >
          <el-input
            v-model="keyword"
            :placeholder="$t('platformRelease.keyword')"
            clearable
            @change="search"
            class="input"
          >
            <template #prefix>
              <el-icon><search /></el-icon>
            </template>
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
        <div class="setting">
          <div
            v-if="hasReleaseAuth"
            class="txt"
            @click="openTransferTestEmailDialog('transferTest')"
          >
            <el-icon>
              <Promotion />
            </el-icon>
            {{ $t('platformRelease.SendTransferTestEmail') }}
          </div>
          <el-dropdown
            v-if="hasReleaseAuth"
            :hide-on-click="false"
            trigger="hover"
          >
            <el-icon :size="16">
              <MoreFilled />
            </el-icon>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item
                  v-for="(button, index) in dropdownButtons"
                  :key="index"
                >
                  <div
                    v-if="button.type === 'email'"
                    @click="openTransferTestEmailDialog(button.prop)"
                  >
                    {{ $t(button.label) }}
                  </div>
                  <div v-else @click="handleBatchOperation(button.prop)">
                    {{ $t(button.label) }}
                  </div>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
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
            (val) => {
              openDialog('release', 'update', val);
            }
          "
          @handleDelete="
            (val) => {
              openDialog('delete', 'item', val);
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
      v-model="showDialog"
      v-if="showDialog"
      :title="dialogTitle"
      :width="dialogType === 'delete' ? '376px' : '75%'"
      class="dialog-common"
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
        <DeleteConfirmBox @confirm="saveInfo" @cancel="cancel" />
      </template>
    </el-dialog>
    <el-drawer
      v-if="showDrawer"
      :title="$t('platformRelease.postReviewDetails')"
      v-model="showDrawer"
      size="75%"
      :close-on-click-modal="false"
      class="releaseDrawer"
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
        @getProjectId="
          (val) => {
            $emit('getProjectId', val);
          }
        "
      />
    </el-drawer>
    <el-dialog
      v-model="showPublishResultDialog"
      v-if="showPublishResultDialog"
      :title="$t('platformRelease.publishDetail')"
      width="75%"
      class="dialog-common"
      :close-on-click-modal="false"
      @close="showPublishResultDialog = false"
    >
      <div class="publishResultPart">
        <div class="topTip">
          <div
            class="part"
            v-for="(value, key) in publishResultCounts"
            :key="key"
          >
            <div
              class="item"
              v-for="(subValue, subKey, index) in value"
              :key="index"
            >
              <div
                class="count"
                :class="{ zero: publishResultCounts[key][subKey] === 0 }"
              >
                <div class="num">{{ publishResultCounts[key][subKey] }}</div>
                <div class="txt">
                  {{
                    key === 'publish'
                      ? $t('platformRelease.publishResult')
                      : $t('platformRelease.verifyResult')
                  }}
                  <span
                    :class="{
                      success: subKey === 'success',
                      failed: subKey === 'failed',
                    }"
                  >
                    {{
                      '(' +
                      (subKey === 'success'
                        ? $t('home.success')
                        : $t('home.failed')) +
                      ')'
                    }}
                  </span>
                </div>
              </div>
              <div class="icon">
                <img
                  :src="
                    publishResultCounts[key][subKey] === 0
                      ? publishResultZeroImgs[subKey]
                      : publishResultImgs[subKey]
                  "
                  alt=""
                />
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
      v-model="showHistoryDialog"
      v-if="showHistoryDialog"
      :title="$t('platformRelease.OperationDetails')"
      width="63%"
      class="dialog-common"
      :close-on-click-modal="false"
      @close="showHistoryDialog = false"
    >
      <div class="historyListPart" v-if="historyList && historyList.length">
        <div
          class="historyItem"
          v-for="(item, itemIndex) in historyList"
          :key="itemIndex"
        >
          <div class="part1">
            <div class="list">
              <div class="item">
                <div class="itemLeft">
                  {{ $t('platformRelease.operationRecords') }}
                </div>
                <div class="itemRight">
                  <div>{{ item.content }}</div>
                </div>
              </div>
              <div class="item">
                <div class="itemLeft">
                  {{ $t('platformRelease.operationResult') }}
                </div>
                <div :class="['txt2', item.statusColor]">
                  {{ formatStatus(item.status) }}
                </div>
              </div>
            </div>
          </div>
          <div class="part2">
            <div class="item">
              <div class="img">
                <img src="@/assets/images/release/applicationTime.png" alt="" />
              </div>
              <div class="txt1">
                {{ $t('platformRelease.OperationTime') }}：
              </div>
              <div class="txt2">{{ item.operateTime }}</div>
            </div>
            <div class="item">
              <div class="img">
                <img src="@/assets/images/release/applicant.png" alt="" />
              </div>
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
import PlatformTable from './platformTable';
import DeleteConfirmBox from './deleteConfirmBox';
import {
  releaseColumns,
  publishResultColumns,
  exportFile,
  reviewStatusList,
} from './columns';
import {
  getPlatformReleaseReviewExperts,
  getPlatformReleaseReviews,
  deleteReviewByReviewId,
  getPlatformReleaseReviewHistory,
  getPlatformReleaseGenerateNotice,
  getPlatformReleaseGenerateBugfixNotice,
  getPlatformReleaseConfirmCveNotice,
  getPlatformReleaseReleaseNotice,
  getPlatformReleaseFileArchive,
  getPlatformReleaseExecuteFileArchive,
  getPlatformReleaseDetailDownload,
} from '@/api/PlatformRelease/api';
import ReleaseAdd from './releaseComponents/add.vue';
import ReleaseDetail from './releaseComponents/detail.vue';
import Empty from '@/components/Empty.vue';
import { goToNotice } from '@/utils/until.js';
import transferTestEmail from './releaseComponents/transferTestEmail.vue';
import success from '@/assets/images/release/success.png';
import failed from '@/assets/images/release/failed.png';
import successGray from '@/assets/images/release/successGray.png';
import failedGray from '@/assets/images/release/failedGray.png';
import pass from '@/assets/images/release/pass.png';
import failStatus from '@/assets/images/release/failStatus.png';
import notInvolving from '@/assets/images/release/notInvolving.png';
import { Search, MoreFilled, Promotion } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';

function defaultPagination() {
  return {
    currentPage: 1,
    pageSizes: [5, 10, 20, 50, 100],
    pageSize: 10,
    layout: 'sizes, total, prev, pager, next',
    total: 0,
  };
}

const taskList = [
  { label: 'platformRelease.myReview', value: 'myTask' },
  { label: 'platformRelease.allReview', value: 'allTask' },
];

const dialogTitleList = {
  release: {
    add: 'platformRelease.releaseReviewAdd',
    update: 'platformRelease.releaseReviewUpdate',
  },
  delete: {
    items: 'platformRelease.deletePrompt',
    item: 'platformRelease.deletePrompt',
  },
};

const statusColor = {
  评审中: 'lightBlue',
  测试中: 'darkBlue',
  驳回: 'red',
  通过: 'darkBlue',
  发布中: 'yellow',
  已发布: 'orange',
  完成: 'lightGreen',
};

const publishResultColor = {
  失败: 'red',
  成功: 'lightGreen',
  发布中: 'lightBlue',
};

const publishResultInsideColor = {
  normal: 'lightGreen',
  skip: 'lightGreen',
  cover: 'lightGreen',
};

const statusColors = {
  '00': 'orange',
  '01': 'lightGreen',
  '02': 'red',
  '03': 'lightGray',
  '04': 'darkBlue',
  execute_success: 'lightGreen',
  execute_failed: 'red',
  executing: 'orange',
};

const publishResultCounts = {
  publish: {
    success: 0,
    failed: 0,
  },
  verify: {
    success: 0,
    failed: 0,
  },
};

const publishResultImgs = {
  success: success,
  failed: failed,
};

const publishResultZeroImgs = {
  success: successGray,
  failed: failedGray,
};

const historyStatusImgs = {
  '01': pass,
  '02': failStatus,
  '03': notInvolving,
};

const dropdownButtons = [
  // { label: 'platformRelease.SendTransferTestEmail', prop: 'transferTest', type: 'email' },
  {
    label: 'platformRelease.SendPublishingEmail',
    prop: 'release',
    type: 'email',
  },
  { label: 'platformRelease.GenerateAnnouncements', prop: 'generate' },
  { label: 'platformRelease.GenerateDefectAnnouncements', prop: 'defect' },
  { label: 'platformRelease.confirmCVEAnnouncement', prop: 'confirm' },
  { label: 'platformRelease.Announcement', prop: 'release' },
  { label: 'platformRelease.cvrfToCsaf', prop: 'cvrfToCsaf' },
  { label: 'platformRelease.fileArchiving', prop: 'archive' },
];

export default {
  props: {
    projectId: {
      type: String,
      default: '',
    },
    isOpeneuler: {
      type: Boolean,
      default: false,
    },
    isMindspore: {
      type: Boolean,
      default: false,
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false,
    },
  },
  data() {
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
        closed: 'lightGreen',
      },
      publishResultInsideColor,
      verifyResultColor: {
        success: 'lightGreen',
        null: 'white',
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
      dropdownButtons,
    };
  },
  components: {
    PlatformTable,
    ReleaseAdd,
    ReleaseDetail,
    Empty,
    transferTestEmail,
    DeleteConfirmBox,
  },
  computed: {},
  mounted() {
    this.getReleaseData();
    if (this.$route.query.reviewId) {
      this.reviewId = this.$route.query.reviewId;
      this.showDrawer = true;
      this.getExpertList();
    } else {
      this.showDrawer = false;
    }
  },
  watch: {
    projectId: function (val) {
      this.getReleaseData();
      this.expertList = [];
    },
  },
  methods: {
    formatStatus(val) {
      if (!val) return '---';
      return reviewStatusList[val] ? this.$t(reviewStatusList[val]) : val;
    },
    filterExport(val) {
      let res = val;
      if (this.expertList.length) {
        const tmp = this.expertList.find((ex) => ex.userId === val);
        if (tmp) {
          res = tmp.userName;
        }
      }
      return res;
    },

    // 获取专家列表
    getExpertList() {
      if (!this.hasReleaseAuth) {
        return;
      }
      if (this.expertList.length) {
        return;
      }
      getPlatformReleaseReviewExperts({
        params: {
          projectName: this.projectId,
        },
      })
        .then((res) => {
          if (res.code === 200 && res.result.length) {
            this.expertList = res.result;
          } else {
            this.expertList = [];
          }
        })
        .catch(() => {
          this.expertList = [];
        });
    },
    openDialog(type, subType, info) {
      // 打开删除弹出框
      if (type === 'delete') {
        if (subType === 'items') {
          if (!this.selectedData || !this.selectedData.length) {
            this.$message.warning('请选择需删除的数据！');
            return;
          }
        } else if (subType === 'item') {
          this.checkedData = { ...info };
          this.reviewId = info.data.id;
        }
        // 打开新增/修改弹出框
      } else if (type === 'release') {
        this.getExpertList();
        if (subType === 'add') {
          this.reviewId = '';
          this.isDisabled = false;
        } else if (subType === 'update') {
          this.reviewId = info.data.id;
          this.isDisabled = true;
        }
      }
      this.dialogType = type;
      this.dialogSubType = subType;
      this.showDialog = true;
      this.dialogTitle = this.$t(this.dialogTitleList[type][subType]);
    },
    cancel() {
      this.deleteInfo = {};
      this.showDialog = false;
    },
    getReleaseData() {
      if (!this.projectId) {
        return;
      }
      const { currentPage, pageSize } = this.pagination;
      const data = {
        versionNum: this.keyword,
        mainReviewer: this.task === 'myTask' ? '我的评审单' : '',
        currentPage,
        projectId: this.projectId,
        pageSize,
        status: this.publishStatus,
      };
      getPlatformReleaseReviews({
        data,
      })
        .then((res) => {
          if (res.code === 200) {
            this.pagination.total = res.result.totalNumber;
            this.releaseData = res.result.reviews.length
              ? res.result.reviews.map((item) => {
                  item.canEditAndDelete = !(
                    item.status &&
                    (item.status === '通过' || item.status === '完成')
                  );
                  item.canDownload =
                    item.publishResult && item.publishResult === '成功';
                  item.statusColor = this.statusColor[item.status] || '';
                  item.publishResultColor =
                    this.publishResultColor[item.publishResult] || 'red';
                  return { ...item };
                })
              : [];
          } else {
            this.releaseData = [];
          }
        })
        .catch(() => {
          this.releaseData = [];
          this.pagination.total = 0;
        });
    },
    sizeChange(val) {
      this.pagination.currentPage = 1;
      this.pagination.pageSize = val;
      this.getReleaseData();
    },
    currentPageChange(val) {
      this.pagination.currentPage = val;
      this.getReleaseData();
    },
    selectionChange(val) {
      this.selectedData = val;
    },
    search() {
      this.pagination.currentPage = 1;
      this.getReleaseData();
    },
    saveInfo() {
      let reviewId = '';
      if (
        this.dialogSubType === 'item' &&
        JSON.stringify(this.checkedData) !== {}
      ) {
        reviewId = this.reviewId;
      } else if (this.dialogSubType === 'items') {
        reviewId = this.selectedData.map((item) => item.id).join(',');
      }
      deleteReviewByReviewId({
        params: {
          reviewId,
          projectId: this.projectId,
        },
      }).then((res) => {
        if (res.code === 200) {
          this.$message.success(this.$t('ruleConfigure.DeleteSuccessfully'));
          this.getReleaseData();
          this.showDialog = false;
          this.deleteInfo = {};
          this.reviewId = '';
        }
      });
    },
    openDrawer(item) {
      this.showDrawer = true;
      this.getExpertList();
      this.reviewId = item.data.id;
    },
    detailCancel(val) {
      this.showDrawer = false;
      if (val && val === 'update') {
        this.getReleaseData();
      }
      if (this.$route.query.reviewId) {
        this.$router.push({ query: {} });
      }
    },
    addCancel(val) {
      this.showDialog = false;
      if (val === 'update') {
        this.getReleaseData();
      }
    },
    // 获取发布详情表格数据
    getPublishResultData() {
      const { currentPage, pageSize } = this.publishResultPagination;
      this.publishResultData = this.publishResultAllData.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize,
      );
    },
    publishResultSizeChange(val) {
      this.publishResultPagination.pageSize = val;
      this.publishResultPagination.currentPage = 1;
      this.getPublishResultData();
    },
    publishResultCurrentPageChange(val) {
      this.publishResultPagination.currentPage = val;
      this.getPublishResultData();
    },
    openHistoryDialog(rowInfo) {
      this.showHistoryDialog = true;
      this.getExpertList();
      this.historyList = [];
      getPlatformReleaseReviewHistory({
        params: {
          reviewId: rowInfo.data.id,
        },
      }).then((res) => {
        if (res.code === 200 && res.result && res.result.length) {
          res.result.forEach((item) => {
            const comments = item.reviewComment
              ? JSON.parse(item.reviewComment)
              : [];
            const tmpItem =
              comments.length &&
              comments.find((com) => com.userId === item.operatorId);
            item.comment = tmpItem ? tmpItem.comment : '';
            item.statusColor = item.status
              ? this.statusColors[item.status]
              : '';
          });
          this.historyList = res.result;
        }
      });
    },
    handleSbomRefClick(value) {
      const url = value.data.sbomRef;
      if (url) {
        goToNotice(url);
      }
    },
    downloadReleaseFile(rowInfo) {
      ElMessageBox.confirm('是否确定导出发布详情报告？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(() => {
          getPlatformReleaseDetailDownload({
            params: {
              reviewId: rowInfo.data.id,
            },
            responseType: 'blob',
          }).then((res) => {
            if (res) {
              exportFile(res, `${rowInfo.data.versionNum}发布详情.md`);
            }
          });
        })
      .catch(() => {
        ElMessage({
          type: 'info',
          message: '已取消',
        });
      });
    },
    filter({ name, data, label }) {
      if (label === 'status') {
        this.publishStatus = data && data.length ? data[0].value : '';
        this.search();
      }
    },
    openTransferTestEmailDialog(type) {
      if (!this.selectedData || !this.selectedData.length) {
        this.$message.warning(this.$t('platformRelease.PleaseSelectData'));
        return;
      }
      let reviewIds = [];
      let versions = [];
      this.selectedData.forEach((item) => {
        reviewIds.push(item.id);
        versions.push(item.versionNum);
      });
      this.$refs.transferTestEmail.showDialog = true;
      this.$refs.transferTestEmail.getEmailInfo(
        type,
        reviewIds.join(','),
        versions,
      );
    },
    // 生成CVE公告 生成缺陷公告 发布公告  文件归档
    handleBatchOperation(type) {
      if (!this.selectedData || !this.selectedData.length) {
        this.$message.warning(this.$t('platformRelease.PleaseSelectData'));
        return;
      }
      const funMap = {
        generate: getPlatformReleaseGenerateNotice,
        defect: getPlatformReleaseGenerateBugfixNotice,
        confirm: getPlatformReleaseConfirmCveNotice,
        release: getPlatformReleaseReleaseNotice,
        cvrfToCsaf: getPlatformReleaseFileArchive,
        archive: getPlatformReleaseExecuteFileArchive,
      };
      const tips = {
        generate: this.$t('platformRelease.GenerateAnnouncements'),
        defect: this.$t('platformRelease.GenerateDefectAnnouncements'),
        confirm: this.$t('platformRelease.confirmCVEAnnouncement'),
        release: this.$t('platformRelease.Announcement'),
        cvrfToCsaf: this.$t('platformRelease.cvrfToCsaf'),
        archive: this.$t('platformRelease.fileArchiving'),
      };
      this.$confirm(
        `${this.$t('platformRelease.announcementConfirm')} ${tips[type]} ？`,
        this.$t('staticCheck.detail.question.hint'),
        {
          confirmButtonText: this.$t('platformRelease.confirm'),
          cancelButtonText: this.$t('platformRelease.cancel'),
          type: 'warning',
        },
      )
        .then(() => {
          funMap[type]({
            params: {
              reviewId: this.selectedData.map((item) => item.id).join(','),
            },
          }).then((res) => {
            if (res.code === 200) {
              const msg = {
                generate: this.$t('platformRelease.generated'),
                defect: this.$t('platformRelease.generated'),
                confirm: this.$t('platformRelease.confirmed'),
                release: this.$t('platformRelease.announced'),
                cvrfToCsaf: this.$t('platformRelease.converted'),
                archive: this.$t('platformRelease.archived'),
              };
              this.$message.success(msg[type]);
              this.getReleaseData();
            } else {
              this.$message.error(res.message);
            }
          });
        })
        .catch(() => {});
    },
  },
};
</script>
<style lang="less" scoped>
@import './common.less';
.release-container {
  background-color: #ffffff;
}
</style>

<style lang="less">
@import './common.less';
.release-container {
  .el-input {
    .el-input__wrapper {
      height: 32px;
    }
    .el-input__inner {
      height: @elFormItemHeight;
      line-height: @elFormItemHeight;
      border-radius: @elFormItemBorderRadius;
      color: @elFormColor;
    }
    .el-input__prefix {
      color: #191a35;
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

.el-tooltip__popper.reviewComment {
  max-width: 50%;
  line-height: 24px;
}
</style>
