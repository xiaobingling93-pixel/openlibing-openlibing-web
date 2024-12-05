<script setup lang="ts">
import { checkEmailCode, sendEmailCode } from '@/api/api';
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { Message, Paperclip, User } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app';
import { useRouter } from 'vue-router';

const router = useRouter();
const app = useAppStore();
let codeTimer = null;
let time = 60;
const currentLogType = ref('gitee'); // gitee | gitlib
const email = ref('');
const emailCode = ref('');
const userName = ref('');
const codeText = ref('发送验证码');
const loginUrl = ref({
    gitee: '/gateway/oauth2/authorization/gitee',
    gitlib: '/gateway/oauth2/authorization/gitcode',
    uniport: '/gateway/oauth2/authorization/uniportal',
    u: '/gateway/oauth2/authorization/openubmc'
});
const codeButtonDisabled = computed(() => codeText.value !== '发送验证码' || !email.value || !userName.value || showErrorTip.value);
const showErrorTip = ref(false);

onMounted(() => {
    const el = document.querySelector('#usp_yan');

    if (el) {
        el.style.display = 'none';
    }
});

onUnmounted(() => {
    const el = document.querySelector('#usp_yan');

    if (el) {
        el.style.display = 'block';
    }
});

function changeLogType(type) {
    currentLogType.value = type;
}

function changeEmail() {
    // needEmail.value = !needEmail.value;
    bindEmail();
}

function beginTimer() {
    sendEmailCode({
        data: {
            email: email.value,
            userName: userName.value
        }
    });

    codeText.value = 60 + '';
    time = 60;

    clearInterval(codeTimer);

    codeTimer = setInterval(() => {
        if (time <= 0) {
            clearInterval(codeTimer);

            codeText.value = '发送验证码';
            time = 60;
        } else {
            time -= 1;

            codeText.value = time + '';
        }
    }, 1000);
}

function goLogin() {
    window.location.href = loginUrl.value[currentLogType.value];
}

async function bindEmail() {
    const res = await checkEmailCode({
        params: {
            verificationCode: emailCode.value
        }
    });

    if (res.code === 200) {
        router.replace({ name: 'apps' });
    }
}

function handleUserNameChange(userName) {
  const res = /^[A-Za-z0-9_]{5,10}$/;
  if(res.test(userName)) {
    showErrorTip.value = false;
  } else {
    showErrorTip.value = true;
  }
}

</script>

<template>
    <div class="login-container">
        <div class="projectName">
            <img style="width: 130px; height: auto"
                 src="@/assets/img/login/logo.png"
                 alt="logo"/>
        </div>
        <div class="login-main">
            <div class="img">
            </div>
            <div class="loginCenter">
                <div v-if="app.needEmail" class="email-c">
                    <div class="title-l">
                        绑定华为邮箱
                    </div>
                    <div class="title-s">
                        首次登录需要绑定华为邮箱，请完成以下操作：
                    </div>
                    <div style="padding-bottom: 20px">
                        <el-input
                            size="large"
                            v-model="email"
                            style="width: 342px;"
                            placeholder="请输入华为邮箱"
                            :prefix-icon="Message"
                        />
                    </div>
                    <div style="padding-bottom: 20px; position: relative;">
                        <el-input
                            size="large"
                            v-model="userName"
                            style="width: 342px;"
                            placeholder="请输入用户名"
                            :prefix-icon="User"
                            @input="handleUserNameChange"
                        />
                        <div v-if="showErrorTip" class="error-tip">请输入5-10位的大小写字母、数字、下划线</div>
                    </div>
                    <div>
                        <el-input
                            size="large"
                            v-model="emailCode"
                            style="width: 232px; padding-right: 20px"
                            placeholder="请输入验证码"
                            :prefix-icon="Paperclip"
                        />
                        <el-button type="primary"
                                   :disabled="codeButtonDisabled"
                                   plain
                                   style="width: 110px"
                                   @click="beginTimer"
                                   size="large">{{ codeText }}</el-button>
                    </div>
                    <div class="loginText" style="padding-top: 70px">
                        <el-button style="width: 342px"
                                   :disabled="!email || !emailCode || !userName || showErrorTip"
                                   @click="changeEmail"
                                   type="primary">绑定并登录</el-button>
                    </div>
                </div>
                <div v-else>
                    <div class="image">
                        <img v-show="currentLogType === 'gitee'" src="@/assets/img/login/gitee-l.png" alt=""/>
                        <img v-show="currentLogType === 'gitlib'" src="@/assets/img/login/gitlib-l.png" alt=""/>
                        <img v-show="currentLogType === 'u'" src="@/assets/img/login/u_l.png" alt=""/>
                        <img v-show="currentLogType === 'uniport'" src="@/assets/img/login/uniport_l.png" alt=""/>
                    </div>
                    <div class="loginText">
                        <el-button @click="goLogin" type="primary">登录</el-button>
                    </div>
                    <div class="tips">
                        <img src="@/assets/img/login/gitee-s.png" alt=""/>
                        本平台默认使用码云账号登录
                    </div>
                    <div class="chose-login">
                        <p></p>
                        <div>请选择登录方式</div>
                        <p></p>
                    </div>
                    <div class="third-party">
                        <el-tooltip :hide-after="0" content="gitee" effect="dark" placement="top">
                            <div
                                :class="{'border': currentLogType === 'gitee'}"
                                @click="changeLogType('gitee')"
                            >
                                <img v-if="currentLogType === 'gitee'" src="@/assets/img/login/gitee-active.png" alt=""/>
                                <img v-else src="@/assets/img/login/gitee.png" alt=""/>
                            </div>
                        </el-tooltip>
                        <el-tooltip :hide-after="0" content="gitcode" effect="dark" placement="top">
                            <div
                                :class="{'border': currentLogType === 'gitlib'}"
                                @click="changeLogType('gitlib')"
                            >
                                <img v-if="currentLogType === 'gitlib'" src="@/assets/img/login/gitlib-active.png" alt=""/>
                                <img v-else src="@/assets/img/login/gitlib.png" alt=""/>
                            </div>
                        </el-tooltip>
                        <el-tooltip :hide-after="0" content="uniportal" effect="dark" placement="top">
                            <div
                                :class="{'border': currentLogType === 'uniport'}"
                                @click="changeLogType('uniport')"
                            >
                                <img v-if="currentLogType === 'uniport'" src="@/assets/img/login/uniport_active.png" alt=""/>
                                <img v-else src="@/assets/img/login/uniport.png" alt=""/>
                            </div>
                        </el-tooltip>
                        <el-tooltip :hide-after="0" content="openubmc" effect="dark" placement="top">
                            <div
                                :class="{'border': currentLogType === 'u'}"
                                @click="changeLogType('u')"
                            >
                                <img v-if="currentLogType === 'u'" src="@/assets/img/login/u_active.png" alt=""/>
                                <img v-else src="@/assets/img/login/u.png" alt=""/>
                            </div>
                        </el-tooltip>
                    </div>
                    <div class="checkbox">
                        <div class="p-btn">
                            <!--                        <el-link :underline="false">隐私声明</el-link>-->
                            <!--                        <el-link :underline="false">Cookie政策</el-link>-->
                            <!--                        <span class="setting">Cookie设置</span>-->
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="bgIcon2">
<!--            <img src="@/assets/images/login/bar.png" alt="logo"/>-->
        </div>
        <!--        <privacy-policy-dialog ref="privacyPolicyDialog" />-->
    </div>
</template>

<style lang="less" scoped>
.login-container {
    height: 100vh;
    width: 100%;
    display: flex;
    position: relative;
    background-image: url(@/assets/img/login/bg.png);
    background-color: #E8F4FF;
    background-position: center;
    background-size: auto;
    background-repeat: no-repeat;
    overflow: hidden;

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
        height: auto;
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
        z-index: 10;
        height: 100%;

        .img {
            width: calc(100% - 560px);
            text-align: center;
            height: 100%;

            img {
                width: auto;
                height: 100%;
            }
        }
    }

    .loginCenter {
        width: 416px;
        height: 547px;
        border-radius: 25px;
        margin-top: auto;
        margin-bottom: auto;
        padding-top: 60px;
        padding-bottom: 50px;
        margin-right: 200px;
        background-color: #fff;

        .email-c {
            text-align: center;

            .title-l {
                font-size: 24px;
                color: #000000;
                font-weight: bold;
                padding: 10px 0 30px 0;
            }

            .title-s {
                color: #7D8087;
                padding-bottom: 70px;
            }
            .error-tip{
              font-size: 12px;
              color: #f56c6c;
              position: absolute;
              left: 30px;
              margin-top: 4px;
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

            .el-link, .setting {
                color: #b5c5ff;
                font-size: 14px;
                margin: 0 3px;

                &:hover {
                    color: #b5c5ff;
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
                background-color: #4971ff;
                border: 1px solid #4971ff;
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
}
</style>
