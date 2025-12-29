<script setup lang="ts">
import { watch } from 'vue';
import { useRoute } from 'vue-router';
import { DocElementRectPlugin } from 'wujie-polyfill';

import WujieVue from 'wujie-vue3';

import { useAppStore } from '#/stores/app';

const { bus } = WujieVue;
const route = useRoute();
const app = useAppStore();

watch(
  () => app.projectInfo,
  (info) => {
    bus.$emit('projectInfoChange', info);
  },
  { deep: true },
);
</script>

<template>
  <WujieVue
    :name="route.name"
    width="100%"
    :url="route.meta.url"
    height="100%"
    :sync="true"
    :props="{ app }"
    :plugins="[DocElementRectPlugin()]"
  />
</template>
