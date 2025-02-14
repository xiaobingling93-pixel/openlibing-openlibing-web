<template>
    <div style="width: 100%; height: 100%; overflow: hidden;">
        <iframe :key="app.projectInfo.projectName + app.appTokenInfo.initToken"
                id="majun-iframe"
                :src="`${host}${props.url}?openlibing=1&p=${app.projectInfo.projectName}${hideFeedback}`"
                style="border: none; width: 100%; height: 100%"></iframe>
    </div>
</template>

<script setup>
import { defineProps, watch, nextTick, onUnmounted, onMounted, computed } from 'vue';
import { useAppStore } from '@/stores/app.ts';
import { ElMessageBox } from 'element-plus';
import { useRouter } from "vue-router";

const host = import.meta.env.VITE_APP_IFRAME_URL;
const props = defineProps(['url']);
const app = useAppStore();
const hideFeedback = computed(() => {
    return app?.user?.accountPlatform === 'uniportal' ? '&hideFeedback=1' : ''
});
const router = useRouter();

app.initAppToken();

function readMsg(e) {
    if (e.data?.type === 'login') {
        ElMessageBox.close();
        ElMessageBox.alert('页面已失效，请确认刷新页面！', '通知', {
            confirmButtonText: '确认',
            callback: action => {
                if (action === 'confirm') {
                    app.initAppToken();
                }
            }
        });
    }

  if (e.data?.type === 'jumpWiki') {
    const wikiId = e.data.wikiId;

    router.push({ name: 'helpCenter', query: { id: wikiId } });
  }
}

onMounted(() => {
    window.addEventListener('message', readMsg);
});

onUnmounted(() => {
    window.removeEventListener('message', readMsg);
});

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
