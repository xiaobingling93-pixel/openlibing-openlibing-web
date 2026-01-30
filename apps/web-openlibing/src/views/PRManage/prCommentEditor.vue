<script setup>
import { computed, onMounted, ref, toRefs } from 'vue';
import { useRouter } from 'vue-router';

import { queryInstructionAll, uploadCommentImage } from '@/api/api';
import ImagePreview from '@/components/ImagePreview.vue';
import { useAppStore } from '@/stores/app';
import {
  imgAdd,
  initSpecSkip,
  mavonToolbarsForPr,
  whiteListObj,
} from '@/utils/until.js';
import { ElMessage } from 'element-plus';
import { mavonEditor } from 'mavon-editor';

import 'mavon-editor/dist/css/index.css';

const props = defineProps({
  commentData: {
    type: Object,
  },
  type: {
    type: String,
    default: 'edit',
  },
  repoName: {
    type: String,
  },
});
const emits = defineEmits(['cancelEdit', 'editComment', 'addComment']);
const { commentData, type, repoName } = toRefs(props);
const router = useRouter();
const instructionList = ref([]);
const instructionName = ref('');
const app = useAppStore();
const projectId = computed(() => {
  return app.projectInfo?.projectId;
});
const instructionPopover = ref();

const editable = computed(() => {
  return !!commentData.value.edit || type.value === 'add';
});



const commentMd = ref();
const imgPreview = ref({ imgUrl: '', show: false });
const commentBody = ref();

// 图片上传
function addImg(pos, $file) {
  imgAdd(pos, $file, uploadCommentImage, commentMd);
}

function imgClick(img) {
  imgPreview.value.imgUrl = img.src;
  imgPreview.value.show = true;
}

function saveComment() {
  if (!commentData.value.body) {
    ElMessage.warning('评论内容不可为空');
  }
  emits('editComment', commentData.value);
}

function addComment() {
  if (!commentData.value.body) {
    ElMessage.warning('评论内容不可为空');
    return;
  }
  const emitData = { ...commentData.value };
  emits('addComment', emitData);
  commentMd.value.d_value = '';
}

function cancelEdit() {
  emits('cancelEdit');
}

function toInstruction() {
  router.push({
    name: 'commentInstruction',
  });
}

function queryInstruction() {
  queryInstructionAll(
    {
      params: {
        pageNumber: 1,
        pageSize: 50,
        name: instructionName.value,
        repoName: repoName.value,
        projectId: projectId.value,
      },
    },
    {
      disabledLoading: true,
    },
  ).then((res) => {
    instructionList.value = res.code === 200 ? res?.data?.list || [] : [];
  });
}

function expressInstruction(item) {
  commentData.value.body = item.code;
  addComment();
  instructionPopover?.value?.hide();
}

onMounted(() => {
  initSpecSkip(commentBody.value);
});
</script>

<template>
  <div class="comment-body" ref="commentBody">
    <mavon-editor
      ref="commentMd"
      language="zh"
      style="width: 100%"
      :toolbars-flag="editable"
      v-model="commentData.body"
      :editable="editable"
      :default-open="editable ? 'edit' : 'preview'"
      :subfield="false"
      :box-shadow="false"
      toolbars-background="#fbfbfb"
      :toolbars="mavonToolbarsForPr"
      font-size="16px"
      @img-add="addImg"
      :ishljs="true"
      :html="true"
      :image-click="imgClick"
      :xss-options="{
        whiteList: whiteListObj,
        stripIgnoreTag: true,
        stripIgnoreTagBody: ['script'],
      }"
    />
    <div v-if="commentData.edit" class="operate-btn">
      <el-button type="primary" @click="saveComment">保存</el-button>
      <el-button @click="cancelEdit">取消</el-button>
    </div>
    <div v-else-if="type === 'add'" class="operate-btn">
      <el-button type="primary" @click="addComment">评论</el-button>
      <el-popover
        ref="instructionPopover"
        effect="light"
        width="250"
        trigger="hover"
        :show-after="200"
        @show="queryInstruction"
      >
        <template #default>
          <div v-if="instructionList.length > 0">
            <el-input
              v-model="instructionName"
              placeholder="请输入指令名称或代码"
              @input="queryInstruction"
              clearable
            />
            <ul class="instruction-list">
              <li
                v-for="item in instructionList"
                class="instruction-li"
                :key="item.id"
                @click="expressInstruction(item)"
              >
                {{ `${item.code}(${item.name})` }}
              </li>
            </ul>
          </div>
          <div v-else>
            当前无自定义快捷指令，可前往pr管理-
            <a @click="toInstruction" style="cursor: pointer; color: #4971ff">评论指令管理</a>维护
          </div>
        </template>
        <template #reference>
          <el-button type="primary">快捷评论</el-button>
        </template>
      </el-popover>
    </div>
    <ImagePreview
      v-if="imgPreview.show"
      :url="imgPreview.imgUrl"
      v-model:show="imgPreview.show"
      @close="(value) => (imgPreview.show = value)"
    />
  </div>
</template>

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
