<script setup lang="ts">
import MajunIframe from '@/components/MajunIframe.vue';
const host = import.meta.env.VITE_APP_IFRAME_URL;
</script>

<template>
    <MajunIframe :url="host + '/protectiveNet/ruleconfigure'" />
</template>
