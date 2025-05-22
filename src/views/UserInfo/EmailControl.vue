<script setup lang="ts">
import { ref, computed } from 'vue';
import { getUserEmail, getEmailCode, updateEmail, unbindEmail, getUserInfoAxios } from '@/api/api';
import { Edit, CloseBold, Message, Paperclip } from '@element-plus/icons-vue';

const codeText = ref('发送验证码');
const email = ref(''); // 绑定的email
const emailForm = ref({
  email: '',
  code: '',
});
const emailFormRef = ref(null);
const showConfirm = ref(false); // 修改邮箱弹窗显示
const codeButtonDisabled = computed(
  () => codeText.value !== '发送验证码' || !emailForm.value.email,
);
let time = 60;
let codeTimer = null;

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
  getUserInfoAxios().then(res => {
    if (res.data) {
      userInfo.value = { ...res.data?.currentUserInfo, ...res.data?.openLiBingUserInfo };
    } else {
      userInfo.value = {};
    }
  });
}

getUserInfo();
</script>

<template>
  <div class="basicInfor-container">
    <div class="title">基本信息</div>
    <div class="content">
      <el-descriptions column="1" :border="true">
        <template v-for="(item, itemIndex) in userFormItems" :key="itemIndex">
          <el-descriptions-item :label="item.label" v-if="item.prop === 'bindEmail'">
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
                  修改
                </el-link>
                <el-popconfirm width="200" @confirm="unbindCurrentEmail" title="确定要解除绑定吗?">
                  <template #reference>
                    <el-link :underline="false" type="danger">
                      <el-icon style="margin-right: 3px"><CloseBold /></el-icon>
                      解除绑定
                    </el-link>
                  </template>
                </el-popconfirm>
              </div>
            </div>
          </el-descriptions-item>
          <el-descriptions-item :label="item.label" v-else>{{
            userInfo[item.prop]
          }}</el-descriptions-item>
        </template>
      </el-descriptions>
    </div>
  </div>
  <el-dialog v-model="showConfirm" title="修改邮箱" width="374">
    <el-form :model="emailForm" ref="emailFormRef">
      <div style="padding-top: 10px">
        <el-form-item required prop="email">
          <el-input
            size="large"
            v-model="emailForm.email"
            style="width: 342px"
            placeholder="请输入邮箱"
            :prefix-icon="Message"
          />
          <template #error>
            <span style="color: red; font-size: 12px">请输入邮箱</span>
          </template>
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
        <el-button @click="showConfirm = false">取消</el-button>
        <el-button type="primary" @click="confirmEmail"> 确定 </el-button>
      </div>
    </template>
  </el-dialog>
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
  padding: 20px 25px;
  .title {
    font-size: 16px;
    color: #020202;
    font-weight: 500;
    border-bottom: 1px solid #e6e9f2;
    padding-bottom: 15px;
  }
  .content {
    margin-top: 20px;
    .btn {
      padding-left: 100px;
    }
  }
}

:deep .el-descriptions__label {
  width: 150px;
}
</style>
