<script setup lang="js">
/**
 需要鉴权的组件都存放在container下面
 */
import { ref, onMounted, onUnmounted, watch, reactive } from 'vue';
import { RouterView } from 'vue-router';
import Banner from '#/views/Layout/Banner.vue';
import AppContent from '@/views/Layout/AppContent.vue';
import Feedback from '@/views/Feedback/Feedback.vue';
import { getUserInfoAxios } from '@/api/api';

const env = import.meta.env.MODE;

// 接入UEM
function judgeUem() {
  getUserInfoAxios()
    .then((res) => {
      window.hwa('setEnable', true);
      window.hwa(
        'setUserId',
        res.data?.w3AccountLogin || res.data?.currentUserInfo?.accountLogin,
      );
    })
    .catch(() => {
      window.hwa('setEnable', false);
    });
}

if (env === 'production' || env === 'beta') {
  judgeUem();
}
</script>

<template>
  <Banner />
  <AppContent>
    <slot></slot>
  </AppContent>
  <Feedback />
</template>
