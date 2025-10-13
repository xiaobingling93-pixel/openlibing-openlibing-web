<template>
  <div class="majun-table">
    <el-table
      :data="tableData"
      :header-cell-style="{
        background: '#eff3f8',
        height: '48px',
      }"
      :row-style="{
        height: '48px',
        borderColor: '#DFE1E6',
      }"
      stripe
      class="list"
      style="width: 100%"
      :height="tableHeight"
      :max-height="tableMaxHeight"
      @sort-change="sortChange"
      :row-key="rowKey"
      :lazy="lazy"
      :load="load"
      :tree-props="treeProps"
      :expand-row-keys="expands"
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
.majun-table {
  .el-table {
    // border: 1px solid #ccc;
    .el-table__empty-block {
      width: 100% !important;
    }
  }
  thead {
    tr {
      border: 1px solid #e2e3e8;
    }
  }
}
</style>
