<template>
  <div class="pipeline-container">
    <div v-if="!showDetail" class="pipeline-list-wrap">
      <el-table
        v-loading="pipelineTableLoading"
        ref="pipelineTableRef"
        :data="pipelineTableData"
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
      >
        <template #empty>
          <Empty />
        </template>

        <el-table-column
          v-for="columnItem in pipelineTableColumn"
          :label="columnItem.label"
          :prop="columnItem.prop"
          :width="columnItem.width"
        >
          <template #default="{ row }">
            <div v-if="columnItem.prop === 'name'" class="flex-center">
              <i
                class="icon icon-right-o"
                style="color: #50d4ab"
                v-if="row.latest_run.status === 'COMPLETED'"
              ></i>
              <i
                class="icon icon-error-o"
                style="color: #f66f6a"
                v-else-if="row.latest_run.status === 'FAILED'"
              ></i>
              <i
                class="icon icon-running-o icon-is-loading"
                style="color: #5e7ce0"
                v-else-if="row.latest_run.status === 'RUNNING'"
              ></i>
              <i class="icon icon-forbidding-o" style="color: #d7d8da" v-else></i>
              <span class="ml-5">
                <el-link>{{ row.name }}</el-link>
              </span>
            </div>
            <div v-else-if="columnItem.prop === 'latest_run'">
              <div class="executed-content-container">
                <div class="executed-content-title">
                  <el-link
                    v-if="row?.latest_run?.run_number"
                    @click="showPipelineDetail(row)"
                    class="title"
                    :title="`# ${row?.latest_run.run_number} ${extractRepoName(row?.latest_run.build_params?.git_url)} ${row?.latest_run?.build_params?.message}`"
                  >
                    {{
                      `# ${row?.latest_run.run_number} ${extractRepoName(row?.latest_run.build_params?.git_url)} ${row?.latest_run?.build_params?.message}`
                    }}
                  </el-link>
                  <div v-else>该任务尚未执行</div>
                </div>
              </div>
            </div>
            <div v-else-if="columnItem.prop === 'startTime'">
              <div>
                <div class="flex-center">
                  <el-icon size="14"><Calendar /></el-icon>
                  <span class="ml-5">
                    <div v-if="row.latest_run.start_time">
                      {{ dayjs(row.latest_run.start_time).format('YYYY-MM-DD HH:mm:ss') }}
                    </div>
                    <div v-else>--</div>
                  </span>
                </div>
                <div class="flex-center">
                  <el-icon size="14"><Clock /></el-icon>
                  <span class="ml-5">
                    <div v-if="row.latest_run.start_time">
                      {{ convertSecondsToHMS(row.latest_run.start_time, row.latest_run.end_time) }}
                    </div>
                    <div v-else>--</div>
                  </span>
                </div>
              </div>
            </div>
            <div v-else-if="columnItem.prop === 'process'">
              <div v-if="row?.latest_run?.stage_status_list" class="flex-center">
                <div v-for="(item, index) in row.latest_run.stage_status_list" class="flex-center">
                  <div
                    class="step-line"
                    :style="{ backgroundColor: getColor(item.status) }"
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
                    v-else-if="item.status === 'FAILED'"
                  ></i>
                  <i
                    class="icon icon-running-o icon-is-loading"
                    style="color: #5e7ce0"
                    v-else-if="item.status === 'RUNNING'"
                  ></i>
                  <i class="icon icon-forbidding-o" style="color: #d7d8da" v-else></i>
                  <div
                    v-if="index !== row.latest_run.stage_status_list.length - 1"
                    class="step-line"
                    :style="{ backgroundColor: getColor(item.status) }"
                  ></div>
                </div>
              </div>
              <div v-else>--</div>
            </div>
            <div v-else-if="columnItem.prop === 'operate'">
              <el-tooltip
                v-if="row.latest_run.status === 'RUNNING'"
                class="box-item"
                effect="dark"
                content="停止"
                placement="top"
              >
                <el-icon class="operate-icon" size="24" @click="stopPipeline(row)"
                  ><VideoPause
                /></el-icon>
              </el-tooltip>
              <el-tooltip v-else class="box-item" effect="dark" content="执行" placement="top">
                <el-icon class="operate-icon" size="24" @click="executePipeline(row)"
                  ><VideoPlay
                /></el-icon>
              </el-tooltip>
              <!-- <el-tooltip class="box-item" effect="dark" content="更多操作" placement="top">
                <el-icon class="operate-icon" size="24"><MoreFilled /></el-icon>
              </el-tooltip> -->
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
    <pipelineDetail
      v-else
      :pipelineDetailData="pipelineDetailData"
      @returnPipeline="returnPipeline"
    ></pipelineDetail>
    <el-drawer v-model="showDrawer" size="30%" destroy-on-close>
      <template #header>
        <div class="execute-config-title">执行配置</div>
      </template>
      <template #default>
        <div class="source-setting">
          <div class="source-txt">代码源</div>
          <div class="source-code-table">
            <div class="source-header">
              <div class="repo-column">仓库</div>
              <div class="branch-label-column">分支/标签</div>
            </div>
            <div>
              <div class="source-content-row">
                <div class="repository-form repo-column">
                  <div class="repository-txt">
                    {{
                      extractRepoName(executePipelineDrawerData?.latest_run.build_params?.git_url)
                    }}
                  </div>
                </div>
                <div class="branch-label-column repository-form">
                  <el-select v-model="branchLabelValue" disabled style="width: 120px">
                    <el-option
                      v-for="item in branchLabelOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                  <el-select v-model="branchLabelSubValue" disabled style="margin-left: 20px">
                    <el-option
                      v-for="item in branchLabelSubOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </div>
              </div>
              <div class="source-content-row">
                <div class="repository-form repo-column">
                  <div class="repository-txt">代码仓类型</div>
                </div>
                <div class="branch-label-column repository-form">
                  <el-select v-model="gitTypeValue">
                    <el-option
                      v-for="item in gitTypeValueOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </div>
              </div>
            </div>
          </div>
        </div>
        <el-collapse v-model="activeDrawerNames">
          <el-collapse-item name="1">
            <template #title>
              <div class="execution-txt">运行参数配置</div>
            </template>
            <template #default>
              <div class="execution-table">
                <div class="execution-header">
                  <div class="name-column">名称</div>
                  <div class="type-column">类型</div>
                  <div class="value-column">默认值</div>
                </div>
                <div>
                  <div
                    class="execution-content-row"
                    v-for="(item, index) in executionParams"
                    :key="index"
                  >
                    <el-input v-model="item.name" class="name-content-column" />
                    <el-select v-model="item.type" disabled class="type-content-column">
                      <el-option
                        v-for="typeItem in executionTypeOptions"
                        :key="typeItem.value"
                        :label="typeItem.label"
                        :value="typeItem.value"
                      />
                    </el-select>
                    <el-input v-model="item.value" class="value-content-column" />
                    <el-icon style="color: #409eff; font-size: 18px; margin: 0 5px; cursor: pointer"
                      ><CirclePlus @click="addIp(index)"
                    /></el-icon>
                    <el-icon style="color: #f78686; font-size: 18px; cursor: pointer"
                      ><Remove @click="subIp(index)" v-if="executionParams.length > 1"
                    /></el-icon>
                  </div>
                </div>
              </div>
            </template>
          </el-collapse-item>
        </el-collapse>
      </template>
      <template #footer>
        <div style="display: flex; justify-content: center">
          <el-button type="primary" @click="confirmClick">执行</el-button>
          <el-button @click="cancelClick">取消</el-button>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import Empty from '@/components/Empty.vue';
import pipelineDetail from './pipelineDetail.vue';
import {
  VideoPlay,
  VideoPause,
  MoreFilled,
  Calendar,
  Clock,
  CirclePlus,
  Remove,
} from '@element-plus/icons-vue';
import { getPipelineList, postPipelineRun, postPipelineStop } from '@/api/api';
import dayjs from 'dayjs';
import { ElMessage } from 'element-plus';
import { useAppStore } from '@/stores/app';

const app = useAppStore();
// 获取仓库名
const extractRepoName = (url = '') => {
  const match = url.match(/\/([^/]+)\.git$/);
  return match ? match[1] : '';
};

const pipelineTableColumn = ref([
  {
    label: '名称',
    prop: 'name',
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
  },
  {
    label: '操作',
    prop: 'operate',
    width: '250px',
  },
]);
const pipelineTableData = ref([]);
const pipelineTableLoading = ref(false);

const getPipelineListData = () => {
  getPipelineList(
    {
      data: {
        offset: (pagination.value.pageNum - 1) * pagination.value.pageSize,
        limit: pagination.value.pageSize,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  )
    .then(res => {
      if (res.code === 200) {
        pipelineTableData.value = res.data.pipelines;
        pagination.value.total = res.data.total;
      }
      pipelineTableLoading.value = false;
    })
    .catch(() => {
      pipelineTableData.value = [];
      pagination.value.total = 0;
      pipelineTableLoading.value = false;
    });
};

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});

const handleSizeChange = val => {
  pipelineTableLoading.value = true;
  pagination.value.pageNum = 1;
  pagination.value.pageSize = val;
  getPipelineListData();
};

const handleCurrentChange = val => {
  pipelineTableLoading.value = true;
  pagination.value.pageNum = val;
  getPipelineListData();
};

// 计算时长
const convertSecondsToHMS = (start_Time, end_Time) => {
  const startTime = dayjs(start_Time); // 开始时间
  const endTime = dayjs(end_Time); // 结束时间
  const durationInSeconds = endTime.diff(startTime, 'second');
  // 计算小时、分钟和秒
  const hours = Math.floor(durationInSeconds / 3600); // 1小时 = 3600秒
  const minutes = Math.floor((durationInSeconds % 3600) / 60); // 余下秒数计算分钟
  const seconds = durationInSeconds % 60; // 余下秒数

  return `${hours}h ${minutes}m ${seconds}s`;
};

// 根据状态获取颜色
const getColor = status => {
  let color = '';

  switch (status) {
    case 'COMPLETED':
      color = '#50d4ab';
      break;
    case 'FAILED':
      color = '#f66f6a';
      break;
    case 'RUNNING':
      color = '#5e7ce0';
      break;
    default:
      color = '#d7d8da';
  }

  return color;
};

const showDetail = ref(false);
const pipelineDetailData = ref({});

const showPipelineDetail = row => {
  showDetail.value = true;
  pipelineDetailData.value = row;
};

const returnPipeline = () => {
  showDetail.value = false;
};

const showDrawer = ref(false);
const branchLabelValue = ref('branch');
const branchLabelOptions = ref([
  {
    label: '分支',
    value: 'branch',
  },
  {
    label: '标签',
    value: 'label',
  },
]);
const branchLabelSubValue = ref('');
const branchLabelSubOptions = ref([]);

const gitTypeValue = ref('codehub');
const gitTypeValueOptions = ref([
  {
    label: 'codehub',
    value: 'codehub',
  },
  {
    label: 'gitee',
    value: 'gitee',
  },
  {
    label: 'github',
    value: 'github',
  },
  {
    label: 'gitcode',
    value: 'gitcode',
  },
  {
    label: 'gitlab',
    value: 'gitlab',
  },
]);

const activeDrawerNames = ref(['1']);
const executionParams = ref([
  {
    name: '',
    type: 'string',
    value: '',
  },
]);

const executionTypeOptions = ref([
  {
    label: '字符串',
    value: 'string',
  },
]);

const executePipelineDrawerData = ref({});

// 执行流水线
const executePipeline = rowData => {
  showDrawer.value = true;
  executePipelineDrawerData.value = rowData;

  // TODO
  branchLabelSubOptions.value = [
    {
      label: rowData.latest_run?.build_params?.target_branch || '',
      value: rowData.latest_run?.build_params?.target_branch || '',
    },
  ];
  branchLabelSubValue.value = rowData.latest_run?.build_params?.target_branch || '';
};

const addIp = index => {
  const tmp = {
    name: '',
    type: 'string',
    value: '',
  };
  executionParams.value.splice(index + 1, 0, tmp);
};
const subIp = index => {
  executionParams.value.splice(index, 1);
};

const closeDrawer = () => {
  showDrawer.value = false;
  executionParams.value = [
    {
      name: '',
      type: 'string',
      value: '',
    },
  ];
  gitTypeValue.value = 'codehub';
};

const confirmClick = () => {
  let variables = executionParams.value.map(item => {
    return {
      name: item.name,
      value: item.value,
    };
  });
  postPipelineRun(
    {
      data: {
        branch: branchLabelSubValue.value,
        buildType: branchLabelValue.value,
        repo: executePipelineDrawerData.value?.latest_run?.build_params?.git_url,
        gitType: gitTypeValue.value,
        pipelineId: executePipelineDrawerData.value.pipeline_id,
        variables,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  ).then(res => {
    if (res.code === 200) {
      closeDrawer();
      getPipelineListData();
    } else {
      ElMessage.error(res.msg || '未知错误');
    }
  });
};

const cancelClick = () => {
  closeDrawer();
};

const stopPipeline = row => {
  postPipelineStop(
    {
      params: {
        pipelineRunId: row.latest_run?.pipeline_run_id,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  ).then(res => {
    if (res.code === 200) {
      getPipelineListData();
      ElMessage({
        message: '流水线已停止',
        type: 'success',
      });
    } else {
      ElMessage.error(res.msg || '未知错误');
    }
  });
};

let intervalId = null; // 保存轮询的 ID

// 开始轮询
const startPolling = () => {
  if (intervalId) return; // 防止重复启动轮询
  intervalId = setInterval(getPipelineListData, 5000);
};

// 停止轮询
const stopPolling = () => {
  if (intervalId) {
    clearInterval(intervalId); // 清除轮询
    intervalId = null;
  }
};

watch(pipelineTableData, () => {
  let flag = false;
  pipelineTableData.value.forEach(item => {
    if (item.latest_run?.status === 'RUNNING') {
      flag = true;
    }
  });

  flag ? startPolling() : stopPolling();
});

// 在组件销毁时清理轮询
onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId); // 清除轮询
    intervalId = null;
  }
});

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      showDetail.value = false;
      pipelineTableLoading.value = true;
      getPipelineListData();
    }
  },
  {
    immediate: true,
  },
);

onMounted(() => {});
</script>

<style scoped lang="less">
.pipeline-container {
  height: 100%;
  width: 100%;
  background-color: #fff;
  padding: 10px;

  .step-line {
    width: 5px;
    height: 1px;
  }

  .operate-icon {
    margin: 0 5px;
    cursor: pointer;
  }
}

.pipeline-list-wrap {
  .executed-content-container {
    margin: 2px 0;
    display: flex;
    flex-direction: column;
    justify-content: center;

    .executed-content-title {
      height: 22px;
      display: flex;

      .title {
        display: inline-block;
        height: 22px;
        font-size: 14px;
        color: #252b3a;
        line-height: 22px;
        margin-right: 4px;
        cursor: pointer;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    // .executed-content-hub {
    //   margin-top: 2px;
    //   display: flex;
    //   align-items: center;
    //   line-height: 22px;
    // }
  }
}

.flex-center {
  display: flex;
  align-items: center;
}

.ml-5 {
  margin-left: 5px;
}

.execute-config-title {
  height: 28px;
  width: calc(100% - 16px);
  line-height: 28px;
  font-weight: 700;
  text-align: left;
  color: #252b3a;
  font-size: 18px;
}

.source-setting {
  margin-bottom: 20px;

  .source-txt {
    margin-bottom: 12px;
    font-weight: 700;
    color: #252b3a;
  }
  .source-code-table {
    .source-header {
      display: flex;
      width: 100%;
      background: #f2f5fc;
      border-radius: 6px 6px 0 0;

      & > div {
        padding-left: 20px;
        font-size: 12px;
        font-weight: 700;
        height: 42px;
        line-height: 42px;
      }
      .repo-column {
        width: 220px;
      }
      .branch-label-column {
        width: calc(100% - 220px);
      }
    }

    .source-content-row {
      display: flex;
      width: 100%;

      & > div {
        height: 44px;
        padding: 6px 0 5px 20px;
        border-bottom: 1px solid #dfe1e6;
      }

      .repo-column {
        width: 220px;
      }

      .repository-form {
        display: flex;
        flex-direction: row;

        .repository-txt {
          margin-left: 8px;
          margin-top: 5px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }

      .branch-label-column {
        width: calc(100% - 220px);
      }
    }
  }
}

.execution-txt {
  margin-left: 4px;
  font-size: 14px;
  font-weight: 700;
  color: #252b3a;
}

.execution-table {
  .execution-header {
    display: flex;
    width: 100%;
    background: #f2f5fc;
    border-radius: 6px 6px 0 0;

    & > div {
      padding-left: 20px;
      font-size: 12px;
      font-weight: 700;
      height: 42px;
      line-height: 42px;
    }

    .name-column {
      flex: 3;
    }
    .type-column {
      flex: 2;
    }

    .value-column {
      flex: 4;
    }
  }

  .execution-content-row {
    display: flex;
    align-items: center;
    width: 100%;
    border-bottom: 1px solid #dfe1e6;

    .name-content-column {
      padding: 10px;
      flex: 3;
    }
    .type-content-column {
      padding: 10px;
      flex: 2;
    }

    .value-content-column {
      padding: 10px;
      flex: 4;
    }
  }
}

.cl-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.icon-is-loading {
  animation: rotateInfinite 2s linear infinite; /* 无限旋转 */
}

@keyframes rotateInfinite {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
