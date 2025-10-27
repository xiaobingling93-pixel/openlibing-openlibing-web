<script lang="ts" setup>
import type { NotificationItem } from '@vben/layouts';

import { computed, ref, watch } from 'vue';

import { AuthenticationLoginExpiredModal } from '@vben/common-ui';
import { VBEN_DOC_URL, VBEN_GITHUB_URL } from '@vben/constants';
import { useWatermark } from '@vben/hooks';
import { BookOpenText, CircleHelp, MdiGithub, UserRoundPen, FileBox } from '@vben/icons';
import { BasicLayout, LockScreen, Notification, UserDropdown } from '@vben/layouts';
import { preferences } from '@vben/preferences';
import { useAccessStore, useUserStore } from '@vben/stores';
import { useAppStore } from '@/stores/app';
import { openWindow } from '@vben/utils';

import { $t } from '#/locales';
import { useAuthStore } from '#/store';
import LoginForm from '#/views/_core/authentication/login.vue';
import Content from '@/views/Content.vue';
import Container from '@/views/Container.vue';
import ProjectSelect from '@/views/Apps/ProjectSelect.vue';
import logo from '@/assets/img/login/logo.png';
import AuthPageLayout from '#/layouts/auth.vue';
import Login from '@/views/Login.vue';
import { useRoute, useRouter } from 'vue-router';
import { goLogout } from '@/api/api';

const notifications = ref<NotificationItem[]>([
  {
    avatar: 'https://avatar.vercel.sh/vercel.svg?text=VB',
    date: '3小时前',
    isRead: true,
    message: '描述信息描述信息描述信息',
    title: '收到了 14 份新周报',
  },
]);

const app = useAppStore();
const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const authStore = useAuthStore();
const accessStore = useAccessStore();
const { destroyWatermark, updateWatermark } = useWatermark();
const showDot = computed(() => notifications.value.some(item => !item.isRead));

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
        router.push({ name: 'userInfo' });
      },
      icon: UserRoundPen,
      text: '个人中心',
    },
  ];

  if (app?.user?.permissions?.find?.(i => i === 'manage_config')) {
    tmpMenus.unshift({
      handler: () => {
        openWindow('/manageCenter');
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

function handleNoticeClear() {
  notifications.value = [];
}

function handleMakeAll() {
  notifications.value.forEach(item => (item.isRead = true));
}

function goNotification() {
  router.push({ path: '/toDoCenter' });
}

watch(
  () => preferences.app.watermark,
  async enable => {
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
</script>

<template>
  <Content>
    <Container v-if="route.path !== '/'" @clear-preferences-and-logout="handleLogout">
      <BasicLayout>
        <template #project>
          <ProjectSelect />
        </template>
        <template #user-dropdown>
          <UserDropdown
            :avatar
            :menus
            :text="app?.user?.userName"
            :description="`ID: ${app?.user?.userId}`"
            tag-text="V2"
            @logout="handleLogout"
          />
        </template>
        <template #notification>
          <Notification
            @click="goNotification"
            :dot="!app.pendingHandlerFeedBackCount"
          />
        </template>
        <template #extra>
          <AuthenticationLoginExpiredModal v-model:open="accessStore.loginExpired" :avatar>
            <LoginForm />
          </AuthenticationLoginExpiredModal>
        </template>
        <template #lock-screen>
          <LockScreen :avatar @to-login="handleLogout" />
        </template>
      </BasicLayout>
    </Container>
    <AuthPageLayout v-else>
      <Login />
    </AuthPageLayout>
  </Content>
</template>
