<script setup>
import { toRefs, watch } from 'vue';
import ObsProduct from '../BuildProduct/ObsProduct.vue';
import Empty from '#/components/Empty.vue';
import { useAppStore } from '#/stores/app';

import TestResultLabel from './TestResultLabel.vue';
import { useTestResultData } from './useTestResultData';

const props = defineProps({
  pipelineId: { type: String, required: true },
  pipelineRunId: { type: String, required: true },
  stepRunIds: { type: String, default: '' },
  variant: { type: String, default: 'dialog' },
  active: { type: Boolean, default: true },
  disabledLoading: { type: Boolean, default: false },
  tableMaxHeight: { type: [String, Number], default: '' },
});
const { tableMaxHeight, variant, stepRunIds, active } = toRefs(props);
const visible = defineModel({ default: false });
const app = useAppStore();

const {
  tableData,
  tableRef,
  tableLoading,
  tableColumns,
  pagination,
  loadTestReport,
  handleSizeChange,
  handleCurrentChange,
} = useTestResultData();

const loadData = () =>
  loadTestReport({
    projectId: app.projectInfo?.projectId,
    pipelineId: props.pipelineId,
    pipelineRunId: props.pipelineRunId,
    stepRunIds: props.stepRunIds,
    disabledLoading: props.disabledLoading,
  });

if (props.variant === 'dialog') {
  watch(
    () => visible.value,
    (val) => {
      if (val) loadData();
    },
  );
} else {
  watch(
    () => props.active,
    (val) => {
      if (val) loadData();
    },
    { immediate: props.active },
  );
}
const updateData = () => {
  loadData();
};
</script>
<template>
  <el-dialog
    v-if="variant === 'dialog'"
    title="测试结果"
    v-model="visible"
    destroy-on-close
    append-to-body
    width="1200"
    class="dialog-common"
  >
    <template #title>
      <span class="el-dialog__title">
        <TestResultLabel />
      </span>
    </template>
    <ObsProduct
      @updateData="updateData"
      :active="active"
      :variant="variant"
      :pipeline-id="pipelineId"
      :pipeline-run-id="pipelineRunId"
      :pipeline-status="pipelineRunDetail?.status"
    />
    <div class="m-table">
      <el-table
        :data="tableData"
        ref="tableRef"
        class="table-common"
        :max-height="tableMaxHeight || 'calc(100vh - 400px)'"
        show-overflow-tooltip
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column
          v-for="columnItem in tableColumns"
          :key="columnItem.prop"
          :label="columnItem.label"
          :prop="columnItem.prop"
          :min-width="columnItem.minWidth"
          :width="columnItem.width"
        >
          <template #default="{ row }">
            <div
              v-if="columnItem.prop === 'executionResult'"
              class="status-wrap"
            >
              <div :class="row.state" class="status-dot"></div>
              {{ row.executionResult }}
            </div>
            <div v-else-if="columnItem.prop === 'result'">
              <div class="operation-column">
                <a
                  :href="row.resultPreviewUrl"
                  class="link"
                  :class="{ disabled: !row.resultPreviewUrl }"
                  >预览</a
                >
                <a
                  :href="row.resultDownloadUrl"
                  download
                  class="link"
                  :class="{ disabled: !row.resultDownloadUrl }"
                  >下载</a
                >
              </div>
            </div>
            <div v-else-if="columnItem.prop === 'env'">
              <div class="operation-column">
                <a
                  :href="row.envPreviewUrl"
                  class="link"
                  :class="{ disabled: !row.envPreviewUrl }"
                  >预览</a
                >
                <a
                  :href="row.envDownloadUrl"
                  download
                  class="link"
                  :class="{ disabled: !row.envDownloadUrl }"
                  >下载</a
                >
              </div>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="pagination.total > 0" class="pagination-common">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.pageNum"
          :page-sizes="pagination.pageSizes"
          :page-size="pagination.pageSize"
          :total="pagination.total"
          layout="sizes, total, prev, pager, next"
        />
      </div>
    </div>
  </el-dialog>
  <div v-else class="m-table">
    <ObsProduct
      @updateData="updateData"
      :active="active"
      :variant="variant"
      :step-run-ids="stepRunIds"
      :disabled-loading="true"
      :pipeline-id="pipelineId"
      :pipeline-run-id="pipelineRunId"
      :pipeline-status="pipelineRunDetail?.status"
    />
    <el-table
      :data="tableData"
      ref="tableRef"
      class="table-common"
      :max-height="tableMaxHeight || undefined"
      show-overflow-tooltip
    >
      <template #empty>
        <Empty />
      </template>
      <el-table-column
        v-for="columnItem in tableColumns"
        :key="columnItem.prop"
        :label="columnItem.label"
        :prop="columnItem.prop"
        :min-width="columnItem.minWidth"
        :width="columnItem.width"
      >
        <template #default="{ row }">
          <div v-if="columnItem.prop === 'executionResult'" class="status-wrap">
            <div :class="row.state" class="status-dot"></div>
            {{ row.executionResult }}
          </div>
          <div v-else-if="columnItem.prop === 'result'">
            <div class="operation-column">
              <a
                :href="row.resultPreviewUrl"
                class="link"
                :class="{ disabled: !row.resultPreviewUrl }"
                >预览</a
              >
              <a
                :href="row.resultDownloadUrl"
                download
                class="link"
                :class="{ disabled: !row.resultDownloadUrl }"
                >下载</a
              >
            </div>
          </div>
          <div v-else-if="columnItem.prop === 'env'">
            <div class="operation-column">
              <a
                :href="row.envPreviewUrl"
                class="link"
                :class="{ disabled: !row.envPreviewUrl }"
                >预览</a
              >
              <a
                :href="row.envDownloadUrl"
                download
                class="link"
                :class="{ disabled: !row.envDownloadUrl }"
                >下载</a
              >
            </div>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <div v-if="pagination.total > 0" class="pagination-common">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pagination.pageNum"
        :page-sizes="pagination.pageSizes"
        :page-size="pagination.pageSize"
        :total="pagination.total"
        layout="sizes, total, prev, pager, next"
      />
    </div>
  </div>
</template>
<style lang="less" scoped>
.m-table {
  width: 100%;
  :deep(.cell) {
    display: flex;
    align-items: center;
  }

  .status-wrap {
    display: flex;
    align-items: center;

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
      margin-right: 5px;
    }
    .passed {
      background: #3ac295;
    }
    .failed {
      background: #f66f6a;
    }
    .running {
      background: #54a9f9;
    }
    .init {
      background: #e9edfa;
    }
  }
  .operation-column {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    .link {
      color: #526ecc;
      &:hover {
        text-decoration: underline;
      }
      &.disabled {
        color: var(--el-button-disabled-text-color, #b4b7bd);
        cursor: not-allowed;
        text-decoration: unset;
      }
    }
  }
}
</style>
