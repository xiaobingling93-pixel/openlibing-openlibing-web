<script setup lang="js">
/**
 需要鉴权的组件都存放在container下面
 */

import { getUserInfoAxios } from '@/api/api';
import Feedback from '@/views/Feedback/Feedback.vue';
import AppContent from '@/views/Layout/AppContent.vue';

import Banner from '#/views/Layout/Banner.vue';

const env = import.meta.env.MODE;

// 接入UEM
function judgeUem() {
  let userId = '访客';

  getUserInfoAxios(
    {},
    { enabledErrorMsg: false, disabledLoading: true, disableToken: true },
  )
    .then((res) => {
      userId =
        res.data?.w3AccountLogin ||
        res.data?.currentUserInfo?.accountLogin ||
        '访客';
    })
    .catch(() => {
      userId = '访客';
    })
    .finally(() => {
      window.hwa('setEnable', true);
      window.hwa('setUserId', userId);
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
