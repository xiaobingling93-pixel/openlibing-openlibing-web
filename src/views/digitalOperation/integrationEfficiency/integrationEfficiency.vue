<template>
  <div class="container-integration-efficiency">
    <div class="search-wrap">
      <div class="m-date-picker">
        <el-date-picker
          v-model="searchDateValue"
          type="daterange"
          unlink-panels
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :shortcuts="shortcuts"
          size="default"
          :clearable="false"
          value-format="YYYY-MM-DD"
          @change="searchTable"
        />
      </div>
    </div>
    <div class="m-table">
      <el-table
        :data="tableData"
        ref="tableRef"
        stripe
        @sort-change="sortChange"
        :header-cell-style="{
          background: '#eff3f8',
          height: '48px',
        }"
        :row-style="{
          height: '48px',
          borderColor: '#DFE1E6',
        }"
        max-height="calc(100vh - 220px)"
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column
          v-for="columnItem in tableColumns"
          :label="columnItem.label"
          :prop="columnItem.prop"
          :min-width="columnItem.width"
          :sortable="columnItem.sortable"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <div
              v-if="
                columnItem.prop === 'successRate' ||
                columnItem.prop === 'buildSuccessRate' ||
                columnItem.prop === 'deploySuccessRate' ||
                columnItem.prop === 'testSuccessRate'
              "
              class="m-flex-center"
            >
              {{ row[columnItem.prop] ? `${(row[columnItem.prop] * 100).toFixed(2)}%` : '-' }}
            </div>
            <div v-else-if="columnItem.prop === 'pipelineName'">
              <el-button
                type="text"
                @click="jumpToPipeline(row)"
                v-uem-record="{ operationModule: '跳转流水线详情' }"
                >{{ row.pipelineName }}</el-button
              >
            </div>
            <div v-else-if="columnItem.prop === 'failedCount'">
              <el-button
                type="text"
                @click="jumpToPipeline(row, 'failedCount')"
                v-uem-record="{ operationModule: '跳转流水线详情' }"
                >{{ row.failedCount }}</el-button
              >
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
          layout="total , sizes, prev, pager, next , jumper"
        >
        </el-pagination>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import Empty from '@/components/Empty.vue';
import { Search } from '@element-plus/icons-vue';
import dayjs from 'dayjs';
import { getPipelineRunSummaryAxios } from '@/api/api.ts';
import { useAppStore } from '@/stores/app';
import useRouterActive from '@/hooks/routerActive.js';
import { useRouter } from 'vue-router';

const router = useRouter();
const active = useRouterActive();
const app = useAppStore();
const searchDateValue = ref([dayjs().format('YYYY-MM-DD'), dayjs().format('YYYY-MM-DD')]);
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

const searchTable = () => {
  pagination.value.pageNum = 1;
  getPipelineRunSummary();
};

const tableData = ref([]);
const tableRef = ref(null);
const tableLoading = ref(false);
const tableColumns = ref([
  {
    label: '流水线名称',
    prop: 'pipelineName',
    width: 180,
    sortable: 'custom',
  },
  {
    label: '流水线失败次数',
    prop: 'failedCount',
    width: 100,
    sortable: 'custom',
  },
  {
    label: '流水线运行总数',
    prop: 'runCount',
    width: 100,
    sortable: 'custom',
  },
  {
    label: '流水线成功率',
    prop: 'successRate',
  },
  {
    label: '构建次数',
    prop: 'buildCount',
    sortable: 'custom',
  },
  {
    label: '构建成功率',
    prop: 'buildSuccessRate',
  },
  {
    label: '部署次数',
    prop: 'deployCount',
    sortable: 'custom',
  },
  {
    label: '部署成功率',
    prop: 'deploySuccessRate',
  },
  {
    label: '测试次数',
    prop: 'testCount',
    sortable: 'custom',
  },
  {
    label: '测试成功率',
    prop: 'testSuccessRate',
  },
  {
    label: '平均耗时',
    prop: 'avgTime',
  },
]);
const pagination = ref({
  pageNum: 1,
  pageSizes: [10, 20, 50, 100],
  pageSize: 10,
  total: 0,
});

const addDate = date => {
  return dayjs(date).add(1, 'day').format('YYYY-MM-DD');
};

const getPipelineRunSummary = () => {
  tableLoading.value = true;
  getPipelineRunSummaryAxios(
    {
      data: {
        pageNumber: pagination.value.pageNum,
        pageSize: pagination.value.pageSize,
        startTime: searchDateValue.value ? searchDateValue.value[0] : '',
        endTime: searchDateValue.value ? addDate(searchDateValue.value[1]) : '',
        sortField: sortField.value,
        sortType: sortType.value,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
      enabledAuth: active.value,
    },
  )
    .then(res => {
      if (res.code === 200) {
        tableData.value = res.data.data;
        pagination.value.total = res.data.total;
      }
    })
    .catch(err => {
      tableData.value = [];
      pagination.value.total = 0;
    })
    .finally(() => {
      tableLoading.value = false;
    });
};

const handleSizeChange = val => {
  pagination.value.pageSize = val;
  pagination.value.pageNum = 1;
  getPipelineRunSummary();
};

const handleCurrentChange = val => {
  pagination.value.pageNum = val;
  getPipelineRunSummary();
};

const sortField = ref('');
const sortType = ref('DESC');

const sortChange = data => {
  if (data.order) {
    sortType.value = data.order === 'descending' ? 'DESC' : 'ASC';
    sortField.value = data.prop;
  } else {
    sortType.value = '';
    sortField.value = '';
  }

  getPipelineRunSummary();
};

const jumpToPipeline = (row, propName) => {
  let queryParam = {
    pipelineId: row.pipelineId,
  };
  if (propName === 'failedCount') {
    queryParam.status = 'FAILED';
    queryParam.startDate = searchDateValue.value ? searchDateValue.value[0] : '';
    queryParam.endDate = searchDateValue.value ? searchDateValue.value[1] : '';
  }
  router.push({
    name: 'pipelineDetail',
    query: queryParam,
  });
};

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      getPipelineRunSummary();
    }
  },
  {
    immediate: true,
  },
);

onMounted(() => {});
</script>

<style lang="less" scoped>
.m-flex-center {
  display: flex;
  align-items: center;
}

.container-integration-efficiency {
  background-color: #ffffff;
  border-radius: 4px;
  height: 100%;
  padding: 16px 24px;

  .search-wrap {
    display: flex;
    justify-content: flex-end;
    margin: 0 0 10px;

    .m-date-picker {
      width: 350px;
      margin-left: 20px;
    }
  }

  .m-table {
    width: 100%;

    :deep(.cell) {
      display: flex;
      align-items: center;
    }
  }

  .cl-pagination {
    padding: 0 20px;
    margin-top: 30px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
