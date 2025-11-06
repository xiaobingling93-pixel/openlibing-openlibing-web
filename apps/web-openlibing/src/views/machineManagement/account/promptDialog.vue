<template>
  <div class="promptDialog cl-dialog">
    <el-dialog
      v-if="dialogVisible"
      title="机机账号密钥生成提示"
      v-model="dialogVisible"
      :show-close="false"
      :close-on-click-modal="false"
      custom-class="backendDialog"
      width="1000px"
    >
      <div class="prompt">
        <i class="iconfont icon-chenggong"></i>
        <div class="txt">机机账号密钥已生成</div>
      </div>
      <el-form
        :model="formInfor"
        ref="promptFormInfor"
        label-width="auto"
        label-position="left"
      >
        <el-form-item label="机机账号密钥" prop="secretKey">
          <el-input v-model="formInfor.secretKey" disabled></el-input>
        </el-form-item>
        <el-form-item label="机机账号ID" prop="accountId">
          <el-input v-model="formInfor.accountId" disabled></el-input>
        </el-form-item>
      </el-form>
      <div class="tipTxt">
        本页面关闭后，平台将不再显示机机账号密钥，请妥善保存。
      </div>
      <el-checkbox v-model="checked">
        我已经了解机机账号密钥不再明文显示在平台上，并且已经复制保存好该密钥。
      </el-checkbox>
      <div class="dialogBtns">
        <el-button
          type="primary"
          @click="handleCloseDialog"
          :disabled="!checked"
          >确认并关闭</el-button
        >
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'promptDialog',
  data() {
    return {
      dialogVisible: false,
      formInfor: {
        secretKey: '',
        accountId: '',
      },
      checked: false,
    };
  },
  components: {},
  methods: {
    openDialog(info) {
      this.formInfor = { ...info };
      this.dialogVisible = true;
    },
    handleCloseDialog() {
      this.formInfo = {
        secretKey: '',
        accountId: '',
      };
      this.dialogVisible = false;
      this.checked = false;
      this.$emit('refresh');
    },
  },
};
</script>

<style lang="less" scoped>
.promptDialog {
  .prompt {
    text-align: center;
    margin-bottom: 20px;
    .iconfont {
      font-size: 60px;
      color: #41cf79;
    }
    .txt {
      font-size: 18px;
      font-weight: bold;
      color: #000000;
    }
  }
  .tipTxt {
    border: 1px solid #f3092f;
    color: #f3092f;
    background-color: rgba(240, 96, 119, 0.1);
    padding: 10px 20px;
    font-size: 14px;
    border-radius: 4px;
    margin: 20px 0;
    line-height: 24px;
  }
  /deep/.el-checkbox__label {
    color: #000000;
  }
}
</style>
