<script setup>
import { onMounted, ref, toRefs, watch } from 'vue';
import { useRoute } from 'vue-router';

import { cancelPipelineQueueAxios, getPipelineQueueAxios } from '@/api/api';
import Empty from '@/components/Empty.vue';
import useRouterActive from '@/hooks/routerActive.js';
import { useAppStore } from '@/stores/app';
import { Calendar, TopLeft } from '@element-plus/icons-vue';
import dayjs from 'dayjs';
import { ElMessage } from 'element-plus';

const props = defineProps(['pipelineId']);
const route = useRoute();
const active = useRouterActive();
const app = useAppStore();
const { pipelineId } = toRefs(props);
const tableData = ref([]);
const tableRef = ref(null);
const tableLoading = ref(false);
const tableColumns = ref([
  {
    label: '触发方式',
    prop: 'triggerType',
  },
  {
    label: '触发时间',
    prop: 'enqueueTime',
  },
  {
    label: 'Merge ID',
    prop: 'mergeId',
  },
  {
    label: '操作',
    prop: 'operation',
    width: '100',
  },
]);
const pagination = ref({
  pageNum: 1,
  pageSizes: [10, 20, 50, 100],
  pageSize: 10,
  total: 0,
});
// 触发来源
const getEventType = (type) => {
  let str = '';
  switch (type) {
    case 'CreateTag': {
      str = 'Tag触发';
      break;
    }
    case 'Issue': {
      str = 'Issue触发';
      break;
    }
    case 'Manual': {
      str = '手动触发';
      break;
    }
    case 'MR': {
      str = 'PR新建触发';
      break;
    }
    case 'Note': {
      str = 'PR评论触发';
      break;
    }
    case 'Push': {
      str = 'PR提交触发';
      break;
    }
    case 'RollBack': {
      str = '回滚执行';
      break;
    }
    case 'Scheduler': {
      str = '定时任务触发';
      break;
    }
    default: {
      break;
    }
  }
  return str;
};
const getPipelineQueue = () => {
  tableLoading.value = true;
  getPipelineQueueAxios(
    {
      data: {
        pipelineId: pipelineId.value,
        offset: (pagination.value.pageNum - 1) * pagination.value.pageSize,
        limit: pagination.value.pageSize,
        status: [],
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
      enabledAuth: active.value,
    },
  )
    .then((res) => {
      if (res.code === 200) {
        tableData.value = res.data.queuedPipelines;
        pagination.value.total = res.data.total;
      }
    })
    .finally(() => {
      tableLoading.value = false;
    });
};
const handleSizeChange = (val) => {
  pagination.value.pageSize = val;
  pagination.value.pageNum = 1;
  getPipelineQueue();
};

const handleCurrentChange = (val) => {
  pagination.value.pageNum = val;
  getPipelineQueue();
};
const refreshTableData = () => {
  pagination.value.pageNum = 1;
  getPipelineQueue();
};
const cancelQueue = (row) => {
  const { id, pipeline_id, pipeline_run_id } = row;
  const params = {
    pipelineQueueId: id,
    pipelineId: pipeline_id,
    pipelineRunId: pipeline_run_id,
  };
  cancelPipelineQueueAxios(
    {
      data: params,
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
      enabledAuth: active.value,
    },
  ).then((res) => {
    if (res.code === 200) {
      ElMessage.success(`取消排队成功`);
      getPipelineQueue();
    }
  });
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
            <div v-if="columnItem.prop === 'triggerType'">
              {{ `${getEventType(row.trigger_type)}(${row.creator_name})` }}
            </div>
            <div v-else-if="columnItem.prop === 'enqueueTime'">
              <div class="m-flex-center">
                <el-icon size="14">
                  <Calendar />
                </el-icon>
                <span class="ml-5">
                  <div v-if="row.enqueue_time">
                    {{ dayjs(row.enqueue_time).format('YYYY-MM-DD HH:mm:ss') }}
                  </div>
                  <div v-else>--</div>
                </span>
              </div>
            </div>
            <div v-else-if="columnItem.prop === 'mergeId'">
              <div class="m-flex-center">
                <span class="ml-5">
                  <div v-if="row.merge_id">
                    {{ merge_id }}
                  </div>
                  <div v-else>--</div>
                </span>
              </div>
            </div>

            <div v-else-if="columnItem.prop === 'operation'">
              <el-tooltip content="取消排队" placement="top">
                <el-button :icon="TopLeft" link @click="cancelQueue(row)" />
              </el-tooltip>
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
  height: calc(100vh - 220px);
  background-color: #ffffff;
  padding: 20px;
  border-radius: 4px;

  .m-table {
    width: 100%;

    :deep(.cell) {
      display: flex;
      align-items: center;
    }
  }
}
</style>
