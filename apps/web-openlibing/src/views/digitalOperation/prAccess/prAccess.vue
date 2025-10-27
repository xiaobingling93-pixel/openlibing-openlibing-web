<template>
  <iframe class="iframe" :key="src" :src="src"></iframe>
</template>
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
      src.value = `${import.meta.env.VITE_APP_OPENLIBING_URL}/ops/#/dashboard/pr-access?projectId=${app.projectInfo.projectId}`;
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

<style scoped>
.iframe {
  border: none;
  width: 100%;
  height: 100%;
  display: block;
}
</style>
