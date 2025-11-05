<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

import { getReviewCountAxios } from '@/api/api';
import { useAppStore } from '@/stores/app';

const app = useAppStore();
const timer = ref(null);

const getCount = () => {
  getReviewCountAxios().then((res) => {
    if (res.code == 200) {
      app.setPendingReviewCount(res?.data?.pendingReviewCount || 0);
      app.setPermissionCount(res?.data?.permissionCount || 0);
      app.setBranchCount(res?.data?.branchCount || 0);
      app.setRepoCount(res?.data?.repoCount || 0);
      app.setPendingHandlerFeedBackCount(res?.data?.handlerFeedBackCount || 0);
      app.setPendingManagerFeedBackCount(res?.data?.managerFeedBackCount || 0);
    }
  });
};

const startTimer = () => {
  timer.value = setInterval(() => {
    getCount();
  }, 60_000);
};

onMounted(() => {
  getCount();
  startTimer();
});

onBeforeUnmount(() => {
  clearInterval(timer.value);
});
</script>

<template>
  <div class="banner-container">
    <!--    <Broadcast />-->
  </div>
</template>

<style scoped lang="scss">
.banner-container {
  display: none !important;
}
</style>
