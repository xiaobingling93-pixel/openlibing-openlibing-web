<template>
  <div class="image-container">
    <div class="image-list-wrap">
      <div class="right-content-wrap">
        <div class="toolbar">
          <TipMemberListComp :tooltipDisabled="btnAuth.mirror_create">
            <el-button
              type="primary"
              @click="handleDialogConfig('add')"
              :disabled="!btnAuth.mirror_create"
              class="manage-btn has-icon"
              >创建镜像</el-button
            >
          </TipMemberListComp>
          <div class="nj-flex-center search-input">
            <div>镜像名称</div>
            <el-input
              @keyup.enter="handleFilter"
              @clear="handleFilter"
              style="width: 300px"
              v-model="filterObj.imageName"
              placeholder="请输入镜像名称"
              clearable
            />
          </div>
          <div class="nj-flex-center search-input">
            <div>标签名称</div>
            <el-input
              @keyup.enter="handleFilter"
              @clear="handleFilter"
              style="width: 300px"
              v-model="filterObj.labels"
              placeholder="请输入标签名称"
              clearable
            />
          </div>
          <div class="nj-flex-center">
            <el-button
              type="primary"
              @click="handleFilter"
              class="manage-btn has-icon"
              >搜索</el-button
            >
          </div>
        </div>
        <el-table
          class="table-common"
          :data="mirrorTableData"
          style="width: 100%"
          @sort-change="sortChange"
          max-height="calc(100vh - 280px)"
        >
          <template #empty>
            <Empty />
          </template>
          <el-table-column
            v-for="columnItem in mirrorTableColumn"
            :key="columnItem.prop"
            :column-key="columnItem.prop"
            :label="columnItem.label"
            :prop="columnItem.prop"
            :min-width="columnItem.width"
            :sortable="columnItem.sortable"
            :show-overflow-tooltip="columnItem.showOverflowTooltip"
          >
            <template #header v-if="columnItem.prop === 'lastBuildTime'">
              {{ columnItem.label }}
              <el-tooltip
                effect="dark"
                content="仅展示该页面发起的构建任务执行信息"
                placement="top"
              >
                <el-icon><QuestionFilled /></el-icon>
              </el-tooltip>
            </template>
            <template #default="{ row, $index }">
              <div
                v-if="columnItem.prop === 'imageName'"
                class="nj-flex-center"
              >
                <i
                  class="icon icon-right-o"
                  style="color: #50d4ab"
                  v-if="row.lastBuildStatus === 'SUCCESS'"
                ></i>
                <i
                  class="icon icon-error-o"
                  style="color: #f66f6a"
                  v-else-if="
                    row.lastBuildStatus === 'FAILED' ||
                    row.lastBuildStatus === 'ABORTED'
                  "
                ></i>
                <i
                  class="icon icon-running-o icon-is-loading"
                  style="color: #5e7ce0"
                  v-else-if="
                    row.lastBuildStatus === 'BUILDING' ||
                    row.lastBuildStatus === 'IN_QUEUE'
                  "
                ></i>
                <i
                  class="icon icon-forbidding-o"
                  style="color: #d7d8da"
                  v-else
                ></i>
                <span class="ml-5">
                  {{ row.imageName }}
                </span>
              </div>
              <template v-else-if="columnItem.prop === 'buildTaskName'">
                <template v-if="row.buildTaskName">
                  <el-link @click="goToNotice(row.buildTaskUrl)">{{
                    row.buildTaskName
                  }}</el-link>
                </template>
                <template v-else> -- </template>
              </template>
              <div v-else-if="columnItem.prop === 'lastBuildTime'">
                <div>
                  <div class="nj-flex-center">
                    <el-icon size="14"><User /></el-icon>
                    <span class="ml-5">
                      <div
                        v-if="row.lastBuildUser"
                        :title="`执行人：${row?.lastBuildUser}`"
                      >
                        {{ row.lastBuildUser }}
                      </div>
                      <div v-else>--</div>
                    </span>
                  </div>
                  <div class="nj-flex-center">
                    <el-icon size="14"><Calendar /></el-icon>
                    <span class="ml-5">
                      <div
                        v-if="row.lastBuildTime"
                        :title="`执行时间：${row?.lastBuildTime ? dayjs(row.lastBuildTime).format('YYYY-MM-DD HH:mm:ss') : ''}`"
                      >
                        {{
                          dayjs(row.lastBuildTime).format('YYYY-MM-DD HH:mm:ss')
                        }}
                      </div>
                      <div v-else>--</div>
                    </span>
                  </div>
                </div>
              </div>
              <div v-else-if="columnItem.prop === 'lastImageUploadTime'">
                <div>
                  <div class="nj-flex-center">
                    <el-icon size="14"><Calendar /></el-icon>
                    <span class="ml-5">
                      <div v-if="row.lastImageUploadTime">
                        {{
                          dayjs(row.lastImageUploadTime).format(
                            'YYYY-MM-DD HH:mm:ss',
                          )
                        }}
                      </div>
                      <div v-else>--</div>
                    </span>
                  </div>
                </div>
              </div>
              <TipMemberListComp
                v-else-if="columnItem.prop === 'labels'"
                :tooltipDisabled="btnAuth.mirror_detail"
              >
                <editTag
                  @updateImageList="getImageList"
                  :editAuth="btnAuth.mirror_detail"
                  :index="$index"
                  :row="row"
                  :projectId="app.projectInfo?.projectId"
                ></editTag>
              </TipMemberListComp>
              <div v-else-if="columnItem.prop === 'isPublic'">
                <el-tag :type="row.isPublic ? 'success' : 'primary'">
                  {{ row.isPublic ? '公开' : '私有' }}
                </el-tag>
              </div>
              <div
                v-else-if="columnItem.prop === 'versionCount'"
                @click="showImageVersionList(row)"
              >
                <el-link>{{ row.versionCount }}</el-link>
              </div>

              <div v-else-if="columnItem.prop === 'operate'">
                <div class="operate-box">
                  <TipMemberListComp
                    v-if="allowExecute(row) === 5 || allowExecute(row) === 6"
                    :tooltipDisabled="btnAuth.mirror_build_task_stop"
                    content="停止"
                  >
                    <el-icon
                      :class="{
                        'operate-icon': true,
                        'disabled-operate': !btnAuth.mirror_build_task_stop,
                      }"
                      size="16"
                      @click="stopMirror(row)"
                    >
                      <VideoPause />
                    </el-icon>
                  </TipMemberListComp>
                  <TipMemberListComp
                    v-else
                    :content="ALLOW_STATUS[allowExecute(row)]"
                    :tooltipDisabled="btnAuth.mirror_build_task_start"
                  >
                    <el-icon
                      :class="{
                        'operate-icon': true,
                        'disabled-operate':
                          allowExecute(row) !== 0 ||
                          !btnAuth.mirror_build_task_start,
                      }"
                      size="16"
                      @click="buildMirror(row)"
                    >
                      <VideoPlay />
                    </el-icon>
                  </TipMemberListComp>
                  <el-dropdown trigger="click" placement="bottom-start">
                    <div>
                      <el-tooltip effect="dark" content="操作" placement="top">
                        <el-icon class="operate-icon" size="16"
                          ><MoreFilled
                        /></el-icon>
                      </el-tooltip>
                    </div>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item
                          :icon="Setting"
                          :disabled="!btnAuth.mirror_detail"
                          @click="handleDialogConfig('edit', row)"
                        >
                          <TipMemberListComp
                            :tooltipDisabled="btnAuth.mirror_detail"
                          >
                            配置
                          </TipMemberListComp>
                        </el-dropdown-item>
                        <el-dropdown-item
                          @click="buildImageSyncSwr(row)"
                          :icon="Connection"
                          :disabled="!btnAuth.mirror_sync"
                          ><TipMemberListComp
                            :tooltipDisabled="btnAuth.mirror_sync"
                            >同步
                          </TipMemberListComp>
                        </el-dropdown-item>
                        <el-dropdown-item
                          :disabled="!btnAuth.mirror_delete"
                          :icon="Delete"
                          @click="deleteImage(row)"
                          ><TipMemberListComp
                            :tooltipDisabled="btnAuth.mirror_delete"
                            >删除
                          </TipMemberListComp>
                        </el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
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
    <dialogConfig
      v-if="dialogConfigVisible"
      v-model="dialogConfigVisible"
      :configDialog="configDialog"
      @updateImageList="getImageList"
    ></dialogConfig>
    <buildConfig
      v-if="dialogBuildVisible"
      v-model="dialogBuildVisible"
      :taskInfo="taskInfo"
      @updateImageList="getImageList"
    ></buildConfig>
    <versionList
      :taskInfo="taskInfo"
      v-if="dialogVersionVisible"
      v-model="dialogVersionVisible"
    ></versionList>
  </div>
</template>
<script setup>
import { goToNotice } from '@/utils/until.js';
import {
  onActivated,
  onDeactivated,
  onUnmounted,
  reactive,
  ref,
  nextTick,
  watch,
  onMounted,
  toRefs,
  computed,
} from 'vue';
import { useRouter } from 'vue-router';
import {
  imageList,
  imageBuildTaskStop,
  imageDelete,
  imageSyncSwr,
} from '@/api/MirrorImage/api';
import Empty from '@/components/Empty.vue';
import useRouterActive from '@/hooks/routerActive.js';
import { useAppStore } from '@/stores/app';
import dayjs from 'dayjs';
import { ElMessage, ElMessageBox } from 'element-plus';
import TipMemberListComp from './components/TipMemberListComp.vue';
import dialogConfig from './components/dialogConfig.vue';
import buildConfig from './components/buildConfig.vue';
import versionList from './components/versionList.vue';
import editTag from './components/editTag.vue';
import {
  Connection,
  Delete,
  MoreFilled,
  Setting,
} from '@element-plus/icons-vue';
const router = useRouter();
const app = useAppStore();
const active = useRouterActive();
// 按钮鉴权
const btnAuthObj = reactive({
  mirror_build_task_start: false, // 执行按钮
  mirror_build_task_stop: false, // 停止构建按钮
  mirror_create: false, // 创建镜像
  mirror_delete: false, // 删除镜像
  mirror_detail: false, // 配置详情
  mirror_sync: false, // 同步镜像
});
const btnAuth = computed(() => {
  if (app.user?.permissions) {
    for (let key in btnAuthObj) {
      btnAuthObj[key] = app.user.permissions.includes(key);
    }
  }
  if (btnAuthObj['mirror_detail']) {
    mirrorTableColumn.value[5].showOverfloTooltip = false;
  } else {
    mirrorTableColumn.value[5].showOverfloTooltip = true;
  }
  return btnAuthObj;
});

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});
const handleSizeChange = (val) => {
  mirrorTableLoading.value = true;
  pagination.value.pageNum = 1;
  pagination.value.pageSize = val;
  getImageList();
};

const handleCurrentChange = (val) => {
  mirrorTableLoading.value = true;
  pagination.value.pageNum = val;
  getImageList();
};
const mirrorTableColumn = ref([
  {
    label: '镜像名称',
    prop: 'imageName',
    width: '200px',
  },
  {
    label: '所属组织',
    prop: 'orgName',
    width: '150px',
  },
  {
    label: '关联构建任务',
    prop: 'buildTaskName',
    width: '150px',
  },
  {
    label: '最近一次构建',
    prop: 'lastBuildTime',
    width: '180px',
  },
  {
    label: '版本数量',
    prop: 'versionCount',
    sortable: 'custom',
    width: '120px',
  },
  {
    label: '标签',
    prop: 'labels',
    width: '180px',
    showOverflowTooltip: true,
  },
  {
    label: '是否公开',
    prop: 'isPublic',
  },

  {
    label: '镜像最近推送时间',
    prop: 'lastImageUploadTime',
    sortable: 'custom',
    width: '180px',
  },
  {
    label: '镜像制作/配置',
    prop: 'operate',
    width: '120px',
  },
]);
const mirrorTableData = ref([]);
const mirrorTableLoading = ref(false);
const getImageList = () => {
  const params = {
    projectId: app.projectInfo?.projectId,
    pageNumber: pagination.value.pageNum,
    pageSize: pagination.value.pageSize,
    ...filterObj,
  };
  imageList({ data: params }, { disabledLoading: true })
    .then((res) => {
      if (res.code === 200) {
        mirrorTableData.value = res.data.list;
        pagination.value.total = res.data.totalCount;
      }
      mirrorTableLoading.value = false;
    })
    .catch(() => {
      mirrorTableData.value = [];
      pagination.value.total = 0;
      mirrorTableLoading.value = false;
    });
};
// 列表排序
const sortChange = (val) => {
  if (val.prop === 'lastImageUploadTime') {
    filterObj.sortByLastImageUploadTimeAsc =
      val.order === 'descending'
        ? false
        : val.order === 'ascending'
          ? true
          : '';
  }
  if (val.prop === 'versionCount') {
    filterObj.sortByVersionCountAsc =
      val.order === 'descending'
        ? false
        : val.order === 'ascending'
          ? true
          : '';
  }
  getImageList();
};
// 删除单条镜像
const showPopover = ref(false);
const deleteImage = (row) => {
  ElMessageBox.confirm('是否确定删除该镜像？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      imageDelete({ data: { imageIds: [row.id] } })
        .then((res) => {
          if (res.code === 200) {
            getImageList();
          }
        })
        .catch(() => {});
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消',
      });
    });
};
// 配置弹窗
const dialogConfigVisible = ref(false);
const configDialog = reactive({
  title: '创建镜像',
  type: 'add',
});
const handleDialogConfig = (type, row) => {
  if (type === 'add') {
    configDialog.title = '创建镜像';
    configDialog.type = 'add';
    configDialog.row = {};
  } else {
    configDialog.title = '修改配置';
    configDialog.type = 'edit';
    configDialog.row = row;
  }
  dialogConfigVisible.value = true;
};
const dialogBuildVisible = ref(false);
const taskInfo = reactive({});
const buildMirror = async (row) => {
  if (allowExecute(row) !== 0 || !btnAuthObj.mirror_build_task_start) {
    return;
  }
  dialogBuildVisible.value = true;
  taskInfo.value = row;
};
// 筛选条件
let filterObj = reactive({
  imageName: '',
  labels: '',
  sortByVersionCountAsc: '',
  sortByLastImageUploadTimeAsc: '',
});
// 重置筛选条件
const filterReset = () => {
  filterObj = {
    imageName: '',
    labels: '',
    sortByVersionCountAsc: '',
    sortByLastImageUploadTimeAsc: '',
  };
};
// 筛选
const handleFilter = () => {
  getImageList();
};

// 镜像版本列表
const dialogVersionVisible = ref(false);
const imageId = ref('');
const showImageVersionList = (row) => {
  taskInfo.value = row;
  dialogVersionVisible.value = true;
};

onActivated(() => {
  checkPolling();
});

onDeactivated(() => {
  stopPolling();
});
const stopMirror = (row) => {
  if (!btnAuthObj.mirror_build_task_stop) {
    return;
  }
  ElMessageBox.confirm('您确定要停止构建任务', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      imageBuildTaskStop({
        data: {
          imageId: row.id,
          projectId: app.projectInfo?.projectId,
          jobId: row.buildTaskId,
          buildNo: row.lastBuildRecordId,
        },
      }).then((res) => {
        if (res.code === 200) {
          getImageList();
          ElMessage({
            message: '镜像已停止',
            type: 'success',
          });
        } else {
          ElMessage.error(res.msg || '未知错误');
        }
      });
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消',
      });
    });
};
// 同步
const buildImageSyncSwr = (row) => {
  const params = {
    imageId: row.id,
    projectId: app.projectInfo?.projectId,
    region: row.region,
    imageName: row.imageName,
    orgName: row.orgName,
  };
  imageSyncSwr({ data: params }).then((res) => {
    if (res.code === 200) {
      getImageList();
      ElMessage({
        message: res.msg,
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
  intervalId = setInterval(getImageList, 5000);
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
  mirrorTableData.value.forEach((item) => {
    if (item.lastBuildStatus === 'BUILDING') {
      flag = true;
    }
  });

  flag ? startPolling() : stopPolling();
}

watch(mirrorTableData, () => {
  checkPolling();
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
      mirrorTableLoading.value = true;
      getImageList();
    }
  },
  {
    immediate: true,
  },
);
const ALLOW_STATUS = {
  0: '执行',
  1: '尚未关联构建任务,请在配置里关联构建任务',
  2: '构建任务已禁用',
  3: '当前镜像的“名称”或“组织”与云端构建任务的配置不匹配，请确认云端任务是否已被他人修改，或删除本条记录重新关联',
  4: '当前镜像的关联构建任务丢失，请确认云端任务是否已被他人删除',
  5: '执行中',
  6: '排队中',
};
// 可执行状态
const allowExecute = (row) => {
  if (row.lastBuildStatus === 'BUILDING') {
    return 5;
  }
  if (row.lastBuildStatus === 'IN_QUEUE') {
    return 6;
  }
  if (!row.buildTaskId) {
    return 1;
  }
  if (!row.buildTaskStatus) {
    return 2;
  }
  if (row.manageStatus === 'PATH_CONFLICT') {
    return 3;
  }
  if (row.manageStatus === 'JOB_MISSING') {
    return 4;
  }
  return 0;
};
</script>
<style lang="less" scoped>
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

.image-container {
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

.image-list-wrap {
  height: 100%;
  width: 100%;
  display: flex;
  justify-content: space-between;

  .image-groups-aside {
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

    .image-groups-container {
      position: absolute;
      right: 0;
      top: 0;
      width: 260px;
      height: 100%;
      padding: 12px 21px 12px 12px;

      .image-groups-header {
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
      margin-bottom: 10px;

      .image-group-header {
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
        margin-right: 16px;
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
.mirrorimage-container {
  height: 100%;
  width: 100%;
  padding: 20px;
  .mirrorimage-list-wrap {
    background: #ffffff;
    padding: 20px 20px;
    width: 100%;
    height: 100%;
    flex: auto;
    overflow: hidden;
    border-radius: 4px;
  }
}
.filter-box {
  padding: 20px;
  .nj-flex-center {
    margin-bottom: 20px;
    > div:nth-child(1) {
      margin-right: 10px;
    }
  }
  .filter-btn-box {
    text-align: center;
  }
}
.search-input {
  > div:nth-child(1) {
    padding-right: 12px;
  }
  margin-right: 20px;
}
.disabled-operate {
  cursor: not-allowed !important;
  color: #999 !important;
}
.operate-box {
  display: flex;
  align-items: center;
}
</style>
