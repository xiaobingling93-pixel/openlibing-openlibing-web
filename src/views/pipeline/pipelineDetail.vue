<template>
  <div class="pipeline-detail-container" v-loading="contentLoading">
    <el-container v-if="!contentLoading">
      <el-header
        ><div class="header-title flex-center">
          <el-icon class="back-icon" size="18" @click="returnPipeline"><Back /></el-icon>
          <i
            class="icon icon-right-o header-status-icon"
            style="color: #50d4ab"
            v-if="pipelineRunIdDetail?.status === 'COMPLETED'"
          ></i>
          <i
            class="icon icon-error-o header-status-icon"
            style="color: #f66f6a"
            v-else-if="pipelineRunIdDetail?.status === 'FAILED'"
          ></i>
          <i
            class="icon icon-running-o icon-is-loading header-status-icon"
            style="color: #5e7ce0"
            v-else-if="pipelineRunIdDetail?.status === 'RUNNING'"
          ></i>
          <i class="icon icon-forbidding-o header-status-icon" style="color: #d7d8da" v-else></i>
          <span class="ml-5 header-title-txt">{{
            `#${pipelineRunIdDetail.run_number} ${pipelineRunIdDetail.name}`
          }}</span>
        </div>
        <div class="header-subTitle flex-center">
          <div class="subTitle-item">
            <span>仓库和分支：</span>
            <span>{{
              extractRepoName(pipelineRowDetailData.latest_run?.build_params?.git_url)
            }}</span>
            <img src="@/assets/images/pipeline/Branches.svg" class="subtitle-item-icon" />
            <span>{{ pipelineRowDetailData.latest_run?.build_params?.target_branch }}</span>
            <el-divider direction="vertical" />
          </div>
          <div class="subTitle-item">
            <span>触发来源：</span>
            <span>{{
              getEventType(pipelineRowDetailData.latest_run?.build_params?.event_type)
            }}</span>
            <span class="ml-5">{{ pipelineRowDetailData.latest_run?.executor_name }}</span>
            <el-divider direction="vertical" />
          </div>
          <div class="subTitle-item">
            <span>开始时间：</span>
            <span>{{
              dayjs(pipelineRowDetailData.latest_run?.start_time).format('YYYY-MM-DD HH:mm:ss')
            }}</span>
            <el-divider direction="vertical" />
          </div>
          <div class="subTitle-item">
            <span>执行时长：</span>
            <span>{{
              convertSecondsToHMS(pipelineRunIdDetail.start_time, pipelineRunIdDetail.end_time)
            }}</span>
            <el-divider direction="vertical" />
          </div>
        </div>
      </el-header>
      <el-main style="margin-top: -20px">
        <el-tabs v-model="activeName" type="card" class="pipeline-tab">
          <el-tab-pane name="detail" label="流水线详情"> </el-tab-pane>
          <el-tab-pane name="history" label="执行历史">执行历史</el-tab-pane>
          <!-- <el-tab-pane name="queue" label="排队列表">排队列表</el-tab-pane> -->
        </el-tabs>
        <detailTab
          v-if="activeName === 'detail'"
          :pipelineRunIdDetail="pipelineRunIdDetail"
          :stageList="stageList"
        ></detailTab>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, toRefs, onMounted, watch, computed, onUnmounted } from 'vue';
import { Back } from '@element-plus/icons-vue';
import detailTab from './detailTab.vue';
import dayjs from 'dayjs';
import { getPipelineRunDetail } from '@/api/api';
import { ElMessage } from 'element-plus';
import { useAppStore } from '@/stores/app';

const app = useAppStore();
const props = defineProps(['pipelineRowDetailData']);
const { pipelineRowDetailData } = toRefs(props);
const emits = defineEmits(['returnPipeline']);

const returnPipeline = () => {
  emits('returnPipeline');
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

const contentLoading = ref(false);
const pipelineRunIdDetail = ref({});

const getPipelineRunDetailData = () => {
  getPipelineRunDetail(
    {
      params: {
        pipelineId: pipelineRowDetailData.value.pipeline_id,
        pipelineRunId: pipelineRowDetailData.value.latest_run.pipeline_run_id,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  )
    .then(res => {
      if (res.code === 200) {
        pipelineRunIdDetail.value = res.data;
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

// TODO
const stageList = computed(() => {
  let tempStageList = [];
  pipelineRunIdDetail.value?.stages?.forEach(item => {
    item.jobs.forEach(item2 => {
      tempStageList.push(item2);
    });
  });
  return tempStageList;
});

watch(stageList, () => {
  let flag = false;
  stageList.value.forEach(item => {
    if (item.status === 'RUNNING') {
      flag = true;
    }
  });

  flag ? startPolling() : stopPolling();
});

// 在组件销毁时清理轮询
onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId); // 清除轮询
    intervalId = null;
  }
});

const activeName = ref('detail');

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      contentLoading.value = true;
      getPipelineRunDetailData();
    }
  },
  {
    immediate: true,
  },
);

onMounted(() => {});
</script>

<style lang="less" scoped>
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
