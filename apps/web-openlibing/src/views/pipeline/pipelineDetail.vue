<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import {
  getPinelineObsProductAxios,
  getPipelineRunDetail,
  getPipelineVars,
  getPublishReviewDetailById,
  getUserRole,
  pipelineRetry,
  postPipelineStop,
} from '@/api/api';
import Empty from '@/components/Empty.vue';
import useRouterActive from '@/hooks/routerActive.js';
import { useAppStore } from '@/stores/app';
import { goToNotice } from '@/utils/until.js';
import PipelineRunDialog from '@/views/pipeline/pipelineRunDialog.vue';
import { Back, QuestionFilled } from '@element-plus/icons-vue';
import dayjs from 'dayjs';
import { ElMessage } from 'element-plus';

import detailTab from './detailTab.vue';
import pipelineEditDialog from './pipelineEditDialog.vue';
import pipelineHistory from './pipelineHistory.vue';
import pipelineQueue from './pipelineQueue.vue';
import pipelineTestResult from './pipelineTestResult.vue';
import TipMemberListComp from './TipMemberListComp.vue';
import { useUrlProjectWatcher } from './useUrlProjectWatcher';

useUrlProjectWatcher();
const app = useAppStore();
const active = useRouterActive();
const router = useRouter();
const route = useRoute();
const queryParam = useRoute().query;
const currentPipelineRunDetail = ref({});
const latestPipelineRunDetail = ref({});
const pipelineHistoryRef = ref();
const paramData = reactive({
  define: [],
  system: [],
  common: [],
});
const activeParamName = ref('define');
const detailTabRef = ref();
const activeName = ref('');
const showDialog = ref(false);
const showObsProductDialog = ref(false);
const showDrawer = ref(false);
const currentPipelineId = computed(() => {
  return currentPipelineRunDetail.value?.pipeline_id;
});
const currentPipelineRunId = computed(() => {
  return currentPipelineRunDetail.value?.id;
});

const currentPipelineGitUrl = computed(
  () => currentPipelineRunDetail.value?.build_params?.git_url || '',
);

const currentPipelinePrUrl = computed(() => {
  const prId = currentPipelineRunDetail.value?.build_params?.merge_id;
  if (!prId) {
    return '';
  }
  const base = currentPipelineGitUrl.value.replace(/\.git$/, '');
  return `${base}/pull/${prId}`;
});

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

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      queryDetailByQueryParams();
      getCurrentProjectAuth();
    }
  },
  {
    immediate: true,
  },
);

const returnPipeline = () => {
  router.push({
    name: 'pipeline',
  });
};

const refresh = async ({ onlySelf = false } = {}) => {
  await getCurrentPipelineRunDetail(
    currentPipelineId.value,
    currentPipelineRunId.value,
  );
  if (activeName.value === 'detail' && !onlySelf) {
    detailTabRef.value.getPipelineRunDetailData();
  }
};

const stopPipeline = async () => {
  await postPipelineStop(
    {
      params: {
        pipelineId: currentPipelineId.value,
        pipelineRunId: currentPipelineRunId.value,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  ).then((res) => {
    if (res.code === 200) {
      refresh();
      ElMessage({
        message: '流水线已停止',
        type: 'success',
      });
    } else {
      ElMessage.error(res.msg || '未知错误');
    }
  });
};

const runPipeline = () => {
  showDrawer.value = true;
};

const closeDrawer = async (runId) => {
  if (runId) {
    await getCurrentPipelineRunDetail(currentPipelineId.value, '');
    if (activeName.value === 'detail') {
      detailTabRef.value.getPipelineRunDetailData();
    } else {
      activeName.value = 'detail';
    }
  }
  showDrawer.value = false;
};

const reExecute = () => {
  pipelineRetry(
    {
      params: {
        pipelineId: currentPipelineId.value,
        pipelineRunId: currentPipelineRunId.value,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  ).then((res) => {
    if (res.code === 200) {
      if (res.data === 'QUEUE') {
        ElMessage.error(res.msg || '当前执行任务较多，进入排队序列');
      } else if (res.data === 'ABORT') {
        ElMessage.error(res.msg || '当前执行任务较多');
      } else {
        refresh();
      }
    } else {
      ElMessage.error(res.msg || '未知错误');
    }
  });
};

// 获取仓库名
const extractRepoName = (url = '') => {
  const match = url.match(/\/([^/]+)\.git$/);
  return match ? match[1] : '';
};

// 计算时长
const convertSecondsToHMS = (start_Time, end_Time) => {
  const startTime = dayjs(start_Time); // 开始时间
  const endTime = dayjs(end_Time); // 结束时间
  const durationInSeconds = endTime.diff(startTime, 'second');
  // 计算小时、分钟和秒
  const hours = Math.floor(durationInSeconds / 3600); // 1小时 = 3600秒
  const minutes = Math.floor((durationInSeconds % 3600) / 60); // 余下秒数计算分钟
  const seconds = durationInSeconds % 60; // 余下秒数

  return `${hours}h ${minutes}m ${seconds}s`;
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

const showPipelineRunDetail = async (data) => {
  await getCurrentPipelineRunDetail(
    currentPipelineId.value,
    data.pipeline_run_id,
  );
  router.replace({
    path: route.path,
    query: { ...route.query, pipelineRunId: data.pipeline_run_id },
  });
  activeName.value = 'detail';
  whetherShowReviewButton();
};

const showParams = async () => {
  activeParamName.value = 'define';
  await getPipelineVars(
    {
      params: {
        pipelineId: currentPipelineId.value,
        pipelineRunId: currentPipelineRunId.value,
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
      paramData.common = data.common || [];
      paramData.define = data.define || [];
      paramData.system = data.system || [];
    } else {
      ElMessage({ message: msg || '获取流水线参数信息失败', type: 'error' });
    }
  });
  showDialog.value = true;
};

const productData = reactive({
  obs_products: [],
  total: 0,
  success: 0,
  failure: 0,
  message: '',
});
const showObsProduct = async () => {
  await getPinelineObsProductAxios(
    {
      params: {
        pipelineId: currentPipelineId.value,
        pipelineRunId: currentPipelineRunId.value,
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
        showObsProductDialog.value = true;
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
          : `构建任务数 ${productData.total}，分析中 ${productData.total - productData.success - productData.failure}，已分析 ${productData.success}，失败 ${productData.failure}`;
    } else {
      ElMessage({
        message: msg || '获取流水线构建产物信息失败',
        type: 'error',
      });
    }
  });
  showObsProductDialog.value = true;
};
async function queryDetailByQueryParams() {
  if (!queryParam.pipelineId) {
    ElMessage({
      message: '流水线ID不存在，请输入正确的流水线ID',
      type: 'error',
    });
    return;
  }
  await getCurrentPipelineRunDetail(
    queryParam.pipelineId,
    queryParam?.pipelineRunId || '',
  );
  activeName.value = queryParam.pipelineRunId ? 'detail' : 'history';
}
// 获取流水线详情
async function getCurrentPipelineRunDetail(pipelineId, pipelineRunId) {
  await getPipelineRunDetail(
    {
      params: {
        pipelineId,
        pipelineRunId,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
      disabledLoading: true,
      enabledAuth: active.value,
    },
  ).then((res) => {
    if (res.code === 200) {
      currentPipelineRunDetail.value = res.data;
      currentPipelineRunDetail.value.build_params = {
        ...res.data?.sources?.[0]?.params,
        ...res.data?.sources?.[0]?.params?.build_params,
      };
      // 流水线编辑弹窗传入参数
      latestPipelineRunDetail.value = currentPipelineRunDetail.value;
      whetherShowReviewButton();
    } else {
      ElMessage.error(res.msg || '未知错误');
    }
  });
}

// 发布评审详情
const showReviewButton = ref(false);
const whetherShowReviewButton = () => {
  getPublishReviewDetailById(
    {
      params: {
        projectId: app.projectInfo?.projectId,
        reviewId: '',
        cicdPipelineId: currentPipelineId.value,
        cicdPipelineRunId: currentPipelineRunId.value,
      },
    },
    {
      enabledAuth: false, // 当用户有流水线权限却无发布权限时，避免code为403跳转权限申请页面
      enabledErrorMsg: false,
    },
  )
    .then((res) => {
      if (res.code === 200) {
        showReviewButton.value = true;
      }
    })
    .catch(() => {
      showReviewButton.value = false;
    });
};

const goReviewDetailPage = () => {
  router.push({
    name: 'publishReviewDetail',
    query: {
      reviewId: '',
      pipelineId: currentPipelineId.value,
      pipelineRunId: currentPipelineRunId.value,
    },
  });
};

const showEditPipelineDialog = ref(false);

const editPipeline = () => {
  showEditPipelineDialog.value = true;
};

const hasAuth = ref(true);
async function getCurrentProjectAuth() {
  // Turing才做此权限判断，其他项目默认有权限
  if (app.projectInfo.projectId !== 300_033) {
    return;
  }
  await getUserRole({
    data: {
      pageNum: 1,
      pageSize: 100,
      projectId: app.projectInfo?.projectId,
    },
  }).then((res) => {
    const list = res?.data?.list || [];
    hasAuth.value = list.some(
      (item) => item.role === 'project_manager' || item.role === 'project_cie',
    );
  });
}
</script>

<template>
  <div class="pipeline-detail-container">
    <div class="pipeline-detail-main" v-if="currentPipelineId">
      <div class="pipeline-detail-title">
        <div class="header-left">
          <div class="header-title nj-flex-center">
            <el-icon class="back-icon" size="18" @click="returnPipeline">
              <Back />
            </el-icon>
            <i
              class="icon icon-right-o header-status-icon"
              style="color: #50d4ab"
              v-if="currentPipelineRunDetail?.status === 'COMPLETED'"
            ></i>
            <i
              class="icon icon-error-o header-status-icon"
              style="color: #f66f6a"
              v-else-if="
                currentPipelineRunDetail?.status === 'FAILED' ||
                currentPipelineRunDetail?.status === 'CANCELED'
              "
            ></i>
            <i
              class="icon icon-running-o icon-is-loading header-status-icon"
              style="color: #5e7ce0"
              v-else-if="currentPipelineRunDetail?.status === 'RUNNING'"
            ></i>
            <i
              class="icon icon-forbidding-o header-status-icon"
              style="color: #d7d8da"
              v-else
            ></i>
            <span class="header-title-txt ml-5">{{
              `#${currentPipelineRunDetail?.run_number} ${currentPipelineRunDetail?.name}`
            }}</span>
          </div>
          <div class="header-subTitle nj-flex-center">
            <div class="subTitle-item">
              <span>仓库和分支：</span>
              <el-tooltip
                :content="currentPipelineGitUrl"
                placement="top"
                effect="dark"
                show-after="500"
              >
                <span
                  class="subtitle-link"
                  @click="goToNotice(currentPipelineGitUrl)"
                >
                  {{
                    extractRepoName(
                      currentPipelineRunDetail?.build_params?.git_url,
                    )
                  }}
                </span>
              </el-tooltip>
              <img
                src="@/assets/images/pipeline/Branches.svg"
                class="subtitle-item-icon"
                alt=""
              />
              <span
                class="subtitle-link"
                @click="goToNotice(currentPipelineGitUrl)"
              >
                {{ currentPipelineRunDetail?.build_params?.target_branch }}
              </span>
              <el-divider direction="vertical" />
            </div>
            <div class="subTitle-item">
              <span>触发方式：</span>
              <span>{{
                getEventType(currentPipelineRunDetail?.trigger_type)
              }}</span>
              <el-divider direction="vertical" />
            </div>
            <div class="subTitle-item">
              <span>触发人：</span>
              <span>{{
                `${currentPipelineRunDetail?.executor_name} (${currentPipelineRunDetail?.build_params?.git_type ?? getRepoPlatform(currentPipelineGitUrl)})`
              }}</span>
              <el-divider direction="vertical" />
            </div>
            <div v-if="currentPipelinePrUrl" class="subTitle-item">
              <span>PR：</span>
              <span
                class="subtitle-link"
                @click="goToNotice(currentPipelinePrUrl)"
              >
                {{ `#${currentPipelineRunDetail?.build_params?.merge_id}` }}
              </span>
              <el-divider direction="vertical" />
            </div>
            <div class="subTitle-item">
              <span>开始时间：</span>
              <span>{{
                dayjs(currentPipelineRunDetail?.start_time).format(
                  'YYYY-MM-DD HH:mm:ss',
                )
              }}</span>
              <el-divider direction="vertical" />
            </div>
            <div class="subTitle-item">
              <span>执行时长：</span>
              <span>{{
                convertSecondsToHMS(
                  currentPipelineRunDetail?.start_time,
                  currentPipelineRunDetail?.end_time,
                )
              }}</span>
              <el-divider direction="vertical" />
            </div>
            <div class="subTitle-item">
              <span>参数：</span>
              <a class="show-param" @click="showParams">查看详情</a>
              <el-divider direction="vertical" />
            </div>
            <div class="subTitle-item">
              <span>构建产物：</span>
              <a class="show-param" @click="showObsProduct">查看详情</a>
            </div>
            <div v-if="showReviewButton" class="subTitle-item">
              <span>发布评审：</span>
              <a
                class="show-param"
                v-uem-record="{
                  operationModule: '查看发布评审详情',
                  operationUrl: '/apps/publishReviewDetail',
                }"
                @click="goReviewDetailPage"
              >
                查看详情
              </a>
              <el-divider direction="vertical" />
            </div>
          </div>
        </div>
        <div class="header-right">
          <template
            v-if="
              activeName === 'detail' &&
              (currentPipelineRunDetail?.status === 'FAILED' ||
                currentPipelineRunDetail?.status === 'CANCELED')
            "
          >
            <el-button v-if="hasAuth" @click="reExecute"> 重试 </el-button>
            <TipMemberListComp v-else>
              <el-button disabled>重试</el-button>
            </TipMemberListComp>
          </template>
          <template
            v-if="
              activeName === 'detail' &&
              currentPipelineRunDetail?.status === 'RUNNING'
            "
          >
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
      <div class="pipeline-detail-tab">
        <el-tabs v-model="activeName" type="card" class="pipeline-tab">
          <el-tab-pane name="detail" label="流水线详情" />
          <el-tab-pane name="history" label="执行历史" />
          <el-tab-pane name="queue" label="排队列表" />
          <el-tab-pane name="testResult" label="测试结果">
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
                        <span style="position: relative; left: 2px">帮助文档</span></a>
                    </div>
                  </template>
                  <el-icon style="position: relative; top: 2px; left: 2px">
                    <QuestionFilled />
                  </el-icon>
                </el-tooltip>
              </span>
            </template>
          </el-tab-pane>
        </el-tabs>
        <detailTab
          v-if="activeName === 'detail'"
          ref="detailTabRef"
          :pipeline-id="currentPipelineId"
          :pipeline-run-id="currentPipelineRunId"
          @refresh="refresh({ onlySelf: true })"
        />
        <pipelineHistory
          v-else-if="activeName === 'history'"
          ref="pipelineHistoryRef"
          :pipeline-id="currentPipelineId"
          @show-pipeline-run-detail="showPipelineRunDetail"
        />
        <pipelineQueue
          v-else-if="activeName === 'queue'"
          :pipeline-id="currentPipelineId"
        />
        <pipelineTestResult
          v-else-if="activeName === 'testResult'"
          :pipeline-id="currentPipelineId"
          :pipeline-run-id="currentPipelineRunId"
        />
      </div>
    </div>
    <el-dialog
      title="参数列表"
      v-model="showDialog"
      destroy-on-close
      append-to-body
      width="1200"
      class="dialog-common"
    >
      <div>
        <el-tabs v-model="activeParamName" type="card" class="pipeline-tab">
          <el-tab-pane name="define" label="自定义参数" />
          <el-tab-pane name="system" label="系统预定参数" />
          <el-tab-pane name="common" label="通用参数组" />
        </el-tabs>
        <el-table
          ref="paramTable"
          :data="paramData[activeParamName]"
          stripe
          style="width: 100%"
          class="table-common"
          max-height="450px"
        >
          <template #empty>
            <Empty />
          </template>

          <el-table-column label="名称" prop="name" show-overflow-tooltip />
          <el-table-column
            label="类型"
            prop="type"
            width="100"
            show-overflow-tooltip
          />
          <el-table-column label="值" prop="value" show-overflow-tooltip />
          <el-table-column
            label="描述"
            prop="description"
            show-overflow-tooltip
          />
        </el-table>
      </div>
      <template #footer> </template>
    </el-dialog>
    <el-dialog
      title="产物列表"
      v-model="showObsProductDialog"
      destroy-on-close
      append-to-body
      width="1200"
      class="dialog-common"
    >
      <template #title>
        <span class="el-dialog__title">
          <span>构建产物</span>
          <el-tooltip placement="right">
            <template #content>
              <div>
                1. 产物下载地址支持单文件（旧）和批量（新）两种适配方式获取
              </div>
              <div>
                2.
                PR级流水线后台自动轮询分析产物，其他流水线需打开流水线页面后触发
              </div>
              <div>
                <a href="/helpCenter?id=135" target="_blank" class="link-text">
                  <el-icon>
                    <Paperclip />
                  </el-icon>
                  <span style="position: relative; left: 2px">帮助文档</span></a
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
        max-height="450px"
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
    </el-dialog>
    <PipelineRunDialog
      v-if="showDrawer"
      :visible="showDrawer"
      @close-drawer="closeDrawer"
      :pipeline-id="currentPipelineId"
    />
    <pipelineEditDialog
      v-if="showEditPipelineDialog"
      v-model="showEditPipelineDialog"
      :current-pipeline-run-detail="latestPipelineRunDetail"
    />
  </div>
</template>

<style lang="less" scoped>
.icon-is-loading {
  animation: rotateInfinite 2s linear infinite;
  /* 无限旋转 */
}

@keyframes rotateInfinite {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

.link-text {
  color: var(--el-color-primary, #526ecc);
  &:hover {
    text-decoration: underline;
  }
}

.nj-flex-center {
  display: flex;
  align-items: center;
}

.ml-5 {
  margin-left: 5px;
}

.pipeline-detail-container {
  height: 100%;
  width: 100%;
  padding: 10px 20px;
  .pipeline-detail-main {
    height: 100%;
  }
  .pipeline-detail-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0;
  }

  .header-title {
    margin-bottom: 6px;
    .back-icon {
      cursor: pointer;
    }

    .header-status-icon {
      margin-left: 5px;
    }

    .header-title-txt {
      font-weight: 700;
      max-width: 450px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .header-subTitle {
    padding-left: 25px;
    color: #8a8e99;
    line-height: 20px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 12px;

    .subTitle-item {
      .subtitle-item-icon {
        width: 12px;
        height: 12px;
        margin: 0 5px;
        vertical-align: middle;
      }

      .show-param {
        color: #526ecc;
        cursor: pointer;
      }

      .subtitle-link {
        cursor: pointer;
        font-size: unset;
        font-weight: unset;
        vertical-align: unset;
        color: unset;
        &:hover {
          color: #5e7ce0;
        }
      }
    }
  }
  .pipeline-detail-tab {
    margin-top: 12px;
    height: calc(100% - 140px);
  }
}

:deep(.pipeline-tab) {
  .el-tabs__header {
    width: 100%;
    height: 60px;
    background-color: #ffffff;
    border-radius: 4px;
    border: none;
    padding-left: 20px;
    .el-tabs__nav {
      border: none;
    }
    .el-tabs__item {
      font-size: 16px;
      font-weight: bold;
      line-height: 60px;
      height: 58px;
      border-left: none;
      border-bottom: 2px solid transparent;
      padding: 0px !important;
      margin-right: 60px;
      &:hover {
        color: #5e7ce0;
      }
      &.is-active {
        color: #5e7ce0;
        border-color: #5e7ce0;
      }
    }
  }
}
</style>
