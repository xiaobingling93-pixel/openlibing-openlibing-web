<template>
  <div class="basic-info-container">
    <div class="cl-basic-item">
      <div class="cl-label">
        <span>{{ $t('vulnerabilityScanning.task') }}</span>
      </div>
      <div class="cl-input">
        <el-input v-model="detailData.codecheckTaskName" disabled />
      </div>
    </div>
    <div class="cl-basic-item">
      <div class="cl-label">
        <span>{{ $t('common.project') }}</span>
      </div>
      <div class="cl-input">
        <el-input v-model="app.projectInfo.projectName" disabled />
      </div>
    </div>
    <div class="cl-basic-item">
      <div class="cl-label">
        <span>{{ $t('common.repo') }}</span>
      </div>
      <div class="cl-input">
        <el-input v-model="detailData.repoName" disabled />
      </div>
    </div>
    <div class="cl-basic-item">
      <div class="cl-label">
        <span>{{ $t('common.branch') }}</span>
      </div>
      <div class="cl-input">
        <el-input v-model="detailData.branchName" disabled />
      </div>
    </div>

    <div class="basic-info-bottom" style="margin-top: 20px">
      <div class="cl-delete-task">
        <div class="isDelete">{{ $t('ruleConfigure.isDeleteTask') }}</div>
        <div class="delete-tip">{{ $t('ruleConfigure.deleteTaskTip') }}</div>
      </div>
      <el-button type="danger" @click="handleDelete">{{
        $t('ruleConfigure.deleteTask')
      }}</el-button>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { useAppStore } from '@/stores/app';
import { deleteInspectionTask } from '@/api/ruleSetAndInspection/api';
import { ElMessage, ElMessageBox } from 'element-plus';
import { toRefs } from 'vue';

const router = useRouter();
const app = useAppStore();

const props = defineProps({
  detailData: {
    type: Object,
  },
});

const { detailData } = toRefs(props);

function handleDelete() {
  ElMessageBox.confirm(`当前任务将被删除,是否继续?`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      let { code, message } = await deleteInspectionTask({
        params: {
          taskId: detailData.value.codecheckTaskId,
          repoName: detailData.value.repoName,
          branchName: detailData.value.branchName,
          projectId: app.projectInfo.projectId,
          projectName: app.projectInfo.projectName,
        },
      });
      if (code === 200) {
        ElMessage.success('删除成功');
        router.replace({ name: 'inspection' });
      } else {
        ElMessage.error(message);
      }
    })
    .catch(() => {});
}
</script>

<style lang="less" scoped>
.cl-basic-item {
  margin-top: 10px;
  display: flex;
  flex-direction: row;
  align-items: center;
  .cl-label {
    width: 150px;
  }
  .cl-input {
    margin-left: 20px;
    width: 300px;
  }
}
</style>
