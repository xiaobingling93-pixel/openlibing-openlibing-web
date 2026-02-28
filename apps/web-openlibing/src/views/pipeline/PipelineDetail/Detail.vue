<script setup>
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  toRefs,
  watch,
} from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { getPipelineRunDetail } from '@/api/api';
import useRouterActive from '@/hooks/routerActive.js';
import { useAppStore } from '@/stores/app';
import { goToNotice } from '@/utils/until.js';
import PipelineRunDialog from '@/views/pipeline/pipelineRunDialog.vue';
import dayjs from 'dayjs';
import { ElMessage, ElMessageBox } from 'element-plus';

import { getUserRole, pipelineRetry, postPipelineStop } from '#/api/api';

import pipelineEditDialog from '../pipelineEditDialog.vue';
import TipMemberListComp from '../TipMemberListComp.vue';
import BuildProduct from './components/BuildProduct/BuildProduct.vue';
import ParamsDetail from './components/ParamsDetail.vue';
import TestResult from './components/TestResult/TestResult.vue';
import JobDrawer from './JobDrawer.vue';

const props = defineProps(['pipelineId', 'pipelineRunId']);
const emits = defineEmits(['update']);
const { pipelineId, pipelineRunId } = toRefs(props);
const app = useAppStore();
const route = useRoute();
const router = useRouter();
const active = useRouterActive();
const pipelineRunDetail = ref({});
const contentLoading = ref(false);

const currentPipelineId = computed(() => {
  return pipelineRunDetail.value?.pipeline_id;
});
const currentPipelineName = computed(() => {
  return pipelineRunDetail.value?.name;
});
const currentPipelineRunId = computed(() => {
  return pipelineRunDetail.value?.id;
});

const pipelineRunInfo = computed(() => {
  const gitUrl = pipelineRunDetail.value?.sources?.[0]?.params?.git_url || '';
  const repoName = extractRepoName(gitUrl);
  const branchName =
    pipelineRunDetail.value?.sources?.[0]?.params?.build_params?.target_branch;
  const triggerType = getEventType(pipelineRunDetail.value?.trigger_type);
  const executorName = pipelineRunDetail.value?.executor_name;
  const gitType =
    pipelineRunDetail.value?.build_params?.git_type ?? getRepoPlatform(gitUrl);
  const prId =
    pipelineRunDetail.value?.sources?.[0]?.params?.build_params?.merge_id;
  const prUrl = prId ? `${gitUrl.replace(/\.git$/, '')}/pull/${prId}` : '';
  const prName = `#${prId}`;
  const startTime = dayjs(pipelineRunDetail.value?.start_time).format(
    'YYYY-MM-DD HH:mm:ss',
  );
  const duration = convertSecondsToHMS(
    pipelineRunDetail.value?.start_time,
    pipelineRunDetail.value?.end_time -
      (pipelineRunDetail.value?.pause_time || 0),
  );
  const allduration = convertSecondsToHMS(
    pipelineRunDetail.value?.start_time,
    pipelineRunDetail.value?.end_time,
  );
  return {
    gitUrl,
    repoName,
    branchName,
    triggerType,
    executorName,
    gitType,
    prName,
    prUrl,
    startTime,
    duration,
    allduration,
  };
});

const stageList = computed(() => {
  pipelineRunDetail.value?.stages?.forEach((item) => {
    const stageMap = {};
    let preIdentifier;
    if (item.jobs.length === 0) {
      item.jobs.push({
        noTask: true,
        name: '当前阶段无任务',
        identifier: 'self',
      });
    }
    item.jobs.forEach((item2, index) => {
      item2.__index = index;

      if (item2?.depends_on?.length) {
        if (stageMap[item2.depends_on[0]]) {
          stageMap[item2.depends_on[0]].push(item2);
        } else {
          stageMap[preIdentifier].push(item2);
        }
      } else {
        stageMap[item2.identifier] = [item2];
        preIdentifier = item2.identifier;
      }
    });

    const tmp = [];

    Object.keys(stageMap).forEach((key) => tmp.push(stageMap[key]));
    tmp.sort((a, b) => a[0].__index - b[0].__index);

    item.calcJobs = tmp;
  });

  return (
    pipelineRunDetail.value?.stages?.filter((i) => i.status !== 'UNSELECTED') ||
    []
  );
});
watch(stageList, () => {
  let flag = false;
  stageList.value.forEach((item) => {
    if (item.status === 'RUNNING') {
      flag = true;
    }
  });

  flag ? startPolling() : stopPolling();
});
const getPipelineRunDetailData = ({ latest = false } = {}) => {
  getPipelineRunDetail(
    {
      params: {
        projectId: app.projectInfo?.projectId,
        pipelineId: pipelineId.value,
        pipelineRunId: latest ? '' : pipelineRunId.value,
      },
    },
    {
      disabledLoading: true,
      enabledAuth: active.value,
    },
  )
    .then((res) => {
      if (res.code === 200) {
        pipelineRunDetail.value = res.data;
        nextTick(() => {
          openUrlSharedJob();
        });
      } else {
        ElMessage.error(res.msg || '未知错误');
      }
    })
    .finally(() => {
      contentLoading.value = false;
    });
};

let intervalId = null; // 保存轮询的 ID

// 开始轮询
const startPolling = () => {
  if (intervalId) return; // 防止重复启动轮询
  intervalId = setInterval(getPipelineRunDetailData, 5000);
};

// 停止轮询
const stopPolling = () => {
  if (intervalId) {
    clearInterval(intervalId); // 清除轮询
    intervalId = null;
  }
};

const findJobById = (id) => {
  const jobMap = new Map();
  for (const stage of stageList.value) {
    for (const job of stage.calcJobs) {
      for (const j of job) {
        jobMap.set(j.id, j);
      }
    }
  }
  const findJob = jobMap.get(id);
  return findJob;
};

const openUrlSharedJob = () => {
  const jobRunId = route.query.jobRunId;
  if (!jobRunId) {
    return;
  }
  const jobData = findJobById(jobRunId);
  if (jobData) {
    handleShowLogDrawer(jobData);
  } else {
    ElMessage({ message: '未找到相应任务', type: 'error' });
  }
};

const refresh = ({ latest = false } = {}) => {
  getPipelineRunDetailData({ latest });
};

const showCircle = (stageItem) => {
  return stageItem?.calcJobs.length > 1 && stageItem.calcJobs[1].length > 0;
};

const getIconShow = (status, parentStatus) => {
  let name = '';
  name = getStatusName(status);
  if (parentStatus === 'RUNNING' && status === 'QUEUED') {
    name = 'running';
  }
  return name;
};

const getClassName = (status, parentStatus) => {
  let name = '';
  name = getStatusName(status);
  name = checkParentStatus(status, parentStatus, name);
  return name;
};

const getBackground = (list, parentStatus) => {
  let status = '';
  for (const item of list) {
    status = item.status;
    if (status === 'FAILED' || status === 'CANCELED' || status === 'RUNNING') {
      break;
    }
  }
  let name = getStatusName(status);
  name = checkParentStatus(status, parentStatus, name);
  return name;
};

const checkParentStatus = (status, parentStatus, name) => {
  if (
    parentStatus === 'RUNNING' &&
    (status === 'INIT' || status === 'QUEUED')
  ) {
    name = 'running';
  }
  return name;
};

const getStatusName = (status) => {
  let name = '';
  switch (status) {
    case 'CANCELED': {
      name = 'failed';
      break;
    }
    case 'COMPLETED': {
      name = 'completed';
      break;
    }
    case 'FAILED': {
      name = 'failed';
      break;
    }
    case 'INIT': {
      name = 'init';
      break;
    }
    case 'RUNNING': {
      name = 'running';
      break;
    }
    default: {
      name = 'init';
    }
  }
  return name;
};

const getDetail = (status) => {
  let str = '';
  switch (status) {
    case 'COMPLETED': {
      str = '1个任务成功';
      break;
    }
    case 'FAILED': {
      str = '1个任务失败';
      break;
    }
    case 'RUNNING': {
      str = '1个任务正在运行';
      break;
    }
    default: {
      str = '1个任务待运行';
      break;
    }
  }
  return str;
};

// 获取仓库名
const extractRepoName = (url = '') => {
  const match = url.match(/\/([^/]+)\.git$/);
  return match ? match[1] : '';
};

const convertSecondsToHMS = (start_Time, end_Time) => {
  const startTime = dayjs(start_Time); // 开始时间
  const endTime = dayjs(end_Time); // 结束时间
  const durationInSeconds = endTime.diff(startTime, 'second');
  // 计算小时、分钟和秒
  const hours = Math.floor(durationInSeconds / 3600); // 1小时 = 3600秒
  const minutes = Math.floor((durationInSeconds % 3600) / 60); // 余下秒数计算分钟
  const seconds = durationInSeconds % 60; // 余下秒数

  if (hours) {
    return `${hours}h${minutes}m${seconds}s`;
  } else if (minutes) {
    return `${minutes}m${seconds}s`;
  } else if (seconds) {
    return `${seconds}s`;
  } else {
    return '';
  }
};
// 触发来源
const getEventType = (type) => {
  let str = '';
  switch (type) {
    case 'CreateTag': {
      str = 'Tag触发';
      break;
    }
    case 'Issue': {
      str = 'Issue触发';
      break;
    }
    case 'Manual': {
      str = '手动触发';
      break;
    }
    case 'MR': {
      str = 'PR新建触发';
      break;
    }
    case 'Note': {
      str = 'PR评论触发';
      break;
    }
    case 'Push': {
      str = 'PR提交触发';
      break;
    }
    case 'RollBack': {
      str = '回滚执行';
      break;
    }
    case 'Scheduler': {
      str = '定时任务触发';
      break;
    }
    default: {
      break;
    }
  }
  return str;
};
const getRepoPlatform = (repoUrl) => {
  let host = '';
  try {
    // 优先用 URL 解析
    host = new URL(repoUrl).hostname;
  } catch {
    // 万一不是标准 URL，就简单兜底一下
    host = repoUrl.split('/')[2] || repoUrl;
  }

  if (host.includes('gitcode.com')) {
    return 'gitcode';
  }
  if (host.includes('gitee.com')) {
    return 'gitee';
  }
  if (host.includes('github.com')) {
    return 'github';
  }
  if (host.includes('gitlab.com')) {
    return 'gitlab';
  }
  if (host.includes('codehub.')) {
    return 'codehub';
  }

  return 'unknown';
};

const currentJobData = ref({});
const showJobDrawer = ref(false);
const handleShowLogDrawer = (data) => {
  if (data.noTask) {
    return;
  }
  currentJobData.value = data;
  showJobDrawer.value = true;
  router.replace({
    path: route.path,
    query: {
      ...route.query,
      jobRunId: data.id,
    },
  });
};

const getLineHeight = (column, iIndex) => {
  let index = iIndex - 1;
  let length = 0;
  let height;
  while (index < iIndex) {
    length += column.calcJobs[index].length;
    index++;
  }
  height = length * 52;
  if (iIndex > 1) {
    height = length * 52 + 44;
  }
  return height;
};

const getSvgHeight = (column, iIndex) => {
  const height = getLineHeight(column, iIndex);
  return {
    height: `${height}px`,
  };
};

const getBeforeSygStyle = (column, iIndex) => {
  const top = getLineHeight(column, iIndex) - 2;
  return {
    top: `-${top}px`,
  };
};

const getSvgStroke = (list, parentStatus) => {
  let color;
  let status = '';
  if (list?.length > 0) {
    for (const item of list) {
      status = item.status;
      if (
        status === 'FAILED' ||
        status === 'CANCELED' ||
        status === 'RUNNING'
      ) {
        break;
      }
    }
  }
  switch (status) {
    case 'CANCELED': {
      color = '#f66f6a';
      break;
    }
    case 'COMPLETED': {
      color = '#50d4ab';
      break;
    }
    case 'FAILED': {
      color = '#f66f6a';
      break;
    }
    case 'INIT': {
      color = '#0000001a';
      break;
    }
    case 'RUNNING': {
      color = '#5e7ce0';
      break;
    }
    default: {
      color = '#0000001a';
    }
  }
  if (
    parentStatus === 'RUNNING' &&
    (status === 'INIT' || status === 'QUEUED')
  ) {
    color = '#5e7ce0';
  }
  return color;
};

const showParamsDetailDialog = ref(false);
const showObsProductDialog = ref(false);
const showTestResultDialog = ref(false);
const showEditPipelineDialog = ref(false);
const showRunPipelineDrawer = ref(false);
const showParamsDetail = () => {
  showParamsDetailDialog.value = true;
};
const showObsProduct = () => {
  showObsProductDialog.value = true;
};
const showTestResult = () => {
  showTestResultDialog.value = true;
};
const editPipeline = () => {
  showEditPipelineDialog.value = true;
};
const runPipeline = () => {
  showRunPipelineDrawer.value = true;
};
const closeRunPipelineDrawer = async (runId) => {
  if (runId) {
    refresh({ latest: true });
  }
  showRunPipelineDrawer.value = false;
};
const reExecute = () => {
  ElMessageBox.confirm('重试流水线所有失败的子任务，继续？', '重试', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      pipelineRetry(
        {
          data: {
            pipelineId: currentPipelineId.value,
            pipelineRunId: currentPipelineRunId.value,
            projectId: app.projectInfo?.projectId,
          },
        },
        {},
      ).then((res) => {
        if (res.code === 200) {
          switch (res.data) {
            case 'ABORT': {
              ElMessage.error(res.msg || '当前执行任务较多');

              break;
            }
            case 'false': {
              ElMessage.error('重试失败');

              break;
            }
            case 'QUEUE': {
              ElMessage.error(res.msg || '当前执行任务较多，进入排队序列');

              break;
            }
            default: {
              refresh();
            }
          }
        } else {
          ElMessage.error(res.msg || '未知错误');
        }
      });
    })
    .catch(() => {});
};
const reExecuteJob = (job) => {
  const jobRunId = job?.id;
  if (!jobRunId) {
    return;
  }
  ElMessageBox.confirm(
    `重试子任务 <span style="font-weight: bold;white-space:nowrap;word-break:break-all;">${job?.name}</span>，继续？`,
    '重试',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
      dangerouslyUseHTMLString: true,
    },
  )
    .then(() => {
      pipelineRetry(
        {
          data: {
            projectId: app.projectInfo?.projectId,
            pipelineId: currentPipelineId.value,
            pipelineRunId: currentPipelineRunId.value,
            jobRunIds: [jobRunId],
          },
        },
        {},
      ).then((res) => {
        if (res.code === 200) {
          switch (res.data) {
            case 'ABORT': {
              ElMessage.error(res.msg || '当前执行任务较多');

              break;
            }
            case 'false': {
              ElMessage.error('重试失败');

              break;
            }
            case 'QUEUE': {
              ElMessage.error(res.msg || '当前执行任务较多，进入排队序列');

              break;
            }
            default: {
              refresh();
            }
          }
        } else {
          ElMessage.error(res.msg || '未知错误');
        }
      });
    })
    .catch(() => {});
};
const stopPipeline = () => {
  ElMessageBox.confirm('停止流水线运行中的子任务，继续？', '停止', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      postPipelineStop(
        {
          data: {
            projectId: app.projectInfo?.projectId,
            pipelineId: currentPipelineId.value,
            pipelineRunId: currentPipelineRunId.value,
          },
        },
        {},
      ).then((res) => {
        if (res.code === 200) {
          ElMessage({
            message: '流水线已停止',
            type: 'success',
          });
          refresh();
        } else {
          ElMessage.error(res.msg || '未知错误');
        }
      });
    })
    .catch(() => {});
};
const hasAuth = ref(true);
async function getCurrentProjectAuth() {
  // Turing才做此权限判断，其他项目默认有权限
  if (app.projectInfo.projectId !== 300_033) {
    return;
  }
  await getUserRole(
    {
      data: {
        pageNum: 1,
        pageSize: 100,
        projectId: app.projectInfo?.projectId,
      },
    },
    {
      disabledLoading: true,
    },
  ).then((res) => {
    const list = res?.data?.list || [];
    hasAuth.value = list.some(
      (item) => item.role === 'project_manager' || item.role === 'project_cie',
    );
  });
}
onMounted(() => {});
// 在组件销毁时清理轮询
onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId); // 清除轮询
    intervalId = null;
  }
});
watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      contentLoading.value = true;
      getPipelineRunDetailData();
      getCurrentProjectAuth();
    }
  },
  {
    immediate: true,
  },
);
watch(
  [() => currentPipelineName.value, () => currentPipelineRunId.value],
  ([name, id]) => {
    emits('update', {
      id,
      name,
    });
  },
  {
    immediate: true,
  },
);
</script>

<template>
  <div class="pipeline-detail-container" v-loading="contentLoading">
    <div class="pipeline-detail-title" v-if="currentPipelineId">
      <div class="header-left">
        <div class="header-title nj-flex-center">
          <i
            class="icon icon-right-o header-status-icon"
            style="color: #50d4ab"
            v-if="pipelineRunDetail?.status === 'COMPLETED'"
          ></i>
          <i
            class="icon icon-error-o header-status-icon"
            style="color: #f66f6a"
            v-else-if="
              pipelineRunDetail?.status === 'FAILED' ||
              pipelineRunDetail?.status === 'CANCELED'
            "
          ></i>
          <i
            class="icon icon-running-o icon-is-loading header-status-icon"
            style="color: #5e7ce0"
            v-else-if="pipelineRunDetail?.status === 'RUNNING'"
          ></i>
          <i
            class="icon icon-forbidding-o header-status-icon"
            style="color: #d7d8da"
            v-else
          ></i>
          <span class="header-title-txt ml-5">{{
            `#${pipelineRunDetail?.run_number} ${pipelineRunDetail?.name}`
          }}</span>
        </div>
        <div class="header-subTitle nj-flex-center">
          <div class="subTitle-item">
            <span class="item-label">仓库：</span>
            <el-tooltip
              :content="pipelineRunInfo.gitUrl"
              placement="top"
              effect="dark"
              show-after="500"
            >
              <span
                class="subtitle-link"
                @click="goToNotice(pipelineRunInfo.gitUrl)"
              >
                {{ pipelineRunInfo.repoName }}
              </span>
            </el-tooltip>
            <el-divider direction="vertical" />
          </div>
          <div class="subTitle-item">
            <span class="item-label">分支：</span>
            <img
              src="@/assets/images/pipeline/Branches.svg"
              class="subtitle-item-icon"
              alt=""
            />
            <span
              class="subtitle-link"
              @click="goToNotice(pipelineRunInfo.gitUrl)"
            >
              {{ pipelineRunInfo.branchName }}
            </span>
            <el-divider direction="vertical" />
          </div>
          <div class="subTitle-item">
            <span class="item-label">触发方式：</span>
            <span>{{ pipelineRunInfo.triggerType }}</span>
            <el-divider direction="vertical" />
          </div>
          <div class="subTitle-item">
            <span class="item-label">触发人：</span>
            <span>{{
              `${pipelineRunInfo.executorName} (${pipelineRunInfo.gitType})`
            }}</span>
            <el-divider direction="vertical" />
          </div>
          <div v-if="pipelineRunInfo.prUrl" class="subTitle-item">
            <span class="item-label">PR：</span>
            <span
              class="subtitle-link"
              @click="goToNotice(pipelineRunInfo.prUrl)"
            >
              {{ pipelineRunInfo.prName }}
            </span>
            <el-divider direction="vertical" />
          </div>
          <div class="subTitle-item">
            <span class="item-label">开始时间：</span>
            <span>{{ pipelineRunInfo.startTime }}</span>
            <el-divider direction="vertical" />
          </div>
          <div class="subTitle-item">
            <span class="item-label">总时长：</span>
            <span>{{ pipelineRunInfo.allduration }}</span>
            <el-divider direction="vertical" />
          </div>
          <div class="subTitle-item">
            <span class="item-label">实际执行时长：</span>
            <span>{{ pipelineRunInfo.duration }}</span>
            <el-divider direction="vertical" />
          </div>
          <div class="subTitle-item">
            <span class="item-label">参数：</span>
            <a class="subtitle-link" @click="showParamsDetail">查看详情</a>
            <el-divider direction="vertical" />
          </div>
          <div class="subTitle-item important-item">
            <span class="item-label">构建产物：</span>
            <a class="subtitle-link" @click="showObsProduct">查看详情</a>
            <el-divider direction="vertical" />
          </div>
          <div class="subTitle-item important-item">
            <span class="item-label">测试结果：</span>
            <a class="subtitle-link" @click="showTestResult">查看详情</a>
          </div>
        </div>
      </div>
      <div class="header-right">
        <template
          v-if="
            pipelineRunDetail?.status === 'FAILED' ||
            pipelineRunDetail?.status === 'CANCELED'
          "
        >
          <el-button v-if="hasAuth" @click="reExecute"> 重试 </el-button>
          <TipMemberListComp v-else>
            <el-button disabled>重试</el-button>
          </TipMemberListComp>
        </template>
        <template v-if="pipelineRunDetail?.status === 'RUNNING'">
          <el-button v-if="hasAuth" @click="stopPipeline"> 停止 </el-button>
          <TipMemberListComp v-else>
            <el-button disabled>停止</el-button>
          </TipMemberListComp>
        </template>
        <template v-if="hasAuth">
          <el-button type="default" text bg @click="editPipeline">
            编辑
          </el-button>
          <el-button type="primary" @click="runPipeline">执行</el-button>
        </template>
        <template v-else>
          <TipMemberListComp>
            <el-button text bg disabled>编辑</el-button>
          </TipMemberListComp>
          <TipMemberListComp>
            <el-button type="primary" disabled>执行</el-button>
          </TipMemberListComp>
        </template>
      </div>
    </div>
    <div class="detail-tab-container" v-if="currentPipelineId">
      <div class="flow-sketch-content">
        <div class="flow-source">
          <div class="flow-source-header">
            <div class="detail-source-header">
              <div class="header-background completed">
                <div class="start-tail completed"></div>
                <div class="arrow-head completed">
                  <svg width="0" height="0">
                    <defs>
                      <clipPath id="arrow-head">
                        <path
                          d="M5.2,66H0V0H5.2A4,4,0,0,1,9,2.63L20,33,9,63.37A4,4,0,0,1,5.2,66Z"
                        />
                      </clipPath>
                    </defs>
                  </svg>
                </div>
              </div>
              <div class="source-header-content">
                <div class="source-name">
                  <div class="source-name-txt">代码源</div>
                  <div class="source-number">1个代码源</div>
                </div>
                <i class="source-icon icon icon-right-o"></i>
              </div>
            </div>
          </div>
          <div class="flow-source-content-and-add">
            <div class="flow-source-content">
              <div
                v-for="(item, sourceIndex) in pipelineRunDetail.sources"
                :key="sourceIndex"
                class="flow-source-item"
              >
                <div class="next-line"></div>
                <div class="source-content">
                  <div class="source-title">
                    <div class="source-icon">
                      <div class="icon-codehub-tag60"></div>
                    </div>
                    <el-tooltip
                      :content="item.params.git_url"
                      placement="top"
                      effect="dark"
                      show-after="500"
                    >
                      <span
                        @click="goToNotice(item.params.git_url)"
                        class="title-name"
                      >
                        {{ extractRepoName(item.params.git_url) }}
                      </span>
                    </el-tooltip>
                  </div>
                  <div class="source-branch">
                    <img
                      src="@/assets/images/pipeline/Branches.svg"
                      style="width: 16px"
                    />
                    <span
                      class="branch-name"
                      @click="goToNotice(item.params.git_url)"
                    >
                      {{ item.params.build_params.target_branch }}
                    </span>
                  </div>
                  <div class="source-alias"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="group-list">
          <div
            v-for="(stageItem, index) in stageList"
            :key="index"
            class="flow-stage"
          >
            <div class="flow-stage-header">
              <div class="stage-header">
                <div
                  class="header-background"
                  :class="getClassName(stageItem.status)"
                >
                  <div
                    class="arrow-tail"
                    :class="getClassName(stageItem.status)"
                  >
                    <svg width="0" height="0">
                      <defs>
                        <clipPath id="arrow-tail">
                          <path
                            d="M11,66H3a3,3,0,0,1-3-3L10.47,33,0,3A3,3,0,0,1,3,0h8Z"
                          />
                        </clipPath>
                      </defs>
                    </svg>
                  </div>
                  <div
                    v-if="index < stageList.length - 1"
                    class="arrow-head"
                    :class="getClassName(stageItem.status)"
                  >
                    <svg width="0" height="0">
                      <defs>
                        <clipPath id="arrow-head">
                          <path
                            d="M5.2,66H0V0H5.2A4,4,0,0,1,9,2.63L20,33,9,63.37A4,4,0,0,1,5.2,66Z"
                          />
                        </clipPath>
                      </defs>
                    </svg>
                  </div>
                  <div
                    v-else
                    class="end-head"
                    :class="getClassName(stageItem.status)"
                  ></div>
                </div>
                <div class="stage-content">
                  <div class="stage-title">
                    <div
                      class="stage-name"
                      :class="getClassName(stageItem.status)"
                    >
                      {{ stageItem.name }}
                    </div>
                  </div>
                  <div
                    class="header-detail"
                    :class="getClassName(stageItem.status)"
                  >
                    <span class="mr10">{{ getDetail(stageItem.status) }}</span>
                    <span
                      class="mr10"
                      :class="{
                        'show-time': !!convertSecondsToHMS(
                          stageItem.start_time,
                          stageItem.end_time - (stageItem.pause_time || 0),
                        ),
                      }"
                    >
                      <template
                        v-if="stageItem.pause_time && stageItem.pause_time > 0"
                      >
                        <el-tooltip effect="dark" content="" placement="top">
                          <template #content>
                            <div>
                              <div>
                                总时长:&nbsp;&nbsp;&nbsp;&nbsp;{{
                                  convertSecondsToHMS(
                                    stageItem.start_time,
                                    stageItem.end_time,
                                  )
                                }}
                              </div>
                              <div>
                                实际执行时长:&nbsp;&nbsp;&nbsp;&nbsp;
                                {{
                                  convertSecondsToHMS(
                                    stageItem.start_time,
                                    stageItem.end_time -
                                      (stageItem.pause_time || 0),
                                  )
                                }}
                              </div>
                            </div>
                          </template>
                          {{
                            convertSecondsToHMS(
                              stageItem.start_time,
                              stageItem.end_time,
                            ) +
                            '&nbsp;/&nbsp;' +
                            convertSecondsToHMS(
                              stageItem.start_time,
                              stageItem.end_time - (stageItem.pause_time || 0),
                            )
                          }}
                        </el-tooltip>
                      </template>
                      <template v-else>
                        {{
                          convertSecondsToHMS(
                            stageItem.start_time,
                            stageItem.end_time - (stageItem.pause_time || 0),
                          )
                        }}
                      </template>
                    </span>
                  </div>
                  <div
                    class="stage-icon"
                    :class="getClassName(stageItem.status)"
                  >
                    <i
                      v-if="stageItem.status === 'COMPLETED'"
                      class="icon icon-right-o"
                      :class="getClassName(stageItem.status)"
                    ></i>
                    <i
                      v-else-if="stageItem.status === 'FAILED'"
                      class="icon icon-error-o"
                      :class="getClassName(stageItem.status)"
                    ></i>
                    <i
                      v-else-if="stageItem.status === 'RUNNING'"
                      class="icon icon-running-o icon-is-loading"
                      :class="getClassName(stageItem.status)"
                    ></i>
                  </div>
                </div>
              </div>
            </div>
            <div class="flow-stage-content">
              <div class="flow-stage-driven">
                <div class="flow-stage-driven-wrapper">
                  <div
                    class="detail-driven-content"
                    :class="
                      getClassName(stageItem.pre[0].status, stageItem.status)
                    "
                  >
                    <div class="driven-content">
                      <div
                        :id="`dv-icon__container_${index}`"
                        class="dv-icon__container"
                        :class="
                          getClassName(
                            stageItem.pre[0].status,
                            stageItem.status,
                          )
                        "
                      >
                        <i
                          class="icon icon-access-new"
                          style="font-size: inherit; color: inherit"
                        ></i>
                      </div>
                    </div>
                  </div>
                  <template v-if="showCircle(stageItem)">
                    <div class="before-driven-circle">
                      <svg class="svg-circle">
                        <circle
                          cx="0"
                          cy="23"
                          r="20"
                          fill="none"
                          :stroke="
                            getSvgStroke(
                              stageItem.calcJobs[1],
                              stageItem.status,
                            )
                          "
                          stroke-width="3"
                        />
                      </svg>
                    </div>
                  </template>
                  <template
                    v-if="showCircle(stageList[index - 1]) && index > 0"
                  >
                    <div class="after-driven-circle">
                      <svg class="svg-circle">
                        <circle
                          cx="23"
                          cy="23"
                          r="20"
                          fill="none"
                          :stroke="
                            getSvgStroke(
                              stageList[index - 1].calcJobs[1],
                              stageList[index - 1].status,
                            )
                          "
                          stroke-width="3"
                        />
                      </svg>
                    </div>
                  </template>
                </div>
              </div>
              <div class="flow-group-container">
                <div class="flow-group no-background is-first-group">
                  <div class="flow-group-content">
                    <div class="flow-job">
                      <div class="flow-job-wrapper">
                        <div
                          v-for="(i, iIndex) in stageItem.calcJobs"
                          class="calc-job content-circle"
                          :style="{
                            'z-index': stageItem.calcJobs.length - iIndex,
                          }"
                          :class="getBackground(i, stageItem.status)"
                          :key="iIndex"
                        >
                          <div
                            v-for="(j, jIndex) in i"
                            :key="jIndex"
                            style="margin-bottom: 12px"
                            class="running-job-content is-last-job"
                            :class="getIconShow(j.status, stageItem.status)"
                            @click="handleShowLogDrawer(j)"
                          >
                            <div
                              class="line before-line-fill"
                              :class="getIconShow(j.status, stageItem.status)"
                            ></div>
                            <template v-if="iIndex === 0 && jIndex === 0">
                              <div
                                class="line before-line show-background"
                                :class="getBackground(i, stageItem.status)"
                              ></div>
                            </template>
                            <template v-else-if="jIndex !== 0">
                              <div
                                class="line inside-line show-background"
                                :class="getIconShow(j.status, stageItem.status)"
                              ></div>
                            </template>
                            <template v-else-if="iIndex !== 0 && jIndex === 0">
                              <div
                                class="before-svg"
                                :style="getBeforeSygStyle(stageItem, iIndex)"
                              >
                                <svg
                                  class="svg-line"
                                  :style="getSvgHeight(stageItem, iIndex)"
                                >
                                  <line
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    :y2="getLineHeight(stageItem, iIndex)"
                                    :stroke="getSvgStroke(i, stageItem.status)"
                                    stroke-width="6"
                                  />
                                </svg>
                              </div>
                              <div class="before-circle">
                                <svg class="svg-circle">
                                  <circle
                                    cx="23"
                                    cy="0"
                                    r="20"
                                    fill="none"
                                    :stroke="getSvgStroke(i, stageItem.status)"
                                    stroke-width="3"
                                  />
                                </svg>
                              </div>
                            </template>
                            <div class="content show-time">
                              <i
                                v-if="
                                  getIconShow(j.status, stageItem.status) ===
                                  'completed'
                                "
                                class="icon icon-right-o content-icon"
                                :class="
                                  getClassName(j.status, stageItem.status)
                                "
                              ></i>
                              <i
                                v-else-if="
                                  getIconShow(j.status, stageItem.status) ===
                                  'failed'
                                "
                                class="icon icon-error-o content-icon"
                                :class="
                                  getClassName(j.status, stageItem.status)
                                "
                              ></i>
                              <i
                                v-else-if="
                                  getIconShow(j.status, stageItem.status) ===
                                  'running'
                                "
                                class="icon icon-running-o icon-is-loading content-icon"
                                :class="
                                  getClassName(j.status, stageItem.status)
                                "
                              ></i>
                              <el-tooltip
                                :content="j.name"
                                placement="top"
                                effect="light"
                                show-after="500"
                              >
                                <span class="content-title">{{ j.name }}</span>
                              </el-tooltip>
                              <el-button
                                v-if="
                                  hasAuth &&
                                  (j.status === 'FAILED' ||
                                    j.status === 'CANCELED')
                                "
                                icon="RefreshLeft"
                                class="retry-icon"
                                round
                                link
                                title="重试"
                                @click.stop="reExecuteJob(j)"
                              />
                              <span
                                v-else-if="
                                  !!convertSecondsToHMS(
                                    j.start_time,
                                    j.end_time,
                                  )
                                "
                                class="job-time"
                                v-text="
                                  convertSecondsToHMS(j.start_time, j.end_time)
                                "
                              ></span>
                            </div>
                            <template v-if="iIndex === 0 && jIndex === 0">
                              <div
                                class="line after-line show-background"
                                :class="getBackground(i, stageItem.status)"
                              ></div>
                            </template>
                            <template v-else-if="iIndex !== 0 && jIndex === 0">
                              <div
                                class="after-svg"
                                :style="getBeforeSygStyle(stageItem, iIndex)"
                              >
                                <svg
                                  class="svg-line"
                                  :style="getSvgHeight(stageItem, iIndex)"
                                >
                                  <line
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    :y2="getLineHeight(stageItem, iIndex)"
                                    :stroke="getSvgStroke(i, stageItem.status)"
                                    stroke-width="6"
                                  />
                                </svg>
                              </div>
                              <div class="after-circle">
                                <svg class="svg-circle">
                                  <circle
                                    cx="0"
                                    cy="0"
                                    r="20"
                                    fill="none"
                                    :stroke="getSvgStroke(i, stageItem.status)"
                                    stroke-width="3"
                                  />
                                </svg>
                              </div>
                            </template>
                            <div
                              class="line after-line-fill"
                              :class="getIconShow(j.status, stageItem.status)"
                            ></div>
                          </div>
                          <div
                            class="line after-content-line show-background"
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="end-stage" v-if="stageList.length > 0">
          <div class="end-icon">End</div>
          <template v-if="stageList[stageList.length - 1].calcJobs.length > 1">
            <div class="end-circle">
              <svg class="svg-circle">
                <circle
                  cx="23"
                  cy="23"
                  r="20"
                  fill="none"
                  :stroke="
                    getSvgStroke(
                      stageList[stageList.length - 1].calcJobs[1],
                      stageList[stageList.length - 1].status,
                    )
                  "
                  stroke-width="3"
                />
              </svg>
            </div>
          </template>
        </div>
      </div>
      <JobDrawer
        v-if="showJobDrawer"
        v-model="showJobDrawer"
        :job-data="currentJobData"
        :pipeline-run-id-detail="pipelineRunDetail"
      />
    </div>
  </div>
  <ParamsDetail
    v-model="showParamsDetailDialog"
    :pipeline-id="currentPipelineId"
    :pipeline-run-id="currentPipelineRunId"
  />
  <BuildProduct
    v-model="showObsProductDialog"
    :pipeline-id="currentPipelineId"
    :pipeline-run-id="currentPipelineRunId"
    :pipeline-status="pipelineRunDetail?.status"
  />
  <TestResult
    v-model="showTestResultDialog"
    :pipeline-id="currentPipelineId"
    :pipeline-run-id="currentPipelineRunId"
    :pipeline-status="pipelineRunDetail?.status"
  />
  <PipelineRunDialog
    v-if="showRunPipelineDrawer"
    :visible="showRunPipelineDrawer"
    @close-drawer="closeRunPipelineDrawer"
    :pipeline-id="currentPipelineId"
  />
  <pipelineEditDialog
    v-if="showEditPipelineDialog"
    v-model="showEditPipelineDialog"
    :current-pipeline-run-detail="pipelineRunDetail"
  />
</template>

<style lang="less" scoped>
.ml-5 {
  margin-left: 5px;
}
.pipeline-detail-container {
  height: calc(100vh - 220px);
  width: 100%;
  background-color: #ffffff;
  padding: 12px 20px 12px 0;
  .pipeline-detail-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0;
    overflow: hidden;
    .header-left {
      flex: 1 1 auto;
      overflow: hidden;
    }
    .header-right {
      display: flex;
      flex-wrap: nowrap;
    }
    .header-title {
      padding-left: 20px;
      margin-bottom: 6px;
      .back-icon {
        cursor: pointer;
      }

      .header-status-icon {
        margin-left: 5px;
      }

      .header-title-txt {
        font-weight: 700;
        font-size: 18px;
        max-width: 450px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
    .nj-flex-center {
      display: flex;
      align-items: center;
    }

    .header-subTitle {
      padding: 10px 0 8px 25px;
      color: #494a4d;
      line-height: 20px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 12px;
      display: flex;
      flex-wrap: wrap;

      .subTitle-item {
        font-size: 14px;
        font-weight: 600;
        &.important-item {
          .item-label {
            font-weight: 900;
            color: #494a4d;
          }
        }
        .item-label {
          color: #8a8e99;
        }
        .subtitle-item-icon {
          width: 12px;
          height: 12px;
          margin: 0 5px;
          vertical-align: middle;
        }

        .subtitle-link {
          cursor: pointer;
          font-size: unset;
          color: #5e7ce0;
          font-weight: unset;
          vertical-align: unset;
          &:hover {
            text-decoration: underline;
          }
        }
      }
    }
  }
  .detail-tab-container {
    width: 100%;
    height: calc(100% - 60px);
    background-color: #ffffff;
    border-radius: 4px;
    overflow-x: auto;

    .flow-sketch-content {
      padding: 12px 20px;
      width: 100%;
      min-height: 100%;
      display: flex;

      .flow-source {
        width: 300px;

        .flow-source-header {
          font-size: 16px;
          height: fit-content;

          .detail-source-header {
            width: 300px;
            height: 66px;
            position: relative;

            overflow: hidden;

            .header-background {
              position: absolute;
              top: 0;
              left: 10px;
              height: 66px;
              // background-image: linear-gradient(90deg, #2a3c85, #2a3c85);
              background-image: linear-gradient(90deg, #acf2dc, #acf2dc);
              width: 271px;
              opacity: 1;

              .start-tail {
                z-index: 9;
                position: absolute;
                top: 0px;
                left: -10px;
                width: 11px;
                height: 66px;
                //   background-image: linear-gradient(90deg, #2a3c85, #2a3c85);
                background-image: linear-gradient(90deg, #acf2dc, #acf2dc);
                border-radius: 8px 0 0 8px;

                &.completed {
                  background-image: linear-gradient(90deg, #acf2dc, #acf2dc);
                }
              }

              .arrow-head {
                z-index: 10;
                position: absolute;
                top: 0px;
                right: -18px;
                clip-path: url(#arrow-head);
                width: 20px;
                height: 66px;
                //   background-image: linear-gradient(90deg, #2a3c85, #2a3c85);
                background-image: linear-gradient(90deg, #acf2dc, #acf2dc);

                &.completed {
                  background-image: linear-gradient(90deg, #acf2dc, #acf2dc);
                }
              }
            }

            .completed {
              background-image: linear-gradient(90deg, #acf2dc, #acf2dc);
            }

            .source-header-content {
              position: absolute;
              top: 0;
              left: 0;
              width: 100%;
              height: 100%;
              padding: 10px 16px;
              display: flex;
              align-items: center;

              .source-name {
                width: 225px;
                height: 46px;
                font-size: 16px;
                line-height: 24px;
                margin: 0 4px;
                font-weight: 700;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;

                .source-name-txt {
                  width: 100%;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                }

                .source-number {
                  font-size: 12px;
                  color: #8a8e99;
                  font-weight: 400;
                }
              }

              .source-icon {
                position: absolute;
                right: 25px;
                top: -16px;
                width: 86px;
                height: 86px;
                border-radius: 50%;
                font-size: 86px;
                color: #50d4ab;
                z-index: 1;
                opacity: 0.2;
              }
            }
          }
        }

        .flow-source-content-and-add {
          max-height: calc(100vh - 180px);
          height: calc(100% - 68px);
          overflow: scroll;
          scrollbar-width: none;

          .flow-source-content {
            position: relative;
            min-height: calc(100% - 12px);
            margin-top: 12px;
            padding-top: 8px;
            padding-bottom: 8px;
            padding-left: 30px;

            &:before {
              content: '';
              position: absolute;
              top: 0px;
              left: 0;
              width: calc(100% - 6px);
              height: 100%;
              background: linear-gradient(
                180deg,
                #eef0f5,
                rgba(242, 242, 243, 0.51) 93%,
                rgba(246, 246, 248, 0)
              );
              border-radius: 6px;
            }

            .flow-source-item {
              width: 220px;
              background: transparent;
              margin: 20px 0 24px;
              position: relative;

              .next-line {
                border-bottom: 3px solid rgb(80, 212, 171);
                width: 50px;
                position: absolute;
                right: -50px;
                top: 18px;
              }

              .source-content {
                position: relative;
                width: 100%;
                height: 102px;
                padding: 12px;
                background: #ffffff;
                border-radius: 6px;
                box-shadow: 0 2px 6px 0 rgba(37, 43, 58, 0.12);

                .source-title {
                  width: 100%;
                  height: 22px;
                  display: flex;
                  align-items: center;

                  .source-icon {
                    overflow: hidden;
                    float: left;
                    width: 22px;
                    height: 22px;
                    display: block;
                    line-height: 1;
                    font-size: 16px;

                    .icon-codehub-tag60 {
                      background-image: url('@/assets/images/pipeline/devcloud.png');
                      background-position: -276px -68px;
                      background-size: 512px 487px;
                      width: 60px;
                      height: 60px;
                      vertical-align: middle;
                      transform: scale(0.5);
                      transform-origin: -8px -8px;
                    }
                  }

                  .title-name {
                    line-height: 22px;
                    font-size: 14px;
                    font-weight: 700;
                    width: calc(100% - 30px);
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    margin-left: 5px;
                    cursor: pointer;
                    &:hover {
                      color: #5e7ce0;
                    }
                  }
                }

                .source-branch {
                  position: relative;
                  margin-top: 8px;
                  line-height: 20px;
                  font-size: 12px;
                  color: #8a8e99;
                  white-space: nowrap;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  display: flex;
                  align-items: center;

                  > img {
                    margin-left: 3px;
                  }

                  .branch-name {
                    cursor: pointer;
                    margin-left: 10px;
                    font-size: unset;
                    font-weight: unset;
                    vertical-align: unset;
                    color: unset;
                    &:hover {
                      color: #5e7ce0;
                    }
                  }
                }

                .source-alias {
                  position: relative;
                  margin-top: 8px;
                  line-height: 20px;
                  font-size: 12px;
                  color: #8a8e99;
                  white-space: nowrap;
                  overflow: hidden;
                  text-overflow: ellipsis;
                }
              }
            }
          }
        }
      }

      .group-list {
        min-height: 100%;
        display: flex;
        justify-content: center;

        .flow-stage {
          height: 100%;
          width: 320px;

          .flow-stage-header {
            position: relative;

            .stage-header {
              height: 66px;
              position: relative;

              overflow: hidden;

              .header-background {
                width: 290px;
                opacity: 1;
                //   background-image: linear-gradient(90deg, #2a3c85, #2a3c85);
                background-image: linear-gradient(90deg, #acf2dc, #acf2dc);
                position: absolute;
                top: 0;
                left: 10px;
                height: 66px;

                &.completed,
                &.completed .end-head,
                &.completed .arrow-tail {
                  background-image: linear-gradient(90deg, #acf2dc, #acf2dc);
                }

                &.failed,
                &.failed .end-head,
                &.failed .arrow-tail,
                &.failed .arrow-head {
                  background-image: linear-gradient(90deg, #f66f6a, #f66f6a);
                }

                &.init,
                &.init .end-head,
                &.init .arrow-tail,
                &.init .arrow-head {
                  background-image: linear-gradient(90deg, #dfe1e6, #dfe1e6);
                }

                &.running,
                &.running .end-head,
                &.running .arrow-tail,
                &.running .arrow-head {
                  background-image: linear-gradient(90deg, #7693f5, #7693f5);
                }

                .arrow-tail {
                  z-index: 9;
                  position: absolute;
                  top: 0px;
                  left: -10px;
                  clip-path: url(#arrow-tail);
                  width: 11px;
                  height: 66px;
                  background-image: linear-gradient(90deg, #acf2dc, #acf2dc);
                }

                .arrow-head {
                  z-index: 10;
                  position: absolute;
                  top: 0px;
                  right: -18px;
                  clip-path: url(#arrow-head);
                  width: 20px;
                  height: 66px;
                  // background-image: linear-gradient(90deg, #2a3c85, #2a3c85);
                  background-image: linear-gradient(90deg, #acf2dc, #acf2dc);
                }

                .end-head {
                  z-index: 10;
                  position: absolute;
                  top: 0px;
                  right: -19px;
                  width: 20px;
                  height: 66px;
                  background-image: linear-gradient(90deg, #acf2dc, #acf2dc);
                  border-radius: 0 6px 6px 0;
                }
              }

              .stage-content {
                width: 100%;
                position: absolute;
                top: 0;
                left: 0;
                padding: 6px 20px;
                z-index: 9;

                .stage-title {
                  height: 32px;
                  line-height: 32px;
                  font-size: 18px;
                  font-weight: bold;

                  .stage-name {
                    float: left;
                    font-size: 16px;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    width: 240px;

                    &.failed,
                    &.running {
                      color: #ffffff;
                    }
                  }
                }

                .header-detail {
                  font-size: 14px;
                  height: 22px;
                  font-size: 12px;
                  line-height: 16px;
                  color: #8a8e99;
                  position: absolute;

                  &.failed,
                  &.running {
                    color: #ffffff;
                  }

                  .mr10 {
                    margin-right: 10px;
                  }

                  .show-time {
                    position: relative;
                    margin-left: 10px;

                    &::before {
                      content: '|';
                      position: absolute;
                      left: -10px;
                    }
                  }
                }

                .stage-icon {
                  position: absolute;
                  right: 25px;
                  top: -16px;
                  width: 86px;
                  height: 86px;
                  border-radius: 50%;
                  font-size: 86px;
                  z-index: 1;

                  & > i {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 86px;
                    height: 86px;
                    border-radius: 50%;
                    text-align: center;
                    font-size: 86px;

                    &.completed {
                      color: #50d4ab;
                      opacity: 0.3;
                    }

                    &.failed {
                      color: #ffffff;
                      opacity: 0.3;
                    }

                    &.running {
                      position: absolute;
                      top: 38px;
                      left: 60px;
                      width: 20px;
                      height: 20px;
                      font-size: 20px;
                      background: transparent;
                      color: #beccfa;
                    }
                  }
                }
              }
            }
          }

          .flow-stage-content {
            position: relative;
            height: calc(100% - 86px);
            margin-top: 20px;
            display: flex;

            &:before {
              content: '';
              position: absolute;
              top: -8px;
              left: 6px;
              width: calc(100% - 12px);
              height: calc(100% + 6px);
              background: linear-gradient(
                180deg,
                #eef0f5,
                rgba(242, 242, 243, 0.51) 93%,
                rgba(246, 246, 248, 0)
              );
              border-radius: 6px;
            }

            .flow-stage-driven {
              position: absolute;
              z-index: 5;
              top: 23px;
              left: -17px;
              width: 34px;
              height: 34px;

              .flow-stage-driven-wrapper {
                width: fit-content;
                height: fit-content;
                position: relative;
                z-index: 1;

                .detail-driven-content {
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  background: transparent;
                  color: #252b3a;
                  border-radius: 50%;
                  width: 34px;
                  height: 34px;
                  position: relative;
                  z-index: 1;
                  border: 3px solid transparent;
                  &.completed {
                    border-color: #50d4ab;
                  }

                  &.failed {
                    border-color: #f66f6a;
                  }

                  &.running {
                    border-color: #5e7ce0;
                  }

                  .driven-content {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    width: 28px;
                    height: 28px;
                    border-radius: 50%;
                    position: relative;
                    background: #ffffff;
                    color: #252b3a;
                    box-shadow: 0 2px 6px 0 rgba(37, 43, 58, 0.12);

                    .dv-icon__container {
                      display: inline-flex;
                      align-items: center;
                      line-height: 1;
                      font-size: 16px;
                    }
                  }
                }

                .before-driven-circle {
                  position: absolute;
                  left: 20px;
                  top: 15px;
                  .svg-circle {
                    height: 20px;
                    width: 30px;
                  }
                }

                .after-driven-circle {
                  position: absolute;
                  left: -10px;
                  top: 15px;
                  .svg-circle {
                    height: 20px;
                    width: 30px;
                  }
                }

                .completed {
                  border-color: #50d4ab;
                  color: #50d4ab;
                }
              }
            }

            .flow-group-container {
              position: relative;
              padding-top: 3px;
              scrollbar-width: none;
              max-height: calc(-325px + 100vh);
              top: -18px;

              width: 100%;

              .flow-group {
                padding: 16px 0;
                position: relative;
                display: flex;
                align-items: center;
                z-index: 2;

                &.no-background {
                  padding: 8px 0;
                }

                &.is-first-group {
                  padding-top: 16px;
                }

                .flow-group-content {
                  display: flex;
                  align-items: center;
                  flex-flow: column;
                  position: relative;
                  z-index: 2;

                  .flow-job {
                    background: transparent;
                    width: fit-content;

                    .flow-job-wrapper {
                      position: relative;

                      .calc-job {
                        position: relative;
                        margin: 0 35px 6px 35px;
                        padding: 18px 15px 6px 15px;
                        background-color: rgba(0, 0, 0, 0.1);
                        border-radius: 8px;
                        &.completed {
                          background-color: rgba(80, 212, 171, 0.1);
                          &.content-circle::before,
                          &.content-circle::after {
                            background: #50d4ab;
                            z-index: 10;
                          }
                        }

                        &.failed {
                          background-color: rgba(246, 111, 106, 0.1);
                          &.content-circle::before,
                          &.content-circle::after {
                            background: rgb(246, 111, 106);
                            z-index: 10;
                          }
                        }

                        &.running {
                          background-color: rgba(94, 124, 224, 0.1);
                          &.content-circle::before,
                          &.content-circle::after {
                            background: #5e7ce0;
                            z-index: 10;
                          }
                        }

                        &.content-circle::before {
                          content: '';
                          width: 16px;
                          height: 16px;
                          background: #575d6c;
                          border: 4px solid #ffffff;
                          border-radius: 50%;
                          position: absolute;
                          top: 30px;
                          left: -8px;
                        }

                        &.content-circle::after {
                          content: '';
                          width: 16px;
                          height: 16px;
                          background: #575d6c;
                          border: 4px solid #ffffff;
                          border-radius: 50%;
                          position: absolute;
                          top: 30px;
                          right: -8px;
                        }
                      }

                      .line {
                        position: absolute;
                        height: 0;
                        border: none;
                        border-bottom: 3px solid #575d6c;
                        top: 23px;
                      }

                      .before-line {
                        border-left: none;
                        border-top: none;
                        width: 23px;
                        border-radius: 0;
                        left: -45px;
                        top: 19px;
                        border-color: #adb0b8;
                        &.completed {
                          border-color: #50d4ab;
                        }

                        &.failed {
                          border-color: #f66f6a;
                        }

                        &.running {
                          border-color: #5e7ce0;
                        }
                      }

                      .inside-line {
                        border-left: 3px solid;
                        height: 12px;
                        width: 3px;
                        border-radius: 0;
                        left: 22px;
                        top: -12px;
                        border-color: #adb0b8;
                        &.completed {
                          border-color: #50d4ab;
                        }

                        &.failed {
                          border-color: #f66f6a;
                        }

                        &.running {
                          border-color: #5e7ce0;
                        }
                      }

                      .before-svg {
                        position: absolute;
                        display: flex;
                        flex-direction: column;
                        width: 30px;
                        left: -29px;
                        top: -100px;
                      }

                      .after-svg {
                        position: absolute;
                        display: flex;
                        flex-direction: column;
                        width: 30px;
                        left: 245px;
                        top: -100px;
                      }

                      .before-circle {
                        position: absolute;
                        left: -30px;
                        top: 2px;
                        .svg-circle {
                          height: 23px;
                          width: 15px;
                        }
                      }

                      .after-circle {
                        position: absolute;
                        left: 226px;
                        top: 0;
                        .svg-circle {
                          height: 17px;
                          width: 30px;
                        }
                      }

                      .after-line {
                        width: 35px;
                        border-color: #adb0b8;
                        height: 0;
                        right: -58px;
                        top: 19px;

                        &.completed {
                          border-color: #50d4ab;
                        }

                        &.failed {
                          border-color: #f66f6a;
                        }

                        &.running {
                          border-color: #5e7ce0;
                        }
                      }

                      .running-job-content {
                        display: flex;
                        align-items: center;
                        background: transparent;
                        //margin: 0 20px 16px;
                        position: relative;
                        z-index: 1;

                        &.is-last-job {
                          margin-bottom: 0;
                        }

                        .content {
                          width: 220px;
                          height: 42px;
                          background: #ffffff;
                          border-radius: 6px;
                          display: flex;
                          align-items: center;
                          padding: 10px 8px 10px 14px;
                          border: 1px solid #f2f5fc;
                          cursor: pointer;
                          box-shadow: 0 2px 4px #2a3c8514;
                          z-index: 1;

                          .content-icon {
                            font-size: 16px;
                            width: 16px;
                            height: 16px;
                            line-height: 16px;
                            border-radius: 50%;
                            flex-shrink: 0;
                          }

                          .content-title {
                            display: block;
                            margin: 0 4px 0 8px;
                            width: 170px;
                            white-space: nowrap;
                            overflow: hidden;
                            text-overflow: ellipsis;
                            font-size: 12px;
                            font-weight: normal;
                          }

                          .retry-icon {
                            &:hover {
                              background-color: #f1f3f6;
                            }
                            &:focus {
                              outline: none;
                            }
                          }

                          .job-time {
                            line-height: 20px;
                            width: 60px;
                            text-align: right;
                            white-space: nowrap;
                            overflow: hidden;
                            text-overflow: ellipsis;
                            font-size: 12px;
                            color: #8a8e99;
                            flex-shrink: 0;
                          }
                        }

                        &.completed .content-icon {
                          color: #50d4ab;
                        }

                        &.failed .content-icon {
                          color: #f66f6a;
                        }

                        &.running .content-icon {
                          color: #5e7ce0;
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }

      .end-stage {
        position: relative;
        height: 100%;
        width: 0px;
        z-index: 4;

        .end-icon {
          position: absolute;
          color: #8a8e99;
          top: 111px;
          left: -15px;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          text-align: center;
          line-height: 30px;
          font-size: 12px;
          background: #ffffff;
          box-shadow: 0 2px 6px 0 rgba(37, 43, 58, 0.12);
          z-index: 1;
        }

        .end-circle {
          position: relative;
          left: -27px;
          top: 122px;
          .svg-circle {
            height: 20px;
            width: 30px;
          }
        }
      }
    }
  }
}

.icon-is-loading {
  animation: rotateInfinite 2s linear infinite; /* 无限旋转 */
}

@keyframes rotateInfinite {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

:deep(.job-drawer-container) {
  .el-drawer__header {
    margin-bottom: 0px;
  }
}
</style>
