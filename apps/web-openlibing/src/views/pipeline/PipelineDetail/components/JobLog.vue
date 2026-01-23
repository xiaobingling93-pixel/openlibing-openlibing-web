<script setup>
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  toRefs,
} from 'vue';

import {
  exportPinelineBuildLogAxios,
  exportPipelineExecLogsAxios,
  exportPipelineLogsAxios,
  getPinelineBuildLogAxios,
  getPinelineFlowAxios,
  getPipelineExecLogsAxios,
  getPipelineLogsAxios,
} from '@/api/api';
import { useAppStore } from '@/stores/app';
import { convertSecondsToHMS, getClassName } from '@/utils/tools';
import { ElMessage } from 'element-plus';
import * as monaco from 'monaco-editor';

const props = defineProps(['jobData', 'pipelineRunIdDetail']);
const emits = defineEmits(['exportSuccess']);
const app = useAppStore();
const defaultProps = {
  children: 'children',
  label: 'label',
};
const timer = ref(null);
const { jobData, pipelineRunIdDetail } = toRefs(props);
const currentJobId = computed(() => {
  return jobData.value.steps[0].inputs.find((v) => v.key === 'jobId')?.value;
});
const currentLog = ref('execLog'); // 调度日志
const stepTreeData = computed(() => {
  const buildJobList = buildList.value.map((item) => ({
    label: item.display_name,
    status: item.status,
    name: item.display_name,
    start_time: item.start_time,
    end_time: item.finish_time,
    logName: item.build_no,
  }));
  return [
    {
      label: jobData.value.name,
      step: 1,
      logName: 'execLog',
      status: jobData.value.status,
      name: jobData.value.name,
      start_time: jobData.value.start_time,
      end_time: jobData.value.end_time,
      children: buildJobList,
    },
    {
      label: '流水线调度日志',
      step: 2,
      logName: 'dispatchLog',
      status: jobData.value.status,
      name: '流水线调度日志',
      start_time: jobData.value.start_time,
      end_time: jobData.value.end_time,
      children: [],
    },
  ];
});

const buildList = ref([]);
const getPipelineFlow = () => {
  getPinelineFlowAxios(
    {
      params: {
        projectId: app.projectInfo?.projectId,
        pipelineId: pipelineRunIdDetail.value.pipeline_id,
        pipelineRunId: pipelineRunIdDetail.value.id,
        stepRunIds: jobData.value.steps?.[0].id,
      },
    },
    {
      disabledLoading: true,
    },
  ).then((res) => {
    buildList.value = res.data?.[0]?.builds ?? [];
  });
};
const editorContainer = ref(null);
let editor;
const execLogData = ref('');
const handleChangeLog = (data) => {
  const { logName, name } = data;
  currentLog.value = logName;
  currentBuildLogName.value = name;
  const model = editor.getModel();
  if (logName === 'dispatchLog') {
    model.setValue(logData.value);
  } else if (logName === 'execLog') {
    model.setValue(execLogData.value);
  } else {
    if (buildLogMap.value.has(logName)) {
      const buildLog = buildLogMap.value.get(logName);
      model.setValue(buildLog);
    } else {
      model.setValue('loading...');
      getPinelineBuildLog(logName).then(() => {
        const buildLog = buildLogMap.value.get(logName);
        model.setValue(buildLog);
      });
    }
  }
};

const logData = ref('');
const execLogParams = ref({
  start_offset: 0,
  end_offset: 0,
});
const getPipelineExecLogs = () => {
  getPipelineExecLogsAxios(
    {
      data: {
        projectId: app.projectInfo?.projectId,
        pipelineId: pipelineRunIdDetail.value.pipeline_id,
        pipelineRunId: pipelineRunIdDetail.value.id,
        jobRunId: jobData.value.id,
        stepRunId: jobData.value.steps?.[0].id,
        sort: 'asc',
        limit: 500,
        startOffset: execLogParams.value.start_offset,
        endOffset: execLogParams.value.end_offset,
      },
    },
    {
      disabledLoading: true,
    },
  ).then((res) => {
    execLogData.value = execLogData.value + (res.data?.log ?? '无日志');
    if (currentLog.value === 'execLog') {
      editor.getModel().setValue(execLogData.value);
    }
    if (res.data.has_more) {
      execLogParams.value.start_offset = res.data.start_offset;
      execLogParams.value.end_offset = res.data.end_offset;
      timer.value = setTimeout(() => {
        getPipelineExecLogs();
      }, 3000);
    }
  });
};
const getPipelineLogs = () => {
  getPipelineLogsAxios(
    {
      data: {
        projectId: app.projectInfo?.projectId,
        pipelineId: pipelineRunIdDetail.value.pipeline_id,
        pipelineRunId: pipelineRunIdDetail.value.id,
        jobRunId: jobData.value.id,
        stepRunId: jobData.value.steps?.[0].id,
      },
    },
    {
      disabledLoading: true,
    },
  ).then((res) => {
    logData.value = res.data?.log || '无日志';
  });
};

const buildLogParams = ref({
  start_offset: 0,
  end_offset: 0,
});
const buildLogMap = ref(new Map());
const getPinelineBuildLog = (buildNo) => {
  return new Promise((resolve, reject) => {
    getPinelineBuildLogAxios(
      {
        params: {
          projectId: app.projectInfo?.projectId,
          jobId: currentJobId.value,
          buildNo,
          stepRunId: jobData.value.steps?.[0].id,
          startOffset: buildLogParams.value.start_offset,
          pipelineId: pipelineRunIdDetail.value.pipeline_id,
          pipelineRunId: pipelineRunIdDetail.value.id,
          endOffset: buildLogParams.value.end_offset,
          sort: 'DESC',
        },
      },
      {
        disabledLoading: true,
      },
    )
      .then((res) => {
        buildLogMap.value.set(currentLog.value, res.data?.log || '无日志');
        resolve();
      })
      .catch((error) => {
        reject(error);
      });
  });
};

const exportLogLoading = ref(false);
const exportPipelineLogs = async () => {
  if (currentLog.value !== 'execLog' && currentLog.value !== 'dispatchLog') {
    return;
  }
  const AxiosRequestConfig = {
    data: {
      projectId: app.projectInfo?.projectId,
      pipelineId: pipelineRunIdDetail.value.pipeline_id,
      pipelineRunId: pipelineRunIdDetail.value.id,
      jobRunId: jobData.value.id,
      stepRunId: jobData.value.steps?.[0].id,
      taskName: jobData.value.name,
      lastDispatchId: jobData.value.steps?.[0].last_dispatch_id,
    },
  };
  const ApiClientSetting = {
    disabledLoading: true,
  };
  const api =
    currentLog.value === 'execLog'
      ? exportPipelineExecLogsAxios
      : exportPipelineLogsAxios;

  exportLogLoading.value = true;
  try {
    const response = await api(AxiosRequestConfig, ApiClientSetting);
    const { code, data } = response;
    if (code === 200) {
      ElMessage({
        message: '导出日志生成中，请稍候查看导出结果',
        type: 'success',
      });
      emits('exportSuccess', data);
    }
  } finally {
    exportLogLoading.value = false;
  }
};

const currentBuildLogName = ref('');
const exportPinelineBuildLog = async (buildNo) => {
  exportLogLoading.value = true;
  try {
    const response = await exportPinelineBuildLogAxios(
      {
        data: {
          projectId: app.projectInfo?.projectId,
          jobId: currentJobId.value,
          buildNo,
          stepRunId: jobData.value.steps?.[0].id,
          pipelineId: pipelineRunIdDetail.value.pipeline_id,
          pipelineRunId: pipelineRunIdDetail.value.id,
          taskName: currentBuildLogName.value,
        },
      },
      {
        disabledLoading: true,
      },
    );
    const { code, data } = response;
    if (code === 200) {
      ElMessage({
        message: '导出日志生成中，请稍候查看导出结果',
        type: 'success',
      });
      emits('exportSuccess', data);
    }
  } finally {
    exportLogLoading.value = false;
  }
};
const exportLog = () => {
  if (currentLog.value === 'execLog' || currentLog.value === 'dispatchLog') {
    exportPipelineLogs();
  } else {
    exportPinelineBuildLog(currentLog.value);
  }
};

const initEdit = () => {
  nextTick(() => {
    editor = monaco.editor.create(editorContainer.value, {
      value: execLogData.value,
      language: 'plaintext',
      theme: 'vs-dark',
      automaticLayout: true, // 自动适应容器大小
      readOnly: true, // 设置为只读模式
    });
  });
};
onMounted(() => {
  getPipelineFlow();
  getPipelineLogs();
  getPipelineExecLogs();
  initEdit();
});
onBeforeUnmount(() => {
  if (timer.value) {
    clearTimeout(timer.value);
    timer.value = null;
  }
});
</script>
<template>
  <div class="log-container">
    <div class="left-content">
      <el-tree
        :data="stepTreeData"
        :props="defaultProps"
        @node-click="handleChangeLog"
        :indent="8"
        :expand-on-click-node="false"
      >
        <template #default="{ node, data }">
          <div
            class="step-node"
            :class="{ active: currentLog === data.logName }"
          >
            <div class="step-decoration">
              <div class="step-number" :class="getClassName(data.status)">
                {{ data.step }}
              </div>
            </div>
            <div class="step-content">
              <div class="step-name" :title="data.name">
                {{ data.name }}
              </div>
              <div class="running-time">
                {{ convertSecondsToHMS(data.start_time, data.end_time) }}
              </div>
            </div>
          </div>
        </template>
      </el-tree>
    </div>
    <div class="editer-wrapper">
      <div class="logs-header">
        <div v-if="currentLog === 'execLog'">{{ jobData.name }}日志</div>
        <div v-else-if="currentLog === 'dispatchLog'">流水线调度日志</div>
        <div v-else>日志详情</div>
        <div class="tool-bar">
          <div class="tool-list">
            <div class="tool-item" @click="exportLog">
              <el-icon class="is-loading" v-if="exportLogLoading" :size="16">
                <Loading />
              </el-icon>
              <img
                v-else
                src="@/majun/src/assets/images/management/download.png"
                alt=""
                width="14px"
                height="14px"
                style="margin-right: 2px"
              />
              <span>导出日志</span>
            </div>
          </div>
        </div>
      </div>
      <div ref="editorContainer" class="log-content"></div>
    </div>
  </div>
</template>
<style lang="less" scoped>
.log-container {
  display: flex;
  height: calc(100vh - 145px);

  .left-content {
    width: 288px;
    height: 100%;
    overflow: auto;
    margin-right: 20px;
    margin-top: 16px;

    .step-node {
      display: flex;
      align-items: center;
      width: 100%;
      height: 36px;
      padding-left: 4px;
      padding-right: 8px;
      border-radius: 2px;
      user-select: none;
      cursor: pointer;

      &.active {
        background-color: #e9edfa;
        font-weight: 700;
      }

      .step-decoration {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;

        .step-number {
          display: inline-block;
          width: 14px;
          height: 14px;
          line-height: 14px;
          background: #5e7ce0;
          color: #fff;
          border-radius: 50%;
          position: relative;
          text-align: center;
          vertical-align: middle;
          font-size: 12px;

          &.completed {
            background: #3dcca6;
          }

          &.failed {
            background: #f66f6a;
          }

          &.running {
            background: #5e7ce0;
          }
        }
      }

      .step-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
        overflow: hidden;
        gap: 10px;
        height: 36px;
        padding: 0 12px;
        border-radius: 2px;
        color: #252b3a;

        .step-name {
          font-size: 14px;
          overflow: hidden;
          flex: 1 1 auto;
          min-width: 0;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
        .running-time {
          font-size: 14px;
          flex: 0 0 auto;
          margin: 0 10px;
        }
      }
    }
  }

  .editer-wrapper {
    flex-grow: 1;
    position: relative;
    height: 100%;
    overflow: hidden;
    .logs-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 42px;
      padding: 0 12px 0 20px;
      font-size: 16px;
      font-weight: bold;
      color: #d4d4d4;
      background-color: #1e1e1e;
      .tool-bar {
        .tool-list {
          color: #afafaf;
          display: flex;
          font-weight: normal;
          font-size: 14px;
          .tool-item {
            color: #23c6c8;
            padding: 0 8px;
            height: 42px;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            &:hover {
              color: #4fd1d3;
            }
          }
        }
      }
    }
    .log-content {
      height: 100%;
    }
  }
}
</style>
