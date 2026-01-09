<script setup lang="ts">
import { RouterView } from 'vue-router';

import { useElementPlusDesignTokens } from '@vben/hooks';

import AgreedCookiePolicy from '@/views/cookiePolicy/agreedCookiePolicy.vue';
import Loading from '@/views/Layout/Loading.vue';
import { ElConfigProvider } from 'element-plus';

import { elementLocale } from '#/locales';

defineOptions({ name: 'App' });

useElementPlusDesignTokens();
</script>

<template>
  <ElConfigProvider :locale="elementLocale">
    <Loading />
    <RouterView />
    <AgreedCookiePolicy />
  </ElConfigProvider>
</template>

<style lang="less">
#usp_yan {
  display: none !important;
}
</style>
