<script setup>
/* -------------------- imports -------------------- */
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { getCodeCheckTask } from '@/api/ruleSetAndInspection/api';
import { useAppStore } from '@/stores/app';
import BasicInformation from '@/views/InspectionCenter/Codecheck/editorChildren/BasicInformation.vue';
import IgnoreFile from '@/views/InspectionCenter/Codecheck/editorChildren/IgnoreFile.vue';
import IgnoreIssue from '@/views/InspectionCenter/Codecheck/editorChildren/IgnoreIssue.vue';
import RuleSetEditor from '@/views/InspectionCenter/Codecheck/editorChildren/RuleSetEditor.vue';
import { Back } from '@element-plus/icons-vue';

import { menuItem } from './menu_tree';
/* -------------------- setup -------------------- */
const route = useRoute();
const router = useRouter();
const app = useAppStore();
const projectId = ref();

const detailData = ref();
const activeMenu = ref('basicInfo');

/* -------------------- computed -------------------- */
const taskInformation = ref();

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

function isDisabled(menuItem) {
  const arr = ['undefined', 'false', 'null', null, undefined, false, ''];
  if (menuItem.canHandle) {
    return arr.includes(detailData.value?.[menuItem.canHandle]);
  }
  return false;
}

async function initParam() {
  taskInformation.value = {
    ...route.params,
    ...route.query,
  };
}

async function getDetail() {
  if (!taskInformation.value.branch || !taskInformation.value.repo) {
    return;
  }
  const res = await getCodeCheckTask({
    data: {
      repoId: taskInformation.value.repo,
      branchId: taskInformation.value.branch,
      projectId: app.projectInfo.projectId,
      projectName: app.projectInfo.projectName,
      pageNum: 1,
      pageSize: 10,
    },
  });
  if (res.code === 200) {
    detailData.value = res?.result?.fullTaskVos?.[0];
    initActiveMenu();
  }
}

function initActiveMenu() {
  const menu = menuItem.find(
    (menu) => menu.menu === (taskInformation.value.activeMenu || 'basicInfo'),
  );
  const disabled = isDisabled(menu);
  if (disabled) {
    changeActive({ menu: 'basicInfo' });
  } else {
    changeActive(menu);
  }
}

function goBack() {
  router.push({ name: 'inspection', query: { activeMenu: 'codeCheck' } });
}
</script>

<template>
  <div class="editor-check" v-if="detailData">
    <div class="detail-header">
      <div class="detail-breadcrumb">
        检测中心<span class="db-slash">/</span>
        <span class="db-current">CodeCheck检测任务</span>
      </div>
      <div class="header">
        <div class="bk-arrow" @click="goBack">
          <el-icon size="24">
            <Back />
          </el-icon>
        </div>
        <div class="title">
          <div class="title-tt">
            编辑任务：{{ detailData?.codecheckTaskName || '--' }}
          </div>
          <div class="title-sub">
            <span>分支：</span>{{ detailData?.branchName || '--' }}
          </div>
        </div>
      </div>
    </div>

    <div class="editor-main">
      <div class="editor-menu">
        <div v-for="(item, index) in menuItem" :key="index" class="menu-item">
          <div
            @click="changeActive(item)"
            class="menu-link"
            :class="[
              { 'is-active': item.menu === activeMenu },
              { disabled: isDisabled(item) },
            ]"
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
        <IgnoreIssue
          v-if="activeMenu === 'ignoreIssue'"
          :detail-data="detailData"
        />
        <RuleSetEditor
          v-if="activeMenu === 'ruleSet'"
          :detail-data="detailData"
        />
        <IgnoreFile
          v-if="activeMenu === 'ignoreFile'"
          :detail-data="detailData"
        />
      </div>
    </div>
  </div>
</template>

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
