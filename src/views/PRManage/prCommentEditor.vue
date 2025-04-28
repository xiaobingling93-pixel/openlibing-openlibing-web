<template>
  <div class="comment-body" ref="commentBody">
    <mavon-editor ref="commentMd" language="zh" style="width: 100%;" :toolbarsFlag="editable"
                  v-model="commentData.body" :editable="editable" :defaultOpen="editable ? 'edit': 'preview'"
                  :subfield="false" :boxShadow="false" toolbarsBackground="#fbfbfb"
                  :toolbars="toolbars" font-size="16px" @imgAdd="imgAdd" :ishljs="true" :html="true"
                  :imageClick="imgClick"
                  :xssOptions="{
                    whiteList: whiteListObj,
                    stripIgnoreTag: true,
                    stripIgnoreTagBody: ['script']
                  }" />
    <div v-if="commentData.edit" class="operate-btn">
      <el-button type="primary" @click="saveComment">保存</el-button>
      <el-button @click="cancelEdit">取消</el-button>
    </div>
    <div v-else-if="type === 'add'" class="operate-btn">
      <el-button type="primary" @click="addComment">评论</el-button>
      <el-popover ref="instructionPopover" effect="light" width="250"
                  trigger="click" @show="queryInstruction">
        <template #default>
          <div v-if="instructionList.length > 0">
            <el-input v-model="instructionName" placeholder="请输入指令名称或代码"
                      @input="queryInstruction" clearable/>
            <ul class="instruction-list">
              <li v-for="item in instructionList" class="instruction-li" :key="item.id"
                  @click="expressInstruction(item)">{{ item.name + `(${item.code})` }}</li>
            </ul>
          </div>
          <div v-else>
            当前无自定义快捷指令，可前往pr管理列表-
            <a @click="toInstruction" style="cursor: pointer;color: #4971ff">评论指令管理</a>维护
          </div>
        </template>
        <template #reference>
          <el-button type="primary">快捷评论</el-button>
        </template>
      </el-popover>

    </div>
    <image-preview v-if="imgPreview.show" :url="imgPreview.imgUrl" v-model:show="imgPreview.show"
                   @close="(value) => imgPreview.show = value"></image-preview>
  </div>

</template>

<script setup>
import { computed, onMounted, ref, toRefs } from 'vue';
import { useRouter } from 'vue-router';
import { mavonEditor } from 'mavon-editor';
import 'mavon-editor/dist/css/index.css';
import { initSpecSkip, whiteListObj } from '@/utils/until.js';
import ImagePreview from '@/components/ImagePreview.vue';
import * as imageConversion from 'image-conversion';
import { ElMessage } from 'element-plus';
import { queryInstructionAll, uploadCommentImage } from '@/api/api';
import { useAppStore } from '@/stores/app';

const emits = defineEmits(['cancelEdit', 'editComment', 'addComment']);
const props = defineProps({
  commentData: {
    type: Object
  },
  type: {
    type: String,
    default: 'edit'
  },
  repoName: {
    type: String
  }
})
const { commentData, type, repoName } = toRefs(props)
const router = useRouter()
const instructionList = ref([])
const instructionName = ref('')
const app = useAppStore();
const projectId = computed(() => {
  return app.projectInfo?.projectId;
});
const instructionPopover = ref()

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
  link: true, // 链接
  imagelink: true, // 图片链接
  help: true, // 帮助
  code: true, // code
  subfield: true, // 是否需要分栏
  undo: true, // 上一步
  trash: true, // 清空
  navigation: true, // 导航目录
};

const commentMd = ref()
const imgPreview = ref({ imgUrl: '', show: false })
const commentBody = ref()

// 图片上传
async function imgAdd(pos, $file) {
  const fileSize = $file.size
  if (fileSize > 1024 * 1024 * 16) {
    ElMessage.warning('仅支持上传16M以内的图片')
    return
  }
  // 第一步.将图片上传到服务器.
  imageConversion.compressAccurately($file, 500).then((file) => {
    file = new File([file], $file.name, {
      type: file.type,
      lastModified: Date.now()
    })
    let formdata = new FormData()
    formdata.append('imageFile', file)
    // 上传图片
    uploadCommentImage({ data: formdata, headers: { 'Content-Type': 'mutipart/form-data' } }).then(res => {
      let url = ''
      const { data, msg, code } = res
      if (code === 200) {
        url = data
      } else {
        ElMessage({
          message: msg,
          type: 'error'
        })
      }
      commentMd.value.$img2Url(
        pos, url
      )
    })
  })
}

function imgClick(img) {
  imgPreview.value.imgUrl = img.src
  imgPreview.value.show = true
}

function saveComment() {
  if(!commentData.value.body) {
    ElMessage.warning('评论内容不可为空')
  }
  emits('editComment', commentData.value)
}

function addComment() {
  if(!commentData.value.body) {
    ElMessage.warning('评论内容不可为空')
  }
  const emitData = { ...commentData.value }
  emits('addComment', emitData)
  commentMd.value.d_value = ''
}

function cancelEdit() {
  emits('cancelEdit')
}

function toInstruction() {
  router.push({
    name: 'commentInstruction'
  })
}

function queryInstruction() {
  queryInstructionAll(
    {
      params: {
        pageNumber: 1,
        pageSize: 50,
        name: instructionName.value,
        repoName: repoName.value
      }
    },
    {
      restfulParams: {
        projectId: projectId.value,
      }
    }
  ).then(res => {
    if (res.code === 200) {
      instructionList.value = res?.data?.list || []
    } else {
      instructionList.value = []
    }
  })
}

function expressInstruction(item) {
  commentData.value.body = item.code
  addComment()
  instructionPopover?.value?.hide()
}

onMounted(() => {
  initSpecSkip(commentBody.value)
})
</script>


<style scoped lang="less">
.comment-body {
  padding-top: 5px;
  :deep(.v-note-wrapper) {
    min-height: 0;
    .v-show-content {
      padding: 8px;
    }
    .md-div-a {
      max-width: 600px;
    }
  }
  .operate-btn {
    margin-top: 10px;
  }
}
.instruction-list {
  max-height: 200px;
  overflow: auto;
  margin-top: 10px;
  .instruction-li {
    padding: 10px 5px;
    &:hover {
      background-color: rgba(47, 164, 231, 0.7);
      color: white;
    }
  }
}
</style>