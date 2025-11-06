<template>
  <div class="editor-check" v-if="detailData">
    <div class="editor-header">
      <div class="back">
        <el-button :icon="ArrowLeft" circle @click="goBack" />
        编辑
      </div>
      <div class="editor-info">
        <div>
          任务名称：<span>{{ detailData.taskName }}</span>
        </div>
        <el-divider direction="vertical" />
        <div>
          分支：<span>{{ detailData.branch }}</span>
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
import { ArrowLeft } from '@element-plus/icons-vue';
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
.editor-check {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  .editor-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 20px 10px;
    .back {
      .el-button {
        padding: 5px;
        font-size: 12px;
        margin-right: 10px;
        i {
          color: #191a35;
          font-weight: bold;
        }
      }
      font-size: 16px;
      font-weight: bold;
      color: #191a35;
    }
    .editor-info {
      display: flex;
      align-items: center;
      div {
        font-size: 14px;
        color: #a5a6bb;
        span {
          color: #191a35;
        }
      }
      .el-divider {
        margin: 0 20px;
      }
    }
  }
  .editor-main {
    height: calc(100% - 70px);
    display: flex;
    .editor-menu {
      background: #ffffff;
      border-radius: 12px;
      margin: 0 20px;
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
