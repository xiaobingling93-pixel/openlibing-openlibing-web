<script setup lang="ts">
import { h } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { updatePreferences } from '@vben/preferences';

import { VERSION } from '@/api/url';
import { ElButton, ElNotification } from 'element-plus';
import Cookies from 'js-cookie';

import {
  addProjectSelectMemory,
  checkAppStatus,
  getAppVersion,
  getBusinessProjectInfo,
  getUserInfoAxios,
  getUserInfor,
  judgeAccountIsVisitor,
  searchProjectById,
  searchProjectByName,
} from '#/api/api';
import DefaultLoading from '#/components/DefaultLoading.vue';
import { useAppStore } from '#/stores/app';
import { entryCacheControl } from '#/utils/tools';

const unconsciousLoginType = {
  gitee: 'gitee',
  gitcode: 'gitlib',
};
const DEFAULT_VSC_PLUGIN_ID = 'Openlibing.continue-openlibing';

const router = useRouter();
const route = useRoute();
const app = useAppStore();
const {
  sign,
  update,
  client,
  code,
  state,
  loginFlag,
  pluginId,
  codeHostingPlatformFlag,
  autoLogin,
} = route.query;
let simpleAuth =
  !!unconsciousLoginType[codeHostingPlatformFlag] || autoLogin === 'complete';
const targetPluginId =
  !pluginId || pluginId === 'null' ? DEFAULT_VSC_PLUGIN_ID : pluginId;
const simpleAuthWhite = {
  transitionPrDetail: 1,
  notification: 1,
};

if (simpleAuthWhite[route.name]) {
  simpleAuth = false;
}

let preVersion = '';
let versionTimer;

function getClientRedirectUrl() {
  if (!code) {
    return '';
  }
  if (client === 'vscode') {
    return `vscode://${targetPluginId}?code=${code}&state=${state}`;
  }
  if (client === 'agent_arena') {
    return `${decodeURIComponent(targetPluginId)}?code=${code}&state=${state}`;
  }
  return '';
}

async function init() {
  try {
    if ((sign && sign === 'false') || (update && update === 'false')) {
      return;
    }

    if (client && state) {
      const redirectUrl = getClientRedirectUrl();
      if (redirectUrl) {
        window.location.href = redirectUrl;
      } else {
        return;
      }
    }

    if (route.path === '/' && loginFlag) {
      const appStatusParams = {};

      await checkAppStatus(appStatusParams, {
        enabledErrorMsg: false,
        disableToken: true,
        fullRes: true,
        disabledLoading: true,
      }).then((res) => {
        if (import.meta.env.MODE === 'production') {
          Cookies.set(
            'csrf-token-open-li-bing',
            res.headers['csrf-token-open-li-bing'] || '',
          );
        } else {
          Cookies.set(
            'csrf-token-open-li-bing',
            res.headers['csrf-token-open-li-bing'] || '',
            {
              domain: `.${window.location.hostname}`,
            },
          );
        }
      });
    }

    const isSimpleAuth = initPreferences();

    if (route.name === 'login') await getRouteEntryCache();

    await getProjectInfo(isSimpleAuth);

    if (!isSimpleAuth) app.queryTrustDomains();

    if (!isSimpleAuth) judgeAccountIsVisitor({}, { disabledLoading: true });

    let data = {
      permissions: [],
      userName: '访客',
      haveUniportal: false,
    };

    let loginInfo = {};

    try {
      if (!isSimpleAuth) {
        const res = await getUserInfor(
          {},
          { enabledErrorMsg: false, disableToken: true, disabledLoading: true },
        );

        data = res.data;

        if (data.haveUniportal) {
          const el = document.querySelector('#usp_yan');

          if (el) {
            el.style = 'display: block !important';
          }
        }

        const loginInfoRes = await getUserInfoAxios(
          {},
          { disabledLoading: true },
        );

        loginInfo = loginInfoRes?.data;

        if (route.name !== 'login') {
          await app.initTagList();
        }
      }
    } catch (error) {
      console.log(error);
      getRouteEntryCache();
    } finally {
      app.loginInfo = loginInfo;
      if (app.loginInfo?.currentUserInfo?.accountPlatform === 'uniportal') {
        data.permissions.push('checkUniportal');
      }
      app.user = data;
    }

    if (
      route.meta &&
      route.meta.auth &&
      !data.permissions.includes(route.meta.auth)
    ) {
      const name = route.path.includes('manageCenter')
        ? 'noManagementPermission'
        : 'noAppsPermission';

      router.replace({ name });
    }
  } catch {
    if (route.name !== 'login') {
      entryCacheControl.setCache(route.fullPath);
    }

    router.replace({ name: 'login', query: { loginFlag: 'true' } });
  } finally {
    app.initApp = true;
    window.__app = app;
  }
}

async function checkVersion() {
  const version = await getAppVersion(
    { url: `${VERSION}?_=${Date.now()}` },
    { enabledErrorMsg: false, disabledLoading: true },
  );
  const closeCb = () => {
    window.location.reload();
  };

  const hasNotification = document.querySelectorAll(
    '.version-notification.el-notification',
  );

  if (preVersion && hasNotification.length === 0) {
    if (preVersion !== version?.version) {
      preVersion = version?.version;

      ElNotification({
        title: '版本更新',
        message: h('div', null, [
          h(
            'div',
            { style: 'font-size: 14px' },
            '版本已更新，为保证服务质量，请刷新页面！',
          ),
          h('div', { style: 'text-align: right' }, [
            h(ElButton, { type: 'primary', onClick: closeCb }, '刷新页面'),
          ]),
        ]),
        type: 'warning',
        duration: 0,
        customClass: 'version-notification',
      });
    }
  } else {
    preVersion = version?.version;
  }
}

async function getRouteEntryCache() {
  if (simpleAuth) {
    const autoLoginFullpath = localStorage.getItem('auto-login-fullpath');

    if (autoLoginFullpath && autoLogin === 'complete') {
      await router.replace(autoLoginFullpath);

      localStorage.removeItem('auto-login-fullpath');
    }

    return;
  }

  const entryCache = entryCacheControl.getCache();

  app.initTagList();

  if (entryCache) {
    await router.replace(entryCache);

    localStorage.removeItem('openlibing_route_entry_cache');
  } else {
    await router.replace({ path: '/apps/entryCheckNew' });
  }
}

function startVersionTimer() {
  clearInterval(versionTimer);

  versionTimer = setInterval(checkVersion, 20_000);
}

async function getProjectInfo(isSimpleAuth: boolean) {
  const tempQuery = { ...route.query };
  let hasError = false;

  try {
    await getProject(tempQuery, isSimpleAuth);
  } catch (error) {
    console.log(error);
    hasError = true;
  }

  if (!hasError) {
    delete tempQuery.projectName; // 移除route query上的projectName，避免url影响项目选择
    delete tempQuery.projectId; // 移除route query上的projectId，避免url影响项目选择
    await router.replace({
      name: route.name,
      query: tempQuery,
      params: route.params,
    });
  }
}

/**
 * route query带projectName或projectId时，获取projectInfo，并更新缓存
 * @params { routeQuery }
 */
async function getProject(routeQuery: any, isSimpleAuth: boolean) {
  const routeName = route.name;
  let projectName = route.query.projectName;
  const projectId = route.query.projectId;
  const routeNeedParams: any = {
    entryCheckDashSens: {
      taskId: route.params.taskid,
      uuid: route.params.uuid,
      businessScenario: 'codecheck-inc',
    },
    entryCheckDash: {
      taskId: route.params.taskid,
      uuid: route.params.uuid,
      businessScenario: 'codecheck-inc',
    },
    entryCheckDashCode: {
      taskId: route.params.taskid,
      uuid: route.params.uuid,
      businessScenario: 'codecheck-inc',
    },
    entryCheckAntipoisoningResult: {
      taskId: route.params.id,
      businessScenario: 'anti-poison-inc',
    },
    personalScandTaskInfor: {
      taskId: route.params.scanId,
      businessScenario: route.params.type === 'person' ? 'sca-inc' : 'sca-full',
    },
    pipelineDetail: {
      pipelineId: route.query.pipelineId,
      pipelineRunId: route.query.pipelineRunId,
      businessScenario: 'pipeline',
    },
  };
  if (routeName === 'pipelineDetail' && projectName === 'Turing') {
    projectName = 'CANN';
  }

  let projectInfo = {
    projectId: 3,
  };

  if (routeNeedParams[routeName]) {
    const res = await getBusinessProjectInfo(
      {
        data: {
          projectId,
          projectName,
          ...routeNeedParams[routeName],
        },
      },
      { disabledLoading: true, enabledErrorMsg: false },
    );

    if (res?.data?.list?.[0]?.projectId) {
      projectInfo = res.data.list[0];
    }
  } else if (routeQuery.projectName) {
    const res = await searchProjectByName(
      {
        params: {
          projectName: routeQuery.projectName,
        },
      },
      { disabledLoading: true, enabledErrorMsg: false },
    );
    if (res.code === 200 && res.data?.list?.length > 0) {
      projectInfo = res.data.list[0];
    }
  } else if (routeQuery.projectId) {
    const res = await searchProjectById(
      {
        params: {
          projectId: routeQuery.projectId,
        },
      },
      { disabledLoading: true, enabledErrorMsg: false },
    );
    if (res.code === 200 && res.data?.projectInfo) {
      projectInfo = res.data.projectInfo;
    }
  } else {
    throw '无匹配类型';
  }

  if (isSimpleAuth) {
    app.projectInfo = projectInfo;
  } else {
    await addProjectSelectMemory(
      {
        data: {
          scene: 'project',
          projectId: projectInfo.projectId,
        },
      },
      { enabledErrorMsg: false, disabledLoading: true },
    );
  }
}

function initPreferences() {
  app.simpleAuth = simpleAuth;
  app.autoLoginComplete = autoLogin === 'complete';
  app.simpleAuthComplete = true;

  const preferences = {
    tabbar: {
      enable: true,
    },
    sidebar: {
      enable: true,
    },
    header: {
      enable: true,
    },
  };

  const simplePreferences = {
    tabbar: {
      enable: false,
    },
    sidebar: {
      enable: false,
    },
    header: {
      enable: false,
      broadcastHeight: 0,
    },
  };

  updatePreferences(simpleAuth ? simplePreferences : preferences);

  return simpleAuth;
}

init();
startVersionTimer();
</script>

<template>
  <slot v-if="app.initApp"></slot>
  <DefaultLoading :hidden="app.initApp" />
</template>
