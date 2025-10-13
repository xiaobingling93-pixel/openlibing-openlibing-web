<template>
  <el-dialog
    class="my-dialog-unscoped"
    :title="title"
    v-model="showDialogComputed"
    :width="width"
    :close-on-click-modal="closeOnClickModal"
    :before-close="handleCloseDialog"
  >
    <div>
      <slot></slot>
    </div>
    <template #footer v-if="showCancel || showConfirm">
      <div style="text-align: center">
        <el-button type="primary" @click="submitForm" v-if="showConfirm">{{
          confirmText
        }}</el-button>
        <el-button @click="handleCancel" v-if="showCancel">{{ cancelText }}</el-button>
      </div>
    </template>
  </el-dialog>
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
  computed: {
    showDialogComputed: {
      get() {
        return !!this?.showDialog;
      },
      set(newValue) {
        this.$emit('update:showDialog', newValue);
      },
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
.my-dialog-unscoped {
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
    padding: 10px 20px 20px 20px;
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
  .dialog-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
    .dialog-title {
      font-size: 14px;
      color: #191a35;
    }
    .btns {
      display: flex;
      align-items: center;
      .el-button {
        padding: 10px 14px;
        border-radius: 4px;
      }
    }
  }
}
</style>
