<script setup lang="ts">
import { RouterView, useRoute, useRouter } from 'vue-router';
import { checkAppStatus, getUserInfor, judgeAccountIsVisitor } from '@/api/api';
import { useAppStore } from '@/stores/app';
import { watch } from 'vue';

const router = useRouter();
const route = useRoute();
const app = useAppStore();
const routeName = route.name;

// 整个应用的路由在这里监听，因为涉及到一些业务场景
watch(route, (newRoute, oldRoute) => {
    if (newRoute.name === 'apps') {
        console.log('为apps路由，需看业务场景跳转，同步无性能问题，异步需要等待');

        router.replace({ name: 'versionCheck' });
    }
}, { immediate: true, deep: true });

async function init() {
    try {
        const res = await checkAppStatus({}, { enabledErrorMsg: false });
        const passed = res.data;

        if (!passed) app.needEmail = true;

        if (passed) {
          if(routeName === 'login') {
            router.replace({ name: 'apps' });
          } else {
            judgeAccountIsVisitor()
            const { data } = await getUserInfor()
            app.user = data
          }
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
