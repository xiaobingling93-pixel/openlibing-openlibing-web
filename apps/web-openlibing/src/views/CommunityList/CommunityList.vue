<script setup lang="ts">
import MajunIframe from '@/components/MajunIframe.vue';
import { useRoute, useRouter } from 'vue-router';
import {
  ref,
  onMounted,
  onUnmounted,
  watch,
  nextTick,
  reactive,
  computed,
} from 'vue';

const route = useRoute();

const finallyUrl = computed(() => {
  let basePath = '/personalScandTaskInfor';
  if (Object.keys(route.query).length > 0) {
    let queryString = Object.entries(route.query)
      .map(([key, value]) => `${key}=${value}`)
      .join('&');
    return `${basePath}?${queryString}`;
  }
  return basePath;
});
</script>

<template>
  <MajunIframe :url="finallyUrl" />
</template>
