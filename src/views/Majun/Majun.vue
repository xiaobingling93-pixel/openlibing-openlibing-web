<script setup lang="ts">
import MajunIframe from '@/components/MajunIframe.vue';
import { useRoute } from 'vue-router';
import { useAppStore } from '@/stores/app';
import { computed } from 'vue';

const route = useRoute();
const app = useAppStore();
const hideFeedback = computed(() => {
  return app?.user?.accountPlatform === 'uniportal' ? '&hideFeedback=1' : ''
});
const finalUrl = computed(() => {
  const url = decodeURIComponent(route.query.url);
  const haveSearch = url.indexOf('?') > -1;
  const addQuery = (haveSearch ? '&' : '?') + `openlibing=1&p=${app.projectInfo.projectName}${hideFeedback.value}`;
  const parsedUrl = new URL(url);
  const search = parsedUrl.search + addQuery;

  return parsedUrl.origin + parsedUrl.pathname + search;
});
</script>

<template>
    <MajunIframe :is-full="true" :url="finalUrl" />
</template>
