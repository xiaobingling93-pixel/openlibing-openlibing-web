<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  getUserEmail,
  getEmailCode,
  updateEmail,
  unbindEmail,
  getUserInfoAxios,
} from '@/api/api';
import { Edit, CloseBold, Message, Paperclip } from '@element-plus/icons-vue';

const route = useRoute();
const router = useRouter();

const codeText = ref('发送验证码');
const email = ref(''); // 绑定的email
const emailForm = ref({
  email: '',
  code: '',
});
const emailFormRef = ref(null);
const showConfirm = ref(false); // 修改邮箱弹窗显示
const codeButtonDisabled = computed(
  () => codeText.value !== '发送验证码' || !emailForm.value.email || !!emailError.value,
);
let time = 60;
let codeTimer = null;
const emailError = ref('');
const rules = {
  email: [
    {
      required: true,
      message: '请输入邮箱',
      trigger: 'blur'
    },
    {
      validator: (rule, value, callback) => {
        emailError.value = ''
        const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!value || !emailPattern.test(value)) {
          emailError.value = '请输入有效的邮箱'
          return callback(new Error('请输入有效的邮箱'));
        }
        const emailDomain = value.split('@')[1];
        if(emailDomain.includes('gmail.com')) {
          emailError.value = '暂不支持谷歌邮箱'
          return callback(new Error('暂不支持谷歌邮箱'));
        }
        if(emailDomain.includes('noreply.gitcode.com')) {
          emailError.value = 'GitCode自动生成邮箱不支持接收邮件'
          return callback(new Error('GitCode自动生成邮箱不支持接收邮件'));
        }
        callback();
      },
      trigger: 'blur',
    }
  ]
};

async function getEmail() {
  const res = await getUserEmail();

  email.value = res?.data;
}

async function confirmEmail() {
  await emailFormRef.value.validate();

  await updateEmail({
    params: {
      verificationCode: emailForm.value.code,
    },
  });

  emailForm.value.email = '';
  emailForm.value.code = '';
  showConfirm.value = false;

  getEmail();
  window.location.reload();
}

async function unbindCurrentEmail() {
  await unbindEmail();

  window.location.reload();
}

function beginTimer() {
  getEmailCode({
    data: {
      email: emailForm.value.email,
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

getEmail();

const userInfo = ref({});
const userFormItems = ref([
  { label: '账号标识', prop: 'userId' },
  { label: '绑定平台', prop: 'accountPlatform' },
  { label: '用户ID', prop: 'accountId' },
  { label: '用户名', prop: 'accountName' },
  { label: '用户登录名', prop: 'accountLogin' },
  { label: '上次登录时间', prop: 'lastLoginTime' },
  { label: '上次登录IP', prop: 'lastLoginIp' },
  { label: '上次登录平台', prop: 'lastLoginPlatform' },
  { label: '绑定邮箱', prop: 'bindEmail' },
]);

function getUserInfo() {
  getUserInfoAxios().then((res) => {
    if (res.data) {
      userInfo.value = {
        ...res.data?.currentUserInfo,
        ...res.data?.openLiBingUserInfo,
      };
    } else {
      userInfo.value = {};
    }
  });
}

getUserInfo();

const showUnbindEmailDialog = ref(false);

function handleShowUnbindEmailDialog() {
  showUnbindEmailDialog.value = true;
}

function confirmUnbind() {
  unbindCurrentEmail();
}

function handleDialogCancel() {
  showUnbindEmailDialog.value = false;
}

watch(
  () => route.query?.showBind,
  (nv) => {
    if (nv) {
      showConfirm.value = true;
      router.replace({ name: 'accountSetting' });
    }
  },
  { immediate: true },
);
</script>

<template>
  <div class="basicInfor-container">
    <div class="ow-container">
      <div class="title">基本信息</div>
      <div class="content">
        <el-descriptions column="1" :border="true">
          <template v-for="(item, itemIndex) in userFormItems" :key="itemIndex">
            <el-descriptions-item
              :label="item.label"
              label-class-name="column"
              v-if="item.prop === 'bindEmail'"
            >
              <div class="email-c">
                <div class="e-t">{{ email || '--' }}</div>
                <div class="e-c">
                  <el-link
                    @click="showConfirm = true"
                    style="margin-right: 16px"
                    :underline="false"
                    type="primary"
                  >
                    <el-icon style="margin-right: 3px"><Edit /></el-icon>
                    绑定/变更
                  </el-link>
                  <el-link
                    :disabled="!email"
                    :underline="false"
                    type="danger"
                    @click="handleShowUnbindEmailDialog"
                  >
                    <el-icon style="margin-right: 3px"><CloseBold /></el-icon>
                    解除绑定
                  </el-link>
                </div>
              </div>
            </el-descriptions-item>
            <el-descriptions-item :label="item.label" label-class-name="column" v-else>
              {{ userInfo[item.prop] }}
            </el-descriptions-item>
          </template>
        </el-descriptions>
      </div>
      <el-dialog v-model="showConfirm" title="绑定/变更邮箱" width="374">
        <el-form :model="emailForm" :rules="rules" ref="emailFormRef">
          <div style="padding-top: 10px">
            <el-form-item required prop="email">
              <el-input
                size="large"
                v-model="emailForm.email"
                style="width: 342px"
                placeholder="请输入邮箱"
                :prefix-icon="Message"
              />
              <!-- <template #error>
                <span style="color: red; font-size: 12px">请输入邮箱</span>
              </template> -->
            </el-form-item>
          </div>
          <div>
            <el-form-item required prop="code">
              <el-input
                size="large"
                v-model="emailForm.code"
                style="width: 232px; padding-right: 20px"
                placeholder="请输入验证码"
                :prefix-icon="Paperclip"
              />
              <template #error>
                <span style="color: red; font-size: 12px">请输入验证码</span>
              </template>

              <el-button
                type="primary"
                :disabled="codeButtonDisabled"
                plain
                style="width: 110px"
                @click="beginTimer"
                size="large"
                >{{ codeText }}</el-button
              >
            </el-form-item>
          </div>
        </el-form>
        <template #footer>
          <div style="text-align: center">
            <el-button type="primary" @click="confirmEmail"> 确定 </el-button>
            <el-button @click="showConfirm = false">取消</el-button>
          </div>
        </template>
      </el-dialog>
      <el-dialog
        v-model="showUnbindEmailDialog"
        v-if="showUnbindEmailDialog"
        title="解除绑定"
        width="450px"
        class="accountSecurityDialog"
        :close-on-click-modal="false"
        @close="showUnbindEmailDialog = false"
      >
        <div class="deletePart">
          <div class="img">
            <img src="@/assets/images/release/tip.png" alt="" />
            <span class="txt">是否确定解除绑定邮箱？</span>
          </div>
          <div class="tips">解除绑定邮箱 ，确定后将退出登录！</div>
        </div>
        <div class="dialogBtns">
          <el-button type="primary" @click="confirmUnbind">确定</el-button>
          <el-button type="" class="cancel" @click="handleDialogCancel"
            >取消</el-button
          >
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.email-c {
  display: flex;

  .e-t {
    border-right: 1px solid #ccc;
    padding-right: 20px;
  }

  .e-c {
    display: flex;
    padding-left: 20px;
  }
}

.basicInfor-container {
  padding: 20px;
  height: 100%;
  .ow-container {
    background-color: #ffffff;
    padding: 20px;
    height: 100%;
    overflow: auto;
  }
  .title {
    font-size: 16px;
    color: #191919;
    font-weight: 500;
    margin-bottom: 12px;
  }
  .content {
    margin-top: 12px;
    .btn {
      padding-left: 100px;
    }
    :deep(.column) {
      background-color: #f4f6fa;
    }
  }
}

:deep .el-descriptions__label {
  width: 150px;
}

.el-dialog.accountSecurityDialog {
  display: flex;
  display: -ms-flex;
  flex-direction: column;
  -ms-flex-direction: column;
  margin: 0 !important;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  border-radius: 15px;
  max-height: calc(100% - 30px);
  overflow: auto;

  .el-dialog__header {
    .el-dialog__title {
      font-size: 18px;
      font-weight: bold;
      color: #191a36;
    }

    .el-dialog__headerbtn {
      font-size: 16px;
    }
  }

  .el-dialog__body {
    padding: 27px 20px 0 20px;
    height: calc(100% - 54px);
    overflow: auto;

    .dialogBtns {
      padding-top: 40px;
      padding-bottom: 20px;
      text-align: center;

      .el-button {
        padding: 12px 19px;
        border-radius: 4px;

        &.cancel {
          margin-left: 12px;
          color: #000;
        }
      }
    }

    .deletePart {
      margin-top: 10px;

      .img {
        height: 40px;
        display: flex;
        justify-content: center;
        align-items: center;

        img {
          width: 35px;
          height: 40px;
        }

        .txt {
          font-size: 16px;
          color: #000000;
          margin-left: 16px;
        }
      }

      .tips {
        text-align: center;
        color: #999999;
        font-size: 14px;
        margin-top: 16px;
        line-height: 26px;

        .link {
          color: #4971ff;
          cursor: pointer;
        }
      }

      .input {
        margin-top: 15px;

        .el-input__inner {
          height: 36px;

          &::placeholder {
            color: #cfd5e3;
            font-size: 14px;
          }
        }

        .deleteTip {
          padding-top: 8px;
          padding-left: 15px;
          color: #ff1425;
        }
      }

      .delete-wrap {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .sent-btn {
          margin-right: 10px;
        }
      }
    }
  }
}
</style>
