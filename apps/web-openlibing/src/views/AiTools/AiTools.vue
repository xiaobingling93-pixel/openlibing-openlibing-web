<template>
  <iframe
    :src="aiUrl"
    width="100%"
    height="100%"
    title="嵌入示例网站"
    style="border: none"
  >
  </iframe>
</template>
<script setup lang="ts">
import { computed } from 'vue';

const aiUrl = computed(() => {
  if (window.location.host.includes('localhost')) {
    return 'http://127.0.0.1:3000/';
  } else {
    return import.meta.env.VITE_APP_OPENLIBING_URL + '/ai/';
  }
});
</script>
