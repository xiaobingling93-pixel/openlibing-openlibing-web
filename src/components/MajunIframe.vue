<template>
    <div style="width: 100%; height: 100%">
        <iframe :key="app.projectInfo.projectName + app.appTokenInfo.initToken"
                id="majun-iframe"
                :src="`${props.url}?openlibing=1&p=${app.projectInfo.projectName}`"
                style="border: none; width: 100%; height: 100%"></iframe>
        <el-dialog
            :show-close="false"
            v-model="showInfo"
            title="通知："
            width="500"
        >
            <span>页面已失效，请确认刷新页面</span>
            <template #footer>
                <div class="ow-flex-center" style="padding-bottom: 12px">
                    <el-button type="primary" @click="getMajunToken">
                        确定
                    </el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
import { defineProps, watch, nextTick, onUnmounted, onMounted, ref } from 'vue';
import { useAppStore } from '@/stores/app.ts';

const props = defineProps(['url']);
const app = useAppStore();
const showInfo = ref(false);

app.initAppToken();

function getMajunToken() {
    app.initAppToken();

    showInfo.value = false;
}

function readMsg(e) {
    if (e.data?.type === 'login') showInfo.value = true;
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
