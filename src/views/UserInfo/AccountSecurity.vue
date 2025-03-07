<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { cancelSigningUserInfo, deleteUserInfo, exportUserInfo, goLogout } from '@/api/api';
import { useRoute, useRouter } from 'vue-router';
import { exportFile } from '@/utils/until.js'
const router = useRouter();
const showDialog = ref(false);
const deleteMsg = ref('');
const showTip = ref(false);
const dialogType = ref('');

function jump(url: String) {
    window.open(`${location.origin}/policy?activeName=${url}`)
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
    handleInput();
    if (showTip.value) {
        return;
    }
    if (dialogType.value === 'delete') {
        confirmDelete();
    } else {
        confirmCancelSigning();
    }
};

// 确认删除
const confirmDelete = async () => {
    try {
        const res = await deleteUserInfo();
        if (res.code === 200) {
            // 删除账号成功后退出登录清空个人信息返回登录页
            logout();
        } else {
            ElMessage.error(res.message);
        }
    } catch (error) {
        ElMessage.error(error.message);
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
    showTip.value = (deleteMsg.value && deleteMsg.value === 'delete') ? false : true;
};

// 退出登录的函数
const logout = async () => {
    await goLogout();
    location.replace('/')
};

function handleExport() {
  exportUserInfo({
    responseType: 'blob'
  }).then(res => {
    if(res.size > 0) {
      exportFile(res, '个人信息.csv')
    } else {
      ElMessage.error('导出个人信息失败')
    }
  })
}
</script>

<template>
    <div class="accountSecurity-container">
        <div class="content">
          <div class="card exportInfor">
            <div class="card-top">
              <div class="left-txt">
                <div class="txt1">导出信息</div>
                <div class="txt2">导出个人信息</div>
              </div>
              <div class="right-img">
                <img src="@/assets/images/home/userExport.png" alt="">
              </div>
            </div>
            <div class="card-btn">
              <el-button type="primary" @click="handleExport">导出信息</el-button>
            </div>
          </div>
            <div class="card cancelSigning">
                <div class="card-top">
                    <div class="left-txt">
                        <div class="txt1">{{ $t('userCenter.cancelSigning') }}</div>
                        <div class="txt2">
                            {{ $t('userCenter.cancelSigningTip1') }}
                            <span class="link" @click="jump('policyStatement')">{{ $t('userCenter.cancelSigningTip2')
                                }}</span>
                        </div>
                    </div>
                    <div class="right-img">
                        <img src="@/assets/images/home/userCancel.png" alt="">
                    </div>
                </div>
                <div class="card-btn">
                    <el-button type="primary" @click="openDialog('cancelSigning')">{{
                        $t('userCenter.cancelSigning') }}</el-button>
                </div>
            </div>
        </div>
        <el-dialog v-model="showDialog" v-if="showDialog"
            :title="dialogType === 'delete' ? $t('userCenter.deleteAccount') : $t('userCenter.cancelSigning')"
            width="320px" class="accountSecurityDialog" :close-on-click-modal="false" @close="showDialog = false">
            <div class="deletePart">
                <div class="img">
                    <img src="@/assets/images/release/tip.png" alt="" />
                    <span class="txt">
                        {{ dialogType === 'delete' ? $t('platformRelease.deleteConfirm') :
                            $t('userCenter.cancelSigningTip') }}
                    </span>
                </div>
                <div class="tips" v-if="dialogType === 'delete'">
                    {{ $t('userCenter.deleteAccountPrompt') }}
                </div>
                <div class="tips" v-else>
                    {{ $t('userCenter.cancelSigningTip1') }}
                    <span class="link" @click="jump('policyStatement')">{{ $t('userCenter.cancelSigningTip2')
                        }}</span>
                    {{ $t('userCenter.cancelSigningTip5') }}
                </div>
                <div class="input">
                    <el-input v-model="deleteMsg" :placeholder="$t('userCenter.plzVerfication')"
                        @blur="handleInput"></el-input>
                    <div class="deleteTip" v-if="showTip">{{ $t('userCenter.plzEnterDelete') }}</div>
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
</template>

<style lang="less" scoped>
.accountSecurity-container {
    padding: 20px 25px;

    .title {
        font-size: 16px;
        color: #020202;
        font-weight: 500;
        border-bottom: 1px solid #E6E9F2;
        padding-bottom: 15px;
    }

    .content {
        margin-top: 16px;

        .card {
            margin-bottom: 23px;

            .card-top {
                height: 80px;
                width: 580px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 0 40px 0 20px;
                border: 2px dashed transparent;
                margin-bottom: 16px;

                .txt1 {
                    font-size: 16px;
                    margin-bottom: 10px;
                }

                .txt2 {
                    font-size: 14px;
                    color: #83858B;
                }
            }

            .card-btn {
                .el-button {
                    padding: 12px 20px;
                }
            }

            &.exportInfor {
                .card-top {
                    background-color: #E7ECFF;
                    border-color: #B3C4FF;

                    .txt1 {
                        color: #4971FF;
                    }
                }
            }

            &.cancelSigning {
                .card-top {
                    background-color: #E7F6FF;
                    border-color: #B3E9FF;

                    .txt1 {
                        color: #4CCBFF;
                    }

                    .txt2 .link {
                        cursor: pointer;
                        color: #4971FF;
                    }
                }
            }

            &.deleteAccount {
                .card-top {
                    background-color: #FFF1E7;
                    border-color: #FFBCB3;

                    .txt1 {
                        color: #FF984C;
                    }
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
            ;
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
                    color: #4971FF;
                    cursor: pointer;
                }
            }

            .input {
                margin-top: 15px;

                .el-input__inner {
                    height: 36px;

                    &::placeholder {
                        color: #CFD5E3;
                        font-size: 14px;
                    }
                }

                .deleteTip {
                    padding-top: 8px;
                    padding-left: 15px;
                    color: #FF1425;
                }
            }
        }
    }
}
</style>