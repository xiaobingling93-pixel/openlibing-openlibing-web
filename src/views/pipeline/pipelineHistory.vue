<template>
  <div class="history-tab-container">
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
      <div class="status-select">
        <span class="label">状态：</span>
        <el-select
          class="status-select-wrap"
          v-model="searchStatusValue"
          clearable
          multiple
          collapse-tags
          max-collapse-tags="2"
          collapse-tags-tooltip
          placeholder="请选择流水线状态"
          @change="searchTable"
        >
          <el-option
            v-for="item in statusList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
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
          borderColor: '#DFE1E6',
          height: '48px',
        }"
        max-height="calc(100vh - 350px)"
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
        >
          <template #default="{ row }">
            <div v-if="columnItem.prop === 'runMessage'" class="executed-content-container">
              <div class="executed-content-title">
                <a
                  @click="showPipelineDetail(row)"
                  class="title"
                  :title="`# ${row?.run_number} ${row?.build_params?.message}`"
                >
                  {{ `# ${row?.run_number} ${row?.build_params?.message}` }}
                </a>
              </div>
              <div class="exec-code-info">
                <div class="exec-code">
                  <div class="exec-code-icon icon-branch-merge-o"></div>
                  <div class="exec-code-txt">
                    {{ row?.build_params?.target_branch }}
                  </div>
                </div>
                <div class="exec-code" v-if="!!row?.build_params?.commit_id">
                  <div class="exec-code-icon icon-commit"></div>
                  <div class="exec-code-txt">
                    {{ row?.build_params?.commit_id?.slice(0, 8) }}
                  </div>
                </div>
              </div>
            </div>
            <div v-else-if="columnItem.prop === 'status'" class="status-wrap">
              <div :class="getClassName(row.status)" class="status-dot"></div>
              {{ getStatusName(row.status) }}
            </div>
            <div v-else-if="columnItem.prop === 'triggerType'">
              {{ `${getEventType(row.trigger_type)}(${row.executor_name})` }}
            </div>
            <div v-else-if="columnItem.prop === 'process'">
              <div v-if="row?.stage_status_list" class="m-flex-center">
                <div v-for="(item, index) in row.stage_status_list" class="m-flex-center">
                  <div
                    class="step-line"
                    :class="getClassName(item.status)"
                    v-if="index !== 0"
                  ></div>
                  <i
                    class="icon icon-right-o"
                    style="color: #50d4ab"
                    v-if="item.status === 'COMPLETED'"
                  ></i>
                  <i
                    class="icon icon-error-o"
                    style="color: #f66f6a"
                    v-else-if="item.status === 'FAILED' || item.status === 'CANCELED'"
                  ></i>
                  <i
                    class="icon icon-running-o icon-is-loading"
                    style="color: #5e7ce0"
                    v-else-if="item.status === 'RUNNING'"
                  ></i>
                  <i class="icon icon-forbidding-o" style="color: #d7d8da" v-else></i>
                  <div
                    v-if="index !== row.stage_status_list.length - 1"
                    class="step-line"
                    :class="getClassName(item.status)"
                  ></div>
                </div>
              </div>
              <div v-else>--</div>
            </div>
            <div v-else-if="columnItem.prop === 'runTime'">
              <div class="m-flex-center">
                <el-icon size="14">
                  <Calendar />
                </el-icon>
                <span class="ml-5">
                  <div v-if="row.start_time">
                    {{ dayjs(row.start_time).format('YYYY-MM-DD HH:mm:ss') }}
                  </div>
                  <div v-else>--</div>
                </span>
              </div>
            </div>
            <div v-else-if="columnItem.prop === 'runDuration'">
              <div class="m-flex-center">
                <el-icon size="14">
                  <Clock />
                </el-icon>
                <span class="ml-5">
                  <div v-if="row.start_time">
                    {{ convertSecondsToHMS(row.start_time, row.end_time) }}
                  </div>
                  <div v-else>--</div>
                </span>
              </div>
            </div>
            <div v-else-if="columnItem.prop === 'buildParams'">
              <div class="m-flex-center">
                <a class="show-param" @click="showParams(row)">查看详情</a>
              </div>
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
  </div>
  <el-dialog title="参数列表" v-model="showDialog" destroy-on-close append-to-body width="1200">
    <div>
      <el-tabs v-model="activeParamName" type="card" class="pipeline-tab">
        <el-tab-pane name="define" label="自定义参数"> </el-tab-pane>
        <el-tab-pane name="system" label="系统预定参数"></el-tab-pane>
        <el-tab-pane name="common" label="通用参数组"></el-tab-pane>
      </el-tabs>
      <el-table
        ref="paramTable"
        :data="paramData[activeParamName]"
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
        height="450px"
      >
        <template #empty>
          <Empty />
        </template>

        <el-table-column label="名称" prop="name" show-overflow-tooltip />
        <el-table-column label="类型" prop="type" width="100" show-overflow-tooltip />
        <el-table-column label="值" prop="value" show-overflow-tooltip />
        <el-table-column label="描述" prop="description" show-overflow-tooltip />
      </el-table>
    </div>
    <template #footer> </template>
  </el-dialog>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, toRefs, reactive } from 'vue';
import Empty from '@/components/Empty.vue';
import { Search, Calendar, Clock } from '@element-plus/icons-vue';
import dayjs from 'dayjs';
import { getPipelineRunListAxios, getPipelineVars } from '@/api/api.ts';
import { useAppStore } from '@/stores/app';
import { getClassName, getStatusName, convertSecondsToHMS } from '@/utils/tools';
import useRouterActive from '@/hooks/routerActive.js';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const active = useRouterActive();
const app = useAppStore();
const props = defineProps(['pipelineId']);
const { pipelineId } = toRefs(props);
const emit = defineEmits(['showPipelineRunDetail', 'changeList']);

// 默认最近一个月
const searchDateValue = ref([
  dayjs().subtract(1, 'month').format('YYYY-MM-DD'),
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

const searchStatusValue = ref([]);
const statusList = [
  {
    label: '已完成',
    value: 'COMPLETED',
  },
  {
    label: '进行中',
    value: 'RUNNING',
  },
  {
    label: '失败',
    value: 'FAILED',
  },
  {
    label: '已停止',
    value: 'CANCELED',
  },
  {
    label: '暂停',
    value: 'PAUSED',
  },
  {
    label: '挂起',
    value: 'SUSPEND',
  },
  {
    label: '忽略',
    value: 'IGNORED',
  },
];

const searchTable = () => {
  pagination.value.pageNum = 1;
  getPipelineRunHistory();
};

const tableData = ref([]);
const tableRef = ref(null);
const tableLoading = ref(false);
const tableColumns = ref([
  {
    label: '执行信息',
    prop: 'runMessage',
    width: 180,
  },
  {
    label: '状态',
    prop: 'status',
    width: 80,
  },
  {
    label: '触发方式',
    prop: 'triggerType',
    width: 100,
  },
  {
    label: '工作流',
    prop: 'process',
    width: 120,
  },
  {
    label: '执行时间',
    prop: 'runTime',
    sortable: 'custom',
    width: 80,
  },
  {
    label: '执行时长',
    prop: 'runDuration',
    width: 80,
  },
  {
    label: '参数',
    prop: 'buildParams',
    width: 60,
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

  getPipelineRunHistory();
};

const getPipelineRunHistory = () => {
  tableLoading.value = true;
  getPipelineRunListAxios(
    {
      data: {
        pipelineId: pipelineId.value,
        offset: (pagination.value.pageNum - 1) * pagination.value.pageSize,
        limit: pagination.value.pageSize,
        startTime: searchDateValue.value ? dayjs(searchDateValue.value[0]).valueOf() : '',
        endTime: searchDateValue.value ? dayjs(addDate(searchDateValue.value[1])).valueOf() : '',
        sortKey: sortField.value,
        sortDir: sortType.value,
        status: searchStatusValue.value,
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
        tableData.value = res.data.pipeline_runs;
        pagination.value.total = res.data.total;
      }
    })
    .finally(() => {
      tableLoading.value = false;
    });
};

const handleSizeChange = val => {
  pagination.value.pageSize = val;
  pagination.value.pageNum = 1;
  getPipelineRunHistory();
};

const handleCurrentChange = val => {
  pagination.value.pageNum = val;
  getPipelineRunHistory();
};

// 触发来源
const getEventType = type => {
  let str = '';
  switch (type) {
    case 'Manual':
      str = '手动触发';
      break;
    case 'Scheduler':
      str = '定时任务触发';
      break;
    case 'RollBack':
      str = '回滚执行';
      break;
    case 'CreateTag':
      str = 'Tag 触发';
      break;
    case 'Note':
      str = 'Gitee仓库评论触发';
      break;
    case 'Issue':
      str = 'Gitee 仓库Issue触发';
      break;
    case 'MR':
      str = '合并请求触发';
      break;
    case 'Push':
      str = '代码push触发';
      break;
    default:
      break;
  }
  return str;
};

const showDialog = ref(false);
const activeParamName = ref('define');
const paramData = reactive({
  define: [],
  system: [],
  common: [],
});

const showParams = async row => {
  activeParamName.value = 'define';
  await getPipelineVars(
    {
      params: {
        pipelineId: row?.pipeline_id || '',
        pipelineRunId: row?.pipeline_run_id || '',
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  ).then(res => {
    const { code, data, msg } = res;
    if (code === 200) {
      paramData.common = data.common || [];
      paramData.define = data.define || [];
      paramData.system = data.system || [];
    } else {
      ElMessage({ message: msg || '获取流水线参数信息失败', type: 'error' });
    }
  });
  showDialog.value = true;
};

const showPipelineDetail = data => {
  emit('showPipelineRunDetail', data);
};

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      if (route.query?.status) {
        searchStatusValue.value = [route.query?.status];
        searchDateValue.value = [route.query?.startDate, route.query?.endDate];
      }
      searchTable();
    }
  },
  {
    immediate: true,
  },
);

onMounted(() => {});

defineExpose({
  searchTable,
});
</script>

<style lang="less" scoped>
.m-flex-center {
  display: flex;
  align-items: center;
}

.ml-5 {
  margin-left: 5px;
}

.icon-is-loading {
  animation: rotateInfinite 2s linear infinite;
  /* 无限旋转 */
}

@keyframes rotateInfinite {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

.history-tab-container {
  background-color: #f6f6f8;
  width: 100%;
  height: calc(100vh - 210px);
  overflow: scroll;

  .search-wrap {
    display: flex;
    justify-content: flex-start;
    margin: 10px 0;

    .m-date-picker {
      width: 350px;
      margin-left: 20px;
    }

    .status-select {
      display: flex;
      align-items: center;
      margin-left: 20px;

      .label {
        margin-right: 10px;
        width: auto;
        min-width: 50px;
      }

      .status-select-wrap {
        width: 250px;
      }
    }
  }

  .m-table {
    width: 100%;
    padding: 0px 20px;

    :deep(.cell) {
      display: flex;
      align-items: center;
    }

    .executed-content-container {
      width: 100%;
      margin: 2px 0;
      display: flex;
      flex-direction: column;
      justify-content: center;

      .executed-content-title {
        height: 22px;
        display: flex;
        width: 100%;

        .title {
          display: inline-block;
          height: 22px;
          font-size: 14px;
          font-weight: 700;
          color: #252b3a;
          line-height: 22px;
          margin-right: 4px;
          cursor: pointer;
          width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;

          &:hover {
            color: #526ecc;
          }
        }
      }

      .exec-code-info {
        display: flex;
        align-items: center;

        .exec-code {
          display: flex;
          align-items: center;
          margin-right: 8px;
          border-radius: 0;
          font-size: 12px;
          color: #8a8e99;
          line-height: 20px;
          min-width: 46px;
        }

        .exec-code-icon {
          margin-right: 4px;
          color: #8a8e99;
        }

        .exec-code-txt {
          line-height: 22px;
          display: block;
          font-size: 12px;
          color: #8a8e99;
          font-weight: 400;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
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
    }

    .completed {
      background: #3ac295;
    }

    .failed,
    .canceled {
      background: #f66f6a;
    }

    .running {
      background: #54a9f9;
    }

    .init {
      background: #e9edfa;
    }

    .step-line {
      width: 5px;
      height: 1px;
    }

    .show-param {
      color: #526ecc;
      cursor: pointer;
    }
  }

  .cl-pagination {
    padding: 0 20px;
    margin-top: 30px;
    display: flex;
    justify-content: flex-end;
  }
}

:deep(.pipeline-tab) {
  .el-tabs__header {
    border: none;
    margin: 0;
  }

  .el-tabs__nav {
    border: none;
  }

  .el-tabs__item {
    border: none;
  }

  .is-active {
    font-weight: 700;
    background: #f6f6f8;
    border-radius: 2px 2px 0 0;
  }
}
</style>
