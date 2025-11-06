<template>
  <div>
    <el-dialog
      :title="title"
      @close="close"
      :width="width"
      v-model="visibleComputed"
      :append-to-body="appendToBody"
      class="majun-dialog-component-unscoped"
    >
      <slot></slot>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'MajunDialog',
  props: {
    title: {
      type: String,
    },
    visible: {
      type: Boolean,
      default: false,
    },
    width: {
      type: String,
    },
    appendToBody: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    visibleComputed: {
      get() {
        return !!this?.visible;
      },
      set(newValue) {
        this.$emit('update:visible', newValue);
      },
    },
  },
  methods: {
    close() {
      this.$emit('close');
    },
  },
};
</script>

<style lang="less">
.majun-dialog-component-unscoped {
  .el-dialog {
    border-radius: 8px;
    .el-dialog__header {
      border-bottom: 2px solid #f1f1f1;
      padding: 16px !important;
      .el-dialog__title {
        font-size: 18px;
        font-weight: bold;
      }
    }
    .el-dialog__body {
      padding: 16px 24px 24px;
      .dialog-footer {
        text-align: center;
        margin-top: 20px;
      }
    }
    .el-select {
      width: 100%;
    }
  }
}
</style>
