<template>
  <div>
    <el-dialog
      v-model="showVerificationDialog"
      title="请完成安全验证"
      width="400"
      align-center
      @open="getImageData"
      @close="closeDialog"
    >
      <div class="verify-img">
        <img :src="verifyImageData?.image" />
      </div>
      <el-form ref="formRef" :model="ruleForm" :rules="rules" label-width="auto" @submit.prevent>
        <el-form-item label="验证字符" prop="code">
          <el-input v-model="ruleForm.code" class="code-input" />
          <el-button text @click="getImageData">换一个</el-button>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="btn-wrap">
          <el-button @click="closeDialog">取消</el-button>
          <el-button type="primary" @click="confirmVerify"> 确认 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, reactive, onBeforeMount, computed } from 'vue';
import { getHumanMachineImageAxios, verifyHumanMachineAxios } from '@/api/api';

const emits = defineEmits(['verifySuccess']);
const showVerificationDialog = defineModel(false);
const formRef = ref(null);
const ruleForm = ref({
  code: '',
});
const rules = ref({
  code: [{ required: true, message: '请输入图片中的字符', trigger: 'change' }],
});
const verifyImageData = ref({});

const closeDialog = () => {
  showVerificationDialog.value = false;
  formRef.value?.resetFields();
};

const confirmVerify = () => {
  if (!formRef.value) return;
  formRef.value.validate((valid, fields) => {
    if (valid) {
      verifyHumanMachineAxios({
        params: {
          captchaId: verifyImageData.value?.captchaId,
          userInput: ruleForm.value.code,
        },
      }).then(res => {
        if (res.code === 200) {
          emits('verifySuccess', res?.data);
          closeDialog();
        }
      });
    }
  });
};

const getImageData = () => {
  getHumanMachineImageAxios().then(res => {
    if (res.code === 200) {
      verifyImageData.value = res?.data || {};
    }
  });
};
</script>

<style lang="less" scoped>
.code-input {
  width: 70%;
  margin-right: 10px;
}

.verify-img {
  margin-bottom: 20px;
  display: flex;
  justify-content: center;

  img {
    width: 250px;
  }
}

.btn-wrap {
  display: flex;
  justify-content: center;
}
</style>
