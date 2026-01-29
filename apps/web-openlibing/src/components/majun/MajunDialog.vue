<template>
  <div>
    <el-dialog
      @close="close"
      :width="width"
      v-model="visibleComputed"
      :append-to-body="appendToBody"
      class="majun-dialog-component-unscoped dialog-common"
    >
      <template #header>
        <div class="majun-dialog-header">
          <span class="el-dialog__title">{{ title }}</span>
          <div class="majun-dialog-header-extra">
            <slot name="header-extra"></slot>
          </div>
        </div>
      </template>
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
  &.el-dialog {
    border-radius: 8px;
  }
  .el-dialog__header {
    display: flex;
    align-items: center;
    border-bottom: 1px solid #f1f1f1;
    padding: 8px 20px 8px 4px;
    .el-dialog__title {
      font-size: 18px;
      font-weight: bold;
    }
    .majun-dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex: 1;
    }
  }
  .el-dialog__body {
    padding: 16px 8px 0 4px;
    .dialog-footer {
      text-align: center;
      margin-top: 20px;
    }
  }
  .el-select {
    width: 100%;
  }
}
</style>
