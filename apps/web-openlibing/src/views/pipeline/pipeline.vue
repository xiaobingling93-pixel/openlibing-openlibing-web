<script setup>
import {
  onActivated,
  onDeactivated,
  onUnmounted,
  reactive,
  ref,
  watch,
} from 'vue';
import { useRouter } from 'vue-router';

import {
  getPipelineGroupTreeAxios,
  getPipelineList,
  getUserRole,
  postPipelineStop,
  syncAllPipelineInfoAxios,
  syncPipelineInfoAxios,
} from '@/api/api';
import Empty from '@/components/Empty.vue';
import useRouterActive from '@/hooks/routerActive.js';
import { useAppStore } from '@/stores/app';
import PipelineRunDialog from '@/views/pipeline/pipelineRunDialog.vue';
import {
  Calendar,
  Clock,
  Connection,
  Document,
  Pointer,
  Search,
  VideoPause,
  VideoPlay,
} from '@element-plus/icons-vue';
import dayjs from 'dayjs';
import { ElMessage } from 'element-plus';

import pipelineGroupTree from './pipelineGroupTree.vue';
import TipMemberListComp from './TipMemberListComp.vue';

const router = useRouter();
const app = useAppStore();
const active = useRouterActive();

// 获取仓库名
const extractRepoName = (url = '') => {
  const match = url.match(/\/([^/]+)\.git$/);
  return match ? match[1] : '';
};

const pipelineTableRef = ref(null);
const pipelineTableColumn = ref([
  {
    label: '名称',
    prop: 'name',
    width: '350px',
    filters: [
      {
        text: '已完成',
        value: 'COMPLETED',
      },
      {
        text: '进行中',
        value: 'RUNNING',
      },
      {
        text: '失败',
        value: 'FAILED',
      },
      {
        text: '已停止',
        value: 'CANCELED',
      },
      {
        text: '暂停',
        value: 'PAUSED',
      },
      {
        text: '挂起',
        value: 'SUSPEND',
      },
      {
        text: '忽略',
        value: 'IGNORED',
      },
    ],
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
  status: [],
});

const currentPipelineId = ref({});
const showDrawer = ref(false);
const hasAuth = ref(true);

onActivated(() => {
  checkPolling();
});

onDeactivated(() => {
  stopPolling();
});

function query() {
  pagination.value.pageNum = 1;
  pagination.value.pageSize = 10;
  getPipelineListData();
}

function filterChange(filters) {
  queryParam.status = filters.name;
  query();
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
        projectId: app.projectInfo?.projectId,
      },
    },
    {
      disabledLoading: true,
      enabledAuth: active.value,
    },
  )
    .then((res) => {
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

const handleSizeChange = (val) => {
  pipelineTableLoading.value = true;
  pagination.value.pageNum = 1;
  pagination.value.pageSize = val;
  getPipelineListData();
};

const handleCurrentChange = (val) => {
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
const getColor = (status) => {
  let color = '';

  switch (status) {
    case 'COMPLETED': {
      color = '#50d4ab';
      break;
    }
    case 'FAILED': {
      color = '#f66f6a';
      break;
    }
    case 'RUNNING': {
      color = '#5e7ce0';
      break;
    }
    default: {
      color = '#d7d8da';
    }
  }

  return color;
};

const pipelineRowDetailData = ref({}); // 流水线表格行数据

// 流水线详情
const showPipelineDetail = (row) => {
  pipelineRowDetailData.value = row;
  router.push({
    name: 'pipelineDetail',
    query: {
      pipelineId: row.pipeline_id,
      projectId: app.projectInfo?.projectId,
    },
  });
};

const syncPipelineInfo = (row) => {
  syncPipelineInfoAxios({
    data: {
      projectId: app.projectInfo?.projectId,
      pipelineIdList: [row.pipeline_id],
    },
  }).then((res) => {
    if (res.code === 200) {
      getPipelineListData();
      ElMessage({
        message: res.msg,
        type: 'success',
      });
    } else {
      ElMessage.error(res.msg || '未知错误');
    }
  });
};
const loadingSyncAll = ref(false);
const syncAllPipelineInfo = () => {
  loadingSyncAll.value = true;
  syncAllPipelineInfoAxios({
    data: {
      projectId: app.projectInfo?.projectId,
    },
  })
    .then((res) => {
      if (res.code === 200) {
        getPipelineListData();
        ElMessage({
          message: res.msg,
          type: 'success',
        });
      } else {
        ElMessage.error(res.msg || '未知错误');
      }
    })
    .finally(() => {
      loadingSyncAll.value = false;
    });
};

const runPipeline = (row) => {
  currentPipelineId.value = row.pipeline_id;
  showDrawer.value = true;
};

const closeDrawer = (queryList) => {
  if (queryList) {
    handleSizeChange(10);
  }
  showDrawer.value = false;
};

const stopPipeline = async (row) => {
  await postPipelineStop(
    {
      data: {
        projectId: app.projectInfo?.projectId,
        pipelineId: row.pipeline_id,
        pipelineRunId: row.latest_run?.pipeline_run_id,
      },
    },
    {},
  ).then((res) => {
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

function checkPolling() {
  if (!active.value) {
    return;
  }
  let flag = false;
  pipelineTableData.value.forEach((item) => {
    if (item.latest_run?.status === 'RUNNING') {
      flag = true;
    }
  });

  flag ? startPolling() : stopPolling();
}

watch(pipelineTableData, () => {
  checkPolling();
});

// 在组件销毁时清理轮询
onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId); // 清除轮询
    intervalId = null;
  }
});

// 执行历史
const handleShowHistory = (data) => {
  showPipelineDetail(data);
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
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
    },
    {
      enabledAuth: active.value,
    },
  )
    .then((res) => {
      groupTreeData.value[0].children = res.data?.body || [];
    })
    .catch(() => {
      groupTreeData.value[0].children = [];
    });
};

const handleShowGroupTree = () => {
  showGroupTree.value = !showGroupTree.value;
};

const chosePipelineGroup = (data) => {
  byGroup.value = data.name !== '全部分组';
  pagination.value.pageNum = 1;
  currentPipelineGroup.value = data;
  pipelineTableLoading.value = true;
  getPipelineListData();
};

const handleShowPipelineManage = () => {
  router.push({ name: 'pipelineManage' });
};

const handleShowPipelineLog = () => {
  router.push({ name: 'pipelineLog' });
};

const getCurrentProjectAuth = () => {
  // Turing才做此权限判断，其他项目默认有权限
  if (app.projectInfo.projectId !== 300_033) {
    hasAuth.value = true;
    return;
  }
  getUserRole({
    data: {
      pageNum: 1,
      pageSize: 100,
      projectId: app.projectInfo?.projectId,
    },
  }).then((res) => {
    const list = res?.data?.list || [];
    hasAuth.value = list.some(
      (item) => item.role === 'project_manager' || item.role === 'project_cie',
    );
  });
};

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      pipelineTableLoading.value = true;
      getCurrentProjectAuth();
      getPipelineListData();
      getPipelineGroupTree();
    }
  },
  {
    immediate: true,
  },
);
</script>

<template>
  <div class="pipeline-container">
    <div class="pipeline-list-wrap">
      <div
        class="pipeline-groups-aside"
        :class="{ 'is-expand': showGroupTree }"
      >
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
              :current-pipeline-group="currentPipelineGroup"
              :tree-data="groupTreeData"
              @chose-pipeline-group="chosePipelineGroup"
            />
          </div>
        </div>
      </div>
      <div class="right-content-wrap">
        <div class="toolbar">
          <div class="nj-flex-center">
            <div
              :style="{ display: showGroupTree ? 'none' : 'flex' }"
              class="pipeline-group-header nj-flex-center"
              @click="handleShowGroupTree"
            >
              <i class="icon-list-view"></i>
              <i class="icon-nav-expand"></i>
              <div class="nj-flex-center">
                <i class="icon-file-close"></i>
                <div
                  class="group-name ellipsis"
                  :title="currentPipelineGroup.name"
                >
                  {{ currentPipelineGroup.name }}
                </div>
              </div>
            </div>
            <div class="nj-flex-center">
              <el-input
                style="width: 300px"
                v-model="queryParam.name"
                :prefix-icon="Search"
                @change="query"
                placeholder="请输入流水线名称"
                clearable
              />
            </div>
          </div>
          <div class="nj-flex-center">
            <el-tooltip
              placement="left"
              content="已经开启的流水线信息每12小时全量同步一次，开启流水线白名单或点击同步按钮可以手动同步流水线信息"
            >
              <el-button
                :loading="loadingSyncAll"
                text
                class="manage-btn has-icon mr-6"
                @click="syncAllPipelineInfo"
              >
                <el-icon><Connection /></el-icon>
                一键同步
              </el-button>
            </el-tooltip>

            <el-button
              text
              class="manage-btn has-icon mr-6"
              @click="handleShowPipelineLog"
              v-uem-record="{ operationModule: '流水线操作日志' }"
            >
              <el-icon><Document /></el-icon>
              操作日志
            </el-button>

            <el-button
              v-if="canHandle('pipeline_whitelist')"
              text
              class="manage-btn has-icon"
              @click="handleShowPipelineManage"
              v-uem-record="{ operationModule: '流水线白名单管理' }"
            >
              <el-icon><Document /></el-icon>
              白名单管理
            </el-button>
          </div>
        </div>
        <el-table
          ref="pipelineTableRef"
          class="pipelineTable table-common"
          :data="pipelineTableData"
          style="width: 100%"
          max-height="calc(100vh - 280px)"
          @filter-change="filterChange"
        >
          <template #empty>
            <Empty />
          </template>

          <el-table-column
            v-for="columnItem in pipelineTableColumn"
            :key="columnItem.prop"
            :column-key="columnItem.prop"
            :label="columnItem.label"
            :prop="columnItem.prop"
            :min-width="columnItem.width"
            :filters="columnItem.filters"
          >
            <template #default="{ row }">
              <div
                v-if="columnItem.prop === 'name'"
                class="nj-flex-center"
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
                <i
                  class="icon icon-forbidding-o"
                  style="color: #d7d8da"
                  v-else
                ></i>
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
                    <div
                      class="executor"
                      :title="`执行人：${row?.latest_run.executor_name}`"
                    >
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
                  <div class="nj-flex-center">
                    <el-icon size="14"><Calendar /></el-icon>
                    <span class="ml-5">
                      <div v-if="row.latest_run.start_time">
                        {{
                          dayjs(row.latest_run.start_time).format(
                            'YYYY-MM-DD HH:mm:ss',
                          )
                        }}
                      </div>
                      <div v-else>--</div>
                    </span>
                  </div>
                  <div class="nj-flex-center">
                    <el-icon size="14"><Clock /></el-icon>
                    <span class="ml-5">
                      <div v-if="row.latest_run.start_time">
                        {{
                          convertSecondsToHMS(
                            row.latest_run.start_time,
                            row.latest_run.end_time,
                          )
                        }}
                      </div>
                      <div v-else>--</div>
                    </span>
                  </div>
                </div>
              </div>
              <div v-else-if="columnItem.prop === 'process'">
                <div
                  v-if="row?.latest_run?.stage_status_list"
                  class="nj-flex-center"
                >
                  <div
                    v-for="(item, index) in row.latest_run.stage_status_list"
                    :key="index"
                    class="nj-flex-center"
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
                      v-else-if="
                        item.status === 'FAILED' || item.status === 'CANCELED'
                      "
                    ></i>
                    <i
                      class="icon icon-running-o icon-is-loading"
                      style="color: #5e7ce0"
                      v-else-if="item.status === 'RUNNING'"
                    ></i>
                    <i
                      class="icon icon-forbidding-o"
                      style="color: #d7d8da"
                      v-else
                    ></i>
                    <div
                      v-if="
                        index !== row.latest_run.stage_status_list.length - 1
                      "
                      class="step-line"
                      :style="{ backgroundColor: getColor(item.status) }"
                    ></div>
                  </div>
                </div>
                <div v-else>--</div>
              </div>
              <div v-else-if="columnItem.prop === 'operate'">
                <template v-if="hasAuth">
                  <el-tooltip
                    v-if="row.latest_run.status === 'RUNNING'"
                    class="box-item"
                    effect="dark"
                    content="停止"
                    placement="top"
                  >
                    <el-icon
                      class="operate-icon"
                      size="16"
                      @click="stopPipeline(row)"
                    >
                      <VideoPause />
                    </el-icon>
                  </el-tooltip>
                  <el-tooltip
                    v-else
                    class="box-item"
                    effect="dark"
                    content="执行"
                    placement="top"
                  >
                    <el-icon
                      class="operate-icon"
                      size="16"
                      @click="runPipeline(row)"
                    >
                      <VideoPlay />
                    </el-icon>
                  </el-tooltip>
                </template>
                <template v-else>
                  <TipMemberListComp>
                    <el-icon class="disabled-icon" size="16">
                      <VideoPlay />
                    </el-icon>
                  </TipMemberListComp>
                </template>
                <template v-if="hasAuth">
                  <el-tooltip
                    class="box-item"
                    effect="dark"
                    content="同步"
                    placement="top"
                  >
                    <el-icon
                      class="operate-icon"
                      size="16"
                      @click="syncPipelineInfo(row)"
                    >
                      <Connection />
                    </el-icon>
                  </el-tooltip>
                </template>
                <template v-else>
                  <TipMemberListComp>
                    <el-icon class="disabled-icon" size="16">
                      <Connection />
                    </el-icon>
                  </TipMemberListComp>
                </template>

                <!-- <el-tooltip class="box-item" effect="dark" content="更多操作" placement="top">
                  <el-icon class="operate-icon" size="24"><MoreFilled /></el-icon>
                </el-tooltip> -->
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
    <PipelineRunDialog
      v-if="showDrawer"
      :visible="showDrawer"
      @close-drawer="closeDrawer"
      :pipeline-id="currentPipelineId"
    />
  </div>
</template>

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
  padding: 20px;
  .step-line {
    width: 5px;
    height: 1px;
  }

  .operate-icon {
    margin: 0 8px;
    cursor: pointer;
    &:hover {
      color: #a0cfff;
    }
  }
  .disabled-icon {
    cursor: not-allowed;
    color: #999;
  }
}

.pipeline-list-wrap {
  height: 100%;
  width: 100%;
  display: flex;
  justify-content: space-between;

  .pipeline-groups-aside {
    background: #ffffff;
    width: 0px;
    height: 100%;
    position: relative;
    flex-shrink: 0;
    z-index: 10;
    transition: width 0.2s linear;
    border-radius: 4px;
    margin-right: 0px;

    &.is-expand {
      width: 260px;
      margin-right: 20px;
    }

    .pipeline-groups-container {
      position: absolute;
      right: 0;
      top: 0;
      width: 260px;
      height: 100%;
      padding: 12px 21px 12px 12px;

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
    background: #ffffff;
    padding: 20px 20px;
    width: 100%;
    flex: auto;
    overflow: hidden;
    border-radius: 4px;

    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;

      .pipeline-group-header {
        padding: 0 8px;
        border-radius: 4px;
        margin-right: 10px;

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
          color: #191919;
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
        color: #191919;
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

.nj-flex-center {
  display: flex;
  align-items: center;
}

.ml-5 {
  margin-left: 5px;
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
