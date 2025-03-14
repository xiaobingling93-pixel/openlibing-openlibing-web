<template>
  <div class="pipeline-container">
    <div v-if="!showDetail" class="pipeline-list-wrap">
      <div class="pipeline-groups-aside" :class="{ 'is-expand': showGroupTree }">
        <div class="pipeline-groups-container">
          <div class="pipeline-groups-header">
            <span class="title">分组</span>
            <span
              class="operate-container"
              v-uem-record="{ operationModule: '分组' }"
              @click="handleShowGroupTree"
            >
              <i class="icon-nav-collapse"></i>
            </span>
          </div>
          <div class="group-tree-layout">
            <pipelineGroupTree
              :currentPipelineGroup="currentPipelineGroup"
              :treeData="groupTreeData"
              @chosePipelineGroup="chosePipelineGroup"
            ></pipelineGroupTree>
          </div>
        </div>
      </div>
      <div class="right-content-wrap">
        <div class="toolbar">
          <div
            :style="{ visibility: showGroupTree ? 'hidden' : 'visible' }"
            class="pipeline-group-header flex-center"
            @click="handleShowGroupTree"
          >
            <i class="icon-list-view"></i>
            <i class="icon-nav-expand"></i>
            <div class="flex-center">
              <i class="icon-file-close"></i>
              <div class="group-name ellipsis" :title="currentPipelineGroup.name">
                {{ currentPipelineGroup.name }}
              </div>
            </div>
          </div>
          <div class="ml-10 flex-center">
            <label>标题检索:</label>
            <el-input style="width: 300px" class="ml-10" v-model="queryParam.name"
                      :prefix-icon="Search" @change="query"
                      placeholder="请输入流水线名称" clearable></el-input>
          </div>
          <el-button
            v-if="canHandle('pipeline_whitelist')"
            type="primary"
            class="manage-btn"
            @click="handleShowPipelineManage"
          >
            白名单管理
          </el-button>
        </div>
        <el-table
          ref="pipelineTableRef"
          class="pipelineTable"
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
          @filter-change="filterChange"
        >
          <template #empty>
            <Empty />
          </template>

          <el-table-column
            v-for="columnItem in pipelineTableColumn"
            :column-key="columnItem.prop"
            :label="columnItem.label"
            :prop="columnItem.prop"
            :min-width="columnItem.width"
            :filters="columnItem.filters"
          >
            <template #default="{ row }">
              <div
                v-if="columnItem.prop === 'name'"
                class="flex-center"
                @click="handleShowHistory(row)"
              >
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
                  <template v-if="row?.latest_run?.run_number">
                    <div class="executed-content-title">
                      <el-link
                        @click="showPipelineDetail(row)"
                        class="title"
                        :title="`# ${row?.latest_run.run_number} ${extractRepoName(row?.latest_run.build_params?.git_url)} ${row?.latest_run?.build_params?.message}`"
                      >
                        {{
                          `# ${row?.latest_run.run_number} ${extractRepoName(row?.latest_run.build_params?.git_url)} ${row?.latest_run?.build_params?.message}`
                        }}
                      </el-link>
                    </div>
                    <div class="executor" :title="`执行人：${row?.latest_run.executor_name}`">
                      <el-icon class="mr-5"><Pointer /></el-icon>
                      <span>{{ `${row?.latest_run.executor_name}` }}</span>
                    </div>
                  </template>
                  <div v-else class="executed-content-title">
                    <div>该任务尚未执行</div>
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
                        {{
                          convertSecondsToHMS(row.latest_run.start_time, row.latest_run.end_time)
                        }}
                      </div>
                      <div v-else>--</div>
                    </span>
                  </div>
                </div>
              </div>
              <div v-else-if="columnItem.prop === 'process'">
                <div v-if="row?.latest_run?.stage_status_list" class="flex-center">
                  <div
                    v-for="(item, index) in row.latest_run.stage_status_list"
                    class="flex-center"
                  >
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
                      v-else-if="item.status === 'FAILED' || item.status === 'CANCELED'"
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
    </div>
    <pipelineDetail
      v-else
      ref="pipelineDetailRef"
      :pipelineRowDetailData="pipelineRowDetailData"
      @returnPipeline="returnPipeline"
      @emitExecute="executeDetail"
      @emitStop="stopDetail"
    ></pipelineDetail>
    <el-drawer v-model="showDrawer" size="800px" destroy-on-close @close="closeDrawer">
      <template #header>
        <div class="execute-config-title">执行配置</div>
      </template>
      <template #default>
        <div>
          <div class="source-setting">
            <div class="source-txt">代码源</div>
            <div class="source-code-table">
              <div class="source-header">
                <div class="repo-column" style="width: 450px">仓库</div>
                <div class="branch-label-column">资源类型</div>
                <div class="branch-label-column">分支/标签</div>
              </div>
              <div>
                <div class="source-content-row">
                  <div class="repository-form repo-column">
                    <div class="repository-txt">
                      {{ pipelineDetailData?.sources?.[0]?.params?.repo_name }}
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
                    <el-input v-model="branchLabelSubValue" style="margin-left: 20px"></el-input>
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
                  <el-form ref="ruleFormRef" :model="ruleForm" label-width="auto">
                    <div>
                      <div
                        class="execution-content-row"
                        v-for="(item, index) in executionParams"
                        :key="index"
                      >
                        <el-form-item
                          :rules="itemRules"
                          :label="''"
                          style="margin: 0"
                          :prop="'executionParams.' + index + '.name'"
                        >
                          <el-input v-model="item.name" class="name-content-column" />
                        </el-form-item>
                        <el-select v-model="item.type" disabled class="type-content-column">
                          <el-option
                            v-for="typeItem in executionTypeOptions"
                            :key="typeItem.value"
                            :label="typeItem.label"
                            :value="typeItem.value"
                          />
                        </el-select>

                        <el-select
                          v-if="item.name === 'repo' && isUbmc"
                          v-model="item.value"
                          class="value-content-column"
                        >
                          <el-option
                            v-for="typeItem in repoList"
                            :key="typeItem"
                            :label="typeItem"
                            :value="typeItem"
                          />
                        </el-select>
                        <el-input v-else v-model="item.value" class="value-content-column" />

                        <el-icon
                          style="color: #409eff; font-size: 18px; margin: 0 5px; cursor: pointer"
                          ><CirclePlus @click="addIp(index)"
                        /></el-icon>
                        <el-icon style="color: #f78686; font-size: 18px; cursor: pointer"
                          ><Remove @click="subIp(index)" v-if="executionParams.length > 1"
                        /></el-icon>
                      </div>
                    </div>
                  </el-form>
                </div>
              </template>
            </el-collapse-item>
          </el-collapse>
        </div>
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
import { ref, onMounted, onUnmounted, watch, nextTick, reactive, computed } from 'vue';
import Empty from '@/components/Empty.vue';
import pipelineDetail from './pipelineDetail.vue';
import pipelineGroupTree from './pipelineGroupTree.vue';
import {
  VideoPlay,
  VideoPause,
  MoreFilled,
  Calendar,
  Clock,
  CirclePlus,
  Remove,
  Pointer,
  Search
} from '@element-plus/icons-vue';
import {
  getPipelineList,
  postPipelineRun,
  postPipelineStop,
  getPipelineDetailAxios,
  getPipelineGroupTreeAxios,
} from '@/api/api';
import dayjs from 'dayjs';
import { ElMessage } from 'element-plus';
import { useAppStore } from '@/stores/app';
import { getRepoList } from '../../api/api.ts';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();
const route = useRoute();
const app = useAppStore();
const ubmcProjectId = import.meta.env.MODE === 'production' ? 2 : 100141;
const isUbmc = computed(() => {
  return app.projectInfo.projectId === ubmcProjectId;
});
const repoList = ref([]);
const ruleFormRef = ref(null);
const rules = ref([]);

watch(
  isUbmc,
  async () => {
    if (isUbmc.value) {
      const res = await getRepoList(
        {},
        {
          restfulParams: {
            projectId: app.projectInfo?.projectId,
          },
        },
      );

      repoList.value = res?.data || [];
    }
  },
  { immediate: true },
);

// 获取仓库名
const extractRepoName = (url = '') => {
  const match = url.match(/\/([^/]+)\.git$/);
  return match ? match[1] : '';
};

const detailExecute = ref(false);

const pipelineTableRef = ref(null);
const pipelineTableColumn = ref([
  {
    label: '名称',
    prop: 'name',
    width: '350px',
    filters: [
      {
        text: '已完成',
        value: 'COMPLETED'
      },
      {
        text: '进行中',
        value: 'RUNNING'
      },
      {
        text: '失败',
        value: 'FAILED'
      },
      {
        text: '已停止',
        value: 'CANCELED'
      },
      {
        text: '暂停',
        value: 'PAUSED'
      },
      {
        text: '挂起',
        value: 'SUSPEND'
      },
      {
        text: '忽略',
        value: 'IGNORED'
      },
    ]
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
const pipelineTableData = ref([]);
const pipelineTableLoading = ref(false);
const byGroup = ref(false);
const currentPipelineGroup = ref({
  name: '全部分组',
  children: [],
});
const queryParam = reactive({
  name: '',
  status: []
})

function query() {
  pagination.value.pageNum = 1;
  pagination.value.pageSize = 10;
  getPipelineListData();
}

function filterChange(filters) {
  queryParam.status = filters.name
  query()
}

const getPipelineListData = () => {
  getPipelineList(
    {
      data: {
        ...queryParam,
        offset: (pagination.value.pageNum - 1) * pagination.value.pageSize,
        limit: pagination.value.pageSize,
        byGroup: byGroup.value,
        groupPathId: currentPipelineGroup.value.path_id,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
      disabledLoading: showDetail.value,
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
const pipelineRowDetailData = ref({}); // 流水线表格行数据

// 流水线详情
const showPipelineDetail = row => {
  pipelineRowDetailData.value = row;
  showDetail.value = true;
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

const activeDrawerNames = ref(['1']);
const executionParams = ref([
  {
    name: '',
    type: 'string',
    value: '',
  },
]);
const ruleForm = ref({
  executionParams,
});

const itemRules = [
  {
    validator: (rule, value, callback) => {
      const len = executionParams.value.filter(i => i.name === value).length;

      if (len > 1) {
        callback(new Error('重复名称'));
      } else {
        callback();
      }
    },
    trigger: 'change',
  },
];

const executionTypeOptions = ref([
  {
    label: '字符串',
    value: 'string',
  },
]);

const pipelineDetailRef = ref(null);
const pipelineDetailData = ref({}); // 流水线详情
const drawerLoading = ref(false);

// 执行流水线
const executePipeline = async rowData => {
  showDrawer.value = true;
  drawerLoading.value = true;

  await getPipelineDetailAxios(
    {},
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
        pipelineId: rowData.pipeline_id,
      },
    },
  )
    .then(res => {
      pipelineDetailData.value = res.data || {};
      branchLabelSubValue.value = res.data?.sources?.[0]?.params?.default_branch || '';
      if (res.data?.variables?.length) {
        executionParams.value = res.data.variables.map(item => {
          return {
            name: item.name,
            type: 'string',
            value: item.value,
          };
        });
      }
    })
    .finally(() => {
      drawerLoading.value = false;
    });
};

const executeDetail = async val => {
  await executePipeline({ pipeline_id: val });
  detailExecute.value = true;
};

const refreshDetail = () => {
  pipelineDetailRef.value.refresh();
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
  pipelineDetailData.value = {};
  branchLabelSubValue.value = '';
  executionParams.value = [
    {
      name: '',
      type: 'string',
      value: '',
    },
  ];
};

const confirmClick = async () => {
  await ruleFormRef.value.validate();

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
        repo: pipelineDetailData.value?.sources?.[0]?.params?.git_url,
        gitType: pipelineDetailData.value?.sources?.[0]?.params?.git_type,
        endpointId: pipelineDetailData.value?.sources?.[0]?.params?.endpoint_id,
        pipelineId: pipelineDetailData.value?.id,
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
      if (detailExecute.value) {
        refreshDetail();
      }
      detailExecute.value = false;
    } else {
      ElMessage.error(res.msg || '未知错误');
    }
  });
};

const cancelClick = () => {
  closeDrawer();
};

const stopDetail = async detail => {
  await stopPipeline(detail);
  refreshDetail();
};

const stopPipeline = async row => {
  await postPipelineStop(
    {
      params: {
        pipelineId: row.pipeline_id,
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

// 执行历史
const handleShowHistory = data => {
  pipelineRowDetailData.value = data;
  showDetail.value = true;
  nextTick(() => {
    pipelineDetailRef.value.activeName = 'history';
  });
};

const showGroupTree = ref(false);
const groupTreeData = ref([
  {
    name: '全部分组',
    children: [],
  },
]);

const getPipelineGroupTree = () => {
  getPipelineGroupTreeAxios(
    {},
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  ).then(res => {
    groupTreeData.value[0].children = res.data?.body || [];
  });
};

const handleShowGroupTree = () => {
  showGroupTree.value = !showGroupTree.value;
};

const chosePipelineGroup = data => {
  if (data.name === '全部分组') {
    byGroup.value = false;
  } else {
    byGroup.value = true;
  }
  pagination.value.pageNum = 1;
  currentPipelineGroup.value = data;
  pipelineTableLoading.value = true;
  getPipelineListData();
};

const handleShowPipelineManage = () => {
  router.push({ name: 'pipelineManage' });
};

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      showDetail.value = false;
      pipelineTableLoading.value = true;
      getPipelineListData();
      getPipelineGroupTree();
    }
  },
  {
    immediate: true,
  },
);

onMounted(() => {});
</script>

<style scoped lang="less">
.mr-5 {
  margin-right: 5px;
}
.ml-10 {
  margin-left: 10px;
}
.ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pipeline-container {
  height: 100%;
  width: 100%;
  background-color: #fff;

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
  height: 100%;
  width: 100%;
  display: flex;

  .pipeline-groups-aside {
    background: #ffffff;
    width: 0px;
    height: 100%;
    position: relative;
    flex-shrink: 0;
    z-index: 10;
    transition: width 0.2s linear;

    &.is-expand {
      width: 260px;
    }

    .pipeline-groups-container {
      position: absolute;
      right: 0;
      top: 0;
      width: 260px;
      height: 100%;
      padding: 12px;

      .pipeline-groups-header {
        display: flex;
        margin-bottom: 6px;
        align-items: center;
        justify-content: space-between;

        .title {
          font-size: 16px;
          font-weight: 700;
        }

        .operate-container {
          min-width: 32px;
          min-height: 32px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          border-radius: 2px;
          padding: 0 8px;

          &:hover {
            background: #ebebeb;
          }
        }
      }

      .group-tree-layout {
        position: relative;
        height: calc(100% - 40px);
      }
    }
  }

  .right-content-wrap {
    background: #f5f5f5;
    padding: 20px 20px;
    width: 100%;
    flex: auto;
    overflow: hidden;

    .toolbar {
      display: flex;
      align-items: center;
      margin-bottom: 10px;

      .pipeline-group-header {
        padding: 0 8px;
        border-radius: 4px;

        &:hover {
          background: #ebebeb;
          cursor: pointer;

          .icon-list-view {
            display: none;
          }

          .icon-nav-expand {
            display: inline-block;
          }
        }

        .icon-nav-expand {
          display: none;
        }

        .icon-file-close {
          background-image: url('../..//assets/images/pipeline/devcloud.png');
          background-size: 512px 487px;
          display: inline-block;
          background-position: -175px -412px;
          width: 32px;
          height: 32px;
          transform: scale(0.6);
        }

        .group-name {
          display: inline-block;
          font-size: 14px;
          font-weight: 700;
          color: #252b3a;
          line-height: 22px;
          max-width: 240px;
        }
      }
      .manage-btn {
        margin-left: auto;
      }
    }
    :deep(.pipelineTable) {
      .el-table__column-filter-trigger {
        margin-left: 10px;
      }
    }
  }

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

    .executor {
      display: flex;
      align-items: center;
      justify-content: flex-start;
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
      flex: 2;
    }
    .type-column {
      flex: 2;
    }

    .value-column {
      flex: 6;
    }
  }

  .execution-content-row {
    display: flex;
    align-items: center;
    width: 100%;
    border-bottom: 1px solid #dfe1e6;

    .name-content-column {
      padding: 0;
      flex: 2;
      width: 158px;
    }
    .type-content-column {
      padding: 20px;
      flex: 2;
    }

    .value-content-column {
      padding: 10px;
      flex: 6;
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
