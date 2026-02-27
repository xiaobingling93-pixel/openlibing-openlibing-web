<script setup lang="ts">
import { ref } from 'vue';
import Empty from '#/components/Empty.vue';
import DeleteMessage from '@/views/sca/component/DeleteMessage.vue';
import ScanOssAddRuleDialog from './ScanOssAddRuleDialog.vue';
import { SCA_SCANOSS_SHIELD_DELETE, SCA_SCANOSS_SHIELD_LIST } from '@/api/url';
import { apiClientInstant } from '@/api/api';
import { ElMessage } from 'element-plus';

const rootParams = {
  communityName: '',
  repository: '',
};

const dialogVisible = ref(false);
const loading = ref(false);
const list = ref([] as Record<string, string>[]);
const multipleSelection = ref([] as Record<string, string>[]);

const deleteMessageRef = ref();
const addRuleDialogRef = ref();

function handleSelectionChange(val: Record<string, string>[]) {
  multipleSelection.value = val;
}

function deleteList() {
  if (deleteMessageRef.value) {
    deleteMessageRef.value.dialogVisible = true;
  }
}

async function handleDelete(confirmed: boolean) {
  if (!deleteMessageRef.value) {
    return;
  }
  deleteMessageRef.value.dialogVisible = false;
  if (!confirmed) {
    return;
  }
  loading.value = true;
  const res = await apiClientInstant
    .post(
      SCA_SCANOSS_SHIELD_DELETE,
      {
        data: {
          ids: multipleSelection.value.map(v => v.id),
        },
      },
      {
        enabledErrorMsg: false,
      },
    )
    .catch((e) => {
      // 请求失败在后面判断
      return e;
    });
  loading.value = false;
  if (res?.code === 200) {
    ElMessage.success('删除成功');
    await reqList();
  } else {
    ElMessage.error(res?.data || res?.message || '删除失败');
  }
}

function openAddDialog() {
  addRuleDialogRef.value?.openDialog(rootParams);
}

const beforeDialogClose = (done) => {
  if (loading.value) {
    return;
  }
  list.value = [];
  rootParams.communityName = '';
  rootParams.repository = '';
  done();
};

async function reqList() {
  loading.value = true;
  const res = await apiClientInstant
    .post(SCA_SCANOSS_SHIELD_LIST, {
      data: {
        ...rootParams,
      },
    })
    .catch(() => {
      // 静默失败
    });
  loading.value = false;
  list.value = res?.data || [];
}

defineExpose({
  openDialog(communityName: string, repository: string) {
    if (!communityName || !repository) {
      return;
    }
    rootParams.communityName = communityName;
    rootParams.repository = repository;
    dialogVisible.value = true;
    reqList();
  },
});
</script>

<template>
  <el-dialog
    title="编辑代码仓SCANOSS规则"
    v-model="dialogVisible"
    width="1080px"
    custom-class="sca-scanoss-dialog-unscoped"
    destroy-on-close
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :before-close="beforeDialogClose"
  >
    <div class="main" v-loading="loading">
      <div class="btns">
        <el-button
          v-if="canHandle('add_scanoss_shiled_rule')"
          type="primary"
          @click="openAddDialog"
          :disabled="loading"
        >
          添加规则
        </el-button>
        <el-button
          v-if="canHandle('delete_scanoss_shield_rule')"
          type="primary"
          :disabled="multipleSelection.length === 0 || loading"
          @click="deleteList"
        >
          批量删除
        </el-button>
      </div>
      <el-table
        :data="list"
        style="width: 100%"
        row-key="id"
        class="table-common"
        max-height="480px"
        border
        show-overflow-tooltip
        @selection-change="handleSelectionChange"
        :header-cell-style="{
          background: '#f4f6fa',
          height: '40px',
          borderBottom: '1px solid #f0f0f0',
          fontSize: '14px',
          color: '#191919',
          fontWeight: 'bold',
          lineHeight: '20px',
        }"
        :row-style="{
          fontSize: '14px',
          color: '#191919',
        }"
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column
          v-if="canHandle('delete_scanoss_shield_rule')"
          type="selection"
          width="45"
        />
        <el-table-column label="供应商平台" width="100" prop="platform" />
        <el-table-column label="供应商" min-width="200" prop="vendor" />
        <el-table-column label="组件名称" min-width="200" prop="component" />
        <el-table-column label="创建者" width="120" prop="createdName" />
        <el-table-column label="创建时间" width="160" prop="createdDate" />
      </el-table>
    </div>
  </el-dialog>
  <DeleteMessage
    ref="deleteMessageRef"
    @confirm="handleDelete(true)"
    @cancel="handleDelete(false)"
  />
  <ScanOssAddRuleDialog ref="addRuleDialogRef" @refresh="reqList" />
</template>

<style scoped lang="less">
.table-common {
  margin: 12px 0;
  border: var(--el-table-border);
}
</style>
