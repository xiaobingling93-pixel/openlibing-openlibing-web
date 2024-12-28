<script setup lang="ts">
import { RouterView, useRoute, useRouter } from 'vue-router';
import { checkAppStatus, getUserInfor, judgeAccountIsVisitor } from '@/api/api';
import { useAppStore } from '@/stores/app';
import { watch } from 'vue';

const router = useRouter();
const route = useRoute();
const app = useAppStore();
const routeName = route.name;
const { sign, update } = route.query

async function init() {
    try {
        if ((sign && sign === 'false') || (update && update === 'false')) {
            return
        }

        const res = await checkAppStatus({}, { enabledErrorMsg: false, disableToken: true });
        const passed = res.data;

        if (!passed) app.needEmail = true;

        if (passed) {
            if (routeName === 'login') {
                router.replace({ name: localStorage.getItem('openlibing_route_last_name') || 'guest' });
            }

            judgeAccountIsVisitor();

            let data = {
                permissions: [],
                userName: '访客'
            };

            try {
                const res = await getUserInfor({}, { enabledErrorMsg: false });

                data = res.data;
            } catch (e) {
                console.log(e);

                await router.replace({ name: localStorage.getItem('openlibing_route_last_name') || 'guest' });
            } finally {
                app.user = data;
            }

            if (route.meta && route.meta.auth && !data.permissions.includes(route.meta.auth)) {
                const name = route.path.includes('manageCenter') ? 'noManagementPermission' : 'noAppsPermission';

                router.replace({ name });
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
    <RouterView v-if="app.initApp" />
</template>
