<template>
  <div class="copy-text">
    <el-tooltip manual placement="right" content="复制成功" v-model="visible">
      <i class="icon el-icon-document-copy" @click="copy"></i>
    </el-tooltip>
  </div>
</template>

<script>
export default {
  name: 'CopyText',
  props: {
    text: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      visible: false,
      timer: null,
    };
  },
  methods: {
    copy() {
      let domUrl = document.createElement('input');
      domUrl.value = this.text;
      domUrl.id = 'creatDom';
      document.body.appendChild(domUrl);
      domUrl.select(); // 选择对象
      document.execCommand('Copy'); // 执行浏览器复制命令
      let creatDom = document.getElementById('creatDom');
      creatDom.parentNode.removeChild(creatDom);
      this.visible = true;
      if (this.timer) return;
      this.timer = setTimeout(() => {
        this.visible = false;
        clearTimeout(this.timer);
        this.timer = null;
      }, 1000);
    },
  },
};
</script>

<style lang="less" scoped>
.copy-text {
  display: inline-block;
  cursor: pointer;
  .icon {
    &:hover {
      color: #4971ff;
    }
  }
}
</style>
