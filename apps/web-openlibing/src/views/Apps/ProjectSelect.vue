<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

import { getProjectSelectMemory } from '@/api/api';
import { useAppStore } from '@/stores/app';
import Project from '@/views/Project/versionSpace.vue';
import { LibraryBig } from '@vben/icons';

const projectInfo = useAppStore();
const showProject = ref(false);

const props = defineProps({
  logoCollapsed: { type: Boolean, default: false },
});

onMounted(() => {
  getDefaultProject();
});

const project = computed(() => {
  // eslint-disable-next-line vue/no-side-effects-in-computed-properties
  showProject.value = false;
  return projectInfo.projectInfo;
});

const getDefaultProject = () => {
  getProjectSelectMemory(
    {
      params: {
        scene: 'project',
      },
    },
    { enabledErrorMsg: false },
  ).then((res) => {
    const haveProject = !!res?.data?.[0];

    if (haveProject) {
      projectInfo.setProjectInfo(res.data[0]);
    } else {
      openProjectBox();
    }
    projectInfo.initProjectInfo = true
  });
};

const openProjectBox = () => {
  showProject.value = true;
};

const closeDialog = () => {
  showProject.value = false;
};
</script>

<template>
  <div>
    <div class="dir-change" @click="openProjectBox">
      <LibraryBig :size="16" />
      <template v-if="!props.logoCollapsed">
        <span>
          {{ project.projectName || project.productName || '请选择项目' }}
        </span>
        <i
          style="font-size: 18px; padding-left: 4px; color: #999"
          class="icon icon-select-arrow"
        ></i>
      </template>
    </div>

    <el-dialog
      v-model="showProject"
      destroy-on-close
      title="项目"
      width="800px"
    >
      <Project @close-version="closeDialog" />
    </el-dialog>
  </div>
</template>

<style scoped lang="less">
.dir-change {
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  height: 39px;
  width: 100%;
  border-bottom: 1px solid hsl(var(--border));
  border-top: 1px solid hsl(var(--border));
  font-weight: bold;
  font-size: 14px;
  color: #666666;
  cursor: pointer;
  padding: 0 4px;
  overflow: hidden;

  &:hover {
    background-color: hsl(var(--border));
  }
}
</style>
