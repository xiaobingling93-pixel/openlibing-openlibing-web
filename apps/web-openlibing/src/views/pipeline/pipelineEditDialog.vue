<script setup>
import { onMounted, ref, toRefs } from 'vue';

import {
  getPipelineDetailAxios,
  updatePinelineConfigAxios,
  updatePipelineDetailAxios,
} from '@/api/api';
import { useAppStore } from '@/stores/app';
import { dayjsTimeToSeconds } from '@/utils/tools.ts';
import { ElMessage } from 'element-plus';

import pipelineJobSettings from './pipelineJobSettings.vue';
import pipelinePrLabel from './pipelinePrLabel.vue';
import pipelineTriggerSettings from './pipelineTriggerSettings.vue';
import pipelineWebhookSettings from './pipelineWebhookSettings.vue';

const props = defineProps({
  currentPipelineRunDetail: {
    type: Object,
  },
});

const app = useAppStore();

const showEditPipelineDialog = defineModel();
const { currentPipelineRunDetail } = toRefs(props);
const activeTabName = ref('triggerSettings');
const triggerSettings = ref(null);
const jobSettings = ref(null);
const prLabelSettings = ref(null);
const pipelineDetailData = ref(null);
const webhookSettings = ref(null);

const cancelEditPipeline = () => {
  showEditPipelineDialog.value = false;
};

const confirmEditPipeline = () => {
  switch (activeTabName.value) {
    case 'jobSettings': {
      confirmEditJobSettings();

      break;
    }
    case 'prLabelSettings': {
      confirmEditPrLabelSettings();

      break;
    }
    case 'triggerSettings': {
      confirmEditTriggerSettings();

      break;
    }
    case 'webhookSettings': {
      confirmEditWebhookSettings();
      break;
    }
    // No default
  }
};
const confirmEditJobSettings = () => {
  const pipelineJobTypes = jobSettings.value.pipelineJobTypes;
  const pipelineTablePrintType = jobSettings.value.pipelineTablePrintType;
  updatePinelineConfigAxios(
    {
      data: {
        pipelineId: currentPipelineRunDetail.value.pipeline_id,
        projectId: app.projectInfo?.projectId,
        pipelineJobTypes,
        pipelineTablePrintType,
      },
    },
    {},
  ).then((res) => {
    const { code, msg } = res;
    if (code === 200) {
      showEditPipelineDialog.value = false;
      ElMessage.success(`保存成功`);
    } else {
      ElMessage({ message: msg || '异常', type: 'error' });
    }
  });
};
const confirmEditPrLabelSettings = () => {
  const prLabels = prLabelSettings.value.prLabels;
  updatePinelineConfigAxios(
    {
      data: {
        pipelineId: currentPipelineRunDetail.value.pipeline_id,
        projectId: app.projectInfo?.projectId,
        prLabels,
      },
    },
    {},
  ).then((res) => {
    const { code, msg } = res;
    if (code === 200) {
      showEditPipelineDialog.value = false;
      ElMessage.success(`保存成功`);
    } else {
      ElMessage({ message: msg || '异常', type: 'error' });
    }
  });
};
const confirmEditTriggerSettings = () => {
  const scheduleTaskListParams = triggerSettings.value?.scheduleTaskList.map(
    (item) => {
      return {
        type: 'periodic',
        interval_unit: 's',
        time_zone: 'China Standard Time',
        execution_plan_id: null,
        enable: item.enable,
        name: item.name,
        days_of_week: item.days_of_week,
        interval_time: dayjsTimeToSeconds(item.intervalTime),
        start_time: item.timeSlot[0],
        end_time: item.timeSlot[1],
      };
    },
  );
  const concurrencyControlParams = {
    ...triggerSettings.value?.concurrencyControl,
    pipeline_id: currentPipelineRunDetail.value.pipeline_id,
    enable: true,
  };
  const paramData = {
    ...pipelineDetailData.value,
    schedules: scheduleTaskListParams,
    concurrency_control: concurrencyControlParams,
  };
  updatePipelineDetailAxios(
    {
      data: {
        ...paramData,
        projectId: app.projectInfo?.projectId,
        pipelineId: currentPipelineRunDetail.value.pipeline_id,
      },
    },
    {},
  ).then(() => {
    showEditPipelineDialog.value = false;
    ElMessage.success(`保存信息成功`);
  });
};
const confirmEditWebhookSettings = () => {
  const pipelineRepoWebhooks =
    webhookSettings.value?.pipelineRepoWebhooks ?? [];
  const eventTriggers = webhookSettings.value?.eventTriggers ?? [];
  const isEnablePipelineWebhook =
    webhookSettings.value?.isEnablePipelineWebhook ?? false;
  updatePinelineConfigAxios(
    {
      data: {
        pipelineId: currentPipelineRunDetail.value.pipeline_id,
        projectId: app.projectInfo?.projectId,
        pipelineRepoWebhooks,
        eventTriggers,
        isEnablePipelineWebhook,
      },
    },
    {},
  ).then((res) => {
    const { code, msg } = res;
    if (code === 200) {
      showEditPipelineDialog.value = false;
      ElMessage.success(`保存成功`);
    } else {
      ElMessage({ message: msg || '异常', type: 'error' });
    }
  });
};
const getPipelineDetail = () => {
  getPipelineDetailAxios(
    {
      params: {
        projectId: app.projectInfo?.projectId,
        pipelineId: currentPipelineRunDetail.value.pipeline_id,
      },
    },
    {},
  ).then((res) => {
    pipelineDetailData.value = res.data || {};
  });
};
onMounted(() => {
  getPipelineDetail();
});
</script>

<template>
  <div>
    <el-dialog
      v-model="showEditPipelineDialog"
      destroy-on-close
      align-center
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-close="false"
      class="m-dialog"
      width="80%"
    >
      <template #header>
        <span class="title">{{ currentPipelineRunDetail.name }}</span>
        <div class="header-button">
          <el-button type="default" @click="cancelEditPipeline">取消</el-button>
          <el-button type="primary" @click="confirmEditPipeline">
            保存
          </el-button>
        </div>
      </template>
      <div class="m-dialog-body">
        <el-tabs v-model="activeTabName" type="card" class="pipeline-tab">
          <el-tab-pane name="triggerSettings" label="执行计划" />
          <el-tab-pane name="jobSettings" label="流水线报告" />
          <el-tab-pane name="prLabelSettings" label="PR标签" />
          <el-tab-pane name="webhookSettings" label="WebHook" />
        </el-tabs>
        <pipelineTriggerSettings
          v-if="activeTabName === 'triggerSettings'"
          ref="triggerSettings"
          :pipeline-detail-data="pipelineDetailData"
        />
        <pipelineJobSettings
          v-if="activeTabName === 'jobSettings'"
          ref="jobSettings"
          :pipeline-detail-data="pipelineDetailData"
          :current-pipeline-run-detail="currentPipelineRunDetail"
        />
        <pipelinePrLabel
          v-if="activeTabName === 'prLabelSettings'"
          ref="prLabelSettings"
          :pipeline-detail-data="pipelineDetailData"
        />
        <pipelineWebhookSettings
          v-if="activeTabName === 'webhookSettings'"
          ref="webhookSettings"
          :pipeline-detail-data="pipelineDetailData"
          :current-pipeline-run-detail="currentPipelineRunDetail"
        />
      </div>
    </el-dialog>
  </div>
</template>

<style lang="less" scoped>
.title {
  padding: 0 8px;
  display: inline-block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 800px;
  font-size: 18px;
  font-weight: 700;
}

.header-button {
  position: absolute;
  right: 20px;
  top: 20px;
  z-index: 9999;
}

:deep(.pipeline-tab) {
  .el-tabs__header {
    border: none;
    margin: 0;
  }

  .el-tabs__nav {
    border: none;
  }

  .el-tabs__item {
    border: none;
  }

  .is-active {
    font-weight: 700;
    border-radius: 2px 2px 0 0;
  }
}
</style>
