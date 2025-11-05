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
      <slot></slot>
    </el-table>
  </div>
</template>

<script>
import Empty from '@/majun/src/components/Empty.vue';
export default {
  name: 'MajunTable',
  components: {
    Empty,
  },
  props: {
    tableData: {
      default: () => [],
    },
    rowKey: {
      default: null,
    },
    tableHeight: {
      type: String,
      default: '',
    },
    lazy: {
      default: false,
    },
    load: {
      default: null,
    },
    treeProps: {
      default: () => {
        return { children: 'children', hasChildren: 'hasChildren' };
      },
    },
    expands: {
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

<style lang="less">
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
  .el-tooltip {
    * {
      // overflow: hidden;
    }
  }
  // .list tr {
  //   &.active {
  //     .result {
  //       .cell {
  //         > div {
  //           filter: grayscale(100%);
  //         }
  //       }
  //     }
  //   }
  //   th {
  //     .cell {
  //       padding: 0 0 0 16px;
  //     }
  //   }
  //   td {
  //     // position: relative;
  //     .cell {
  //       width: 100%;
  //       // height: 48px;
  //       padding: 0 0 0 16px;
  //       // display: flex;
  //       // align-items: center;
  //     }
  //   }
  // }
}
</style>
