<template>
  <div class="publish-review-detail-container">
    <div class="detail-header nj-flex-center">
      <div class="header-left">
        <el-icon
          class="back-icon"
          size="18"
          v-uem-record="{ operationModule: '返回发布评审' }"
          @click="goBack"
        >
          <Back />
        </el-icon>
        <div class="header-c">
          <div class="nj-flex-center">
            <i
              class="icon icon-right-o header-status-icon"
              style="color: #50d4ab"
            ></i>
            <span class="title">
              #{{ currentReview.runNumber }}
              {{ currentReview.templateName }}
            </span>
          </div>
          <div class="nj-flex-center" style="margin-top: 12px">
            <span class="txt1">仓库和分支：</span>
            <span class="txt2">{{ currentReview.repoName }}</span>
            <img
              src="@/assets/images/pipeline/Branches.svg"
              class="subtitle-item-icon"
              alt=""
            />
            <span class="txt2">{{ currentReview.targetBranch }}</span>
            <span
              v-if="activeName === 'publishReviewDetail'"
              class="txt3"
              v-uem-record="{ operationModule: '查看构建流水线详情' }"
              @click="goPipelinePage"
            >
              构建流水线详情
            </span>
          </div>
        </div>
      </div>
    </div>
    <el-tabs
      v-model="activeName"
      type="card"
      class="review-detail-tab"
      @tab-change="goPath"
    >
      <el-tab-pane name="publishReviewDetail" label="发布评审详情" />
      <el-tab-pane name="publishReviewHistory" label="执行历史" />
    </el-tabs>
    <div class="detail-content">
      <RouterView />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute, useRouter, RouterView } from 'vue-router';
import { useAppStore } from '@/stores/app';
import { Back } from '@element-plus/icons-vue';
const router = useRouter();
const route = useRoute();
const app = useAppStore();

const activeName = ref(route.name || 'publishReviewDetail');
const currentReview = ref({
  id: null,
  runNumber: null,
  templateName: '',
  repoName: '',
  targetBranch: '',
  type: '',
  pipelineId: '',
  pipelineRunId: '',
});

const goBack = () => {
  router.push({
    name: 'publishReview',
  });
};

const goPath = () => {
  router.push({
    name: activeName.value,
    query: {
      query: encodeURIComponent(JSON.stringify(currentReview.value)),
    },
  });
};

const goPipelinePage = () => {
  router.push({
    name: 'pipelineDetail',
    query: {
      pipelineId: currentReview.value.pipelineId,
      pipelineRunId: currentReview.value.pipelineRunId,
    },
  });
};

watch(
  () => route,
  () => {
    const { query } = route.query;
    const tmp = Array.isArray(query) ? query[0] : query || '';
    currentReview.value = tmp ? JSON.parse(decodeURIComponent(tmp)) : {};
    activeName.value = route.name || 'publishReviewDetail';
  },
  { immediate: true, deep: true },
);

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      const flag = route.meta.isPublishPlatform;
      if (app.projectInfo?.projectName === 'openEuler' && flag) {
        // openEuler社区跳转至openEuler社区定制版发布平台
        router.push({ name: 'openeulerPublishReview' });
      }
    }
  },
  {
    immediate: true,
  },
);
</script>

<style lang="less" scoped>
.publish-review-detail-container {
  height: 100%;
  padding: 20px;
  .nj-flex-center {
    display: flex;
    align-items: center;
  }
  .detail-header {
    justify-content: space-between;
    margin-bottom: 20px;
    .header-left {
      display: flex;
      align-items: baseline;
      .back-icon {
        cursor: pointer;
        margin-right: 6px;
        &:hover {
          color: #5e7ce0;
        }
      }
      .icon {
        margin-right: 6px;
      }
      .title {
        font-size: 16px;
        color: #000;
      }
      .txt1 {
        color: #666;
      }
      .txt2 {
        color: #333;
      }
      .txt3 {
        cursor: pointer;
        margin-left: 15px;
        color: #5e7ce0;
      }
      img {
        height: 16px;
        width: auto;
        margin-left: 5px;
        margin-right: 5px;
      }
    }
  }
  .detail-content {
    padding: 20px;
    background-color: #ffffff;
    border-radius: 4px;
  }
}
</style>
<style lang="less">
.publish-review-detail-container {
  .review-detail-tab {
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
}
</style>
