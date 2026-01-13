<template>
  <div style="position: relative; width: 100%">
    <div v-if="showCookiePolicyDrawer" class="cookie-wrapper">
      <div class="cookie-content">
        <div class="cookie-content-zh">
          <el-icon class="cookie-info-icon"><WarningFilled /></el-icon>
          <div class="cookie-content-txt">
            <span class="content-info"
              >我们使用cookie来确保您的高速浏览体验。继续浏览本站，即表示您同意我们使用cookie。</span
            >
            <el-link type="primary" :href="cookieLinkUrl" target="_blank"
              >查看详情</el-link
            >
          </div>
          <el-icon class="close-icon-zh" @click="agreeCookiePolicy"
            ><Close
          /></el-icon>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, reactive } from 'vue';
import { Close, WarningFilled } from '@element-plus/icons-vue';
import Cookies from 'js-cookie';
import { privacyCookieConsent } from '@/api/api.ts';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';

const showCookiePolicyDrawer = ref(false);
const cookieLinkUrl = location.origin + '/policy?activeName=cookieProtocol';

const agreeCookiePolicy = () => {
  privacyCookieConsent({
    data: {
      consentsApproved: ['cookie_cat_xxx'].join(','),
      consentsDenied: [].join(','),
      timestamp: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      userAgent: navigator.userAgent,
      websiteUuid: uuidv4(),
    },
  }).then(() => {
    Cookies.set('agreed-cookiepolicy-zh', true, { expires: 180 });
    showCookiePolicyDrawer.value = false;
  });
};

onMounted(() => {
  const agreedCookiePolicyZh = Cookies.get('agreed-cookiepolicy-zh');
  if (agreedCookiePolicyZh === 'true') {
    showCookiePolicyDrawer.value = false;
  } else {
    showCookiePolicyDrawer.value = true;
  }
});
</script>

<style lang="less" scoped>
.cookie-wrapper {
  position: fixed;
  bottom: 0;
  background: rgba(237, 239, 242, 0.95);
  box-shadow: 0 3px 8px #12141714;
  pointer-events: none;
  text-align: center;
  width: 100%;
  z-index: 2000;

  .cookie-content {
    backdrop-filter: blur(5px);
    color: #000000;
    display: flex;
    align-items: center;
    font-weight: 400;
    margin: auto;
    min-height: 56px;
    padding: 12px 0;
    pointer-events: auto;
    position: relative;
    width: calc(100vw - 64px * 2);

    .cookie-content-zh {
      font-size: 14px;
      line-height: 22px;
      display: flex;
      align-items: center;
      margin: 0 auto;

      .cookie-info-icon {
        color: rgba(0, 0, 0, 0.6);
        flex-shrink: 0;
        font-size: 16px;
        margin-right: 12px;
      }

      .close-icon-zh {
        cursor: pointer;
        flex-shrink: 0;
        font-size: 20px;
        margin-left: 150px;
      }

      .cookie-content-txt {
        display: flex;
        align-items: center;

        .content-info {
          margin-right: 24px;
        }
      }
    }
  }
}
</style>
