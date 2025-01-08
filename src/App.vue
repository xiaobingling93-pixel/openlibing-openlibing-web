<script setup lang="ts">
import { RouterView } from 'vue-router';
import Loading from '@/views/Layout/Loading.vue';
</script>

<template>
    <Loading />
    <RouterView />
</template>

<style lang="scss">
@import './assets/font/iconfont.css';

#usp_yan {
    display: none !important;
}
</style>
