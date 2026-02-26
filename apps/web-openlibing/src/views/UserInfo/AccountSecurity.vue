<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  cancelSigningUserInfo,
  sendDeleteAccountCodeAxios,
  deleteAccountAxios,
  exportUserInfo,
  goLogout,
} from '@/api/api';
import { useRoute, useRouter } from 'vue-router';
import { exportFile } from '@/utils/until.js';
const router = useRouter();
const showDialog = ref(false);
const deleteMsg = ref('');
const showTip = ref(false);
const dialogType = ref('');

function jump(url: String) {
  window.open(`${location.origin}/policy?activeName=${url}`);
}
// 确认取消签署
const confirmCancelSigning = async () => {
  try {
    const res = await cancelSigningUserInfo({ params: { status: true } });
    if (res.code === 200) {
      // 取消签署成功后退出登录清空个人信息返回登录页
      logout();
    } else {
      ElMessage.error(res.message);
    }
  } catch (error) {
    ElMessage.error(error.message);
  }
};

// 打开对话框
const openDialog = (type) => {
  showDialog.value = true;
  dialogType.value = type;
};

// 确认操作
const confirm = () => {
  if (dialogType.value === 'delete') {
    confirmDelete();
  } else {
    handleInput();
    if (showTip.value) {
      return;
    }
    confirmCancelSigning();
  }
};

const sendDeleteAccountCode = async () => {
  sendDeleteAccountCodeAxios().then((res) => {
    if (res.code === 200) {
      ElMessage.success('验证码发送成功');
    }
  });
};

// 确认删除
const confirmDelete = async () => {
  if (!deleteMsg.value) {
    ElMessage.error('请输入邮箱验证码');
    return;
  }
  const res = await deleteAccountAxios({
    params: {
      verificationCode: deleteMsg.value,
    },
  });
  if (res.code === 200) {
    // 删除账号成功后退出登录清空个人信息返回登录页
    logout();
  }
};

// 处理对话框取消
const handleDialogCancel = () => {
  showDialog.value = false;
  deleteMsg.value = '';
  showTip.value = false;
};

// 处理输入
const handleInput = () => {
  showTip.value =
    deleteMsg.value && deleteMsg.value === 'delete' ? false : true;
};

// 退出登录的函数
const logout = async () => {
  await goLogout();
  location.replace('/');
};

function handleExport() {
  ElMessageBox.confirm('是否确定导出个人信息？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      exportUserInfo({
        responseType: 'blob',
      }).then((res) => {
        if (res.size > 0) {
          exportFile(res, '个人信息.csv');
        } else {
          ElMessage.error('导出个人信息失败');
        }
      });
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消',
      });
    });
}
</script>

<template>
  <div class="accountSecurity-container">
    <div class="ow-container">
      <div class="content">
        <div class="item">
          <div class="title">导出信息</div>
          <div class="tip">导出个人账号信息</div>
          <div class="btns">
            <el-button type="primary" plain @click="handleExport">
              导出信息
            </el-button>
          </div>
        </div>
        <div class="item">
          <div class="title">账号签署</div>
          <div class="tip">
            您已签署
            <span class="link" @click="jump('policyStatement')">{{
              $t('userCenter.cancelSigningTip2')
            }}</span>
          </div>
          <div class="btns">
            <el-button type="danger" plain @click="openDialog('cancelSigning')">
              {{ $t('userCenter.cancelSigning') }}
            </el-button>
          </div>
        </div>
        <div class="item">
          <div class="title">注销账号</div>
          <div class="tip">
            {{ $t('userCenter.deleteAccountTip') }}
          </div>
          <div class="btns">
            <el-button type="danger" plain @click="openDialog('delete')">
              {{ $t('userCenter.deleteAccount') }}
            </el-button>
          </div>
        </div>
      </div>
      <el-dialog
        v-model="showDialog"
        v-if="showDialog"
        :title="
          dialogType === 'delete'
            ? $t('userCenter.deleteAccount')
            : $t('userCenter.cancelSigning')
        "
        width="450px"
        class="accountSecurityDialog"
        :close-on-click-modal="false"
        @close="showDialog = false"
      >
        <div class="deletePart">
          <div class="img">
            <img src="@/assets/images/release/tip.png" alt="" />
            <span class="txt">
              {{
                dialogType === 'delete'
                  ? $t('platformRelease.deleteConfirm')
                  : $t('userCenter.cancelSigningTip')
              }}
            </span>
          </div>
          <div class="tips" v-if="dialogType === 'delete'">
            {{ $t('userCenter.deleteAccountPrompt') }}
          </div>
          <div class="tips" v-else>
            {{ $t('userCenter.cancelSigningTip1') }}
            <span class="link" @click="jump('policyStatement')">{{
              $t('userCenter.cancelSigningTip2')
            }}</span>
            {{ $t('userCenter.cancelSigningTip5') }}
          </div>
          <div class="input delete-wrap" v-if="dialogType === 'delete'">
            <el-button
              class="sent-btn"
              type="primary"
              @click="sendDeleteAccountCode"
              >发送验证码</el-button
            >
            <el-input
              v-model="deleteMsg"
              placeholder="请输入邮箱验证码进行验证"
            ></el-input>
          </div>
          <div class="input" v-else>
            <el-input
              v-model="deleteMsg"
              :placeholder="$t('userCenter.plzVerfication')"
              @blur="handleInput"
            ></el-input>
            <div class="deleteTip" v-if="showTip">
              {{ $t('userCenter.plzEnterDelete') }}
            </div>
          </div>
        </div>
        <div class="dialogBtns">
          <el-button type="primary" @click="confirm">{{
            $t('platformRelease.confirm')
          }}</el-button>
          <el-button type="" class="cancel" @click="handleDialogCancel">{{
            $t('platformRelease.cancel')
          }}</el-button>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<style lang="less" scoped>
.accountSecurity-container {
  padding: 20px;
  height: 100%;
  .ow-container {
    background-color: #ffffff;
    padding: 20px;
    height: 100%;
    overflow: auto;
  }

  .content {
    .item {
      margin-bottom: 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;

      .title {
        font-size: 16px;
        color: #191919;
        font-weight: 500;
      }

      .tip {
        font-size: 14px;
        color: #83858b;
        .link {
          cursor: pointer;
          color: #4971ff;
        }
      }
    }
  }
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
