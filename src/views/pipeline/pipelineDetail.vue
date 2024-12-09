<template>
  <div class="pipeline-detail-container">
    <el-container>
      <el-header
        ><div class="header-title flex-center">
          <el-icon class="back-icon" size="18" @click="returnPipeline"><Back /></el-icon>
          <i
            class="icon icon-right-o header-status-icon"
            style="color: #50d4ab"
            v-if="pipelineRowDetailData?.latest_run?.status === 'COMPLETED'"
          ></i>
          <i
            class="icon icon-error-o header-status-icon"
            style="color: #f66f6a"
            v-else-if="pipelineRowDetailData?.latest_run?.status === 'FAILED'"
          ></i>
          <i
            class="icon icon-running-o icon-is-loading header-status-icon"
            style="color: #5e7ce0"
            v-else-if="pipelineRowDetailData?.latest_run?.status === 'RUNNING'"
          ></i>
          <i class="icon icon-forbidding-o header-status-icon" style="color: #d7d8da" v-else></i>
          <span class="ml-5 header-title-txt">{{
            `#${pipelineRowDetailData?.latest_run?.run_number} ${pipelineRowDetailData?.name}`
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
              convertSecondsToHMS(
                pipelineRowDetailData?.latest_run?.start_time,
                pipelineRowDetailData?.latest_run?.end_time,
              )
            }}</span>
            <el-divider direction="vertical" />
          </div>
        </div>
      </el-header>
      <el-main style="margin-top: -20px">
        <el-tabs v-model="activeName" type="card" class="pipeline-tab">
          <el-tab-pane name="detail" label="流水线详情"> </el-tab-pane>
          <el-tab-pane name="history" label="执行历史"></el-tab-pane>
          <!-- <el-tab-pane name="queue" label="排队列表">排队列表</el-tab-pane> -->
        </el-tabs>
        <detailTab
          v-if="activeName === 'detail'"
          :pipelineId="currentPipelineId"
          :pipelineRunId="currentPipelineRunId"
        ></detailTab>
        <pipelineHistory
          v-else-if="activeName === 'history'"
          :pipelineRowDetailData="pipelineRowDetailData"
          @showPipelineRunDetail="showPipelineRunDetail"
        ></pipelineHistory>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, toRefs, onMounted, watch, computed, onUnmounted } from 'vue';
import { Back } from '@element-plus/icons-vue';
import detailTab from './detailTab.vue';
import pipelineHistory from './pipelineHistory.vue';
import dayjs from 'dayjs';

const props = defineProps(['pipelineRowDetailData']);
const { pipelineRowDetailData } = toRefs(props);
const emits = defineEmits(['returnPipeline']);

const currentPipelineId = ref(pipelineRowDetailData.value.pipeline_id);
const currentPipelineRunId = ref(pipelineRowDetailData.value.latest_run.pipeline_run_id);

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

const showPipelineRunDetail = data => {
  activeName.value = 'detail';
  currentPipelineId.value = data.pipeline_id;
  currentPipelineRunId.value = data.pipeline_run_id;
};

const activeName = ref('detail');

defineExpose({
  activeName,
});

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
