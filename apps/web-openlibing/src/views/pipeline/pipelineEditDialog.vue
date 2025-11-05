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
          <el-button type="primary" @click="confirmEditPipeline"
            >保存</el-button
          >
        </div>
      </template>
      <div class="m-dialog-body">
        <el-tabs v-model="activeTabName" type="card" class="pipeline-tab">
          <el-tab-pane name="triggerSettings" label="执行计划"> </el-tab-pane>
          <el-tab-pane name="jobSettings" label="任务配置"> </el-tab-pane>
        </el-tabs>
        <pipelineTriggerSettings
          v-if="activeTabName === 'triggerSettings'"
          ref="triggerSettings"
          :pipelineDetailData="pipelineDetailData"
        ></pipelineTriggerSettings>
        <pipelineJobSettings
          v-if="activeTabName === 'jobSettings'"
          ref="jobSettings"
          :pipelineDetailData="pipelineDetailData"
          :currentPipelineRunDetail="currentPipelineRunDetail"
        >
        </pipelineJobSettings>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive, watch, computed, toRefs, toRaw } from 'vue';
import pipelineTriggerSettings from './pipelineTriggerSettings.vue';
import pipelineJobSettings from './pipelineJobSettings.vue';
import { dayjsTimeToSeconds } from '@/utils/tools.ts';
import {
  getPipelineDetailAxios,
  updatePipelineDetailAxios,
  updatePinelineJobTypeAxios,
} from '@/api/api';
import { useAppStore } from '@/stores/app';
import { ElMessage, ElMessageBox } from 'element-plus';

const app = useAppStore();

const showEditPipelineDialog = defineModel();
const props = defineProps({
  currentPipelineRunDetail: {
    type: Object,
  },
});
const { currentPipelineRunDetail } = toRefs(props);
const activeTabName = ref('triggerSettings');
const triggerSettings = ref(null);
const jobSettings = ref(null);
const pipelineDetailData = ref(null);

const cancelEditPipeline = () => {
  showEditPipelineDialog.value = false;
};

const confirmEditPipeline = () => {
  if (activeTabName.value === 'triggerSettings') {
    confirmEditTriggerSettings();
  } else if (activeTabName.value === 'jobSettings') {
    confirmEditJobSettings();
  }
};
const confirmEditJobSettings = () => {
  const jobConfig = toRaw(jobSettings.value.jobConfig);
  updatePinelineJobTypeAxios(
    {
      params: {
        pipelineId: currentPipelineRunDetail.value.pipeline_id,
      },
      data: jobConfig,
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  ).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      showEditPipelineDialog.value = false;
      ElMessage.success(`保存成功`);
    } else {
      ElMessage({ message: msg || '异常', type: 'error' });
    }
  });
};
const confirmEditTriggerSettings = () => {
  let scheduleTaskListParams = triggerSettings.value.scheduleTaskList.map(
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

  let paramData = {
    ...pipelineDetailData.value,
    schedules: scheduleTaskListParams,
  };
  updatePipelineDetailAxios(
    {
      data: paramData,
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
        pipelineId: currentPipelineRunDetail.value.pipeline_id,
      },
    },
  ).then((res) => {
    showEditPipelineDialog.value = false;
    ElMessage.success(`保存信息成功`);
  });
};
const getPipelineDetail = () => {
  getPipelineDetailAxios(
    {},
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
        pipelineId: currentPipelineRunDetail.value.pipeline_id,
      },
    },
  ).then((res) => {
    pipelineDetailData.value = res.data || {};
  });
};
onMounted(() => {
  getPipelineDetail();
});
</script>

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
