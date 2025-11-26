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
        返回
      </div>
      <span
        class="txt3"
        v-uem-record="{ operationModule: '查看构建流水线详情' }"
        @click="goPipelinePage"
      >
        构建流水线详情
      </span>
    </div>
    <div class="detail-content">
      <publishReviewDetail />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute, useRouter, RouterView } from 'vue-router';
import { useAppStore } from '@/stores/app';
import { Back } from '@element-plus/icons-vue';
import publishReviewDetail from '@/views/Publish/publishReview/detail/reviewDetail.vue'
const router = useRouter();
const route = useRoute();
const app = useAppStore();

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
    .txt3 {
      cursor: pointer;
      margin-left: 15px;
      color: #5e7ce0;
    }
    .header-left {
      display: flex;
      align-items: center;
      cursor: pointer;
      &:hover {
        color: #5e7ce0;
      }
      .back-icon {
        margin-right: 6px;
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
