<script setup lang="ts">
import { RouterView, useRoute, useRouter } from 'vue-router';
import {
  addProjectSelectMemory,
  checkAppStatus,
  getAppVersion,
  getUserInfor,
  judgeAccountIsVisitor,
  queryProject,
  searchProjectByName,
} from '@/api/api';
import { useAppStore } from '@/stores/app';
import { ElNotification, ElButton } from 'element-plus'
import { VERSION } from '@/api/url';
import { h } from 'vue';
import CookiePolicy from "@/views/cookiePolicy/cookiePolicy";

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
        const res = await checkAppStatus({}, { enabledErrorMsg: false, disableToken: true, fullRes:true });
        app.setOpenLibingCsrfToken(res.headers['csrf-token-open-li-bing'] || '');
        const passed = res.data.data;

        if (!passed) app.needEmail = true;

        if (passed) {
            if (routeName === 'login') {
                const entryCache = localStorage.getItem('openlibing_route_entry_cache');

                if (entryCache) {
                  await router.replace(entryCache);

                  localStorage.removeItem('openlibing_route_entry_cache');
                } else {
                  app.initTagList()
                  const lastRoute = localStorage.getItem('openlibing_route_last_name')
                  const routeLast = lastRoute ? app?.tagList?.find(item => item.name === lastRoute) : ''
                  await router.replace(routeLast ? routeLast.fullPath : { name: 'guest' });
                }
            }

            await getProjectInfo()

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
                app.initTagList()
                const lastRoute = localStorage.getItem('openlibing_route_last_name')
                const routeLast = lastRoute ? app?.tagList?.find(item => item.name === lastRoute) : ''
                await router.replace(routeLast ? routeLast.fullPath : { name: 'guest' });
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
  const closeCb = () => {
    window.location.reload();
  };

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

async function getProjectInfo() {
  const tempQuery = { ...route.query };
  if(!tempQuery.projectName && !tempQuery.projectId) {
    return
  }
  await getProject(tempQuery)
  delete tempQuery.projectName; // 移除route query上的projectName，避免url影响项目选择
  delete tempQuery.projectId; // 移除route query上的projectId，避免url影响项目选择
  router.replace({ name: route.name, query: tempQuery });
}

/**
 * route query带projectName或projectId时，获取projectInfo，并更新缓存
 * @params { routeQuery }
 */
async function getProject(routeQuery: object ) {
  let projectInfo = {
    projectId: import.meta.env.MODE === 'production' ? 1 : 100129
  }
  if (routeQuery.projectName) {
    const res = await searchProjectByName(
      {
        params: {
          projectName: routeQuery.projectName
        }
      }
    )
    if(res.code === 200 && res.data?.list?.length > 0) {
      projectInfo = res.data.list[0]
    }
  } else if (routeQuery.projectId) {
    const res = await queryProject({
      data: {
        projectId: routeQuery.projectId,
        pageNum: 1,
        pageSize: 10,
      },
    })
    if(res.code === 200 && res.data?.list?.length > 0) {
      projectInfo = res.data.list[0]
    }
  }
  await addProjectSelectMemory({
    data: {
      scene: 'project',
      projectId: projectInfo.projectId
    }
  }, { enabledErrorMsg: false });
}

init();
startVersionTimer();
</script>

<template>
    <RouterView v-if="app.initApp" />
    <CookiePolicy></CookiePolicy>
</template>
