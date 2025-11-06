<template>
  <div class="multiArch-process-container PublishingProcessComponent">
    <div class="step-horizontal">
      <div
        v-for="(step, index) in horizontalTaskSteps"
        :key="step.publishStatusProp"
        :class="[
          'stepItem',
          {
            notStarted: formatStatus(
              step.relatedNodeProp,
              step.publishStatusProp,
            ),
          },
        ]"
      >
        <template v-if="getStatus(step.publishStatusProp)">
          <div :class="['icon', getStatus(step.publishStatusProp)]">
            <statusIcon :status="getIconClass(step.publishStatusProp)" />
          </div>
        </template>
        <div v-else class="icon notStarted"></div>
        <div class="name">{{ $t(step.name) }}：</div>
        <el-button
          v-if="hasAuth()"
          :disabled="
            formatDisabled(step.relatedNodeProp, step.publishStatusProp)
          "
          @click="startTask(step.fnName)"
        >
          <el-icon v-if="getStatus(step.publishStatusProp) === executing">
            <VideoPause />
          </el-icon>
          <el-icon v-else>
            <VideoPlay />
          </el-icon>
          {{ $t('platformRelease.execute') }}
        </el-button>
        <div
          :class="[
            'horizontal-line',
            { solid: getBorderStyle(step.publishStatusProp) },
          ]"
          v-if="index < horizontalTaskSteps.length - 1"
        ></div>
      </div>
    </div>
    <div :class="['step-table', { solid: getBorderStyle(START_MODULE) }]">
      <cveAndBugfixTable
        ref="cveAndBugfixTable"
        :tableData="cveAndBugfixData"
        :manyFrameworkReviewId="manyFrameworkReviewId"
        :hasReleaseAuth="hasReleaseAuth"
        :reviewName="
          dataList && dataList.reviewsModel
            ? dataList.reviewsModel.reviewName
            : ''
        "
        @getTestingRepoResult="getTestingRepoResult"
      />
      <testingRepoTable
        :tableData="testingRepTableData"
        :hasReleaseAuth="hasReleaseAuth"
      />
    </div>

    <div class="step-vertical">
      <div v-for="(step, index) in verticalTaskSteps" :key="index">
        <div
          :class="[
            'stepItem',
            {
              notStarted: formatStatus(
                step.relatedNodeProp,
                step.publishStatusProp,
              ),
            },
          ]"
        >
          <div class="itemContent">
            <template v-if="getStatus(step.publishStatusProp)">
              <div :class="['icon', getStatus(step.publishStatusProp)]">
                <statusIcon :status="getIconClass(step.publishStatusProp)" />
              </div>
            </template>
            <div v-else class="icon notStarted"></div>
            <div class="name">
              {{ $t(step.name) }}
              <el-button
                v-if="hasAuth() && step.hasExecuteBtn"
                :disabled="
                  formatDisabled(step.relatedNodeProp, step.publishStatusProp)
                "
                @click="startTask(step.fnName)"
              >
                <el-icon v-if="getStatus(step.publishStatusProp) === executing">
                  <VideoPause />
                </el-icon>
                <el-icon v-else>
                  <VideoPlay />
                </el-icon>
                {{ $t('platformRelease.execute') }}
              </el-button>
              <div v-if="step.hasLoginName" class="username">
                {{ getZhName(dataList.reviewsModel.decisionMakerId) }}
              </div>
            </div>
          </div>
          <div class="itemTable">
            <div
              v-if="index < verticalTaskSteps.length - 1"
              :class="[
                'vertical-line',
                { solid: getBorderStyle(step.publishStatusProp) },
              ]"
            ></div>
            <template v-if="step.taskResultTableConfig">
              <taskResultTable
                :tableConfig="step.taskResultTableConfig"
                :dataList="dataList"
                :hasReleaseAuth="hasReleaseAuth"
              />
            </template>
            <template v-if="step.publishStatusProp === SIGN_AND_ISSUE_RESULT">
              <publishDecisionInput
                :dataList="dataList"
                :hasReleaseAuth="hasReleaseAuth"
                :manyFrameworkReviewId="manyFrameworkReviewId"
                :disabled="formatPublishDecisionDisabled(step)"
                @refresh="refresh"
              />
            </template>
          </div>
        </div>
      </div>
    </div>
    <cveAndBugfixDialog
      ref="multiArchPublishcveBugfix"
      :hasReleaseAuth="hasReleaseAuth"
      :manyFrameworkReviewId="manyFrameworkReviewId"
      :projectId="projectId"
      @refresh="refresh"
    />
  </div>
</template>

<script>
import cveAndBugfixDialog from './cveAndBugfixDialog.vue';
import cveAndBugfixTable from './cveAndBugfixTable.vue';
import testingRepoTable from './testingRepoTable.vue';
import taskResultTable from './taskResultTable.vue';
import publishDecisionInput from './publishDecisionInput.vue';
import statusIcon from '../../../releaseComponents/statusIcon.vue';
import { VideoPlay, VideoPause } from '@element-plus/icons-vue';

import {
  horizontalTaskSteps,
  verticalTaskSteps,
  CAN_EXECUTE,
  EXECUTE_FAILED,
  EXECUTING,
  EXECUTE_SUCCESS,
  publishStatusProp,
} from './config.js';

import {
  handlePublishSoftwarePackage,
  handlePublishSafeNotice,
} from '@/api/PlatformRelease/api';

export default {
  name: 'multiArchPublishProcess',
  props: {
    projectId: {
      type: String,
      default: '',
    },
    dataList: {
      type: Object,
      default: () => {
        return {};
      },
    },
    manyFrameworkReviewId: {
      type: String,
      default: '',
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false,
    },
    expertList: {
      type: Array,
      default: () => {
        return [];
      },
    },
  },
  data() {
    return {
      ...publishStatusProp,
      horizontalTaskSteps,
      verticalTaskSteps,
      can_execute: CAN_EXECUTE,
      execute_failed: EXECUTE_FAILED,
      executing: EXECUTING,
      execute_success: EXECUTE_SUCCESS,
      disabled: false,
      cveAndBugfixData: [],
      testingRepTableData: [],
    };
  },
  components: {
    cveAndBugfixTable,
    cveAndBugfixDialog,
    testingRepoTable,
    taskResultTable,
    publishDecisionInput,
    statusIcon,
  },
  computed: {},
  watch: {
    dataList: {
      deep: true,
      handler: function (newVal) {
        const { cveAndBugfixModelList, reviewsModel, reviewsStatusModel } =
          newVal;
        this.getCveAndBugfixData(cveAndBugfixModelList);
        this.getTestingRepTableData(newVal);
      },
    },
  },
  mounted() {},
  methods: {
    refresh() {
      this.$emit('refresh');
    },
    hasAuth() {
      return this.hasReleaseAuth;
    },
    formatDisabled(relatedNodeProp, publishStatusProp) {
      return (
        this.formatStatus(relatedNodeProp, publishStatusProp) || this.disabled
      );
    },
    getStatus(publishStatusProp) {
      const dataList = this.dataList;
      if (!dataList) return;
      if (
        dataList.reviewsStatusModel &&
        dataList.reviewsStatusModel[publishStatusProp]
      ) {
        return dataList.reviewsStatusModel[publishStatusProp];
      } else {
        return '';
      }
    },
    setStatus(prop, value) {
      this.dataList.reviewsStatusModel[prop] = value;
    },
    formatStatus(relatedNodeProp, publishStatusProp) {
      let flag = true;
      if (publishStatusProp === this.START_MODULE) {
        flag = false;
      } else {
        const status1 = this.getStatus(publishStatusProp);
        const status2 = this.getStatus(relatedNodeProp);
        if (status1 === EXECUTE_SUCCESS || status2 === EXECUTE_SUCCESS) {
          flag = false;
        }
      }
      return flag;
    },
    getIconClass(publishStatusProp) {
      const status = this.getStatus(publishStatusProp);
      let iconClass = '';
      if (status === EXECUTE_SUCCESS) {
        iconClass = 'check';
      } else if (status === EXECUTING) {
        iconClass = 'loading';
      } else if (status === EXECUTE_FAILED) {
        iconClass = 'close';
      } else {
        iconClass = 'icon notStarted';
      }
      return iconClass;
    },
    getBorderStyle(publishStatusProp) {
      const status = this.getStatus(publishStatusProp);
      if (status && (status === EXECUTE_SUCCESS || status === EXECUTE_FAILED)) {
        return true;
      } else {
        return false;
      }
    },
    getZhName(id) {
      const user = this.expertList.find((exp) => exp.userId === id);
      return user ? user.userName : '';
    },
    startTask(fnName) {
      this[fnName]();
    },
    openCVETaskDialog() {
      const reviewName = this.dataList.reviewsModel
        ? this.dataList.reviewsModel.reviewName
        : '';
      this.$refs.multiArchPublishcveBugfix.openDialog(
        this.cveAndBugfixData,
        reviewName,
      );
    },
    getCveAndBugfixData(data) {
      this.cveAndBugfixData = data;
    },
    startRepoTask() {
      this.$refs.cveAndBugfixTable.operateRepoTask(
        'create_or_update',
        'repoSource',
      );
    },
    getTestingRepoResult(result) {
      this.setStatus(this.CREATE_OR_UPDATE_REPO, result);
      if (result !== EXECUTE_SUCCESS) {
        // this.startReleaseInterval(this.CREATE_OR_UPDATE_REPO);
      } else {
        this.$message.success(res.message);
      }
    },
    getTestingRepTableData(data) {
      this.testingRepTableData = data.testingRepos || [];
    },
    formatPublishDecisionDisabled(step) {
      const { publishStatusProp, relatedNodeProp } = step;
      const status = this.getStatus(publishStatusProp);
      const relatedStatus = this.getStatus(relatedNodeProp);
      if (relatedStatus === EXECUTE_SUCCESS && status !== EXECUTE_SUCCESS) {
        return false;
      } else {
        return true;
      }
    },
    // 发布软件包
    handleReleaseToolsSoftware() {
      handlePublishSoftwarePackage({
        params: {
          manyFrameworkReviewId: this.manyFrameworkReviewId,
        },
      }).then((res) => {
        if (res.code === 200) {
          this.setStatus(this.RELEASE_TOOLS_SOFTWARE_RESULT, res.result);
          this.$message.success(
            this.$t('platformRelease.publishedSuccessfully'),
          );
        }
      });
    },
    // 发布公告
    handlePublishAnnouncement() {
      handlePublishSafeNotice({
        params: {
          manyFrameworkReviewId: this.manyFrameworkReviewId,
        },
      }).then((res) => {
        if (res.code === 200) {
          this.refresh();
          this.$message.success(
            this.$t('platformRelease.publishedSuccessfully'),
          );
        }
      });
    },
  },
};
</script>
<style lang="less" scoped>
@import '../../../common.less';
.PublishingProcessComponent.multiArch-process-container {
  .step-horizontal .stepItem {
    width: 25%;
    .name {
      max-width: none;
      width: auto;
    }
  }
  .username {
    display: inline-block;
    color: #000000;
    background-color: #f2f4fc;
    border-radius: 4px;
    padding: 0px 16px;
    margin-left: 15px;
    line-height: 40px;
    font-weight: normal;
  }
  .el-icon {
    margin-right: 4px;
    font-size: 16px;
  }
}
</style>
