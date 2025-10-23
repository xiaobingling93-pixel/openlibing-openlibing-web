<script lang="ts" setup>
import type { NotificationItem } from '@vben/layouts';

import { computed, ref, watch } from 'vue';

import { AuthenticationLoginExpiredModal } from '@vben/common-ui';
import { VBEN_DOC_URL, VBEN_GITHUB_URL } from '@vben/constants';
import { useWatermark } from '@vben/hooks';
import { BookOpenText, CircleHelp, MdiGithub } from '@vben/icons';
import { BasicLayout, LockScreen, Notification, UserDropdown } from '@vben/layouts';
import { preferences } from '@vben/preferences';
import { useAccessStore, useUserStore } from '@vben/stores';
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
import { useRoute } from 'vue-router';

const notifications = ref<NotificationItem[]>([
  {
    avatar: 'https://avatar.vercel.sh/vercel.svg?text=VB',
    date: '3小时前',
    isRead: true,
    message: '描述信息描述信息描述信息',
    title: '收到了 14 份新周报',
  },
]);

const route = useRoute();
const userStore = useUserStore();
const authStore = useAuthStore();
const accessStore = useAccessStore();
const { destroyWatermark, updateWatermark } = useWatermark();
const showDot = computed(() => notifications.value.some(item => !item.isRead));

const menus = computed(() => [
  {
    handler: () => {
      openWindow(VBEN_DOC_URL, {
        target: '_blank',
      });
    },
    icon: BookOpenText,
    text: $t('ui.widgets.document'),
  },
]);

const avatar = computed(() => {
  return userStore.userInfo?.avatar ?? preferences.app.defaultAvatar;
});

async function handleLogout() {
  await authStore.logout(false);
}

function handleNoticeClear() {
  notifications.value = [];
}

function handleMakeAll() {
  notifications.value.forEach(item => (item.isRead = true));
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
            :text="userStore.userInfo?.realName"
            description="ann.vben@gmail.com"
            tag-text="Pro"
            @logout="handleLogout"
          />
        </template>
        <template #notification>
          <Notification
            :dot="showDot"
            :notifications="notifications"
            @clear="handleNoticeClear"
            @make-all="handleMakeAll"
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
