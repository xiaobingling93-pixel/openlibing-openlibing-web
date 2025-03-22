<template>
  <div class="execution-history-container">
    <div class="query-list">
      <div class="query-item">
        <label>创建时间:</label>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          unlink-panels
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :shortcuts="shortcuts"
          size="default"
          :clearable="false"
          value-format="YYYY-MM-DD"
          @change="search"
        />
      </div>
    </div>
    <div class="table">
      <publishTable 
        :data-list="tableData"
        :columns="columns"
        :pagination="pagination"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
const router = useRouter();
const route = useRoute();
import dayjs from 'dayjs';
import publishTable from '../components/publishTable.vue';
import {
  getPublishReviewHistoryById,
} from '@/api/api';

const shortcuts = [
  {
    text: '前一周',
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
      return [start, end];
    },
  },
  {
    text: '前一个月',
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
      return [start, end];
    },
  },
  {
    text: '前三个月',
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
      return [start, end];
    },
  },
];
const dateRange = ref([
  dayjs().subtract(1, 'month').format('YYYY-MM-DD'),
  dayjs().format('YYYY-MM-DD'),
]);
const columns = ref([
  { label: '执行信息', prop: 'infor' },
  { label: '仓库', prop: 'repo' },
  { label: '分支', prop: 'branch' },
  { label: '创建人', prop: 'creator' },
  { label: '创建时间', prop: 'createTime' },
  { label: '状态', prop: 'status' },
])
const currentReviewId = ref('');
const tableData = ref([]);

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});

const search = () => {
  pagination.value.pageNum = 1;
  getTableData();
};

const getTableData = () => {
  const { pageNum, pageSize } = pagination.value;
  getPublishReviewHistoryById(
    {
      data: {
        pageNum,
        pageSize,
        dateRange: dateRange.value
      }
    },
    {},
  ).then(res => {
    const { code, data } = res;
    if(code === 200) {
      const { list, total } = data;
      tableData.value = list || [];
      pagination.value.total = total || 0;
    } else {
      tableData.value = [];
      pagination.value.total = 0;
    }
  }).catch(() => {
    tableData.value = [];
    pagination.value.total = 0;
  });
};

onMounted(() => {
  const { id } = route.query;
  currentReviewId.value = Array.isArray(id) ? id[0] : id || '';
});

</script>

<style lang="less" scoped>
.execution-history-container{
  .query-list{
    display: flex;
    justify-content: flex-end;
    align-items: center;
    margin-bottom: 16px;
    .query-item{
      display: flex;
      align-items: center;
      label{
        margin-right: 12px;
      }
    }
  }
}
</style>