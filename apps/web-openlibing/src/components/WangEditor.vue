<template>
  <div class="wangEditor-container">
    <div :id="id"></div>
  </div>
</template>

<script setup>
import {
  ref,
  onMounted,
  onBeforeUnmount,
  watch,
  defineProps,
  defineModel,
  defineExpose,
} from 'vue';
import WangEditor from 'wangeditor';
import { handleContent, initSpecSkip } from '@/utils/until.js';
const content = defineModel();
const props = defineProps({
  // content: {
  //   type: String,
  // },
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
    type: Number,
  },
});

const editor = ref(null);

const wangEditorInit = () => {
  const editorInstance = new WangEditor(`#${props.id}`);
  editorInstance.config.uploadImgShowBase64 = true;
  editorInstance.config.uploadImgMaxSize = 1024 * 1024 * 16;
  editorInstance.config.menus = [
    'head', // 标题
    'bold', // 粗体
    'fontSize', // 字号
    'italic', // 斜体
    'underline', // 下划线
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
  editorInstance.config.height = props.height;
  editorInstance.config.showLinkImg = false;
  editorInstance.config.zIndex = 500;
  editorInstance.config.placeholder = '';
  editorInstance.create();
  editorInstance.txt.html(handleContent(content.value));
  editor.value = editorInstance;
};

const clear = () => {
  editor.value.txt.clear();
};

const getEditorHtml = () => {
  return handleContent(editor.value.txt.html());
};

onMounted(async () => {
  await wangEditorInit();
  if (props.disabled) {
    editor.value.disable();
  }
  initSpecSkip(editor.value);
});

watch(content, (newValue, oldValue) => {
  editor.value.txt.html(handleContent(newValue));
});

onBeforeUnmount(() => {
  editor.value && editor.value.destroy();
  editor.value = null;
});
defineExpose({
  getEditorHtml,
});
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
.wangEditor-container {
  .w-e-menu {
    font-size: 12px;
  }
  .w-e-text-container {
    white-space: pre-wrap !important;
    word-break: break-all !important;
  }
  img {
    max-width: 100%;
  }
  .w-e-toolbar,
  .w-e-text-container,
  .w-e-content-mantle {
    z-index: 10 !important;
  }
}
</style>
