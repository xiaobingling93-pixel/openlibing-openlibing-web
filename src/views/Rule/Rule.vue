<script setup lang="ts">
import { useAppStore } from '@/stores/app';

const app = useAppStore();
</script>

<template>
    <iframe :key="app.projectInfo.projectName"
            :src="`https://majun-beta.test.osinfra.cn/protectiveNet/ruleconfigure?openlibing=1&p=${app.projectInfo.projectName}`"
            style="border: none; width: 100%; height: 100%"></iframe>
</template>
