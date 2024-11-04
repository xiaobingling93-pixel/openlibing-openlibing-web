<template>
  <div class="multiArch-process-container PublishingProcessComponent">
    <div class="step-horizontal">
      <template v-for="(step, index) in horizontalTaskSteps">
        <div
          :key="step.publishStatusProp"
          :class="[
            'stepItem',
            { notStarted: formatStatus(index, step.publishStatusProp) },
          ]"
        >
          <template v-if="getStatus(step.publishStatusProp)">
            <div :class="['icon', getStatus(step.publishStatusProp)]">
              <i :class="getIconClass(step.publishStatusProp)"></i>
            </div>
          </template>
          <div v-else class="icon notStarted"></div>
          <div class="name">{{ $t(step.name) }}：</div>
          <el-button
            v-if="hasAuth()"
            :disabled="formatDisabled(index, step.publishStatusProp)"
            @click="startTask(step.fnName)"
          >
            <i
              class="el-icon-video-pause"
              v-if="getStatus(step.publishStatusProp) === executing"
            ></i>
            <i class="el-icon-video-play" v-else></i>
            {{ $t("platformRelease.execute") }}
          </el-button>
          <div
            :class="[
              'horizontal-line',
              { solid: getBorderStyle(step.publishStatusProp) },
            ]"
            v-if="index < (horizontalTaskSteps.length - 1)"
          ></div>
        </div>
      </template>
    </div>
    <div :class="['step-table', { solid: getBorderStyle(START_MODULE) }]">
      <cveAndBugfixTable 
        :tableData="cveAndBugfixData"
        :manyFrameworkReviewId="manyFrameworkReviewId"
        :hasReleaseAuth="hasReleaseAuth"
      />
    </div>
    <cveAndBugfixDialog 
      ref="multiArchPublishcveBugfix"
      :hasReleaseAuth="hasReleaseAuth"
      :manyFrameworkReviewId="manyFrameworkReviewId"
      @refresh="refresh"
    />
  </div>
</template>

<script>
import cveAndBugfixDialog from './cveAndBugfixDialog.vue'
import cveAndBugfixTable from './cveAndBugfixTable.vue'
import PlatformTable from '@/majun/src/views/platformRelease/components/platformTable.vue';

import { 
  horizontalTaskSteps,
  CAN_EXECUTE,
  EXECUTE_FAILED,
  EXECUTING,
  EXECUTE_SUCCESS,
  publishStatusProp
} from './config.js';

export default {
  name: 'multiArchPublishProcess',
  props: {
    dataList: {
      type: Object,
      default: () => {
        return {};
      },
    },
    manyFrameworkReviewId: {
      type: String,
      default: "",
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      ...publishStatusProp,
      horizontalTaskSteps,
      can_execute: CAN_EXECUTE,
      execute_failed: EXECUTE_FAILED,
      executing: EXECUTING,
      execute_success: EXECUTE_SUCCESS,
      disabled: false,
      cveAndBugfixData: []
    };
  },
  components: {
    PlatformTable,
    cveAndBugfixTable,
    cveAndBugfixDialog
  },
  computed: {},
  watch: {
    dataList: {
      deep: true,
      handler: function(newVal) {
        const { cveAndBugfixModelList, reviewsModel, reviewsStatusModel } = newVal
        this.getCveAndBugfixData(cveAndBugfixModelList)
      }
    }
  },
  mounted() {},
  methods: {
    refresh() {
      this.$emit('refresh')
    },
    hasAuth() {
      return !this.canHandle("publish:review") && this.hasReleaseAuth;
    },
    formatDisabled(index, publishStatusProp) {
      return this.formatStatus(index, publishStatusProp) || this.disabled;
    },
    getStatus(publishStatusProp) {
      const dataList = this.dataList;
      if (!dataList) return;
      if (
        dataList.jenkinsJobExecStatusInfo &&
        dataList.jenkinsJobExecStatusInfo[publishStatusProp]
      ) {
        return dataList.jenkinsJobExecStatusInfo[publishStatusProp];
      } else {
        return "";
      }
    },
    setStatus(prop, value) {
      this.dataList.jenkinsJobExecStatusInfo[prop] = value;
    },
    formatStatus(index, publishStatusProp) {
      let flag = true;
      if (index === 0) {
        flag = false;
      } else {
        const prop = this.horizontalTaskSteps[index - 1].publishStatusProp;
        const status1 = this.getStatus(publishStatusProp);
        const status2 = this.getStatus(prop);
        if (status1 === EXECUTE_SUCCESS || status2 === EXECUTE_SUCCESS) {
          flag = false;
        }
      }
      return flag;
    },
    getIconClass(publishStatusProp) {
      const status = this.getStatus(publishStatusProp);
      let iconClass = "";
      if (status === EXECUTE_SUCCESS) {
        iconClass = "el-icon-check";
      } else if (status === EXECUTING) {
        iconClass = "el-icon-loading";
      } else if (status === EXECUTE_FAILED) {
        iconClass = "el-icon-close";
      } else {
        iconClass = "icon notStarted";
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
    startTask(fnName) {
      this[fnName]();
    },
    openCVETaskDialog() {
      const reviewName = this.dataList.reviewsModel ? this.dataList.reviewsModel.reviewName : ''
      this.$refs.multiArchPublishcveBugfix.openDialog(
        this.cveAndBugfixData,
        reviewName
      )
    },
    getCveAndBugfixData(data) {
      this.cveAndBugfixData = data
    }
  },
};
</script>
<style lang="less" scoped>
@import "../../../common.less";
.multiArch-process-container {
  .step-horizontal .stepItem .name{
    max-width: none;
    width: auto;
  }
}
</style>

