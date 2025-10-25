<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import Project from '@/views/Project/versionSpace.vue';
import { useAppStore } from '@/stores/app';
import { getProjectSelectMemory } from '@/api/api';

const projectInfo = useAppStore();
const showProject = ref(false);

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
  ).then(res => {
    const haveProject = !!res?.data?.[0];

    if (haveProject) {
      projectInfo.setProjectInfo(res.data[0]);
    } else {
      openProjectBox()
    }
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
    <div class="dir-change ow-flex-center" @click="openProjectBox">
      <div class="ow-flex-center tc">
          <span>
            {{ project.projectName || project.productName || '请选择项目' }}
          </span>
        <i
          style="font-size: 18px; padding-left: 4px; color: #999"
          class="icon icon-select-arrow"
        ></i>
      </div>
    </div>

    <el-dialog v-model="showProject" destroy-on-close title="项目" width="800px">
      <Project @closeVersion="closeDialog"></Project>
    </el-dialog>
  </div>
</template>

<style scoped lang="less">
.dir-change {
  height: 39px;
  width: 100%;
  border-bottom: 1px solid hsl(var(--border));
  border-top: 1px solid hsl(var(--border));
  font-weight: bold;
  font-size: 14px;
  color: #666666;
  cursor: pointer;
  padding: 0 4px;

  .tc {
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;

    & > * {
      display: inline-block;
    }
  }

  &:hover {
    background-color: #efefef;
  }
}
</style>
