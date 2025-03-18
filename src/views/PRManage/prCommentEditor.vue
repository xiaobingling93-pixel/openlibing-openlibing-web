<template>
  <div class="comment-body">
    <mavon-editor ref="commentMd" language="zh" style="max-height:300px;width: 100%;" :toolbarsFlag="editable"
                  v-model="commentData.body" :editable="editable" :defaultOpen="editable ? 'edit': 'preview'"
                  :subfield="false" :boxShadow="false" toolbarsBackground="#fbfbfb"
                  :toolbars="toolbars" font-size="16px" @imgAdd="imgAdd" :ishljs="true"
                  :imageClick="imgClick"
                  :xssOptions="{
                                        whiteList: whiteListObj,
                                        stripIgnoreTag: true,
                                        stripIgnoreTagBody: ['script']
                                      }" />
    <div v-if="commentData.edit" class="operate-btn">
      <el-button type="primary">保存</el-button>
      <el-button @click="cancelEdit">取消</el-button>
    </div>
    <div v-else-if="type === 'add'" class="operate-btn">
      <el-button type="primary">评论</el-button>
    </div>
    <image-preview v-if="imgPreview.show" :url="imgPreview.imgUrl" v-model:show="imgPreview.show"
                   @close="(value) => imgPreview.show = value"></image-preview>
  </div>

</template>

<script setup>
import { computed, ref, toRefs } from 'vue';
import { mavonEditor } from 'mavon-editor';
import 'mavon-editor/dist/css/index.css';
import { whiteListObj } from '@/utils/until.js';
import ImagePreview from '@/components/ImagePreview.vue';

const emits = defineEmits(['cancelEdit']);
const props = defineProps({
  commentData: {
    type: Object
  },
  type: {
    type: String,
    default: 'edit'
  }
})
const { commentData, type } = toRefs(props)

const editable = computed(() => {
  return !!commentData.value.edit || type.value === 'add'
})

const toolbars = {
  bold: true, // 粗体
  italic: true, // 斜体
  header: true, // 标题
  underline: true, // 下划线
  mark: true, // 标记
  superscript: true, // 上角标
  quote: true, // 引用
  ol: true, // 有序列表
  link: false, // 链接
  imagelink: true, // 图片链接
  help: true, // 帮助
  code: true, // code
  subfield: true, // 是否需要分栏
  undo: true, // 上一步
  trash: true, // 清空
  navigation: true // 导航目录
}

const commentMd = ref()
const imgPreview = ref({ imgUrl: '', show: false })

function imgAdd() {

}

function imgClick(img) {
  imgPreview.value.imgUrl = img.src
  imgPreview.value.show = true
}

function cancelEdit() {
  emits('cancelEdit')
}
</script>


<style scoped lang="less">
.comment-body {
  padding-top: 5px;
  :deep(.v-note-wrapper) {
    min-height: 0;
    .v-show-content {
      padding: 8px;
    }
  }
  .operate-btn {
    margin-top: 10px;
  }
}
</style>