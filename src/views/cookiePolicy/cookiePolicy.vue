<template>
  <div style="position: relative; width: 100%;">
    <div v-if="app.showCookiePolicyDrawer" class="cookie-notice">
      <div class="cookie-notice-content">
        <div class="cookie-notice-wrap">
          <div class="cookie-notice-left">
            <p class="cookie-title">openLiBing重视您的隐私</p>
            <p class="cookie-desc">
              我们在本网站上使用Cookie，包括第三方Cookie，以便网站正常运行和提升浏览体验。单击“全部接受”即表示您同意这些目的；单击“全部拒绝”即表示您拒绝非必要的Cookie；单击“管理Cookie”以选择接受或拒绝某些Cookie。需要了解更多信息或随时更改您的Cookie首选项，请参阅我们的<el-link
                :underline="false"
                :href="cookieLinkUrl"
                target="_blank"
                class="cookie-desc-link"
                >《Cookie政策》</el-link
              >
            </p>
          </div>
          <div class="cookie-notice-right">
            <el-button class="cookie-btn" size="medium" plain @click="setAllCookie(true)"
              >全部接受</el-button
            >
            <el-button class="cookie-btn" size="medium" plain @click="setAllCookie(false)"
              >全部拒绝</el-button
            >
            <el-button class="cookie-btn" size="medium" plain @click="manageCookies"
              >管理Cookie</el-button
            >
          </div>
          <i class="cookie-notice-close" @click="closeCookieNotice">
            <el-icon><Close /></el-icon>
          </i>
        </div>
      </div>
    </div>
    <el-dialog
      title="管理Cookie"
      v-model="showCookiePolicyDialog"
      width="50%"
      center
      class="cookie-dlg"
    >
      <div class="cookie-dlg-content">
        <div class="content-item">
          <div class="item-header">
            <span class="item-title">必要Cookie</span>
            <span class="item-extra">始终启用</span>
          </div>
          <div class="item-detail">
            这些Cookie是网站正常工作所必需的，不能在我们的系统中关闭。它们通常仅是为了响应您的服务请求而设置的，例如登录或填写表单。您可以将浏览器设置为阻止Cookie来拒绝这些Cookie，但网站的某些部分将无法正常工作。
          </div>
        </div>
        <div class="content-item sec-item">
          <div class="item-header">
            <span class="item-title">统计分析Cookie</span>
            <span class="item-extra"
              ><el-switch
                v-model="cookiePolicy.cookiesType.cookie_cat_xxx"
                active-color="#002fa7"
                inactive-color="#dcdfe6"
              >
              </el-switch
            ></span>
          </div>
          <div class="item-detail">
            我们将根据您的同意使用和处理这些非必要Cookie。这些Cookie允许我们获得摘要统计数据，例如，统计访问量和访问者来源，便于我们改进我们的网站。
          </div>
        </div>
      </div>
      <template #footer>
        <el-button class="cookie-btn" size="medium" plain @click="setCustomCookie()"
          >保存并接受</el-button
        >
        <el-button class="cookie-btn" size="medium" plain @click="setAllCookie(true)"
          >全部接受</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<script>
import Cookies from 'js-cookie';
import { privacyCookieConsent } from '@/api/api.ts';
import dayjs from 'dayjs';
import { useAppStore } from '@/stores/app';
import { v4 as uuidv4 } from 'uuid';
import { Close } from '@element-plus/icons-vue';

export default {
  components: { Close },
  data() {
    return {
      cookieLinkUrl: '',
      showCookiePolicyDialog: false,
      cookiePolicy: {
        websiteUuid: '',
        cookiesType: {
          cookie_cat_xxx: false,
        },
      },
      app: useAppStore(),
    };
  },
  computed: {
    consentsApproved() {
      return Object.keys(this.cookiePolicy.cookiesType).filter(item => {
        return this.cookiePolicy.cookiesType[item] === true;
      });
    },
    consentsDenied() {
      return Object.keys(this.cookiePolicy.cookiesType).filter(item => {
        return this.cookiePolicy.cookiesType[item] === false;
      });
    },
  },
  methods: {
    initCookies() {
      let agreedCookiepolicy = Cookies.get('agreed-cookiepolicy');

      if (agreedCookiepolicy) {
        let tempCookiePolicy = JSON.parse(agreedCookiepolicy);
        this.cookiePolicy = tempCookiePolicy;
        this.app.setShowCookiePolicy(false);
        this.handleCookies();
      } else {
        this.app.setShowCookiePolicy(true);
      }
    },
    setUserUid() {
      if (!this.cookiePolicy.websiteUuid) {
        this.cookiePolicy.websiteUuid = uuidv4();
      }
    },
    // 全部接受、全部拒绝
    setAllCookie(flag) {
      Object.keys(this.cookiePolicy.cookiesType).forEach(key => {
        this.cookiePolicy.cookiesType[key] = flag;
      });
      this.setUserUid();
      privacyCookieConsent({
        data: {
          // 暂未接入统计分析功能，不传实际值
          consentsApproved: [].join(','),
          consentsDenied: [].join(','),
          timestamp: dayjs().format('YYYY-MM-DD HH:mm:ss'),
          userAgent: navigator.userAgent,
          websiteUuid: this.cookiePolicy.websiteUuid,
        },
      }).then(() => {
        Cookies.set('agreed-cookiepolicy', JSON.stringify(this.cookiePolicy), { expires: 365 });
        this.app.setShowCookiePolicy(false);
        if (this.showCookiePolicyDialog) {
          this.showCookiePolicyDialog = false;
        }
        location.reload();
      });
    },
    setCustomCookie() {
      this.setUserUid();
      privacyCookieConsent({
        data: {
          // 暂未接入统计分析功能，不传实际值
          consentsApproved: [].join(','),
          consentsDenied: [].join(','),
          timestamp: dayjs().format('YYYY-MM-DD HH:mm:ss'),
          userAgent: navigator.userAgent,
          websiteUuid: this.cookiePolicy.websiteUuid,
        },
      }).then(() => {
        Cookies.set('agreed-cookiepolicy', JSON.stringify(this.cookiePolicy), { expires: 365 });
        this.showCookiePolicyDialog = false;
        this.app.setShowCookiePolicy(false);
        location.reload();
      });
    },
    manageCookies() {
      this.showCookiePolicyDialog = true;
    },
    closeCookieNotice() {
      this.app.setShowCookiePolicy(false);
    },
    handleCookies() {},
  },
  mounted() {
    this.cookieLinkUrl = location.origin + '/policy?activeName=cookieProtocol';
    this.initCookies();
  },
};
</script>

<style lang="less" scoped>
.cookie-notice {
  position: absolute;
  width: 100%;
  bottom: 0;
  z-index: 2000;
  min-height: 120px !important;
  min-width: 1000px;
  opacity: 0.9;
  backdrop-filter: blur(5px);
  background-color: #ffffffe6;
  box-shadow: 0 1px 5px rgba(45, 47, 51, 0.1);

  .cookie-notice-content {
    .cookie-notice-wrap {
      padding: 22px 44px;
      max-width: 1504px;
      display: flex;
      justify-content: space-between;
      position: relative;
      margin: 0 auto;

      .cookie-notice-left {
        width: 60%;

        .cookie-title {
          font-size: 16px;
          line-height: 28px;
          color: #000;
          font-weight: 500;
        }

        .cookie-desc {
          font-size: 12px;
          line-height: 18px;
          color: #3f3f3f;
          margin-top: 8px;

          .cookie-desc-link {
            font-size: 12px;
            position: relative;
            top: -1px;
            color: #4971ff;
          }
        }
      }

      .cookie-notice-right {
        display: flex;
        align-items: center;
        margin-top: 12px;
      }

      .cookie-notice-close {
        font-size: 18px;
        position: absolute;
        top: 12px;
        right: 24px;
        cursor: pointer;
        transform-origin: center;
        color: #000;
      }
    }
  }
}

:deep .cookie-dlg {
  .el-dialog__header {
    text-align: center;
    padding: 24px;
    line-height: 48px;

    .el-dialog__title {
      font-size: 32px;
      color: #000;
      vertical-align: middle;
    }
  }

  .cookie-dlg-content {
    .content-item {
      .item-header {
        display: flex;
        align-items: center;

        .item-title {
          font-size: 18px;
          line-height: 32px;
          color: #000;
          font-weight: 500;
        }

        .item-extra {
          font-size: 14px;
          line-height: 22px;
          color: #707070;
          margin-left: 24px;
        }
      }
    }

    .sec-item {
      margin-top: 24px;
    }

    .item-detail {
      font-size: 16px;
      line-height: 28px;
      color: #3f3f3f;
      margin-top: 12px;
    }
  }
}

.cookie-btn {
  border-color: #002fa7;
  color: #002fa7;
  background-color: #fff;
  border-radius: 0px;

  &:hover {
    border-color: #406fe7;
    color: #406fe7;
    background-color: #fff;
  }
}
</style>
