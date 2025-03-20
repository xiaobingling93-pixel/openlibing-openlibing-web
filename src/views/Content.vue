<script setup lang="ts">
import { RouterView, useRoute, useRouter } from 'vue-router';
import {checkAppStatus, getAppVersion, getUserInfor, judgeAccountIsVisitor} from '@/api/api';
import { useAppStore } from '@/stores/app';
import { ElNotification, ElButton } from 'element-plus'
import { VERSION } from '@/api/url';
import { h } from 'vue';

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
                const entryCache = localStorage.getItem('openlibing_route_entry_cache');

                if (entryCache) {
                  router.replace({ path: entryCache });

                  localStorage.removeItem('openlibing_route_entry_cache');
                } else {
                  router.replace({ name: localStorage.getItem('openlibing_route_last_name') || 'guest' });
                }
            }

            judgeAccountIsVisitor();

            let data = {
                permissions: [],
                userName: '访客',
                haveUniportal: false
            };

            try {
                const res = await getUserInfor({}, { enabledErrorMsg: false, disableToken: true });

                data = res.data;

                if (data.haveUniportal) {
                    const el = document.querySelector('#usp_yan');

                    if (el) {
                        el.style = 'display: block !important';
                    }
                }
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
            localStorage.setItem('openlibing_route_entry_cache', route.fullPath);

            router.replace({ name: 'login' });
        }
    } catch (e) {
        if (routeName !== 'login') {
          localStorage.setItem('openlibing_route_entry_cache', route.fullPath);
        }

        router.replace({
            name: 'login'
        });
    } finally {
        app.initApp = true;
    }
}

let preVersion = '';
let versionTimer;

async function checkVersion() {
  const version = await getAppVersion({ url: `${VERSION}?_=${new Date().valueOf()}` }, { enabledErrorMsg: false });
  const closeCb = () => window.location.reload();

  if (preVersion) {
    if (preVersion !== version?.version) {
      preVersion = version?.version;

      ElNotification({
        title: '版本更新',
        message: h('div', null, [
            h('div', { style: 'font-size: 14px' }, '版本已更新，为保证服务质量，请刷新页面！'),
            h('div', { style: 'text-align: right' }, [
                h(ElButton, { type: 'primary', onClick: closeCb }, '刷新页面')
            ])
        ]),
        type: 'warning',
        duration: 0
      })
    }
  } else {
    preVersion = version?.version;
  }
}

function startVersionTimer() {
  clearInterval(versionTimer);

  checkVersion();
  versionTimer = setInterval(checkVersion, 20000);
}

init();
startVersionTimer();
</script>

<template>
    <RouterView v-if="app.initApp" />
</template>
