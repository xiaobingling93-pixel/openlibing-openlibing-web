<template>
  <div class="publish-table-container">
    <el-table
      ref="pipelineTableRef"
      class="pipelineTable"
      :data="dataList"
      stripe
      style="width: 100%"
      :header-cell-style="{
        background: '#eff3f8',
        height: '48px',
      }"
      :row-style="{
        height: '48px',
        borderColor: '#DFE1E6',
      }"
      max-height="calc(100vh - 200px)"
      @filter-change="filterChange"
      @selection-change="handleSelectionChange"
    >
      <template #empty>
        <Empty />
      </template>

      <el-table-column
        v-for="column in columns"
        :key="column.prop"
        :column-key="column.prop"
        :label="column.label"
        :prop="column.prop"
        :min-width="column.width"
        :filters="column.filters"
      >
        <template #default="{ row }">
          <div
            v-if="column.fnName && (row[column.prop] || row[column.prop] === 0)"
            class="link"
            @click="handleCellClick(column, row)"
          >
           <span>{{ row[column.prop] }}</span>
          </div>
          <div v-else>
            <span>{{ row[column.prop] || '--' }}</span>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <div v-if="!hidePagination" class="cl-pagination">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pagination ? pagination.pageNum : 0"
        :page-sizes="pagination ? pagination.pageSizes: [10, 20, 50, 100]"
        :page-size="pagination ? pagination.pageSize : 10"
        :total="pagination ? pagination.total : 0"
        background
        layout="total, sizes , prev, pager, next , jumper"
      >
      </el-pagination>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, toRefs } from 'vue';
import Empty from '@/components/Empty.vue';

const props = defineProps([
  'dataList',
  'columns',
  'pagination',
  'hidePagination'
]);

const {
  dataList,
  columns,
  pagination,
  hidePagination
} = toRefs(props);

const emit = defineEmits([
  'selectionChange',
  'filterChange',
  'handleCellClick',
  'currentPageChange',
  'sizeChange'
]);

const handleSelectionChange = (data) => {
  emit('selectionChange', data)
}

const filterChange = (filters) => {
  emit('filterChange', filters)
}

const handleCellClick = (column, rowInfo) => {
  emit(column.fnName, column.prop, rowInfo)
}

const handleCurrentChange = (val) => {
  emit('currentPageChange', val)
}

const handleSizeChange = (val) => {
  emit('sizeChange', val)
}

</script>

<style lang="less" scoped>
.publish-table-container{
  .link:hover{
    cursor: pointer;
    color: #4971ff;
  }
 .cl-pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }
}
</style>