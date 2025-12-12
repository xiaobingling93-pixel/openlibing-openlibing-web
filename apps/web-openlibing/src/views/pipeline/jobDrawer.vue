<script setup>
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  toRefs,
  watch,
} from 'vue';
import { useRoute, useRouter } from 'vue-router';

import {
  exportPinelineBuildLogAxios,
  exportPipelineExecLogsAxios,
  exportPipelineLogsAxios,
  getPinelineBuildLogAxios,
  getPinelineFlowAxios,
  getPinelineObsProductAxios,
  getPipelineExecLogsAxios,
  getPipelineLogsAxios,
} from '@/api/api';
import Empty from '@/components/Empty.vue';
import { download } from '@/majun/src/utils/common';
import { useAppStore } from '@/stores/app';
import { convertSecondsToHMS, getClassName } from '@/utils/tools';
import { QuestionFilled } from '@element-plus/icons-vue';
import * as monaco from 'monaco-editor';

import pipelineTestResult from './pipelineTestResult.vue';

const props = defineProps(['jobData', 'pipelineRunIdDetail']);
const app = useAppStore();
const router = useRouter();
const route = useRoute();
const { jobData, pipelineRunIdDetail } = toRefs(props);
const showLogDrawer = ref(false);
const logData = ref('');
const execLogData = ref('');
const drawerLoading = ref(false);
const activeName = ref('log');
const editorContainer = ref(null);
const currentLog = ref('execLog'); // 调度日志

let editor;
let timer = null;
const currentJobId = computed(() => {
  return jobData.value.steps[0].inputs.find((v) => v.key === 'jobId')?.value;
});
const buildList = ref([]);
const getPipelineFlow = () => {
  getPinelineFlowAxios(
    {
      params: {
        pipelineId: pipelineRunIdDetail.value.pipeline_id,
        pipelineRunId: pipelineRunIdDetail.value.id,
        stepRunIds: jobData.value.steps?.[0].id,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  ).then((res) => {
    buildList.value = res.data?.[0]?.builds ?? [];
  });
};
const defaultProps = {
  children: 'children',
  label: 'label',
};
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

const exportPinelineBuildLog = async (buildNo) => {
  exportLogLoading.value = true;
  const response = await exportPinelineBuildLogAxios(
    {
      params: {
        jobId: currentJobId.value,
        buildNo,
        stepRunId: jobData.value.steps?.[0].id,
      },
      responseType: 'blob',
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
      fullRes: true,
    },
  );
  exportLogLoading.value = false;
  let filename = `${currentLog.value}.log`;
  const disposition = response.headers['content-disposition'];
  if (disposition) {
    const match = disposition.match(/filename\*?=(?:UTF-8'')?([^;\n]*)/i);
    if (match && match[1]) {
      filename = decodeURIComponent(match[1].replaceAll(/["']/g, '').trim());
    }
  }
  const blob = new Blob([response.data]);
  const url = URL.createObjectURL(blob);
  download(url, filename);
  URL.revokeObjectURL(url);
};
const productData = reactive({
  obs_products: [],
  total: 0,
  success: 0,
  failure: 0,
  message: '',
});
const getPinelineObsProduct = () => {
  getPinelineObsProductAxios(
    {
      params: {
        pipelineId: pipelineRunIdDetail.value.pipeline_id,
        pipelineRunId: pipelineRunIdDetail.value.id,
        stepRunIds: jobData.value.steps?.[0].id,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  ).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      if (data === null) {
        productData.message = msg;
        return;
      }
      const productList = data.obs_products
        .map((item) => {
          const taskName = item.task_name;
          return item.products
            .map((v) => ({ taskName, productName: v.product_name, url: v.url }))
            .filter((v) => Boolean(v.productName));
        })
        .flat(2);
      productData.obs_products = productList;
      productData.total = data.total || 0;
      productData.success = data.success || 0;
      productData.failure = data.failure || 0;
      productData.message =
        productData.total === 0
          ? msg
          : `构建任务数${productData.total}，分析中${productData.total - productData.success - productData.failure}，已分析${productData.success}，失败${productData.failure}`;
    } else {
      ElMessage({
        message: msg || '获取流水线构建产物信息失败',
        type: 'error',
      });
    }
  });
};
const getPipelineLogs = () => {
  getPipelineLogsAxios(
    {
      data: {
        pipelineId: pipelineRunIdDetail.value.pipeline_id,
        pipelineRunId: pipelineRunIdDetail.value.id,
        jobRunId: jobData.value.id,
        stepRunId: jobData.value.steps?.[0].id,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  ).then((res) => {
    logData.value = res.data?.log || '无日志';
  });
};
const exportLogLoading = ref(false);
const exportPipelineLogs = async () => {
  if (currentLog.value !== 'execLog' && currentLog.value !== 'dispatchLog') {
    return;
  }
  const AxiosRequestConfig = {
    data: {
      pipelineId: pipelineRunIdDetail.value.pipeline_id,
      pipelineRunId: pipelineRunIdDetail.value.id,
      jobRunId: jobData.value.id,
      stepRunId: jobData.value.steps?.[0].id,
    },
    responseType: 'blob',
  };
  const ApiClientSetting = {
    restfulParams: {
      projectId: app.projectInfo?.projectId,
    },
    fullRes: true,
  };
  let response;
  exportLogLoading.value = true;
  const api =
    currentLog.value === 'execLog'
      ? exportPipelineExecLogsAxios
      : exportPipelineLogsAxios;
  response = await api(AxiosRequestConfig, ApiClientSetting);
  exportLogLoading.value = false;
  let filename = `${currentLog.value}.log`;
  const disposition = response.headers['content-disposition'];
  if (disposition) {
    const match = disposition.match(/filename\*?=(?:UTF-8'')?([^;\n]*)/i);
    if (match && match[1]) {
      filename = decodeURIComponent(match[1].replaceAll(/["']/g, '').trim());
    }
  }
  const blob = new Blob([response.data]);
  const url = URL.createObjectURL(blob);
  download(url, filename);
  URL.revokeObjectURL(url);
};
const exportLog = () => {
  if (currentLog.value === 'execLog' || currentLog.value === 'dispatchLog') {
    exportPipelineLogs();
  } else {
    exportPinelineBuildLog(currentLog.value);
  }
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
          jobId: currentJobId.value,
          buildNo,
          stepRunId: jobData.value.steps?.[0].id,
          startOffset: buildLogParams.value.start_offset,
          endOffset: buildLogParams.value.end_offset,
          sort: 'DESC',
        },
      },
      {
        restfulParams: {
          projectId: app.projectInfo?.projectId,
        },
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
const execLogParams = ref({
  start_offset: 0,
  end_offset: 0,
});
const getPipelineExecLogs = () => {
  getPipelineExecLogsAxios(
    {
      data: {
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
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  )
    .then((res) => {
      execLogData.value = execLogData.value + (res.data?.log ?? '无日志');
      if (currentLog.value === 'execLog') {
        editor.getModel().setValue(execLogData.value);
      }
      if (res.data.has_more && showLogDrawer.value) {
        execLogParams.value.start_offset = res.data.start_offset;
        execLogParams.value.end_offset = res.data.end_offset;
        timer = setTimeout(() => {
          getPipelineExecLogs();
        }, 3000);
      }
    })
    .finally(() => {
      drawerLoading.value = false;
    });
};

const showDrawer = () => {
  showLogDrawer.value = true;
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

const closeDrawer = () => {
  logData.value = '';
  execLogData.value = '';
  currentLog.value = 'execLog';
  execLogParams.value = {
    start_offset: 0,
    end_offset: 0,
  };
  buildLogMap.value.clear();
  showLogDrawer.value = false;
  const { jobRunId, ...rest } = route.query;
  router.replace({ path: route.path, query: rest });
};

const handleChangeLog = (data) => {
  const { logName } = data;
  currentLog.value = logName;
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

onMounted(() => {});
onBeforeUnmount(() => {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
});
watch(
  [() => activeName.value, () => showLogDrawer.value],
  ([tab, show]) => {
    if (!show) {
      return;
    }
    if (tab === 'log') {
      drawerLoading.value = true;
      getPipelineFlow();
      getPipelineLogs();
      execLogData.value = '';
      getPipelineExecLogs();
    } else if (tab === 'product') {
      getPinelineObsProduct();
    }
  },
  { immediate: true },
);
defineExpose({
  showDrawer,
});
</script>

<template>
  <el-drawer
    v-model="showLogDrawer"
    class="job-drawer-container"
    size="90%"
    destroy-on-close
    @close="closeDrawer"
  >
    <template #header>
      <div class="task-name">{{ jobData.name }}</div>
    </template>
    <template #default>
      <div>
        <el-tabs v-model="activeName">
          <el-tab-pane label="任务日志" name="log">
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
                        <div
                          class="step-number"
                          :class="getClassName(data.status)"
                        >
                          {{ data.step }}
                        </div>
                      </div>
                      <div class="step-content">
                        <div class="step-name" :title="data.name">
                          {{ data.name }}
                        </div>
                        <div class="running-time">
                          {{
                            convertSecondsToHMS(data.start_time, data.end_time)
                          }}
                        </div>
                      </div>
                    </div>
                  </template>
                </el-tree>
              </div>
              <div class="editer-wrapper">
                <div class="logs-header">
                  <div v-if="currentLog === 'execLog'">
                    {{ jobData.name }}日志
                  </div>
                  <div v-else-if="currentLog === 'dispatchLog'">
                    流水线调度日志
                  </div>
                  <div v-else>日志详情</div>
                  <div class="tool-bar">
                    <div class="tool-list">
                      <div class="tool-item" @click="exportLog">
                        <el-icon
                          class="is-loading"
                          v-if="exportLogLoading"
                          :size="16"
                        >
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
                        <span>全量日志</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div ref="editorContainer" class="log-content"></div>
              </div>
            </div>
          </el-tab-pane>
          <el-tab-pane label="构建产物" name="product">
            <template #label>
              <span>
                <span>构建产物</span>
                <el-tooltip placement="right">
                  <template #content>
                    <div>
                      1.
                      产物下载地址支持单文件（旧）和批量（新）两种适配方式获取
                    </div>
                    <div>
                      2.
                      PR级流水线后台自动轮询分析产物，其他流水线需打开流水线页面后触发
                    </div>
                    <div>
                      <a
                        href="/helpCenter?id=135"
                        target="_blank"
                        class="link-text"
                      >
                        <el-icon>
                          <Paperclip />
                        </el-icon>
                        <span style="position: relative; left: 2px"
                          >帮助文档</span
                        ></a
                      >
                    </div>
                  </template>
                  <el-icon style="position: relative; top: 2px; left: 2px">
                    <QuestionFilled />
                  </el-icon>
                </el-tooltip>
              </span>
            </template>
            <el-alert
              v-if="productData.message && productData.message !== 'success'"
              type="primary"
              :closable="false"
              style="background: #e8eeff"
              :title="productData.message"
            />
            <el-table
              :data="productData.obs_products"
              style="width: 100%; margin-top: 12px"
              class="table-common"
            >
              <template #empty>
                <Empty />
              </template>
              <el-table-column
                label="任务"
                prop="taskName"
                min-width="200"
                show-overflow-tooltip
              />
              <el-table-column
                label="产物"
                prop="productName"
                min-width="400"
                show-overflow-tooltip
              />
              <el-table-column
                label="类型"
                prop="type"
                min-width="200"
                show-overflow-tooltip
              >
                <template #default="scope">
                  <span>{{ scope.row.type ?? '--' }}</span>
                </template>
              </el-table-column>
              <el-table-column
                label=""
                prop="download"
                width="100"
                align="center"
                show-overflow-tooltip
              >
                <template #default="scope">
                  <a :href="scope.row.url" download class="link-text">下载</a>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane label="测试结果" name="test">
            <template #label>
              <span>
                <span>测试结果</span>
                <el-tooltip placement="right">
                  <template #content>
                    <div>
                      1. 根据日志关键字Test Cases OBS Upload
                      Url:获取结果文件下载地址
                    </div>
                    <div>
                      2.
                      PR级流水线后台自动轮询分析测试用例，其他流水线需打开流水线页面后触发，分析进度与【构建产物】一致
                    </div>
                    <div>
                      <a
                        href="/helpCenter?id=134"
                        target="_blank"
                        class="link-text"
                      >
                        <el-icon>
                          <Paperclip />
                        </el-icon>
                        <span style="position: relative; left: 2px"
                          >帮助文档</span
                        ></a
                      >
                    </div>
                  </template>
                  <el-icon style="position: relative; top: 2px; left: 2px">
                    <QuestionFilled />
                  </el-icon>
                </el-tooltip>
              </span>
            </template>
            <pipelineTestResult
              v-if="activeName === 'test'"
              :pipeline-id="pipelineRunIdDetail.pipeline_id"
              :pipeline-run-id="pipelineRunIdDetail.id"
              :step-run-ids="jobData.steps?.[0].id"
            />
          </el-tab-pane>
        </el-tabs>
      </div>
    </template>
  </el-drawer>
</template>

<style lang="less" scoped>
:deep(.el-tree-node__content) {
  height: 36px;
}
.link-text {
  color: var(--el-color-primary, #526ecc);
  &:hover {
    text-decoration: underline;
  }
}
.job-drawer-container {
  .task-name {
    font-size: 20px;
    font-weight: 700;
    color: #252b3a;
    line-height: 28px;
  }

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
}
</style>
