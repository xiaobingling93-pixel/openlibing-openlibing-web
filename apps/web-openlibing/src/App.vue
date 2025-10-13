<script setup lang="ts">
import { RouterView } from 'vue-router';
import Loading from '@/views/Layout/Loading.vue';
import CookiePolicy from "@/views/cookiePolicy/cookiePolicy";
</script>

<template>
    <Loading />
    <RouterView />
    <CookiePolicy></CookiePolicy>
</template>

<style lang="less">
@import './assets/font/iconfont.css';
@import './assets/css/cve.less';

#usp_yan {
    display: none !important;
}
</style>
