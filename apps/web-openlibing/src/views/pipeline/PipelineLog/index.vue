<script setup>
import { computed, reactive, ref, watch } from 'vue';

import {
  getPipelineOperationLogList,
  getPipelineOperationLogTargets,
  getPipelineOperationLogUsers,
} from '@/api/api';
import Empty from '@/components/Empty.vue';
import { useAppStore } from '@/stores/app';

import DetailDialog from './DetailDialog.vue';

const defaultQuery = {
  dateRange: [],
  operationModule: '',
  operation: '',
  operationTargetName: '',
  operator: '',
  logResult: '',
};

const app = useAppStore();
const queryForm = reactive({ ...defaultQuery });
const tableData = ref([]);
const tableLoading = ref(false);

const operationOptions = [
  {
    label: '新增定时任务',
    value: 'ADD_SCHEDULE_CONFIG',
    module: 'PIPELINE_CONFIG',
  },
  {
    label: '修改定时任务',
    value: 'MODIFY_SCHEDULE_CONFIG',
    module: 'PIPELINE_CONFIG',
  },
  {
    label: '删除定时任务',
    value: 'DELETE_SCHEDULE_CONFIG',
    module: 'PIPELINE_CONFIG',
  },
  {
    label: '修改并发策略',
    value: 'MODIFY_CONCURRENCY_CONFIG',
    module: 'PIPELINE_CONFIG',
  },
  {
    label: '修改流水线报告',
    value: 'MODIFY_PIPELINE_JOB_CONFIG',
    module: 'PIPELINE_CONFIG',
  },
  {
    label: '修改PR标签',
    value: 'MODIFY_PR_LABEL_CONFIG',
    module: 'PIPELINE_CONFIG',
  },
  {
    label: '修改WebHook',
    value: 'MODIFY_WEBHOOK_CONFIG',
    module: 'PIPELINE_CONFIG',
  },
  {
    label: '修改事件触发',
    value: 'MODIFY_TRIGGER_CONFIG',
    module: 'PIPELINE_CONFIG',
  },
  {
    label: '开启流水线白名单',
    value: 'OPEN_WHITELIST',
    module: 'PIPELINE_WHITELIST',
  },
  {
    label: '关闭流水线白名单',
    value: 'CLOSE_WHITELIST',
    module: 'PIPELINE_WHITELIST',
  },
  {
    label: '同步流水线信息',
    value: 'SYNC_PIPELINE',
    module: 'PIPELINE_SYNC',
  },
  {
    label: '一键同步流水线信息',
    value: 'SYNC_ALL_PIPELINES',
    module: 'PIPELINE_SYNC',
  },
];

const moduleOptions = [
  { label: '流水线配置', value: 'PIPELINE_CONFIG' },
  { label: '流水线白名单', value: 'PIPELINE_WHITELIST' },
  { label: '流水线同步', value: 'PIPELINE_SYNC' },
];

const resultOptions = [
  { label: '成功', value: '1' },
  { label: '失败', value: '0' },
];

const operatorOptions = ref([]);
const targetOptions = ref([]);

const detailVisible = ref(false);
const currentDetail = ref(null);
const activeTab = ref('operationLog');
const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});

const operationLabelMap = operationOptions.reduce((map, item) => {
  map[item.value] = item.label;
  return map;
}, {});

const moduleLabelMap = moduleOptions.reduce((map, item) => {
  map[item.value] = item.label;
  return map;
}, {});

const resultLabelMap = resultOptions.reduce((map, item) => {
  map[item.value] = item.label;
  return map;
}, {});

const filteredOperationOptions = computed(() => {
  if (!queryForm.operationModule) {
    return operationOptions;
  }
  return operationOptions.filter(
    (item) => item.module === queryForm.operationModule,
  );
});

const buildPayload = () => {
  const payload = {
    projectId: app.projectInfo?.projectId,
    pageNum: pagination.pageNum,
    pageSize: pagination.pageSize,
  };
  if (queryForm.dateRange?.length === 2) {
    payload.startTime = queryForm.dateRange[0];
    payload.endTime = queryForm.dateRange[1];
  }
  if (queryForm.operator) {
    payload.operator = queryForm.operator;
  }
  if (queryForm.operation) {
    payload.operation = queryForm.operation;
  }
  if (queryForm.operationModule) {
    payload.operationModule = queryForm.operationModule;
  }
  if (queryForm.logResult) {
    payload.logResult = queryForm.logResult;
  }
  if (queryForm.operationTargetName) {
    payload.operationTargetName = queryForm.operationTargetName;
  }
  return payload;
};

const fetchTableData = () => {
  if (!app.projectInfo?.projectId) {
    return;
  }
  tableLoading.value = true;
  getPipelineOperationLogList(
    { data: buildPayload() },
    { disabledLoading: true },
  )
    .then((res) => {
      if (res.code === 200) {
        const data = res.data || {};
        tableData.value = data.records || [];
        pagination.total = data.total || 0;
        pagination.pageNum = data.current || pagination.pageNum;
        pagination.pageSize = data.size || pagination.pageSize;
      } else {
        tableData.value = [];
        pagination.total = 0;
      }
    })
    .catch(() => {
      tableData.value = [];
      pagination.total = 0;
    })
    .finally(() => {
      tableLoading.value = false;
    });
};

const normalizeSelectOptions = (data, keyCandidates) => {
  if (!Array.isArray(data)) {
    return [];
  }
  return data
    .map((item) => {
      if (typeof item === 'string') {
        return { label: item, value: item };
      }
      if (item && typeof item === 'object') {
        const key = keyCandidates.find((candidate) => item[candidate]);
        const value = key ? item[key] : item.value || item.label;
        if (!value) {
          return null;
        }
        return { label: value, value };
      }
      return null;
    })
    .filter(Boolean);
};

const fetchOperatorOptions = () => {
  if (!app.projectInfo?.projectId) {
    operatorOptions.value = [];
    return;
  }
  getPipelineOperationLogUsers(
    {
      params: { projectId: app.projectInfo.projectId },
    },
    { disabledLoading: true },
  )
    .then((res) => {
      if (res.code === 200) {
        const data = res.data?.records || res.data?.list || res.data || [];
        operatorOptions.value = normalizeSelectOptions(data, [
          'accountName',
          'userName',
          'operator',
          'name',
          'label',
          'value',
        ]);
      } else {
        operatorOptions.value = [];
      }
    })
    .catch(() => {
      operatorOptions.value = [];
    });
};

const fetchTargetOptions = () => {
  if (!app.projectInfo?.projectId) {
    targetOptions.value = [];
    return;
  }
  getPipelineOperationLogTargets(
    {
      params: { projectId: app.projectInfo.projectId },
    },
    { disabledLoading: true },
  )
    .then((res) => {
      if (res.code === 200) {
        const data = res.data?.records || res.data?.list || res.data || [];
        targetOptions.value = normalizeSelectOptions(data, [
          'operationTargetName',
          'targetName',
          'name',
          'label',
          'value',
        ]);
      } else {
        targetOptions.value = [];
      }
    })
    .catch(() => {
      targetOptions.value = [];
    });
};

const handleQuery = () => {
  pagination.pageNum = 1;
  fetchTableData();
};

const handleSizeChange = (val) => {
  pagination.pageSize = val;
  pagination.pageNum = 1;
  fetchTableData();
};

const handleCurrentChange = (val) => {
  pagination.pageNum = val;
  fetchTableData();
};

const parseJsonSafely = (value) => {
  if (!value) {
    return null;
  }
  if (typeof value === 'object') {
    return value;
  }
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

const handleShowDetail = (row) => {
  currentDetail.value = {
    ...row,
    module: moduleLabelMap[row.operationModule] || row.operationModule,
    oldData: parseJsonSafely(row.oldData),
    newData: parseJsonSafely(row.newData),
  };
  detailVisible.value = true;
};

watch(
  () => app.projectInfo?.projectId,
  (projectId) => {
    if (projectId) {
      fetchTableData();
      fetchOperatorOptions();
      fetchTargetOptions();
    }
  },
  { immediate: true },
);

watch(
  () => queryForm.operationModule,
  (moduleValue) => {
    if (!moduleValue) {
      return;
    }
    const validOperation = operationOptions.some(
      (item) =>
        item.module === moduleValue && item.value === queryForm.operation,
    );
    if (!validOperation) {
      queryForm.operation = '';
    }
  },
);

let queryTimer = null;
watch(
  queryForm,
  () => {
    if (queryTimer) {
      clearTimeout(queryTimer);
    }
    queryTimer = setTimeout(() => {
      handleQuery();
    }, 300);
  },
  { deep: true },
);
</script>

<template>
  <div class="pipeline-log-page">
    <div class="pipeline-log-container">
      <el-tabs v-model="activeTab" class="page-tabs">
        <el-tab-pane label="流水线操作日志" name="operationLog" />
      </el-tabs>
      <div class="pipeline-log-filter">
        <el-form :model="queryForm" inline label-width="80px">
          <el-form-item label="日期">
            <el-date-picker
              v-model="queryForm.dateRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 360px"
            />
          </el-form-item>
          <el-form-item label="操作模块">
            <el-select
              v-model="queryForm.operationModule"
              placeholder="请选择操作模块"
              clearable
              filterable
              style="width: 200px"
            >
              <el-option
                v-for="item in moduleOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="操作类型">
            <el-select
              v-model="queryForm.operation"
              placeholder="请选择操作类型"
              clearable
              filterable
              style="width: 220px"
            >
              <el-option
                v-for="item in filteredOperationOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="操作对象">
            <el-select
              v-model="queryForm.operationTargetName"
              placeholder="请选择操作对象"
              clearable
              filterable
              style="width: 200px"
            >
              <el-option
                v-for="item in targetOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="触发人员">
            <el-select
              v-model="queryForm.operator"
              placeholder="请选择触发人员"
              clearable
              filterable
              style="width: 180px"
            >
              <el-option
                v-for="item in operatorOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="操作结果">
            <el-select
              v-model="queryForm.logResult"
              placeholder="请选择"
              clearable
              style="width: 140px"
            >
              <el-option
                v-for="item in resultOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-form>
      </div>

      <el-table
        class="table-common"
        :data="tableData"
        border
        max-height="calc(100vh - 360px)"
        v-loading="tableLoading"
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column label="日期" width="170px">
          <template #default="{ row }">
            <span>{{ row.operationDate }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作模块" width="140px">
          <template #default="{ row }">
            <span>
              {{ moduleLabelMap[row.operationModule] || row.operationModule }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作类型" width="160px">
          <template #default="{ row }">
            <span>
              {{ operationLabelMap[row.operation] || row.operation }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="备注" min-width="220px">
          <template #default="{ row }">
            <span>{{ row.remark || row.operationContent || '--' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作对象" min-width="200px">
          <template #default="{ row }">
            <span>{{ row.operationTargetName || '--' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="触发人员" width="140px">
          <template #default="{ row }">
            <span>{{ row.accountName || row.operator || '--' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="触发人员ID" width="220px">
          <template #default="{ row }">
            <span>{{ row.accountId || row.operatorId || '--' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作结果" width="100px">
          <template #default="{ row }">
            <span>
              {{ resultLabelMap[row.logResult] || row.logResult || '--' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="数据详情" width="100px">
          <template #default="{ row }">
            <el-button
              type="text"
              class="detail-btn"
              @click="handleShowDetail(row)"
            >
              展示详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pipeline-log-pagination">
        <el-pagination
          :current-page="pagination.pageNum"
          :page-size="pagination.pageSize"
          :page-sizes="pagination.pageSizes"
          :total="pagination.total"
          background
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
    <DetailDialog v-model="detailVisible" :detail="currentDetail" />
  </div>
</template>

<style scoped lang="scss">
.pipeline-log-page {
  padding: 12px 16px;
  background: #f5f7fb;
  min-height: calc(100vh - 120px);
}

.pipeline-log-container {
  background: #fff;
  border-radius: 4px;
  padding: 4px 16px 12px;
}

.page-tabs {
  margin-bottom: 8px;
}

.pipeline-log-filter {
  padding: 12px 16px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  margin-bottom: 12px;
  background: #fff;
}

.pipeline-log-pagination {
  display: flex;
  justify-content: flex-end;
  padding-top: 12px;
}

.detail-btn {
  padding: 0;
}
</style>
