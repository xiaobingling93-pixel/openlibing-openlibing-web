<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

import { useUserStore } from '@vben/stores';

import { useAppStore } from '@/stores/app';

const userStore = useUserStore();
const app = useAppStore();
const iframeRef = ref<HTMLIFrameElement>();

const aiUrl = computed(() => {
  return window.location.host.includes('localhost')
    ? 'http://localhost:3000/ai/'
    : `${import.meta.env.VITE_APP_OPENLIBING_URL}/ai/`;
});

// 向 iframe 发送用户信息
const sendUserInfoToIframe = () => {
  if (!iframeRef.value?.contentWindow) {
    console.error('iframe contentWindow 不可用');
    return;
  }

  // 检查协议是否一致
  const currentProtocol = window.location.protocol;
  const iframeProtocol = new URL(aiUrl.value).protocol;

  if (currentProtocol !== iframeProtocol) {
    console.error(
      `协议不匹配：当前页面 ${currentProtocol}，iframe ${iframeProtocol}`,
    );
    console.error('HTTP 页面无法向 HTTPS 页面发送 postMessage 消息');
    return;
  }

  const userInfo = {
    userId: app?.loginInfo?.openLiBingUserInfo?.userId,
    username: app?.loginInfo?.openLiBingUserInfo?.userName,
    email: app?.loginInfo?.openLiBingUserInfo?.userEmail,
  };

  console.log('准备发送 userInfo:', userInfo, 'iframe src:', aiUrl.value);

  // 使用具体的 targetOrigin 而不是 '*'
  iframeRef.value.contentWindow.postMessage(
    {
      type: 'USER_INFO',
      data: userInfo,
    },
    aiUrl.value,
  );

  console.log('消息已发送到 iframe');
};

// iframe 加载完成事件
const handleIframeLoad = () => {
  console.log('iframe 加载完成');
  // 延迟一下确保 iframe 内部的监听器已经设置好
  setTimeout(() => {
    sendUserInfoToIframe();
  }, 100);
};

onMounted(() => {
  // 监听用户信息变化
  userStore.$subscribe(() => {
    sendUserInfoToIframe();
  });
});
</script>
<template>
  <iframe
    ref="iframeRef"
    :src="aiUrl"
    width="100%"
    height="100%"
    title="嵌入示例网站"
    style="border: none"
    @load="handleIframeLoad"
  >
  </iframe>
</template>
