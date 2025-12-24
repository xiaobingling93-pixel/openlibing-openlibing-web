<script setup>
import { nextTick, onBeforeMount, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import { useAppStore } from '@/stores/app';

const app = useAppStore();
const route = useRoute();
const src = ref('');

onBeforeMount(() => {
  setSrc();
});

const setSrc = () => {
  if (app.projectInfo?.projectId) {
    nextTick(() => {
      const query = route.fullPath?.includes('?')
        ? `${route.fullPath.split('?')?.[1]}`
        : '';
      const userName =
        app.user?.gitcodeLogin?.[0] ||
        app.user?.gitcodeName?.[0] ||
        app.user?.giteeLogin?.[0] ||
        app.user?.giteeName?.[0] ||
        app.user?.userName ||
        '';
      src.value = `${window.location.origin.includes('localhost') ? `${window.location.protocol}//${window.location.hostname}:5173` : window.location.origin}/api-management#/change-approval?projectId=${app.projectInfo.projectId}&projectName=${app.projectInfo.projectName}&createBy=${userName}&${query}`;
    });
  }
};

watch(
  () => app.projectInfo,
  () => {
    setSrc();
  },
);
</script>
<template>
  <div class="h-full w-full p-5">
    <iframe class="iframe" :key="src" :src="src"></iframe>
  </div>
</template>

<style scoped>
.iframe {
  border: none;
  width: 100%;
  height: 100%;
  display: block;
}
</style>
