<script setup lang="ts">
import MajunIframe from '@/components/MajunIframe.vue';
import { useRoute } from 'vue-router';

const route = useRoute();

</script>

<template>
    <MajunIframe :url="route.query.url" />
</template>
