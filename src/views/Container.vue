<script setup lang="js">
/**
 需要鉴权的组件都存放在container下面
 */
import { ref, onMounted, onUnmounted, watch, reactive } from 'vue';
import { RouterView } from 'vue-router';
import Broadcast from '@/views/Layout/Broadcast.vue';
import Banner from '@/views/Layout/Banner.vue';
import AppContent from '@/views/Layout/AppContent.vue';
import Feedback from '@/views/Feedback/Feedback.vue';
import { getUserInfoAxios } from '@/api/api';
import Cookies from 'js-cookie';

const env = import.meta.env.MODE;

// 判断是否接入UEM
function judgeUem() {
  let cookieSetFlag = !!Cookies.get('agreed-cookiepolicy');
  let cookiepolicy = cookieSetFlag ? JSON.parse(Cookies.get('agreed-cookiepolicy')) : {};
  getUserInfoAxios()
    .then(res => {
      if (res.code === 200) {
        // 用户未选择是否使用第三方cookie且绑定了W3账号，默认接入
        if (!cookieSetFlag && res?.data?.w3AccountLogin) {
          window.hwa('setEnable', true);
          window.hwa('setUserId', res.data.w3AccountLogin);
        } else if (cookiepolicy?.cookiesType?.cookie_cat_xxx) {
          // 用户选择接入
          window.hwa('setEnable', true);
          window.hwa(
            'setUserId',
            res.data?.w3AccountLogin || res.data?.currentUserInfo?.accountLogin,
          );
        } else {
          window.hwa('setEnable', false);
        }
      } else {
        window.hwa('setEnable', false);
      }
    })
    .catch(() => {
      window.hwa('setEnable', false);
    });
}

if (env === 'production') {
  judgeUem();
}
</script>

<template>
  <Broadcast />
  <Banner />
  <AppContent>
    <RouterView />
  </AppContent>
  <Feedback />
</template>
