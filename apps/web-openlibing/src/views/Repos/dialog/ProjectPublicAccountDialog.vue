<script setup lang="ts">
import { ref } from 'vue';
import { useAppStore } from '#/stores/app';
import { apiClientInstant } from '#/api/api';
import { GET_PROJECT_COMMON_ACCOUNT } from '#/api/url';

const appStore = useAppStore();
const showDialog = ref(false);
const accData = ref({});

async function reqAccounts() {
  const currProjectId = appStore.projectInfo?.projectId;
  if (!currProjectId) {
    return;
  }
  accData.value = {};
  const res = await apiClientInstant.get(
    GET_PROJECT_COMMON_ACCOUNT,
    {
      params: {
        projectId: currProjectId,
        userId: appStore.user?.userId,
      },
    },
    { disabledLoading: true },
  ).catch(() => {});
  accData.value = res?.data || {};
}

defineExpose({
  openDialog: () => {
    showDialog.value = true;
    reqAccounts();
  },
});

</script>

<template>
  <el-dialog
    class="project-public-account-dialog-unscoped"
    v-model="showDialog"
    title="项目公共账号配置信息"
    width="560px"
    align-center
  >
    <el-descriptions border :column="1">
      <el-descriptions-item label="gitee公共账号用户名">
        {{ accData.giteeLogin || '-' }}
      </el-descriptions-item>
      <el-descriptions-item label="GitCode公共账号用户名">
        {{ accData.gitcodeLogin || '-' }}
      </el-descriptions-item>
      <el-descriptions-item label="GitHub公共账号用户名">
        {{ accData.githubLogin || '-' }}
      </el-descriptions-item>
    </el-descriptions>
    <div class="ppa-info">
      如需配置或变更项目公共账号，请前往
      <el-link
        style="vertical-align: baseline;"
        type="primary"
        @click="$router.push({
          path: '/apps/project',
        })"
      >
        项目管理功能
      </el-link>
      配置（需要项目管理员权限）
    </div>
  </el-dialog>
</template>

<style lang="less">
.project-public-account-dialog-unscoped {
  .el-descriptions__label.is-bordered-label {
    width: 200px;
  }
  .ppa-info {
    margin-top: 16px;
  }
}
</style>
