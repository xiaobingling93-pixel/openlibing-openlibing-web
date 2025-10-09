<template>
  <div class="prTable-container">
    <div class="sca-table">
      <el-table
        ref="multipleTable"
        :data="dataList"
        :header-cell-style="{
          background: '#eff3f8',
          height: '48px',
        }"
        :row-style="{
          height: '48px',
          borderColor: '#DFE1E6',
        }"
        max-height="calc(100vh - 480px)"
        border
      >
        <template #empty>
          <Empty />
        </template>
        <template v-for="column in columns" :key="column.prop">
          <el-table-column
            :label="column.label"
            :min-width="column.width || '140'"
            :prop="column.prop"
            :sortable="column.sortable"
            show-overflow-tooltip
          >
            <template #default="scope">
              <span
                v-if="column.link"
                class="isClick"
                @click="handleCellClick(column, scope.row)"
                >{{ scope.row[column.prop] || 0 }}</span
              >
              <span v-else-if="column.notNumber">{{ scope.row[column.prop] || '--' }}</span>
              <span v-else>{{ scope.row[column.prop] || 0 }}</span>
            </template>
          </el-table-column>
        </template>
      </el-table>
    </div>
    <sca-pagination
      :hidden="pagination.total < 10"
      v-model:page="pagination.currentPage"
      v-model:limit="pagination.pageSize"
      :page-sizes="pagination.pageSizes"
      :total="pagination.total"
      @pagination="handlePageChange"
    />
  </div>
</template>

<script>
import Empty from '@/components/Empty.vue';

export default {
  name: 'PRLocal',
  components: {
    Empty,
  },
  props: {
    columns: {
      type: Array,
      default: () => {
        return [];
      },
    },
    dataList: {
      type: Array,
      default: () => {
        return [];
      },
    },
    pagination: {
      type: Object,
      default: () => {
        return {
          currentPage: 1,
          pageSize: 10,
          total: 0,
          pageSizes: [10, 20, 30, 50, 100, 200],
        };
      },
    },
  },
  data() {
    return {};
  },
  computed: {},
  watch: {},
  created() {},
  methods: {
    handleCellClick(column, rowInfo) {
      this.$emit(column.fnName, { prop: column.prop, data: rowInfo, param: column.param });
    },
    handlePageChange({ page, limit }) {
      this.$emit('pageChange', { page, limit });
    },
  },
};
</script>

<style lang="less" scoped>
.prTable-container {
  .isClick {
    cursor: pointer;
    color: #4971ff;
  }
}
</style>
