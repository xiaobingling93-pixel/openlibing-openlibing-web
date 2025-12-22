<script setup>
import { nextTick, onBeforeMount, ref, watch } from 'vue';

import { useAppStore } from '@/stores/app';

const app = useAppStore();
const src = ref('');

onBeforeMount(() => {
  setSrc();
});

const setSrc = () => {
  if (app.projectInfo?.projectId) {
    nextTick(() => {
      src.value = `${window.location.origin.includes('localhost') ? `${window.location.protocol}//${window.location.hostname}:5173` : window.location.origin}/api-management#/?projectId=${app.projectInfo.projectId}&createBy=${app.user?.gitcodeName?.[0]}`;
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
