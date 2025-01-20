<script setup lang="ts">
/**
 需要鉴权的组件都存放在container下面
 */
import { RouterView } from 'vue-router';
import Banner from '@/views/Layout/Banner.vue';
import AppContent from '@/views/Layout/AppContent.vue';
import Feedback from '@/views/Feedback/Feedback.vue';
</script>

<template>
    <Banner />
    <AppContent>
        <RouterView />
    </AppContent>
    <Feedback />
</template>
