<script setup lang="ts">
import { checkEmailCode, sendEmailCode } from '@/api/api';
import { ref, computed, onMounted, onUnmounted, onBeforeMount } from 'vue';
import { Message, Paperclip, ArrowLeft } from '@element-plus/icons-vue';
import { useAppStore } from '@/stores/app';
import { useRoute, useRouter } from 'vue-router';
import PrivacyPolicyDialog from '@/views/Policy/PrivacyPolicyDialog.vue';
import FeedbackLogin from '@/views/Feedback/FeedbackLogin.vue';
import HumanMachineVerification from '@/components/HumanMachineVerification.vue';
import { getRouteParamValue, removeRouteParam } from '@/utils/tools.ts';
import { entryCacheControl } from '#/utils/tools';

const router = useRouter();
const route = useRoute();
const app = useAppStore();
let codeTimer = null;
let time = 60;
const currentLogType = ref('gitlib'); // gitee | gitlib
const email = ref('');
const emailCode = ref('');
const codeText = ref('发送验证码');

const loginUrl = ref({
  gitee: '/gateway/oauth2/authorization/gitee',
  gitlib: '/gateway/oauth2/authorization/gitcode',
  uniport: '/gateway/oauth2/authorization/uniportal',
  u: '/gateway/oauth2/authorization/openubmc',
});

const pluginLoginUrl = ref({
  gitee: '/gateway/oauth2/authorization/plugin/gitee',
  gitlib: '/gateway/oauth2/authorization/plugin/gitcode',
  uniport: '/gateway/oauth2/authorization/plugin/uniportal',
  u: '/gateway/oauth2/authorization/plugin/openubmc',
});

const codeButtonDisabled = computed(
  () => codeText.value !== '发送验证码' || !email.value || !!emailError.value,
);
const showErrorTip = ref(false);
const showDialog = ref(false);
const clientType = ref('');
const stateId = ref('');
const pluginId = ref('');
const emailError = ref('');

onBeforeMount(() => {
  unconsciousLogin();
});

onMounted(() => {
  init();
});

const unconsciousLoginType = {
  gitee: 'gitee',
  gitcode: 'gitlib',
};

const unconsciousLogin = () => {
  const entryCache = entryCacheControl.getCache();

  if (entryCache) {
    let codeHostingPlatformFlag = getRouteParamValue(
      entryCache,
      'codeHostingPlatformFlag',
    );

    if (codeHostingPlatformFlag && unconsciousLoginType[codeHostingPlatformFlag]) {
      currentLogType.value = unconsciousLoginType[codeHostingPlatformFlag];
      const updatedEntryCache = removeRouteParam(
        entryCache,
        'codeHostingPlatformFlag',
      );
      entryCacheControl.setCache(updatedEntryCache);
      goLogin(true);
    }
  }
};

function jump(event: any, url: String) {
  event.preventDefault();
  event.stopPropagation();
  window.open(`${location.origin}/policy?activeName=${url}`);
}

function cookieSetting() {
  app.setShowCookiePolicy(true);
}

async function init() {
  const { sign, update, client, state, plugin_id } = route.query;
  if ((sign && sign === 'false') || (update && update === 'false')) {
    // sign为false 表示未签署隐私协议
    // update为false 表示版本号已更改需要重新签署隐私协议
    showDialog.value = true;
  }
  if (client && client === 'vscode' && state && typeof state === 'string') {
    clientType.value = client;
    stateId.value = state;
    pluginId.value = plugin_id || '';
  }
}

function changeLogType(type) {
  currentLogType.value = type;
}

function changeEmail() {
  bindEmail();
}

const showVerificationDialog = ref(false);

function showHumanVerifyDialog() {
  showVerificationDialog.value = true;
}

// 发送邮箱验证码
function beginTimer(emitData) {
  sendEmailCode({
    data: {
      email: email.value,
      humanMachineCaptchaId: emitData.humanMachineCaptchaId,
    },
  });

  codeText.value = String(60);
  time = 60;

  clearInterval(codeTimer);

  codeTimer = setInterval(() => {
    if (time <= 0) {
      clearInterval(codeTimer);

      codeText.value = '发送验证码';
      time = 60;
    } else {
      time -= 1;

      codeText.value = String(time);
    }
  }, 1000);
}

function goLogin(simpleAuth) {
  if (clientType.value) {
    const hrefPrefix = pluginLoginUrl.value[currentLogType.value];
    const targetHref = `${hrefPrefix}?client=${clientType.value}&state=${stateId.value}${simpleAuth ? '&simpleAuth=true' : ''}`;
    const pluginIdQuery = pluginId.value ? `&pluginId=${pluginId.value}` : '';
    window.location.href = `${targetHref}${pluginIdQuery}`;
  } else {
    window.location.href = loginUrl.value[currentLogType.value] + (simpleAuth ? '?simpleAuth=true' : '');
  }
}

async function bindEmail() {
  await checkEmailCode({
    params: {
      verificationCode: emailCode.value,
    },
  });

  window.location.reload();
}

function goBack() {
  app.needEmail = false;
}

// 登录页不显示12345插件
const element = document.getElementById('ihelpTool');
if (element) {
  element.style.display = 'none';
}

const validateEmail = () => {
  emailError.value = '';
  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!email.value || !emailPattern.test(email.value)) {
    emailError.value = '请输入有效的邮箱';
    return;
  }
  const emailDomain = email.value.split('@')[1];
  if(emailDomain.includes('gmail.com')) {
    emailError.value = '暂不支持谷歌邮箱';
  }
  if(emailDomain.includes('noreply.gitcode.com')) {
    emailError.value = 'GitCode自动生成邮箱不支持接收邮件';
  }
};
</script>

<template>
  <div class="login-container">
    <!--    <div class="projectName">-->
    <!--      <img style="width: 130px; height: auto" src="@/assets/img/login/logo.png" alt="logo" />-->
    <!--    </div>-->
    <div class="login-main">
      <div class="img"></div>
      <div class="loginCenter">
        <div v-if="app.needEmail" class="email-c">
          <div class="t-back">
            <el-link @click="goBack" type="primary" :underline="false">
              <el-icon><ArrowLeft /></el-icon>
              <span style="padding-left: 8px">选择登录方式</span>
            </el-link>
          </div>
          <div class="title-l">绑定邮箱</div>
          <div class="title-s">首次登录需要绑定邮箱，请完成以下操作：</div>
          <div style="padding-bottom: 20px">
            <el-input
              size="large"
              v-model="email"
              style="width: 342px"
              placeholder="请输入邮箱"
              :prefix-icon="Message"
              @blur="validateEmail"
              :class="{'is-invalid': emailError}"
            />
            <div
              v-if="emailError"
              class="error-msg"
            >
              {{ emailError }}
            </div>
          </div>
          <div>
            <el-input
              size="large"
              v-model="emailCode"
              style="width: 232px; padding-right: 20px"
              placeholder="请输入验证码"
              :prefix-icon="Paperclip"
            />
            <el-button
              type="primary"
              :disabled="codeButtonDisabled"
              plain
              style="width: 110px"
              @click="showHumanVerifyDialog"
              size="large"
              >{{ codeText }}</el-button
            >
          </div>
          <div class="loginText" style="padding-top: 70px">
            <el-button
              style="width: 342px"
              :disabled="!email || !emailCode || !!emailError"
              @click="changeEmail"
              type="primary"
              >绑定并登录</el-button
            >
          </div>
        </div>
        <div v-else>
          <div class="image">
            <img
              v-show="currentLogType === 'gitee'"
              src="@/assets/img/login/gitee-l.png"
              alt=""
            />
            <img
              v-show="currentLogType === 'gitlib'"
              src="@/assets/img/login/gitlib-l.png"
              alt=""
            />
            <img
              v-show="currentLogType === 'u'"
              src="@/assets/img/login/u_l.png"
              alt=""
            />
            <img
              v-show="currentLogType === 'uniport'"
              src="@/assets/img/login/uniport_l.png"
              alt=""
            />
          </div>
          <div class="loginText">
            <el-button @click="() => goLogin()" type="primary">登录</el-button>
          </div>
          <div class="tips">
            <img src="@/assets/img/login/gitlib.png" alt="" style="width: 16px" />
            本平台默认使用GitCode账号登录
          </div>
          <div class="chose-login">
            <p></p>
            <div>请选择登录方式</div>
            <p></p>
          </div>
          <div class="third-party">
            <el-tooltip
              :hide-after="0"
              content="gitcode"
              effect="dark"
              placement="top"
            >
              <div
                :class="{ border: currentLogType === 'gitlib' }"
                @click="changeLogType('gitlib')"
              >
                <img
                  v-if="currentLogType === 'gitlib'"
                  src="@/assets/img/login/gitlib-active.png"
                  alt=""
                />
                <img v-else src="@/assets/img/login/gitlib.png" alt="" />
              </div>
            </el-tooltip>
            <el-tooltip
              :hide-after="0"
              content="gitee"
              effect="dark"
              placement="top"
            >
              <div
                :class="{ border: currentLogType === 'gitee' }"
                @click="changeLogType('gitee')"
              >
                <img
                  v-if="currentLogType === 'gitee'"
                  src="@/assets/img/login/gitee-active.png"
                  alt=""
                />
                <img v-else src="@/assets/img/login/gitee.png" alt="" />
              </div>
            </el-tooltip>
            <el-tooltip
              :hide-after="0"
              content="uniportal"
              effect="dark"
              placement="top"
            >
              <div
                :class="{ border: currentLogType === 'uniport' }"
                @click="changeLogType('uniport')"
              >
                <img
                  v-if="currentLogType === 'uniport'"
                  src="@/assets/img/login/uniport_active.png"
                  alt=""
                />
                <img v-else src="@/assets/img/login/uniport.png" alt="" />
              </div>
            </el-tooltip>
            <el-tooltip
              :hide-after="0"
              content="openubmc"
              effect="dark"
              placement="top"
            >
              <div
                :class="{ border: currentLogType === 'u' }"
                @click="changeLogType('u')"
              >
                <img
                  v-if="currentLogType === 'u'"
                  src="@/assets/img/login/u_active.png"
                  alt=""
                />
                <img v-else src="@/assets/img/login/u.png" alt="" />
              </div>
            </el-tooltip>
          </div>
          <div class="checkbox">
            <el-link :underline="false" @click="jump($event, 'policyStatement')"
              >隐私声明</el-link
            >
            <el-link :underline="false" @click="jump($event, 'cookieProtocol')"
              >Cookie政策</el-link
            >
            <span class="setting" @click="cookieSetting">Cookie设置</span>
          </div>
        </div>
      </div>
    </div>
    <div class="bgIcon2"></div>
    <div class="login-icp">
      版权所有 &copy; 2025 openLiBing 保留一切权利&emsp;
      <el-link
        class="login-icp-link"
        href="https://beian.miit.gov.cn"
        target="_blank"
        :underline="false"
      >
        粤A2-20044005号-294
      </el-link>
    </div>
    <privacy-policy-dialog v-model="showDialog" />
  </div>
  <HumanMachineVerification
    v-model="showVerificationDialog"
    @verifySuccess="beginTimer"
  ></HumanMachineVerification>
  <FeedbackLogin></FeedbackLogin>
</template>

<style lang="less" scoped>
.login-container {
  height: 100%;
  width: 100%;
  display: flex;

  img {
    display: inline-block;
  }

  .projectName {
    position: fixed;
    top: 40px;
    left: 40px;
    z-index: 10;
  }

  .bgIcon2 {
    position: fixed;
    right: 0;
    bottom: 0;

    img {
      width: 180px;
      height: auto;
    }
  }

  .login-main {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;
  }

  .loginCenter {
    width: 100%;
    height: 100%;
    margin-top: auto;
    margin-bottom: auto;
    padding-top: 50px;
    padding-bottom: 60px;
    background-color: #fff;
    display: flex;
    justify-content: center;
    align-items: center;

    .email-c {
      text-align: center;

      .t-back {
        padding-bottom: 18px;
        text-align: left;
        display: flex;
        align-items: center;
      }

      .title-l {
        font-size: 24px;
        color: #000000;
        font-weight: bold;
        padding: 10px 0 30px 0;
      }

      .title-s {
        color: #7d8087;
        padding-bottom: 70px;
      }

      .error-tip {
        font-size: 12px;
        color: #f56c6c;
        position: absolute;
        left: 30px;
        margin-top: 4px;
      }
      .is-invalid {
        border-color: #f56c6c !important;
      }
      .error-msg{
        font-size: 12px;
        color: #f56c6c;
        margin-top: 12px;
        text-align: left;
        padding-left: 30px;
      }
    }

    .image {
      height: 130px;
      margin: 0px auto 40px;
      text-align: center;

      img {
        cursor: pointer;
      }
    }

    .tips {
      font-size: 15px;
      margin-top: 20px;
      margin-bottom: 60px;
      opacity: 0.7;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      line-height: 24px;

      img {
        height: 16px;
        margin-right: 7px;
      }
    }

    .chose-login {
      display: flex;
      justify-content: center;
      align-items: center;

      > div {
        margin: 0 10px;
      }

      > p {
        height: 1px;
        width: 50px;
        background: #444;
      }
    }

    .third-party {
      display: flex;
      justify-content: center;
      align-items: center;
      margin: 20px 0 10px 0;

      > div {
        margin: 0 8px;
        padding: 3px;
        background: #ffffff2c;
        border-radius: 50%;
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;

        img {
          width: 48px;
          height: 48px;
        }

        &.border {
          border: 1px solid #4971ff;
        }
      }

      .openeuler-login:hover + .gitee-login {
        border: none !important;
      }
    }

    .checkbox {
      text-align: center;
      display: flex;
      justify-content: center;
      align-items: center;

      .el-link,
      .setting {
        color: #4971ff;
        font-size: 14px;
        margin: 0 3px;
        &:hover {
          color: #7993f1;
        }
      }

      .setting {
        cursor: pointer;
      }
    }

    .loginText {
      text-align: center;

      .el-button {
        width: 230px;
        height: 56px;
        border-radius: 8px;
        font-size: 20px;
        letter-spacing: 2px;

        &:disabled {
          background-color: #999;
          border-color: #999;
        }
      }
    }
  }

  .login-icp {
    width: 100%;
    min-height: 40px;
    padding: 1em;
    position: absolute;
    bottom: 0;
    left: 0;
    color: var(--el-text-color-primary);
    text-align: center;
    // .login-container 内多个子元素被添加了z=10。不加会导致链接无法点击
    z-index: 10;

    &-link {
      font-size: unset;
      font-weight: normal;
      vertical-align: unset;
      color: unset;
      &:hover {
        color: var(--el-text-color-secondary);
      }
    }
  }
}
</style>
