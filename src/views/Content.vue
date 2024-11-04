<script setup lang="ts">
import { RouterView, useRoute, useRouter } from 'vue-router';
import { checkAppStatus } from '@/api/api';
import { useAppStore } from '@/stores/app';

const router = useRouter();
const route = useRoute();
const app = useAppStore();
const routeName = route.name;

async function init() {
    try {
        const res = await checkAppStatus({}, { enabledErrorMsg: false });
        const passed = res.data;

        if (!passed) app.needEmail = true;

        if (passed && routeName === 'login') {
            router.replace({ name: 'apps' });
        }

        if (!passed && routeName !== 'login') {
            router.replace({ name: 'login' });
        }
    } catch (e) {
        router.replace({
            name: 'login'
        });
    } finally {
        app.initApp = true;
    }
}

init();
</script>

<template>
    <RouterView v-if="app.initApp"/>
</template>
