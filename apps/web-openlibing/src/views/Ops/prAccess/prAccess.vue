<template>
  <div class="h-full w-full p-5">
    <ops-iframe :path="src"></ops-iframe>
  </div>
</template>
<script setup>
import { nextTick, onBeforeMount, ref, watch } from 'vue';
import { useAppStore } from '@/stores/app';
import OpsIframe from '../components/opsIframe.vue';
const app = useAppStore();
const src = ref('');

onBeforeMount(() => {
  setSrc();
});

const setSrc = () => {
  if (app.projectInfo?.projectId) {
    nextTick(() => {
      src.value = `/ops/dashboard/pr-access?projectId=${app.projectInfo.projectId}`;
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

<style scoped></style>
