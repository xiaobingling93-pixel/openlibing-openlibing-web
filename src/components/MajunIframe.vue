<template>
    <iframe :key="app.projectInfo.projectName + app.initToken"
            id="majun-iframe"
            :src="`${props.url}?openlibing=1&p=${app.projectInfo.projectName}`"
            style="border: none; width: 100%; height: 100%"></iframe>
</template>

<script setup>
import { defineProps, watch, nextTick } from 'vue';
import { useAppStore } from '@/stores/app.ts';

const props = defineProps(['url']);
const app = useAppStore();

app.initAppToken();

watch([() => app.projectInfo.projectName, () => app.appTokenInfo.initToken], () => {
    nextTick(() => {
        if (app.appTokenInfo.initToken) {
            const dom = document.querySelector('#majun-iframe');

            dom.onload = function () {
                dom.contentWindow.postMessage({ ...app.appTokenInfo.token }, '*');
            };
        }
    });
}, { immediate: true, deep: true })
</script>

<style lang="less" scoped>

</style>
