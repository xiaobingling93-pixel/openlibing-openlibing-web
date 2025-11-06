<template>
  <div class="my-dialog">
    <el-dialog
      :title="title"
      :visible.sync="showDialog"
      :width="width"
      :close-on-click-modal="closeOnClickModal"
      :before-close="handleCloseDialog"
    >
      <div>
        <slot></slot>
      </div>
      <span slot="footer" v-if="showCancel || showConfirm">
        <el-button
          type="primary"
          @click="submitForm"
          v-if="showConfirm"
          size="small"
          >{{ confirmText }}</el-button
        >
        <el-button @click="handleCancel" v-if="showCancel" size="small">{{
          cancelText
        }}</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: 'MyDialog',
  props: {
    showDialog: {
      type: Boolean,
      required: true,
    },
    closeOnClickModal: {
      type: Boolean,
      default: true,
    },
    showConfirm: {
      type: Boolean,
      default: true,
    },
    title: {
      type: String,
      default: '无标题',
    },
    confirmText: {
      type: String,
      default: '确定',
    },
    cancelText: {
      type: String,
      default: '关闭',
    },
    showCancel: {
      type: Boolean,
      default: true,
    },
    width: {
      type: String,
      default: '50%',
    },
  },
  methods: {
    handleCancel() {
      this.$emit('cancelClick');
    },
    handleCloseDialog() {
      this.$emit('close');
    },
    submitForm() {
      this.$emit('confirmClick');
    },
  },
};
</script>
<style lang="less">
.my-dialog .el-dialog {
  // height: 100%;
  display: flex;
  display: -ms-flex; /* 兼容IE */
  flex-direction: column;
  -ms-flex-direction: column; /* 兼容IE */
  margin: 0 !important;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  // max-height:calc(100% - 30px);
  max-width: calc(100% - 30px);
  border-radius: 15px;
  .el-dialog__header {
    padding: 20px;
    border-bottom: 1px solid #dededf;
    .el-dialog__title {
      font-size: 16px;
      font-weight: bold;
      color: #191a36;
    }
    .el-dialog__headerbtn .el-dialog__close {
      font-size: 16px;
      font-weight: bold;
      color: #333333;
    }
  }
  .el-dialog__body {
    padding: 27px 20px 27px 20px;
    height: auto;
    max-height: 85vh;
    overflow: auto;
  }

  .el-dialog__wrapper {
    background-color: rgba(51, 71, 98, 0.5);
  }
}
</style>
