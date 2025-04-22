<script setup lang="ts">
import { ref, computed } from 'vue';
import { getUserEmail, getEmailCode, updateEmail, unbindEmail } from '@/api/api';
import {
    Edit,
    CloseBold,
    Message,
    Paperclip
} from '@element-plus/icons-vue';

const codeText = ref('发送验证码');
const email = ref('');
const emailForm = ref({
    email: '',
    code: ''
});
const emailFormRef = ref(null);
const showConfirm = ref(false);
const codeButtonDisabled = computed(() => codeText.value !== '发送验证码' || !emailForm.value.email);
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
            verificationCode: emailForm.value.code
        }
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
            email: emailForm.value.email
        }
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
</script>

<template>
    <div class="email-bind">
        <div class="email-c">
            <div class="e-t">{{ email || '--'}}</div>
            <div class="e-c">
                <el-link @click="showConfirm = true" style="margin-right: 16px" :underline="false" type="primary">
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

        <el-dialog v-model="showConfirm" title="修改邮箱" width="374">
            <el-form :model="emailForm" ref="emailFormRef">
                <div style="padding-top: 10px">
                    <el-form-item required prop="email">
                        <el-input size="large" v-model="emailForm.email" style="width: 342px;" placeholder="请输入邮箱"
                                  :prefix-icon="Message" />
                        <template #error>
                            <span style="color: red; font-size: 12px">请输入邮箱</span>
                        </template>
                    </el-form-item>
                </div>
                <div>
                    <el-form-item required prop="code">
                        <el-input size="large" v-model="emailForm.code" style="width: 232px; padding-right: 20px"
                                  placeholder="请输入验证码" :prefix-icon="Paperclip" />
                        <template #error>
                            <span style="color: red; font-size: 12px">请输入验证码</span>
                        </template>

                        <el-button type="primary" :disabled="codeButtonDisabled" plain style="width: 110px"
                                   @click="beginTimer" size="large">{{ codeText }}</el-button>
                    </el-form-item>
                </div>
            </el-form>
            <template #footer>
                <div style="text-align: center;">
                    <el-button @click="showConfirm = false">取消</el-button>
                    <el-button type="primary" @click="confirmEmail">
                        确定
                    </el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>

<style lang="scss" scoped>
.email-bind {
    padding: 32px;

    .email-c {
        display: flex;
        border-radius: 6px;
        padding: 12px;
        border: 1px solid #eee;

        .e-t {
            border-right: 1px solid #ccc;
            padding-right: 20px;
        }

        .e-c {
            display: flex;
            padding-left: 20px;
        }
    }
}
</style>