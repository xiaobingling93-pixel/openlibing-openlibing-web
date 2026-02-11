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
// 处理计时器，停掉被切换的任务
let timerHash = {};
// 记录当前任务是否执行完成
let taskCompleteHash = {};
const clearTimerfun = () => {
  // 把计时器都停掉
  if (timer.value) {
    clearTimeout(timer.value);
    timer.value = null;
  }
  if (timerLogs.value) {
    clearTimeout(timerLogs.value);
    timerLogs.value = null;
  }
  if (timerBuildLogs.value) {
    clearTimeout(timerBuildLogs.value);
    timerBuildLogs.value = null;
  }
};
const handleChangeLog = (data) => {
  const { logName, name, status } = data;
  if (currentLog.value === logName) {
    // 当前已选中，不做操作
    return;
  }
  // 清除计时器
  clearTimerfun();
  if (currentLog.value && timerHash[currentLog.value]) {
    timerHash[currentLog.value] = false;
  }

  currentLog.value = logName;
  timerHash[currentLog.value] = true;
  currentBuildLogName.value = name;
  const model = editor.getModel();
  if (logName === 'dispatchLog') {
    isRunning.value = isRunningFun(status);
    model.setValue(logData.value);
    controlScrollAsc(true);
    if (!taskCompleteHash[logName]) {
      getPipelineLogs('dispatchLog');
    }
  } else if (logName === 'execLog') {
    isRunning.value = isRunningFun(status);
    model.setValue(execLogData.value);
    controlScrollAsc(true);
    // 重启接口
    if (!taskCompleteHash[logName]) {
      getPipelineExecLogs('execLog');
    }
  } else {
    let running = isRunningFun(status);
    // 如果之前查过，取出查询位置继续查
    if (buildLogMap.value.has(logName)) {
      const buildLog = buildLogMap.value.get(logName);
      let val = buildLog.data;
      buildLogParams.value = buildLog.buildLogParams;
      model.setValue(val);
    } else {
      // 重置参数
      model.setValue('loading...');
      buildLogParams.value = {
        start_offset: 0,
        end_offset: 0,
      };
    }
    controlScrollAsc(true);
    // 发接口查询
    if (!taskCompleteHash[logName]) {
      getPinelineBuildLog(logName, running);
    }
  }
};

const logData = ref('');
const execLogParams = ref({
  start_offset: 0,
  end_offset: 0,
});
// 打开日志表时，判断流水线是否正在执行中
const isRunning = ref(false);
const getPipelineExecLogs = (taskName) => {
  getPipelineExecLogsAxios(
    {
      data: {
        projectId: app.projectInfo?.projectId,
        pipelineId: pipelineRunIdDetail.value.pipeline_id,
        pipelineRunId: pipelineRunIdDetail.value.id,
        jobRunId: jobData.value.id,
        stepRunId: jobData.value.steps?.[0].id,
        sort: isRunning.value ? 'asc' : 'desc',
        limit: 500,
        startOffset: execLogParams.value.start_offset,
        endOffset: execLogParams.value.end_offset,
      },
    },
    {
      disabledLoading: true,
    },
  ).then((res) => {
    let oneTime = false;
    if (!execLogData.value) {
      oneTime = true;
    }
    if (isRunning.value) {
      ascDealDataFun(res, 'execLog', oneTime);
    } else {
      descDealDataFun(res, 'execLog', oneTime);
    }

    // 执行中正序， 非执行中倒叙
    if (
      (isRunning.value && res.data.has_more) ||
      (!isRunning.value && res.data.start_offset > 0)
    ) {
      execLogParams.value.start_offset = res.data.start_offset;
      execLogParams.value.end_offset = res.data.end_offset;
      if (!timerFlag && timerHash[taskName]) {
        timer.value = setTimeout(() => {
          getPipelineExecLogs(taskName);
        }, 3000);
      }
    } else {
      // 执行完成
      taskCompleteHash[taskName] = true;
    }
  });
};
// 倒叙控制滚动条位置
const controlScrollDesc = (scrollTop, str = '') => {
  // 获取行高
  const lineHeight = editor.getOption(monaco.editor.EditorOption.lineHeight);
  // 获取增加行数
  const linesToAdd = str.split('\n').length;
  editor.setScrollTop(scrollTop + lineHeight * (linesToAdd - 1));
};
// 正序控制滚动条
const controlScrollAsc = (flag, oneTime) => {
  if (flag || oneTime) {
    // 把最后一条更新在可见位置
    const lineCount = editor.getModel().getLineCount();
    editor.revealLineInCenter(lineCount);
  }
};
// 倒序方式展示
const descDealDataFun = (res, type, oneTime) => {
  let str = res.data && res.data.log && !oneTime ? '\n' : '';
  let dataVal = '';
  if (type === 'execLog') {
    execLogData.value = (res.data?.log ?? '无日志') + str + execLogData.value;
  } else if (type === 'dispatchLog') {
    logData.value = (res.data?.log ?? '无日志') + str + logData.value;
  } else {
    // 处理子任务日志
    if (buildLogMap.value.has(type)) {
      dataVal = buildLogMap.value.get(type).data;
    }
    dataVal = (res.data?.log ?? '无日志') + str + dataVal;
  }
  // 获取当前滚动条位置
  const scrollTop = editor.getScrollTop();
  // 更新构建日志
  if (currentLog.value === 'execLog') {
    editor.getModel().setValue(execLogData.value);
  } else if (currentLog.value === 'dispatchLog') {
    // 更新调度日志
    editor.getModel().setValue(logData.value);
  } else {
    // 更新子日志
    // 更新子日志
    if (currentLog.value === type) {
      // 更新子日志进度
      buildLogMap.value.set(currentLog.value, {
        data: dataVal,
        buildLogParams: {
          start_offset: res.data.start_offset,
          end_offset: res.data.end_offset,
        },
      });
      editor.getModel().setValue(dataVal);
    }
  }

  if (oneTime) {
    const lineCount = editor.getModel().getLineCount();
    editor.revealLineInCenter(lineCount);
  } else if (currentLog.value === type) {
    // 更新滚动条
    controlScrollDesc(scrollTop, res.data?.log);
  }
};
// 正序序方式展示
const ascDealDataFun = (res, type, oneTime) => {
  let str = res.data && res.data.log && !oneTime ? '\n' : '';
  let dataVal = '';
  if (type === 'execLog') {
    execLogData.value = execLogData.value + str + (res.data?.log ?? '无日志');
  } else if (type === 'dispatchLog') {
    logData.value = logData.value + str + (res.data?.log ?? '无日志');
  } else {
    // 处理子任务日志
    if (buildLogMap.value.has(type)) {
      dataVal = buildLogMap.value.get(type).data;
    }
    dataVal = dataVal + str + (res.data?.log ?? '无日志');
  }
  // 判断最后一行是否在视图内
  let flag = isLastLineVisible();
  // 更新构建日志
  if (currentLog.value === 'execLog') {
    editor.getModel().setValue(execLogData.value);
  } else if (currentLog.value === 'dispatchLog') {
    // 更新调度日志
    editor.getModel().setValue(logData.value);
  } else {
    // 更新子日志
    if (currentLog.value === buildNo) {
      // 更新子日志进度
      buildLogMap.value.set(currentLog.value, {
        data: dataVal,
        buildLogParams: {
          start_offset: res.data.start_offset,
          end_offset: res.data.end_offset,
        },
      });
      editor.getModel().setValue(dataVal);
    }
  }
  if (currentLog.value === type) {
    // 更新滚动条
    controlScrollAsc(flag, oneTime);
  }
};
// 检查最后一行是否在可见区域内
const isLastLineVisible = () => {
  const model = editor.getModel();
  if (!model) return false;

  const lineCount = model.getLineCount();
  const visibleRanges = editor.getVisibleRanges();

  // 检查最后一行是否在任一可见范围内
  for (const range of visibleRanges) {
    if (
      range.startLineNumber <= lineCount &&
      lineCount <= range.endLineNumber
    ) {
      return true;
    }
  }
  return false;
};
const logsParams = ref({
  start_offset: 0,
  end_offset: 0,
});
const timerLogs = ref(null);
const getPipelineLogs = (taskName) => {
  getPipelineLogsAxios(
    {
      data: {
        projectId: app.projectInfo?.projectId,
        pipelineId: pipelineRunIdDetail.value.pipeline_id,
        pipelineRunId: pipelineRunIdDetail.value.id,
        jobRunId: jobData.value.id,
        stepRunId: jobData.value.steps?.[0].id,
        sort: isRunning.value ? 'asc' : 'desc',
        limit: 500,
        startOffset: logsParams.value.start_offset,
        endOffset: logsParams.value.end_offset,
      },
    },
    {
      disabledLoading: true,
    },
  ).then((res) => {
    let oneTime = false;
    if (!logData.value) {
      oneTime = true;
    }
    if (isRunning.value) {
      ascDealDataFun(res, 'dispatchLog', oneTime);
    } else {
      descDealDataFun(res, 'dispatchLog', oneTime);
    }

    // 执行中正序， 非执行中倒叙
    if (
      (isRunning.value && res.data.has_more) ||
      (!isRunning.value && res.data.start_offset > 0)
    ) {
      logsParams.value.start_offset = res.data.start_offset;
      logsParams.value.end_offset = res.data.end_offset;
      if (!timerFlag && timerHash[taskName]) {
        timerLogs.value = setTimeout(() => {
          getPipelineLogs(taskName);
        }, 3000);
      }
    } else {
      // 执行完成
      taskCompleteHash[taskName] = true;
    }
    // logData.value = res.data?.log || '无日志';
  });
};
const timerBuildLogs = ref(null);
const buildLogParams = ref({
  start_offset: 0,
  end_offset: 0,
});
const buildLogMap = ref(new Map());
const getPinelineBuildLog = (buildNo, running) => {
  // return new Promise((resolve, reject) => {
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
        sort: running ? 'ASC' : 'DESC',
      },
    },
    {
      disabledLoading: true,
    },
  )
    .then((res) => {
      let oneTime = false;
      let flag = buildLogMap.value.has(buildNo);
      if (!flag) {
        // 之前未查过
        oneTime = true;
      }
      if (running) {
        ascDealDataFun(res, buildNo, oneTime);
      } else {
        descDealDataFun(res, buildNo, oneTime);
      }

      // 执行中正序， 非执行中倒叙
      if (
        (running && res.data.has_more) ||
        (!running && res.data.start_offset > 0)
      ) {
        buildLogParams.value.start_offset = res.data.start_offset;
        buildLogParams.value.end_offset = res.data.end_offset;
        if (!timerFlag && timerHash[buildNo]) {
          timerBuildLogs.value = setTimeout(() => {
            getPinelineBuildLog(buildNo, running);
          }, 3000);
        }
      } else {
        // 执行完成
        taskCompleteHash[taskName] = true;
      }
    })
    .catch((error) => {
      // reject(error);
    });
  // });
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
const isRunningFun = (status) => {
  return status === 'RUNNING' || status === 'QUEUED';
};
let timerFlag = false;
onMounted(() => {
  isRunning.value = isRunningFun(jobData.value.status);
  timerFlag = false;
  getPipelineFlow();
  timerHash.execLog = true;
  getPipelineExecLogs('execLog');
  initEdit();
});

onBeforeUnmount(() => {
  timerFlag = true;
  if (timer.value) {
    clearTimeout(timer.value);
    timer.value = null;
  }
  if (timerLogs.value) {
    clearTimeout(timerLogs.value);
    timerLogs.value = null;
  }
  if (timerBuildLogs.value) {
    clearTimeout(timerBuildLogs.value);
    timerBuildLogs.value = null;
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
        <div class="tool-bar" v-if="!isRunning">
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
