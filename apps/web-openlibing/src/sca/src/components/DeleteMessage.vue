<template>
  <el-dialog
    v-if="dialogVisible"
    title="删除提示"
    v-model:visible="dialogVisible"
    :close-on-click-modal="false"
    width="380px"
    custom-class="dialog-screen-content"
  >
    <div class="main">
      <div class="img">
        <img src="@/sca/src/assets/system/tip.png" alt="" />
        <span class="txt">是否确认删除？</span>
      </div>
      <div class="tips">删除内容不可恢复，请谨慎删除哦~</div>
    </div>
    <div class="dialogBtns">
      <el-button type="primary" @click="confirm">确 定</el-button>
      <el-button @click="cancel">取 消</el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'DeleteMessage',

  components: {},
  props: {
    dialogVisible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {};
  },

  computed: {},

  mounted() {},

  methods: {
    confirm() {
      this.$emit('confirm');
    },
    cancel() {
      this.$emit('cancel');
    },
  },
};
</script>
<style lang="scss">
@import '../views/systemConfiguration/common.scss';
.dialog-screen-content.el-dialog {
  .main {
    margin-top: 10px;
    .img {
      height: 40px;
      display: flex;
      justify-content: center;
      align-items: center;
      img {
        width: 35px;
        height: 40px;
      }
      .txt {
        font-size: 16px;
        color: #000000;
        margin-left: 16px;
      }
    }
    .tips {
      text-align: center;
      color: #999999;
      font-size: 14px;
      margin-top: 24px;
    }
  }
}
</style>
