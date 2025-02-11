<template>
  <div class="pipeline-detail-container">
    <el-container>
      <el-header style="display: flex; justify-content: space-between;align-items: center;">
        <div class="header-left">
          <div class="header-title flex-center">
            <el-icon class="back-icon" size="18" @click="returnPipeline">
              <Back />
            </el-icon>
            <i class="icon icon-right-o header-status-icon" style="color: #50d4ab"
              v-if="currentPipelineRunDetail?.status === 'COMPLETED'"></i>
            <i class="icon icon-error-o header-status-icon" style="color: #f66f6a"
              v-else-if="currentPipelineRunDetail?.status === 'FAILED' || currentPipelineRunDetail?.status === 'CANCELED'"></i>
            <i class="icon icon-running-o icon-is-loading header-status-icon" style="color: #5e7ce0"
              v-else-if="currentPipelineRunDetail?.status === 'RUNNING'"></i>
            <i class="icon icon-forbidding-o header-status-icon" style="color: #d7d8da" v-else></i>
            <span class="ml-5 header-title-txt">{{
              `#${currentPipelineRunDetail?.run_number} ${pipelineRowDetailData?.name}`
            }}</span>
          </div>
          <div class="header-subTitle flex-center">
            <div class="subTitle-item">
              <span>仓库和分支：</span>
              <span>{{ extractRepoName(currentPipelineRunDetail?.build_params?.git_url) }}</span>
              <img src="@/assets/images/pipeline/Branches.svg" class="subtitle-item-icon" alt="" />
              <span>{{ currentPipelineRunDetail?.build_params?.target_branch }}</span>
              <el-divider direction="vertical" />
            </div>
            <div class="subTitle-item">
              <span>触发来源：</span>
              <span>{{ getEventType(currentPipelineRunDetail?.build_params?.event_type) }}</span>
              <span class="ml-5">{{ currentPipelineRunDetail?.executor_name }}</span>
              <el-divider direction="vertical" />
            </div>
            <div class="subTitle-item">
              <span>开始时间：</span>
              <span>{{
                dayjs(currentPipelineRunDetail?.start_time).format('YYYY-MM-DD HH:mm:ss')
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
          </div>
        </div>
        <div class="header-right">
          <el-button
            v-if="activeName === 'detail' && (currentPipelineRunDetail?.status === 'FAILED' || currentPipelineRunDetail?.status === 'CANCELED')"
            @click="reExecute">重试</el-button>
          <el-button v-if="activeName === 'detail' && currentPipelineRunDetail?.status === 'RUNNING'"
            @click="stopEmit">停止</el-button>
          <el-button type="primary" @click="executeEmit">执行</el-button>
        </div>
      </el-header>
      <el-main style="margin-top: -20px">
        <el-tabs v-model="activeName" type="card" class="pipeline-tab">
          <el-tab-pane name="detail" label="流水线详情"> </el-tab-pane>
          <el-tab-pane name="history" label="执行历史"></el-tab-pane>
          <!-- <el-tab-pane name="queue" label="排队列表">排队列表</el-tab-pane> -->
        </el-tabs>
        <detailTab v-if="activeName === 'detail'" ref="detailTabRef" :pipelineId="currentPipelineId" :pipelineRunId="currentPipelineRunId">
        </detailTab>
        <pipelineHistory v-else-if="activeName === 'history'" ref="pipelineHistoryRef" :pipelineRowDetailData="pipelineRowDetailData"
          @showPipelineRunDetail="showPipelineRunDetail"></pipelineHistory>
      </el-main>
    </el-container>
    <el-dialog title="参数列表" v-model="showDialog" destroy-on-close append-to-body :before-close="beforeCloseDialog"
      width="800">
      <div>
        <el-tabs v-model="activeParamName" type="card" class="pipeline-tab">
          <el-tab-pane name="define" label="自定义参数"> </el-tab-pane>
          <el-tab-pane name="system" label="系统预定参数"></el-tab-pane>
          <el-tab-pane name="common" label="通用参数组"></el-tab-pane>
        </el-tabs>
        <el-table ref="paramTable" :data="paramData[activeParamName]" stripe style="width: 100%" :header-cell-style="{
          background: '#eff3f8',
          height: '48px',
        }" :row-style="{
            height: '48px',
            borderColor: '#DFE1E6',
          }" height="450px">
          <template #empty>
            <Empty />
          </template>

          <el-table-column label="名称" prop="name" show-overflow-tooltip />
          <el-table-column label="类型" prop="type" width="100" show-overflow-tooltip />
          <el-table-column label="值" prop="value" show-overflow-tooltip />
          <el-table-column label="描述" prop="description" show-overflow-tooltip />
        </el-table>
      </div>
      <template #footer>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, toRefs, onMounted, reactive } from 'vue';
import { Back } from '@element-plus/icons-vue';
import Empty from '@/components/Empty.vue';
import detailTab from './detailTab.vue';
import pipelineHistory from './pipelineHistory.vue';
import dayjs from 'dayjs';
import { useAppStore } from '@/stores/app';
import { getPipelineRunListAxios, getPipelineVars, pipelineRetry } from '@/api/api';
import { ElMessage } from 'element-plus';

const app = useAppStore();
const props = defineProps(['pipelineRowDetailData']);
const { pipelineRowDetailData } = toRefs(props);
const emits = defineEmits(['returnPipeline', 'emitExecute', 'emitStop']);

const currentPipelineId = ref(pipelineRowDetailData.value.pipeline_id);
const currentPipelineRunId = ref(pipelineRowDetailData.value.latest_run.pipeline_run_id);
const currentPipelineRunDetail = ref(pipelineRowDetailData.value.latest_run);
const pipelineHistoryRef = ref()
const paramData = reactive({
  define: [],
  system: [],
  common: []
})
const activeParamName = ref('define')
const detailTabRef = ref()

const returnPipeline = () => {
  emits('returnPipeline');
};

const executeEmit = () => {
  emits('emitExecute', currentPipelineId.value);
}

const stopEmit = () => {
  const detail = { pipeline_id: currentPipelineId.value, latest_run: currentPipelineRunDetail.value }
  emits('emitStop', detail);
}

const refresh = async () => {
  await getPipelineRunListAxios(
    {
      data: {
        pipelineId: currentPipelineId.value,
        offset: 0,
        limit: 1,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  ).then(res => {
    if (res?.data?.pipeline_runs.length > 0) {
      showPipelineRunDetail(res.data.pipeline_runs[0])
    }
  })
  if (activeName.value !== 'history') {
    detailTabRef.value.getPipelineRunDetailData()
  }
}

const reExecute = async () => {
  await pipelineRetry(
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
    });
  await refresh()
}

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
const getEventType = type => {
  let str = '';
  switch (type) {
    case 'Manual':
      str = '手动触发';
      break;
    case 'Scheduler':
      str = '定时任务触发';
      break;
    case 'RollBack':
      str = '回滚执行';
      break;
    case 'CreateTag':
      str = 'Tag 触发';
      break;
    case 'Note':
      str = 'Gitee仓库评论触发';
      break;
    case 'Issue':
      str = 'Gitee 仓库Issue触发';
      break;
    case 'MR':
      str = '合并请求触发';
      break;
    case 'Push':
      str = '代码push触发';
      break;
    default:
      break;
  }
  return str;
};

const showPipelineRunDetail = data => {
  activeName.value = 'detail';
  currentPipelineId.value = data.pipeline_id;
  currentPipelineRunId.value = data.pipeline_run_id;
  currentPipelineRunDetail.value = data;
};

const activeName = ref('detail');

const showDialog = ref(false)

const showParams = async () => {
  activeParamName.value = 'define'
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
  ).then(res => {
    const { code, data, msg } = res
    if (code === 200) {
      paramData.common = data.common || []
      paramData.define = data.define || []
      paramData.system = data.system || []
    } else {
      ElMessage({ message: msg || '获取流水线参数信息失败', type: 'error' })
    }
  })
  showDialog.value = true
}

defineExpose({
  activeName,
  refresh,
});

onMounted(() => { });
</script>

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

.flex-center {
  display: flex;
  align-items: center;
}

.ml-5 {
  margin-left: 5px;
}

.pipeline-detail-container {
  height: 100%;
  width: 100%;

  .header-title {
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
    }
  }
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
    background: #f6f6f8;
    border-radius: 2px 2px 0 0;
  }
}
</style>
