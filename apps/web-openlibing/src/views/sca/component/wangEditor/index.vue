<template>
  <div class="wangEditorContent">
    <div id="wangEditor" ref="editor" />
  </div>
</template>

<script>
import Cookies from 'js-cookie';
import WangEditor from 'wangeditor';
import { xssFilter } from '@/utils/until.js';

export default {
  name: 'Editor',
  props: {
    type: {
      type: String,
      default: '',
    },
    value: {
      type: String,
      default: '',
    },
    placeholder: {
      type: String,
      default: '',
    },
    target: {
      type: Object,
      default: () => ({}),

      // required: true
    },
    height: {
      type: Number || undefined,
      default: undefined,
    },
    minHeight: {
      type: Number || undefined,
      default: undefined,
    },
    menus: {
      type: Array,
      default: () => [
        'head', // 标题
        'bold', // 粗体
        'fontSize', // 字号
        'fontName', // 字体
        'italic', // 斜体
        'underline', // 下划线
        'strikeThrough', // 删除线
        'foreColor', // 文字颜色
        'backColor', // 背景颜色
        'link', // 插入链接
        'list', // 列表
        'justify', // 对齐方式
        'quote', // 引用
        // 'emoticon',  // 表情
        'image', // 插入图片
        'table', // 表格
        // 'video',  // 插入视频
        'code', // 插入代码
        'undo', // 撤销
        'redo', // 重复
      ],
    },
    fontNames: {
      type: Array,
      default: () => [
        // 自定义字体
        '宋体',
        '微软雅黑',
        'Arial',
        'Tahoma',
        'Verdana',
      ],
    },
    ableEdit: {
      type: Boolean,
      default: false,
    },
  },
  watch: {
    type: function () {
      if (this.value) {
        this.editor.txt.html(this.xssFilter(this.value));
      } else {
        const placeholderElement =
          this.$refs.editor.querySelector('.placeholder');
        placeholderElement.innerText =
          this.xssFilter(this.placeholder) || '请输入正文';
      }
    },
  },
  mounted() {
    this.creatEditor();
  },
  methods: {
    xssFilter,
    creatEditor: async function () {
      const editor = new WangEditor(this.$refs.editor);

      editor.config.menus = this.menus;

      editor.config.zIndex = 20; // 编辑区zIndex

      editor.config.pasteFilterStyle = false; // 关闭粘贴样式的过滤

      editor.config.pasteIgnoreImg = false; // 忽略粘贴内容中的图片

      editor.config.fontNames = this.fontNames;

      // 下面两个配置，使用其中一个即可显示“上传图片”的tab。但是两者不要同时使用！！！
      editor.config.uploadImgShowBase64 = true; // 使用 base64 保存图片
      // editor.config.uploadImgServer = '/upload'  // 上传图片到服务器

      editor.config.showLinkImg = false;

      if (this.placeholder) {
        editor.config.placeholder = this.placeholder;
      }

      this.setEditorlang(editor);

      editor.create();

      editor.$textElem.attr('contenteditable', !this.ableEdit); // true 开启编辑功能

      var dom = document.getElementById(editor.textElemId);
      if (this.height) {
        dom.parentElement.style.height = this.height + 'px';
      } else {
        dom.parentElement.style.height = 'auto';
      }
      if (this.minHeight) {
        dom.parentElement.style.minHeight = this.minHeight + 'px';
      }
      if (this.value) {
        editor.txt.html(this.xssFilter(this.value));
      }

      this.editor = editor;
      this.$emit('update:target', editor);
    },

    // 默认情况下显示中文，当语言不为中文时，对编辑器lang进行配置
    setEditorlang(editor) {
      const lang = Cookies.get('LiBingLang');
      if (lang !== 'zh') {
        editor.config.lang = {
          设置标题: 'title',
          正文: 'p',
          字号: 'font size',
          字体: 'font',
          文字颜色: 'font color',
          背景色: 'bg color',
          链接文字: 'link text',
          链接: 'link',
          设置列表: 'list settings',
          有序列表: 'ordered',
          无序列表: 'unordered',
          对齐方式: 'alignment',
          靠左: 'left',
          居中: 'center',
          靠右: 'right',
          上传图片: 'upload image',
          插入: 'insert',
          表格: ' form',
          代码: ' code',
          创建: 'init',
          行: 'row',
          列的: 'column',
        };
      }
    },
  },
};
</script>

<style lang="less" scoped>
.wangEditorContent {
  width: 100%;
  height: 100%;
}
</style>
