<template>
  <div class="editor-check" v-if="detailData">
    <div class="detail-header">
      <div class="detail-breadcrumb">
        检测中心<span class="db-slash">/</span>
        <span class="db-current">AntiPoison检测任务</span>
      </div>
      <div class="header">
        <div class="bk-arrow" @click="goBack">
          <el-icon size="24">
            <Back />
          </el-icon>
        </div>
        <div class="title">
          <div class="title-tt">
            编辑任务：{{ detailData?.taskName || '--' }}
          </div>
          <div class="title-sub">
            <span>分支：</span>{{ detailData?.branch || '--' }}
          </div>
        </div>
      </div>
    </div>

    <div class="editor-main">
      <div class="editor-menu">
        <div v-for="(item, index) in menuItem" :key="index" class="menu-item">
          <div
            @click="changeActive(item)"
            :class="['menu-link', { 'is-active': item.menu === activeMenu }]"
          >
            <span>{{ $t(item.name) }}</span>
          </div>
        </div>
      </div>

      <div class="editor-content">
        <BasicInformation
          v-if="activeMenu === 'basicInfo'"
          :detail-data="detailData"
        />
        <RuleSetEditor
          v-if="activeMenu === 'ruleSet'"
          :detail-data="detailData"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
/* -------------------- imports -------------------- */
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Back } from '@element-plus/icons-vue';
import { menuItem } from './menu_tree';
import RuleSetEditor from '@/views/InspectionCenter/Antipoison/editorChildren/RuleSetEditor.vue';
import BasicInformation from '@/views/InspectionCenter/Antipoison/editorChildren/BasicInformation.vue';
import { useAppStore } from '@/stores/app';
import { queryAntiTask } from '@/api/ruleSetAndInspection/api';
/* -------------------- setup -------------------- */
const route = useRoute();
const router = useRouter();
const app = useAppStore();
const projectId = ref();

const activeMenu = ref();
const taskInformation = ref();
const detailData = ref();

watch(
  () => app.projectInfo,
  async () => {
    if (app.projectInfo?.projectId) {
      if (projectId.value && projectId.value !== app.projectInfo?.projectId) {
        goBack();
      }
      projectId.value = app.projectInfo?.projectId;
      await initParam();
      await getDetail();
    }
  },
  {
    immediate: true,
    deep: true,
  },
);

/* -------------------- methods -------------------- */
function changeActive(menu) {
  activeMenu.value = menu.menu;
  router.replace({
    query: { ...route.query, activeMenu: activeMenu.value },
  });
}

async function initParam() {
  taskInformation.value = {
    ...route.params,
    ...route.query,
  };
}

async function getDetail() {
  if (!taskInformation.value.branchId || !taskInformation.value.repoId) {
    return;
  }
  const res = await queryAntiTask({
    data: {
      repoId: taskInformation.value.repoId,
      branchId: taskInformation.value.branchId,
      projectId: app.projectInfo.projectId,
      projectName: app.projectInfo.projectName,
      pageNum: 1,
      pageSize: 10,
    },
  });
  if (res.code === 200) {
    changeActive({ menu: taskInformation.value.activeMenu || 'basicInfo' });
    detailData.value = res?.result?.list?.[0];
  }
}

function goBack() {
  router.push({ name: 'inspection', query: { activeMenu: 'antiPoisoning' } });
}
</script>

<style lang="less" scoped>
@import '#/assets/css/shared/designed/designed_gating_header.less';

.editor-check {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  .detail-header {
    margin: 0;
    .header .title .title-sub {
      padding-bottom: 6px;
    }
  }
  .editor-main {
    height: calc(100% - 106px);
    padding: 20px;
    display: flex;
    .editor-menu {
      background: #ffffff;
      border-radius: 12px;
      margin-right: 20px;
    }
    .editor-content {
      flex: 1;
      border-radius: 12px;
      height: 100%;
      background: #ffffff;
      overflow-y: auto;
    }
  }
  .disabled {
    opacity: 0.5;
    cursor: pointer;
    pointer-events: none;
  }
  .is-active {
    color: #4971ff;
    background: #f2f4fc;
  }
}
</style>
