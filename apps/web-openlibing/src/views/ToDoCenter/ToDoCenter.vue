<template>
  <div class="notification-content">
    <el-tabs
      v-model="activeName"
      type="card"
      class="notificationModule"
      @tab-change="handleTabChange"
    >
      <el-tab-pane
        v-for="item in tabList"
        :key="item.props"
        :label="item.label"
        :name="item.props"
      >
        <template v-if="item.props === 'review'" #label>
          <el-badge
            :value="app.pendingReviewCount"
            :show-zero="false"
            :max="9"
            :offset="[5, 12]"
          >
            <div>{{ item.label }}</div>
          </el-badge>
        </template>
        <template v-else-if="item.props === 'approve'" #label>
          <el-badge
            :value="app.pendingManagerFeedBackCount"
            :show-zero="false"
            :max="9"
            :offset="[5, 12]"
          >
            <div>{{ item.label }}</div>
          </el-badge>
        </template>
        <template v-else-if="item.props === 'myorders'" #label>
          <el-badge
            :value="app.pendingHandlerFeedBackCount"
            :show-zero="false"
            :max="9"
            :offset="[5, 12]"
          >
            <div>{{ item.label }}</div>
          </el-badge>
        </template>
      </el-tab-pane>
    </el-tabs>
    <el-collapse
      v-model="secondTabName"
      class="collapse-content"
      v-if="
        activeName !== 'approve' &&
        activeName !== 'myorders' &&
        activeName !== 'progress'
      "
    >
      <!-- 权限申请 -->
      <el-collapse-item name="permission">
        <template #title>
          <el-badge
            v-if="activeName === 'review'"
            :value="app.permissionCount"
            :show-zero="false"
            :max="9"
            :offset="[5, 12]"
          >
            <div class="collapse-title">权限申请</div>
          </el-badge>
          <div v-else class="collapse-title">权限申请</div>
        </template>
        <PermissionApplication
          v-if="activeName === 'apply'"
        ></PermissionApplication>
        <PermissionReview
          v-else-if="activeName === 'review'"
        ></PermissionReview>
        <PermissionReviewHistory
          v-else-if="activeName === 'history'"
        ></PermissionReviewHistory>
      </el-collapse-item>
      <!-- 分支申请 -->
      <el-collapse-item name="branch">
        <template #title>
          <el-badge
            v-if="activeName === 'review'"
            :value="app.branchCount"
            :show-zero="false"
            :max="9"
            :offset="[5, 12]"
          >
            <div class="collapse-title">分支申请</div>
          </el-badge>
          <div v-else class="collapse-title">分支申请</div>
        </template>
        <BranchApplication v-if="activeName === 'apply'"></BranchApplication>
        <BranchReview v-else-if="activeName === 'review'"></BranchReview>
        <BranchReviewHistory
          v-else-if="activeName === 'history'"
        ></BranchReviewHistory>
      </el-collapse-item>
      <!-- 仓库申请 -->
      <el-collapse-item name="repo">
        <template #title>
          <el-badge
            v-if="activeName === 'review'"
            :value="app.repoCount"
            :show-zero="false"
            :max="9"
            :offset="[5, 12]"
          >
            <div class="collapse-title">仓库申请</div>
          </el-badge>
          <div v-else class="collapse-title">仓库申请</div>
        </template>
        <RepoApplication v-if="activeName === 'apply'"></RepoApplication>
        <RepoReview v-else-if="activeName === 'review'"></RepoReview>
        <RepoReviewHistory
          v-else-if="activeName === 'history'"
        ></RepoReviewHistory>
      </el-collapse-item>
    </el-collapse>
    <Approve v-else-if="activeName === 'approve'"></Approve>
    <MyOrder v-else-if="activeName === 'myorders'"></MyOrder>
    <Progress v-else-if="activeName === 'progress'"></Progress>
  </div>
</template>

<script setup>
import {
  ref,
  onMounted,
  onUnmounted,
  watch,
  reactive,
  onBeforeMount,
} from 'vue';
import PermissionApplication from './PermissionApplication.vue';
import PermissionReview from './PermissionReview.vue';
import PermissionReviewHistory from './PermissionReviewHistory.vue';
import BranchApplication from './BranchApplication.vue';
import BranchReviewHistory from './BranchReviewHistory.vue';
import BranchReview from './BranchReview.vue';
import RepoApplication from './RepoApplication.vue';
import RepoReview from './RepoReview.vue';
import RepoReviewHistory from './RepoReviewHistory.vue';
import Approve from '@/views/Feedback/Approve.vue';
import MyOrder from '@/views/Feedback/MyOrder.vue';
import Progress from '@/views/Feedback/Progress.vue';
import { useAppStore } from '@/stores/app';
import { useRoute, useRouter } from 'vue-router';

const app = useAppStore();
const route = useRoute();
const router = useRouter();
const tabList = ref([
  { label: '我的申请', props: 'apply' },
  { label: '待我审批', props: 'review' },
  { label: '审批历史', props: 'history' },
  { label: '审核服务单', props: 'approve' },
  { label: '处理服务单', props: 'myorders' },
  { label: '服务单进展', props: 'progress' },
]);
const activeName = ref('apply');
const secondTabName = ref(['permission']);

const handleTabChange = (tabName) => {
  router.replace({
    query: {
      tab: tabName,
    },
  });
};

watch(
  () => route.query.tab,
  (val) => {
    if (val) {
      activeName.value = val;
    }
  },
  {
    immediate: true,
  },
);
</script>

<style lang="less" scoped>
.notification-content {
  width: 100%;
  height: 100%;
  min-height: 100%;
  padding: 15px 20px;
  border-radius: 12px;
  background-color: #fff;

  .collapse-content {
    height: calc(100% - 80px);
    overflow: auto;
  }

  .collapse-title {
    font-weight: 700;
    font-size: 15px;
    height: 45px;
    line-height: 45px;
  }
}

.notificationModule {
  :deep .el-tabs__header {
    height: auto;
  }

  :deep .el-tabs__item {
    height: 50px;
    line-height: 48px;
    padding: 0 25px;
    font-size: 14px;
    font-weight: bold;
    color: #000000;
    border-color: #eef0f1;
    border-top: 3px solid #fff;

    &.is-active {
      border-top: 3px solid #4971ff;
      color: #4971ff;
      border-bottom-color: #fff;
    }
  }
}
</style>
