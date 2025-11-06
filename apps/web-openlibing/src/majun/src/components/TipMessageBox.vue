<template>
  <el-dialog
    :title="titleName"
    :visible.sync="dialogVisible"
    :before-close="close"
    width="378px"
  >
    <div class="message-content">
      <img :src="imgIcon" alt="" v-if="imgIcon" />
      <span v-if="text">{{ text }}</span>
      <slot v-else></slot>
    </div>
    <div slot="footer" class="dialog-footer">
      <el-button @click="close">取 消</el-button>
      <el-button type="primary" @click="handleSubmit">确 定</el-button>
    </div>
  </el-dialog>
</template>

<script>
const icon = {
  danger: require('@/majun/src/assets/images/danger.png'),
};
export default {
  name: 'TipMessageBox',
  props: {
    dialogVisible: {
      type: Boolean,
      require: true,
      default: false,
    },
    titleName: {
      type: String,
      default: '删除',
    },
    type: {
      type: String,
      require: true,
      validator: function (value) {
        // 这个值必须匹配下列字符串中的一个
        return ['delete', 'warning', 'danger'].indexOf(value) !== -1;
      },
    },
    text: {
      type: String,
      default: '',
    },
    deleteKey: {
      type: String,
      require: true,
    },
  },
  data() {
    return {};
  },

  components: {},

  computed: {
    imgIcon() {
      return icon[this.type];
    },
  },

  mounted() {},

  methods: {
    handleSubmit() {
      this.$emit('submit', this.deleteKey);
      this.close();
    },
    close() {
      this.$emit('update:dialogVisible', false);
    },
  },
};
</script>
<style lang="less" scoped>
/deep/.el-dialog {
  border-radius: 16px;
  .dialog-footer {
    text-align: center;
  }
  .message-content {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    img {
      width: 32px;
      height: 32px;
      margin: 0 10px;
    }
  }
}
</style>
