<template>
  <div class="tag-list-wrap">
    <div
      :class="{ 'tag-list-box': true, 'gap-2': true, noAuth: !editAuth }"
      v-if="!edit"
      @click="showInput"
    >
      <template v-if="dynamicTags.length > 0">
        <el-tag
          class="tag-item"
          v-for="tag in dynamicTags"
          :key="tag"
          :disable-transitions="false"
        >
          {{ tag }}
        </el-tag>
      </template>
      <template v-else>
        <el-icon style="vertical-align: middle" size="20"><Plus /></el-icon>
      </template>
    </div>

    <el-select
      ref="tagInputRef"
      @change="selectChange"
      @blur="selectBlur"
      v-else
      v-model="selectedValue"
      multiple
      filterable
      collapse-tags
      collapse-tags-tooltip
      allow-create
      default-first-option
      :reserve-keyword="false"
      placeholder="请输入标签内容"
    >
      <el-option
        v-for="item in options"
        :key="item"
        :label="item"
        :value="item"
      />
    </el-select>
  </div>
</template>
<script setup>
import { jobDetail, imageConfigUpdate } from '@/api/MirrorImage/api';
import { ref, computed, nextTick } from 'vue';
const edit = ref(false);
const { row, editAuth, projectId } = defineProps([
  'row',
  'editAuth',
  'projectId',
]);
const dynamicTags = computed(() => {
  return row.labels;
});
const tagInputVisible = ref(false);
const tagInputRef = ref(null);
let copyDynamicTags = [];
const showInput = (index) => {
  if (!editAuth) {
    return;
  }
  copyDynamicTags = JSON.stringify(row.labels);
  edit.value = true;
  nextTick(() => {
    tagInputRef.value.focus();
  });
};
const selectedValue = ref([]);
selectedValue.value = row.labels;
const options = ref(row.labels);
// 失焦事件
const selectBlur = () => {
  edit.value = false;
  if (copyDynamicTags === JSON.stringify(selectedValue.value)) {
    // 无改动
    return;
  }
  // 发接口
  let params = {
    projectId: projectId,
    buildTaskName: row.buildTaskName,
    buildTaskId: row.buildTaskId,
    buildTaskStatus: row.buildTaskStatus,
    labels: selectedValue.value.map((x) => {
      return x.replace(/\,/g, '');
    }),
  };
  row.labels = params.labels;
  getJobDetail(row.buildTaskId, params);
};
// change事件
const selectChange = (val) => {
  options.value = val;
};
// 获取构建任务详情
const emit = defineEmits(['updateImageList']);
const mirrorTableLoading = ref(false);
const getJobDetail = async (buildTaskId, params) => {
  mirrorTableLoading.value = true;
  await jobDetail({
    data: {
      projectId: projectId,
      buildTaskId: buildTaskId,
    },
  })
    .then((res) => {
      mirrorTableLoading.value = false;
      if (res.code === 200) {
        if (res.data.steps && res.data.steps.length > 0) {
          let obj = res.data.steps[0].properties;
          params.imageName = obj.imageName;
          params.orgName = obj.organization;
          params.region = obj.selectRegion;
          params.dockerFilePath = obj.dockerFilePath;
          params.buildTag = obj.tag;
          params.workDir = obj.contextPath;
          imageConfigUpdate({ data: params })
            .then((res) => {
              if (res.code === 200) {
                // 创建成功
                dialogConfigVisible.value = false;
                emit('updateImageList');
              }
              mirrorTableLoading.value = false;
            })
            .catch(() => {
              mirrorTableLoading.value = false;
            });
        }
      } else {
        ElMessage.error(res.msg || '未知错误');
      }
    })
    .catch(() => {
      mirrorTableLoading.value = false;
    });
};
</script>
<style lang="less" scoped>
.tag-list-wrap {
  width: 100%;
}
.tag-list-box {
  cursor: pointer;
  width: 100%;
  min-height: 10px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.add-tag-box {
  cursor: pointer;
}
.tag-item {
  margin-right: 5px;
}
.noAuth {
  cursor: not-allowed !important;
}
</style>
