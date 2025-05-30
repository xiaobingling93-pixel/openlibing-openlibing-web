<template>
  <div>
    <el-table
      ref="applyTableRef"
      :data="applyTableData"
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
      max-height="calc(100vh - 250px)"
    >
      <template #empty>
        <Empty />
      </template>

      <el-table-column
        v-for="columnItem in applyTableColumn"
        :column-key="columnItem.prop"
        :label="columnItem.label"
        :prop="columnItem.prop"
        :min-width="columnItem.width"
      >
        <template #default="{ row }">
          <div v-if="columnItem.prop === 'operate'">
            <el-tooltip effect="dark" content="撤销" placement="top" show-after="1000">
              <el-button link @click="revokeApplication(row)">
                <el-icon size="18">
                  <CircleClose />
                </el-icon>
              </el-button>
            </el-tooltip>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <div class="cl-pagination">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pagination.pageNum"
        :page-sizes="pagination.pageSizes"
        :page-size="pagination.pageSize"
        :total="pagination.total"
        background
        layout="total, sizes , prev, pager, next , jumper"
      >
      </el-pagination>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, reactive, onBeforeMount } from 'vue';
import Empty from '@/components/Empty.vue';

const applyTableRef = ref(null);
const applyTableData = ref([]);
const applyTableColumn = ref([
  {
    label: '名称',
    prop: 'name',
    width: '350px',
  },
  {
    label: '最近一次执行',
    prop: 'latest_run',
    width: '350px',
  },
  {
    label: '工作流',
    prop: 'process',
    width: '200px',
  },
  {
    label: '开始时间&执行时长',
    prop: 'startTime',
    width: '200px',
  },
  {
    label: '操作',
    prop: 'operate',
    width: '150px',
  },
]);

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});

const handleSizeChange = val => {
  pagination.value.pageNum = 1;
  pagination.value.pageSize = val;
  getApplyTableData();
};

const handleCurrentChange = val => {
  pagination.value.pageNum = val;
  getApplyTableData();
};

const getApplyTableData = () => {
  applyTableData.value = [];
  // for (let i = 0; i < 21; i++) {
  //   applyTableData.value.push({
  //     name: `name${i}`,
  //   });
  // }
  // pagination.value.total = applyTableData.value.length;
};

const revokeApplication = row => {
  console.log(row);
};

onBeforeMount(() => {
  getApplyTableData();
});
</script>

<style lang="less" scoped>
.cl-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
