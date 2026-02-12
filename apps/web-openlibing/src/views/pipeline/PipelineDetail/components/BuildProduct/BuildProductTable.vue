<script setup>
import Empty from '#/components/Empty.vue';

defineProps({
  products: {
    type: Array,
    required: true,
  },
  maxHeight: {
    type: [String, Number],
    default: '',
  },
});
</script>

<template>
  <div class="table-card">
    <el-table
      :data="products"
      class="table-common"
      :max-height="maxHeight || undefined"
    >
      <template #empty>
        <Empty />
      </template>
      <el-table-column
        label="产物名称"
        prop="productName"
        min-width="400"
        show-overflow-tooltip
      >
        <template #default="scope">
          <a
            :href="scope.row.url"
            download
            class="link-text"
            :class="{ disabled: !scope.row.url }"
            >{{ scope.row.productName }}</a
          >
        </template>
      </el-table-column>
      <el-table-column
        label="来源任务"
        prop="taskName"
        min-width="200"
        show-overflow-tooltip
      />
      <el-table-column
        label="产物类型"
        prop="type"
        min-width="200"
        show-overflow-tooltip
      >
        <template #default="scope">
          <span>{{ scope.row.type ?? '未定义' }}</span>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<style lang="less" scoped>
.table-card {
  margin-top: 8px;
  border-radius: 6px;
  border: 1px solid #e8eeff;
  background: #fff;
  box-shadow: 0 2px 8px rgba(37, 43, 58, 0.06);
  overflow: hidden;
}
.table-card :deep(.el-table) {
  border-radius: 6px;
}
.link-text {
  color: var(--el-color-primary, #526ecc);
  &:hover {
    text-decoration: underline;
  }
  &.disabled {
    color: var(--el-button-disabled-text-color, #b4b7bd);
    cursor: not-allowed;
    text-decoration: unset;
  }
}
</style>
