<script lang="ts" setup>
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { AuthenticationLoginExpiredModal } from '@vben/common-ui';
import { useWatermark } from '@vben/hooks';
import { CircleHelp, FileBox } from '@vben/icons';
import {
  BasicLayout,
  LockScreen,
  Notification,
  UserDropdown,
} from '@vben/layouts';
import {
  coverPreferences,
  preferences,
  updatePreferences,
} from '@vben/preferences';
import { useAccessStore, useTabbarStore, useUserStore } from '@vben/stores';
import { openWindow } from '@vben/utils';

import { goLogout } from '@/api/api';
import accountBind from '@/assets/images/management/accountBind.png';
import accountSecurity from '@/assets/images/management/accountSecurity.png';
import roleManagement from '@/assets/images/management/roleManagement.png';
import userInfo from '@/assets/images/management/userInfo.png';
import { useAppStore } from '@/stores/app';
import { getIcon } from '@/utils/common';
import Content from '@/views/Content.vue';
import Broadcast from '@/views/Layout/Broadcast.vue';
import Login from '@/views/Login.vue';

import AuthPageLayout from '#/layouts/auth.vue';
import LoginForm from '#/views/_core/authentication/login.vue';
import ProjectSelect from '#/views/Apps/ProjectSelect.vue';
import Container from '#/views/Container.vue';

const app = useAppStore();
const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const accessStore = useAccessStore();
const { destroyWatermark, updateWatermark } = useWatermark();
const tabbarStore = useTabbarStore();

const menus = computed(() => {
  const tmpMenus = [
    {
      handler: () => {
        router.push({ path: '/helpCenter' });
      },
      icon: CircleHelp,
      text: '帮助中心',
    },
    {
      handler: () => {
        router.push({ name: 'accountBind' });
      },
      icon: getIcon(accountBind),
      text: '账号绑定',
    },
    {
      handler: () => {
        router.push({ name: 'accountSecurity' });
      },
      icon: getIcon(accountSecurity),
      text: '账号安全',
    },
    {
      handler: () => {
        router.push({ name: 'personalInfo' });
      },
      icon: getIcon(roleManagement),
      text: '账号角色',
    },
    {
      handler: () => {
        router.push({ name: 'email' });
      },
      icon: getIcon(userInfo),
      text: '账号信息',
    },
  ];

  const permissions = app?.user?.permissions;

  if (app?.user?.permissions?.find?.((i) => i === 'manage_config')) {
    let openUrl = '/manageCenter';
    if (permissions?.find?.((i) => i === 'open_source_project') && !permissions?.find?.((i) => i === 'role_manage')) {
      openUrl = '/manageCenter/oSPDashboard';
    }
    tmpMenus.unshift({
      handler: () => {
        openWindow(openUrl);
      },
      icon: FileBox,
      text: '管理中心',
    });
  }

  return tmpMenus;
});

const avatar = computed(() => {
  return userStore.userInfo?.avatar ?? preferences.app.defaultAvatar;
});

async function handleLogout() {
  await goLogout();
  await router.push({ name: 'login' });

  window.location.reload();
}

function goNotification() {
  router.push({ path: '/toDoCenter' });
}

watch(
  () => preferences.app.watermark,
  async (enable) => {
    if (enable) {
      await updateWatermark({
        content: `${userStore.userInfo?.username} - ${userStore.userInfo?.realName}`,
      });
    } else {
      destroyWatermark();
    }
  },
  {
    immediate: true,
  },
);

const projectId = computed(() => app.projectInfo?.projectId);

watch(
  [projectId, () => app.newMenuProjectIdSet],
  ([nv, nvSet], [ov]) => {
    if (!nv || !nvSet || ov === nv) {
      return;
    }
    const nvNewMenu = app.newMenuProjectIdSet!.has(nv);
    const closeTab: any[] = [];
    tabbarStore.tabs.forEach((tab) => {
      if (tab.meta.newProjectUrl === undefined) {
        return;
      }
      if (!tab.meta.newProjectUrl && nvNewMenu) {
        closeTab.push(tab);
      }
      if (tab.meta.newProjectUrl && !nvNewMenu) {
        closeTab.push(tab);
      }
    });
    if (closeTab.length === tabbarStore.tabs.length) {
      tabbarStore.closeAllTabs(router);
    } else {
      closeTab.forEach((tab) => {
        tabbarStore.closeTab(tab, router);
      });
    }
    if (router.currentRoute.value.name === 'entryCheck' && nvNewMenu) {
      router.push({ name: 'entryCheckNew' });
    }
    if (router.currentRoute.value.name === 'entryCheckNew' && !nvNewMenu) {
      router.push({ name: 'entryCheck' });
    }
  },
  { immediate: true },
);

watch(
  () => app.showBroadcast,
  (value) => {
    updatePreferences({
      header: {
        broadcastHeight: value == 'true' ? 34 : 0,
      },
    });
  },
  { immediate: true },
);

const noticeVisible = computed(() => {
  return !!(
    app.pendingHandlerFeedBackCount +
    app.pendingManagerFeedBackCount +
    app.pendingReviewCount
  );
});

watch(
  () => app.user.permissions,
  (value) => {
    if (value?.length) {
      coverPreferences({
        sidebar: {
          userPermissions: value,
        },
      });
    }
  },
  { immediate: true, deep: true },
);
</script>

<template>
  <Content>
    <Container
      v-if="route.path !== '/'"
      @clear-preferences-and-logout="handleLogout"
    >
      <BasicLayout>
        <template #project="{ logoCollapsed }">
          <ProjectSelect :logo-collapsed="logoCollapsed" />
        </template>
        <template #user-dropdown>
          <UserDropdown
            :avatar
            :menus
            :text="app?.user?.userName"
            :description="app?.loginInfo?.openLiBingUserInfo?.userEmail"
            :tag-text="app?.loginInfo?.openLiBingUserInfo?.currentLoginPlatform"
            @logout="handleLogout"
          />
        </template>
        <template #notification>
          <Notification @click="goNotification" :dot="noticeVisible" />
        </template>
        <template #extra>
          <AuthenticationLoginExpiredModal
            v-model:open="accessStore.loginExpired"
            :avatar
          >
            <LoginForm />
          </AuthenticationLoginExpiredModal>
        </template>
        <template #lock-screen>
          <LockScreen :avatar @to-login="handleLogout" />
        </template>
        <template #broadcast>
          <Broadcast />
        </template>
      </BasicLayout>
    </Container>
    <AuthPageLayout v-else>
      <Login />
    </AuthPageLayout>
  </Content>
</template>
