<script setup>
import { computed } from 'vue';

import JsonDiffViewer from './JsonDiffViewer.vue';

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  detail: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['update:modelValue']);

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

const compareRows = computed(() => [
  {
    oldData: props.detail?.oldData,
    newData: props.detail?.newData,
  },
]);
</script>

<template>
  <el-dialog
    v-model="dialogVisible"
    title="数据详情对比"
    width="900"
    class="dialog-common detail-dialog"
  >
    <div class="top-content">
      <div class="item">
        <div class="item-label">操作模块：</div>
        <div class="item-value">
          {{ detail?.operationModule || detail?.module || '--' }}
        </div>
      </div>
      <div class="item">
        <div class="item-label">触发人员：</div>
        <div class="item-value">
          {{ detail?.accountName || detail?.operator || '--' }}
        </div>
      </div>
    </div>
    <div class="main-content">
      <JsonDiffViewer
        v-for="(row, index) in compareRows"
        :key="`diff-${index}`"
        :old-data="row.oldData"
        :new-data="row.newData"
      />
    </div>
  </el-dialog>
</template>

<style scoped lang="scss">
.detail-dialog :deep(.el-dialog__body) {
  padding: 12px 20px 18px;
}

.detail-dialog :deep(.el-dialog) {
  border-radius: 8px;
}

.top-content {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  .item {
    display: flex;
    margin-right: 80px;
    .item-label {
      color: #666;
    }
    .item-value {
      color: #000;
    }
  }
}

.main-content {
  :deep(.el-table) {
    border-radius: 0 0 4px 4px;
  }
}
</style>
