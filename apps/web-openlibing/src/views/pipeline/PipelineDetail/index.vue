<script setup>
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useAppStore } from '@/stores/app';
import { Back } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

import { useUrlProjectWatcher } from '../useUrlProjectWatcher';
import Detail from './Detail.vue';
import History from './History.vue';
import Queue from './Queue.vue';

useUrlProjectWatcher();
const app = useAppStore();
const router = useRouter();
const route = useRoute();
const currentPipelineId = ref('');
const currentPipelineName = ref('');
const currentPipelineRunId = ref('');

const activeName = ref('detail');

const queryDetailByQueryParams = () => {
  const { pipelineId, pipelineRunId } = route.query;
  currentPipelineId.value = pipelineId || '';
  currentPipelineRunId.value = pipelineRunId || '';
  if (!pipelineId) {
    ElMessage({
      message: '流水线ID不存在，请输入正确的流水线ID',
      type: 'error',
    });
  }
};
const returnPipeline = () => {
  router.push({
    name: 'pipeline',
  });
};
watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      queryDetailByQueryParams();
    }
  },
  {
    immediate: true,
  },
);
const updatePipelineRunInfo = (data) => {
  const { id, name } = data;
  if (id) {
    currentPipelineRunId.value = id;
  }
  if (name) {
    currentPipelineName.value = name;
  }
};
const showPipelineRunDetail = async (data) => {
  currentPipelineRunId.value = data.pipeline_run_id;
  router.replace({
    path: route.path,
    query: { ...route.query, pipelineRunId: data.pipeline_run_id },
  });
  activeName.value = 'detail';
};
</script>

<template>
  <div class="pipeline-detail-container">
    <div class="pipeline-detail-main" v-if="currentPipelineId">
      <div class="pipeline-detail-header" v-show="currentPipelineName">
        <div class="pipeline-detail-title">
          <el-icon
            v-if="!app.simpleAuth"
            class="back-icon"
            size="18"
            @click="returnPipeline"
          >
            <Back />
          </el-icon>
          <el-divider direction="vertical" />
          <span class="header-title-txt">{{ currentPipelineName }}</span>
          <el-divider direction="vertical" />
        </div>

        <el-tabs v-model="activeName" type="card" class="pipeline-tab">
          <el-tab-pane name="detail" label="流水线详情" />
          <el-tab-pane name="history" label="执行历史" />
          <el-tab-pane name="queue" label="排队列表" />
        </el-tabs>
      </div>
      <div class="pipeline-detail-tab">
        <Detail
          v-if="activeName === 'detail'"
          :pipeline-id="currentPipelineId"
          :pipeline-run-id="currentPipelineRunId"
          @update="updatePipelineRunInfo"
        />
        <History
          v-else-if="activeName === 'history'"
          :pipeline-id="currentPipelineId"
          @show-pipeline-run-detail="showPipelineRunDetail"
        />
        <Queue
          v-else-if="activeName === 'queue'"
          :pipeline-id="currentPipelineId"
        />
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
.pipeline-detail-container {
  height: 100%;
  width: 100%;
  padding: 20px;
  .pipeline-detail-main {
    height: 100%;
    .pipeline-detail-header {
      display: flex;
      align-items: center;
      height: 50px;
      background-color: #ffffff;
      .pipeline-detail-title {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0 10px;
        .back-icon {
          cursor: pointer;
        }
        .header-title-txt {
          margin: 0 8px;
          font-size: 16px;
          font-weight: 700;
          max-width: 450px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
    .pipeline-detail-tab {
      margin-top: 12px;
      // height: calc(100% - 140px);
    }
  }
}
:deep(.pipeline-tab) {
  .el-tabs__header {
    width: 100%;
    height: 50px;
    background-color: #ffffff;
    border-radius: 4px;
    border: none;
    margin: 0 0 0 12px;
    .el-tabs__nav {
      border: none;
    }
    .el-tabs__item {
      font-size: 16px;
      font-weight: bold;
      line-height: 50px;
      height: 48px;
      border-left: none;
      border-bottom: 2px solid transparent;
      padding: 0px !important;
      margin-right: 40px;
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
