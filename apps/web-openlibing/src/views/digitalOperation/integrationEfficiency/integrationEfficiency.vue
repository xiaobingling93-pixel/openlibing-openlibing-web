<template>
  <div class="container-integration-efficiency">
    <div class="ow-container">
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
          @sort-change="sortChange"
          :header-cell-style="{
            background: '#f4f6fa',
            height: '40px',
            borderBottom: '1px solid #f0f0f0',
            fontSize: '14px',
            color: '#191919',
            fontWeight: 'bold',
            lineHeight: '20px',
          }"
          :row-style="{
            fontSize: '14px',
            color: '#191919',
          }"
          :max-height="tableHeight"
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
                v-if="columnItem.prop === 'successRate'"
                class="m-flex-center"
              >
                {{ getSuccessRateStr(row, columnItem.prop) }}
              </div>
              <div v-else-if="columnItem.prop === 'pipelineName'">
                <el-button
                  type="text"
                  @click="jumpToPipeline(row)"
                  v-uem-record="{ operationModule: '跳转流水线详情' }"
                >
                  {{ row.pipelineName }}
                </el-button>
              </div>
              <div v-else-if="columnItem.prop === 'failedCount'">
                <el-button
                  type="text"
                  @click="jumpToPipeline(row, 'failedCount')"
                  v-uem-record="{ operationModule: '跳转流水线详情' }"
                >
                  {{ row.failedCount }}
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          v-show="pagination.total > 0"
          class="designed-pagination"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.pageNum"
          :page-sizes="pagination.pageSizes"
          :page-size="pagination.pageSize"
          :total="pagination.total"
          background
          layout="sizes,total,prev,pager,next"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import { getPipelineRunSummaryAxios } from '@/api/api.ts';
import Empty from '@/components/Empty.vue';
import useRouterActive from '@/hooks/routerActive.js';
import { useAppStore } from '@/stores/app';
import dayjs from 'dayjs';
import { useVbenMainContentHeight } from '#/hooks/useVbenMainContentHeight.ts';

const router = useRouter();
const active = useRouterActive();
const app = useAppStore();
const searchDateValue = ref([
  dayjs().format('YYYY-MM-DD'),
  dayjs().format('YYYY-MM-DD'),
]);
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

const { computedHeight: tableHeight } = useVbenMainContentHeight(170);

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

const addDate = (date) => {
  return dayjs(date).add(1, 'day').format('YYYY-MM-DD');
};

const getPipelineRunSummary = () => {
  tableLoading.value = true;
  getPipelineRunSummaryAxios(
    {
      data: {
        projectId: app.projectInfo?.projectId,
        pageNumber: pagination.value.pageNum,
        pageSize: pagination.value.pageSize,
        startTime: searchDateValue.value ? searchDateValue.value[0] : '',
        endTime: searchDateValue.value ? addDate(searchDateValue.value[1]) : '',
        sortField: sortField.value,
        sortType: sortType.value,
      },
    },
    {
      enabledAuth: active.value,
    },
  )
    .then((res) => {
      if (res.code === 200) {
        tableData.value = res.data.data;
        pagination.value.total = res.data.total;
      }
    })
    .catch((err) => {
      tableData.value = [];
      pagination.value.total = 0;
    })
    .finally(() => {
      tableLoading.value = false;
    });
};

function getSuccessRateStr(row, prop) {
  if (row.runCount === 0) {
    return '--';
  } else {
    return row[prop] || row[prop] === 0
      ? `${(row[prop] * 100).toFixed(2)}%`
      : '-';
  }
}

const handleSizeChange = (val) => {
  pagination.value.pageSize = val;
  pagination.value.pageNum = 1;
  getPipelineRunSummary();
};

const handleCurrentChange = (val) => {
  pagination.value.pageNum = val;
  getPipelineRunSummary();
};

const sortField = ref('');
const sortType = ref('DESC');

const sortChange = (data) => {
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
  const queryParam = {
    pipelineId: row.pipelineId,
  };
  if (propName === 'failedCount') {
    queryParam.status = 'FAILED';
    queryParam.startDate = searchDateValue.value
      ? searchDateValue.value[0]
      : '';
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
@import '#/assets/css/shared/designed/designed_pagination.less';

.m-flex-center {
  display: flex;
  align-items: center;
}

.container-integration-efficiency {
  height: 100%;
  padding: 20px;
  .ow-container {
    height: 100%;
    padding: 20px;
    background-color: #ffffff;
    border-radius: 6px;
    overflow: auto;
  }

  .search-wrap {
    display: flex;
    margin: 0 0 10px;

    .m-date-picker {
      width: 350px;
    }
  }

  .m-table {
    width: 100%;
    height: calc(100% - 42px);

    :deep(.cell) {
      display: flex;
      align-items: center;
    }
  }

  .cl-pagination {
    margin-top: 10px;
    display: flex;
  }
}
</style>
