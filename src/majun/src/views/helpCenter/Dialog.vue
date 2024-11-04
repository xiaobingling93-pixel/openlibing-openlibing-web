<template>
  <div class="mj-dialog">
    <el-dialog
      :title="title"
      :visible.sync="showDialog"
      :width="width"
      @close="handleCloseDialog"
      :top="top"
      custom-class="backendDialog"
    >
      <div>
        <slot></slot>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button
          type="primary"
          @click="submitForm"
          v-if="showConfirm"
          >{{ confirmText }}
        </el-button>
        <el-button
          class="cancel"
          @click="handleCancel"
          v-if="showCancel"
          >{{ cancelText }}</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>
<script>
export default {
  props: {
    showDialog: {
      type: Boolean,
      required: true
    },
    showConfirm: {
      type: Boolean,
      default: true
    },
    title: {
      type: String,
      default: '无标题'
    },
    confirmText: {
      type: String,
      default: '确定'
    },
    cancelText: {
      type: String,
      default: '取消'
    },
    showCancel: {
      type: Boolean,
      default: true
    },
    width: {
      type: String,
      default: '50%'
    },
    top: {
      type: String,
      default: '15vh'
    }
  },
  methods: {
    handleCancel () {
      this.$emit('cancelClick')
    },
    handleCloseDialog () {
      this.$emit('close')
    },
    submitForm () {
      this.$emit('confirmClick')
    }
  }
}
</script>
<style lang="less">
.mj-dialog {
  .el-dialog{
    display: flex;
    display: -ms-flex; /* 兼容IE */
    flex-direction: column;
    -ms-flex-direction: column; /* 兼容IE */
    margin: 0 !important;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    max-width: calc(100% - 30px);
    border-radius: 8px;
    .el-dialog__header {
      height: 60px;
      display: flex;
      align-items: center;
      padding: 0 24px;
      border-bottom: 1px solid #DEDEDF;
      .el-dialog__title {
        font-size: 16px;
        font-weight: bold;
        color: #191A36;
      }
      .el-dialog__headerbtn {
        font-size: 16px;
      }
    }
  }
  .el-dialog__footer {
    padding: 30px 0;
    text-align: center;
  }
  .el-dialog__body {
    padding: 18px 20px;
    max-height:calc(100vh - 80px);
    overflow: auto;
    .txt{
      font-size: 16px;
      font-weight: 500;
      color: #000000;
      margin-left: 15px;
    }
  }
  .dialog-footer {
    .el-button {
      padding: 12px 20px;
      border-radius: 4px;
      font-size: 14px;
      &.cancel {
        margin-left: 12px;
        color: #000000;
      }
    }
  }
}
</style>
