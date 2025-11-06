<template>
  <el-dialog
    class="dialog-common"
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
      <div class="dialog-btns">
        <el-button type="primary" @click="submitForm" v-if="showConfirm">{{
          confirmText
        }}</el-button>
        <el-button @click="handleCancel" v-if="showCancel">{{
          cancelText
        }}</el-button>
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
