<script setup lang="ts">
import { RouterView } from 'vue-router';

import { useElementPlusDesignTokens } from '@vben/hooks';

import CookiePolicy from '@/views/cookiePolicy/cookiePolicy';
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
    <CookiePolicy />
  </ElConfigProvider>
</template>

<style lang="less">
@import './assets/font/iconfont.css';
@import './assets/css/cve.less';

#usp_yan {
  display: none !important;
}
</style>
