<script setup>
import { onMounted, reactive, ref, toRefs, watch } from 'vue';
import { useRoute } from 'vue-router';

import { getPipelineTestReportAxios } from '@/api/api';
import Empty from '@/components/Empty.vue';
import useRouterActive from '@/hooks/routerActive.js';
import { useAppStore } from '@/stores/app';
import dayjs from 'dayjs';

const props = defineProps(['pipelineId', 'pipelineRunId', 'stepRunIds']);
const route = useRoute();
const active = useRouterActive();
const app = useAppStore();
const { pipelineId, pipelineRunId, stepRunIds } = toRefs(props);
const tableData = ref([]);
const tableRef = ref(null);
const tableLoading = ref(false);
const tableColumns = ref([
  {
    label: '用例名称',
    prop: 'name',
  },
  {
    label: '用例编号',
    prop: 'number',
  },
  {
    label: '执行结果',
    prop: 'executionResult',
  },
  {
    label: '耗时',
    prop: 'executionTime',
  },
  {
    label: '用例结果',
    prop: 'result',
    width: '150',
  },
  {
    label: '测试环境日志',
    prop: 'env',
    width: '150',
  },
]);
const pagination = reactive({
  pageNum: 1,
  pageSizes: [10, 20, 50, 100],
  pageSize: 10,
  total: 0,
});

const getDuration = (beginTime, endTime) => {
  // 判断空值
  if (!beginTime || !endTime) return '--';

  const start = dayjs(beginTime);
  const end = dayjs(endTime);

  // 判断解析失败
  if (!start.isValid() || !end.isValid()) return '--';

  const diffMs = end.diff(start);

  // 时间差异常
  if (diffMs < 0) return '--';

  const diffSec = Math.floor(diffMs / 1000);

  const h = Math.floor(diffSec / 3600);
  const m = Math.floor((diffSec % 3600) / 60);
  const s = diffSec % 60;

  const pad = (n) =>
    (n > 0 ? `${n}h` : '') + (m ? ` ${m}min` : '') + (s ? ` ${s}s` : '');
  return h ? pad(h) : (m ? `${m}min${s ? ` ${s}s` : ''}` : `${s}s`);
};
const formatExecutionResult = (state) => {
  const stateMap = {
    passed: '通过',
    failed: '失败',
  };
  return stateMap[state] ?? state ?? '--';
};
const getPipelineTestReport = () => {
  tableLoading.value = true;
  getPipelineTestReportAxios(
    {
      params: {
        projectId: app.projectInfo?.projectId,
        pipelineId: pipelineId.value,
        pipelineRunId: pipelineRunId.value,
        stepRunIds: stepRunIds.value,
        pageSize: pagination.pageSize,
        pageNumber: pagination.pageNum,
      },
    },
    {
      enabledAuth: active.value,
    },
  )
    .then((res) => {
      if (res.code === 200) {
        const list = res.data?.list ?? [];
        tableData.value = list.map((v) => {
          const executionResult = formatExecutionResult(v.state);
          const executionTime = getDuration(v.beginTime, v.endTime);
          return {
            ...v,
            executionResult,
            executionTime,
          };
        });
        pagination.total = res.data?.totalCount ?? 0;
      }
    })
    .finally(() => {
      tableLoading.value = false;
    });
};
const handleSizeChange = (val) => {
  pagination.pageSize = val;
  pagination.pageNum = 1;
  getPipelineTestReport();
};

const handleCurrentChange = (val) => {
  pagination.pageNum = val;
  getPipelineTestReport();
};
const refreshTableData = () => {
  pagination.pageNum = 1;
  getPipelineTestReport();
};
watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      refreshTableData();
    }
  },
  {
    immediate: true,
  },
);
onMounted(() => {});
</script>

<template>
  <div class="history-tab-container">
    <div class="m-table">
      <el-table
        :data="tableData"
        ref="tableRef"
        class="table-common"
        max-height="calc(100vh - 400px)"
        show-overflow-tooltip
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column
          v-for="columnItem in tableColumns"
          :key="columnItem.prop"
          :label="columnItem.label"
          :prop="columnItem.prop"
          :min-width="columnItem.minWidth"
          :width="columnItem.width"
        >
          <template #default="{ row }">
            <div
              v-if="columnItem.prop === 'executionResult'"
              class="status-wrap"
            >
              <div :class="row.state" class="status-dot"></div>
              {{ row.executionResult }}
            </div>
            <div v-else-if="columnItem.prop === 'result'">
              <div class="operation-column">
                <a
                  :href="row.resultPreviewUrl"
                  class="link"
                  :class="{ disabled: !row.resultPreviewUrl }"
                  >预览</a
                >
                <a
                  :href="row.resultDownloadUrl"
                  download
                  class="link"
                  :class="{ disabled: !row.resultDownloadUrl }"
                  >下载</a
                >
              </div>
            </div>
            <div v-else-if="columnItem.prop === 'env'">
              <div class="operation-column">
                <a
                  :href="row.envPreviewUrl"
                  class="link"
                  :class="{ disabled: !row.envPreviewUrl }"
                  >预览</a
                >
                <a
                  :href="row.envDownloadUrl"
                  download
                  class="link"
                  :class="{ disabled: !row.envDownloadUrl }"
                  >下载</a>
              </div>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="pagination.total > 0" class="pagination-common">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.pageNum"
          :page-sizes="pagination.pageSizes"
          :page-size="pagination.pageSize"
          :total="pagination.total"
          layout="sizes, total, prev, pager, next"
        />
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
.m-flex-center {
  display: flex;
  align-items: center;
}

.ml-5 {
  margin-left: 5px;
}

.history-tab-container {
  width: 100%;
  height: calc(100vh - 270px);
  background-color: #ffffff;
  padding: 20px;
  border-radius: 4px;

  .m-table {
    width: 100%;

    :deep(.cell) {
      display: flex;
      align-items: center;
    }

    .status-wrap {
      display: flex;
      align-items: center;

      .status-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex-shrink: 0;
        margin-right: 5px;
      }
      .passed {
        background: #3ac295;
      }
      .failed {
        background: #f66f6a;
      }
      .running {
        background: #54a9f9;
      }
      .init {
        background: #e9edfa;
      }
    }
    .operation-column {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      .link {
        color: #526ecc;
        &:hover {
          text-decoration: underline;
        }
        &.disabled {
          color: var(--el-button-disabled-text-color, #b4b7bd);
          cursor: not-allowed;
          text-decoration: unset;
        }
      }
    }
  }
}
</style>
