<template>
  <div class="majun-table">
    <el-table
      :data="tableData"
      :header-cell-style="{
        background: '#f4f6fa',
        height: '40px',
        borderBottom: '1px solid #f0f0f0',
        fontSize: '12px',
        lineHeight: '20px',
      }"
      :row-style="{
        height: '40px',
      }"
      class="list"
      style="width: 100%"
      :height="tableHeight || undefined"
      :max-height="tableMaxHeight"
      @sort-change="sortChange"
      :row-key="rowKey"
      :lazy="lazy"
      :load="load"
      :tree-props="treeProps"
      :expand-row-keys="expands"
      :show-overflow-tooltip="true"
      @expand-change="expandChange"
      ref="majunTable"
      @selection-change="selectionChange"
    >
      <template #empty>
        <Empty />
      </template>
      <template #default>
        <slot></slot>
      </template>
    </el-table>
  </div>
</template>

<script>
import Empty from '@/components/Empty.vue';

export default {
  name: 'MajunTable',
  components: {
    Empty,
  },
  props: {
    tableData: {
      type: Array,
      default: () => [],
    },
    tableHeight: {
      type: String,
      default: '',
    },
    tableMaxHeight: {
      type: [String, undefined],
      default: undefined,
    },
    rowKey: {
      type: [Function, String],
      default: null,
    },
    lazy: {
      type: Boolean,
      default: false,
    },
    load: {
      type: Function,
      default: null,
    },
    treeProps: {
      type: Object,
      default: () => {
        return { children: 'children', hasChildren: 'hasChildren' };
      },
    },
    expands: {
      type: Object,
      default: () => {},
    },
  },
  methods: {
    sortChange(val) {
      this.$emit('sortChange', val);
    },
    expandChange(row, expanded) {
      this.$emit('expandChange', { row, expanded });
    },
    selectionChange(val) {
      this.$emit('selectionChange', val);
    },
  },
};
</script>

<style lang="less" scoped>
.el-table {
  --el-table-border: 1px solid #dbdbdb;
  --el-table-border-color: #dbdbdb;
  --el-table-text-color: #000;
}
.majun-table {
  .el-table {
    .el-table__empty-block {
      width: 100% !important;
    }
    :deep(.el-table__border-left-patch),
    &.el-table--border::before,
    &.el-table--border::after,
    &.el-table--border :deep(.el-table__inner-wrapper::after) {
      background: transparent;
    }
  }
  thead {
    tr {
      border: none;
    }
  }
  :deep(th),
  :deep(td) {
    border-left: none !important;
    border-right: none !important;
  }
  :deep(th .cell) {
    align-items: center;
  }
}
</style>
