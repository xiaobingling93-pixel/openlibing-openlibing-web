<template>
  <div>
    <div :id="id"></div>
    <!-- <div class="max-text">
      <p v-if="maxLength" class="warnText">
        编辑内容不能超过{{maxLength}}个字!
      </p>
      <i v-else></i>
      <span class="wordNumber ">{{ TiLength }}/{{maxLength}}</span>
      </div> -->
  </div>
</template>
<script>
import WangEditor from 'wangeditor';
import { handleContent } from '@/majun/src/utils/until.js';
import { number } from 'echarts';

export default {
  name: 'WangEditor',
  props: {
    content: {
      type: String,
    },
    height: {
      type: Number,
      default: 300,
    },
    id: {
      type: String,
      default: 'wang-editor',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    maxLength: {
      type: number,
    },
  },
  data: function () {
    return {
      editor: '',
      editorData: '',
      TiLength: 0,
    };
  },
  methods: {
    wangEditorInit() {
      const editor = new WangEditor('#' + this.id);
      editor.config.uploadImgShowBase64 = true;
      editor.config.menus = [
        'head', // 标题
        'bold', // 粗体
        'fontSize', // 字号
        'italic', // 斜体
        'undeline', // 下划线
        'strikeThrough', // 删除线
        'foreColor', // 文字颜色
        'backColor', // 背景颜色
        'list', // 列表
        'justify', // 对齐方式
        'quote', // 引用
        'emoticon', // 表情
        'image', // 插入图片
        'table', // 表格
        'code', // 插入代码
        'undo', // 撤销
        'redo', // 重复
      ];
      // 创建编辑器
      editor.config.height = this.height;
      // 去掉上传网络图片功能
      editor.config.showLinkImg = false;
      // 引入 i18next 插件
      editor.create();
      this.editor = editor;
    },
    clear() {
      this.editor.txt.clear();
    },
    getEditorHtml() {
      return this.editor.txt.html();
    },
  },
  watch: {
    content: function (newVal) {
      const filterHtml = handleContent(newVal);
      this.editor.txt.html(filterHtml);
    },
  },
  mounted() {
    this.wangEditorInit();
    const filterHtml = handleContent(this.content);
    this.editor.txt.html(filterHtml);
    if (this.disabled) {
      this.editor.disable();
    }
    this.editor.config.onchange = (html) => {
      this.editorContent = html;
      this.TiLength = html.length;
    };
  },
  beforeDestroy() {
    this.editor && this.editor.destroy();
    this.editor = null;
  },
};
</script>
<style lang="less" scoped>
.max-text {
  display: flex;
  justify-content: space-between;
  .warnText {
    color: red;
  }
  .wordNumber {
    color: gray;
    font-weight: 400;
  }
}
</style>
<style lang="less">
#wang-editor {
  .w-e-menu {
    font-size: 12px;
  }
}
</style>
