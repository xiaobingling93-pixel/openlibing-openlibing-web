<template>
  <div class="notification-content">
    <el-tabs v-model="activeName" type="card" class="notificationModule">
      <el-tab-pane v-for="item in tabList" :key="item.props" :label="item.label" :name="item.props">
        <template v-if="item.props === 'review'" #label>
          <el-badge :value="app.pendingReviewCount" :show-zero="false" :max="9" :offset="[5, 12]">
            <div>{{ item.label }}</div>
          </el-badge>
        </template>
        <template v-else-if="item.props === 'approve'" #label>
          <el-badge :value="app.pendingManagerFeedBackCount" :show-zero="false" :max="9" :offset="[5, 12]">
            <div>{{ item.label }}</div>
          </el-badge>
        </template>
        <template v-else-if="item.props === 'myorders'" #label>
          <el-badge :value="app.pendingHandlerFeedBackCount" :show-zero="false" :max="9" :offset="[5, 12]">
            <div>{{ item.label }}</div>
          </el-badge>
        </template>
      </el-tab-pane>
    </el-tabs>
    <el-tabs v-model="secondTabName" v-if="activeName!=='approve' && activeName!=='myorders' && activeName!=='progress'">
      <el-tab-pane label="角色权限" name="permission"></el-tab-pane>
      <el-tab-pane label="分支" name="branch"></el-tab-pane>
    </el-tabs>
    <PermissionApplication
      v-if="activeName === 'confirm' && secondTabName === 'permission'"
    ></PermissionApplication>
    <PermissionReview
      v-else-if="activeName === 'review' && secondTabName === 'permission'"
      @reviewSuccess="reviewSuccess"
    ></PermissionReview>
    <PermissionReviewHistory
      v-else-if="activeName === 'history' && secondTabName === 'permission'"
    ></PermissionReviewHistory>
    <BranchApplication
      v-else-if="activeName === 'confirm' && secondTabName === 'branch'"
    ></BranchApplication>
    <BranchReview
      v-else-if="activeName === 'review' && secondTabName === 'branch'"
      @reviewSuccess="reviewSuccess"
    ></BranchReview>
    <BranchReviewHistory
      v-else-if="activeName === 'history' && secondTabName === 'branch'"
    ></BranchReviewHistory>
    <Approve
      v-else-if="activeName === 'approve'"
    ></Approve>
    <MyOrder
      v-else-if="activeName === 'myorders'"
    ></MyOrder>
    <Progress
      v-else-if="activeName === 'progress'"
    ></Progress>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, reactive } from 'vue';
import PermissionApplication from './PermissionApplication.vue';
import PermissionReview from './PermissionReview.vue';
import PermissionReviewHistory from './PermissionReviewHistory.vue';
import BranchApplication from './BranchApplication.vue';
import BranchReviewHistory from './BranchReviewHistory.vue';
import BranchReview from './BranchReview.vue';
import Approve from '@/views/Feedback/Approve.vue'
import MyOrder from '@/views/Feedback/MyOrder.vue'
import Progress from '@/views/Feedback/Progress.vue';
import { useAppStore } from '@/stores/app';

const app = useAppStore();
const tabList = ref([
  { label: '我的申请', props: 'confirm' },
  { label: '待我审批', props: 'review' },
  { label: '审批历史', props: 'history' },
  { label: '审核服务单', props: 'approve' },
  { label: '处理服务单', props: 'myorders' },
  { label: '服务单进展', props: 'progress' },
]);
const activeName = ref('confirm');
const secondTabName = ref('permission');

const reviewSuccess = () => {
  if (app.pendingReviewCount > 0) {
    app.setPendingReviewCount(app.pendingReviewCount - 1);
  }
};
</script>

<style lang="less" scoped>
.notification-content {
  width: 100%;
  height: auto;
  min-height: 100%;
  padding: 15px 20px;
  border-radius: 12px;
  background-color: #fff;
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
