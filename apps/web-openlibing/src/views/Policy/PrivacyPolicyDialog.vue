<template>
  <div class="privacyPolicyDialog-container">
    <el-dialog
      v-if="showDialog"
      v-model="showDialog"
      title="隐私声明"
      width="900px"
      class="privacyPolicyDialog"
      append-to-body
      :closeOnClickModal="false"
      @close="showDialog = false"
    >
      <div class="policyContent">
        <privacy-policy />
      </div>

      <div class="policyFooter">
        <div class="checkbox">
          <el-checkbox v-model="checked">
            <span class="txt">我已阅读并同意《隐私政策》</span>
          </el-checkbox>
        </div>
        <div class="footer-btns">
          <el-button type="primary" @click="confirm">确定</el-button>
          <el-button type="info" class="cancel" @click="cancel">取消</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>
<script setup>
import { ref, defineModel } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import PrivacyPolicy from './PrivacyPolicy.vue';
import { checkPrivacyPolicy } from '@/api/api.ts';
const checked = ref(false);
const showDialog = defineModel();
const router = useRouter();

function confirm() {
  if (!checked.value) {
    ElMessage.error('请阅读并同意openLiBing《隐私政策》');
    return;
  }
  checkPrivacyPolicy({ params: { status: true } }).then((res) => {
    if (res.code === 200) {
      location.replace('/?loginFlag=true');
    } else {
      ElMessage.error(res.message);
    }
  });
}
function cancel() {
  showDialog.value = false;
  checked.value = false;
}
</script>
<style lang="less">
.el-dialog.privacyPolicyDialog {
  border-radius: 8px;
  display: flex;
  display: -ms-flex;
  flex-direction: column;
  -ms-flex-direction: column;
  margin: 0 !important;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);

  .el-dialog__header {
    font-weight: bold;
    font-size: 16px;
    color: #191a36;
    border-bottom: 1px solid #dededf;
  }

  .el-dialog__body {
    padding: 10px 20px 20px;

    .policyContent {
      max-height: calc(100vh - 400px);
      overflow: auto;
      background-color: #efefef;
      padding: 20px 20px 0 20px;
    }

    .policyFooter {
      margin-top: 20px;

      .checkbox .el-checkbox {
        color: #000000;
      }

      .footer-btns {
        padding-top: 16px;
        text-align: center;

        .el-button {
          padding: 12px 19px;
          border-radius: 4px;
          font-size: 14px;

          &.cancel {
            margin-left: 12px;
            color: #000000;
            border-color: #cfd5e3;
            background-color: #ffffff;
          }
        }
      }
    }
  }
}
</style>
