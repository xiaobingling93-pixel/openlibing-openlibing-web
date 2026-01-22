<script setup>
import { ref } from 'vue';

import DownloadCenterButton from './DownloadCenterButton.vue';
import DownloadCenterDialog from './DownloadCenterDialog.vue';

const props = defineProps({
  showButton: { type: Boolean, default: true },
  pollIntervalMs: { type: Number, default: 3000 },
  autoStopWhenIdle: { type: Boolean, default: true },
  exportId: { type: String, default: '' },
  pipelineId: { type: String, default: '' },
});

const visible = ref(false);

function open() {
  visible.value = true;
}

function close() {
  visible.value = false;
}

// 对外暴露方法：父组件/外部可通过 ref 调用
defineExpose({
  open,
  close,
});
</script>

<template>
  <div>
    <DownloadCenterButton v-if="showButton" @open="open" />
    <DownloadCenterDialog
      v-model="visible"
      :poll-interval-ms="pollIntervalMs"
      :auto-stop-when-idle="autoStopWhenIdle"
      :export-id="exportId"
      :pipeline-id="pipelineId"
    />
  </div>
</template>
