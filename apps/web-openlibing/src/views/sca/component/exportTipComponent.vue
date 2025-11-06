<template>
  <div class="label-text-content">
    <el-dialog
      title="提示"
      v-model="dialogVisible"
      width="376px"
      :before-close="handleClose"
    >
      <div
        v-show="activeParams.type === 'queryExportRecord'"
        class="dialog-main"
      >
        <div class="warn-title">Excel导出提交成功</div>
        <div>系统正在处理，请耐心等待</div>
        <div>
          稍后可到“<span class="label-link" @click="jumpToQueryRec"
            >导出查询</span
          >“查看导出结果。
        </div>
      </div>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleClose">我知道了</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: 'ExportTipComponent',
  props: {
    activeParams: {
      type: Object,
      require: true,
      default: () => {
        return {};
      },
    },
    status: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      dialogVisible: true,
    };
  },
  methods: {
    handleClose() {
      this.$emit('update:status', false);
      this.dialogVisible = false;
    },
    jumpToQueryRec() {
      this.handleClose();
      this.$router.push({ name: 'queryExportRecord' });
    },
  },
};
</script>

<style lang="less">
.label-text-content {
  .el-dialog {
    border-radius: 8px;
    .el-dialog__header {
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
      }
    }
    .el-select {
      width: 100%;
    }
  }
}
</style>

<style lang="less" scoped>
.label-text-content {
  .label-link {
    text-decoration: underline;
    color: #4971ff;
    font-weight: 700;
    cursor: pointer;
  }
  .dialog-main {
    text-align: center;
    > div {
      margin-bottom: 10px;
      color: #999;
    }
    .warn-title {
      margin-bottom: 35px;
      font-size: 18px;
      font-weight: bold;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #000;
      .warn-icon {
        font-size: 32px;
        margin-right: 10px;
      }
    }
  }
  .dialog-footer {
    margin-top: 60px;
  }
}
</style>
