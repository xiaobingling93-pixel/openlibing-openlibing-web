<script setup>
import { computed, onMounted, reactive, ref } from 'vue';

import { getRepoSelectApi, ignoredExtend, searchProject } from '@/api/api';
import {
  getCodeCheckTask,
  getRepoBranchList,
} from '@/api/ruleSetAndInspection/api';
import Empty from '@/components/Empty.vue';
import { useAppStore } from '@/stores/app';
import { Back, Right } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

const props = defineProps(['detailData']);
const app = useAppStore();
const targetTaskId = computed(() => {
  return props.detailData.branchId;
});
const allSourceTaskMap = ref(new Map());
const selectedTaskList = computed(() => {
  return [...allSourceTaskMap.value.values()];
});
const selectedTaskIds = computed(() => {
  return selectedTaskList.value.map((item) => item.branchId);
});
const sourceTaskList = ref([]);
const pager = reactive({
  pageNum: 1,
  pageSize: 20,
  total: 0,
});
const multipleSelectionLeft = ref([]);
const multipleSelectionRight = ref([]);
const multipleTableLeftRef = ref(null);
const multipleTableRightRef = ref(null);
const toggleSelectionLeft = (rows, ignoreSelectable) => {
  if (rows) {
    rows.forEach((row) => {
      multipleTableLeftRef.value?.toggleRowSelection(
        row,
        undefined,
        ignoreSelectable,
      );
    });
  } else {
    multipleTableLeftRef.value?.clearSelection();
  }
};
const toggleSelectionRight = (rows, ignoreSelectable) => {
  if (rows) {
    rows.forEach((row) => {
      multipleTableLeftRef.value?.toggleRowSelection(
        row,
        undefined,
        ignoreSelectable,
      );
    });
  } else {
    multipleTableLeftRef.value?.clearSelection();
  }
};
const handleSelectionLeftChange = (val) => {
  multipleSelectionLeft.value = val;
};
const handleSelectionRightChange = (val) => {
  multipleSelectionRight.value = val;
};
const selectableLeft = (row) => !selectedTaskIds.value.includes(row.branchId);
const pushSourceTask = () => {
  const tasks = multipleSelectionLeft.value;
  toggleSelectionLeft();
  multipleSelectionLeft.value = [];
  tasks.forEach((task) => {
    if (!allSourceTaskMap.value.has(task.branchId)) {
      allSourceTaskMap.value.set(task.branchId, task);
    }
  });
};
const popSourceTask = () => {
  const tasks = multipleSelectionRight.value;
  toggleSelectionRight();
  multipleSelectionRight.value = [];
  tasks.forEach((task) => {
    if (allSourceTaskMap.value.has(task.branchId)) {
      allSourceTaskMap.value.delete(task.branchId);
    }
  });
};

const getSourceTasks = async () => {
  try {
    const {
      result: { fullTaskVos, count },
    } = await getCodeCheckTask({
      data: {
        repoId: taskFilters.repoId,
        branchId: taskFilters.branchId,
        taskName: taskFilters.taskName,
        pageNum: pager.pageNum,
        pageSize: pager.pageSize,
        projectId: taskFilters.projectId,
      },
    });
    sourceTaskList.value =
      fullTaskVos?.map((item) => ({
        ...item,
        projectName: taskFilters.projectName,
        codecheckTaskName: item.codecheckTaskName || '--',
      })) ?? [];
    pager.total = count ?? 0;
  } catch {
    sourceTaskList.value = [];
    pager.total = 0;
  }
};
const taskFilters = reactive({
  projectId: app.projectInfo.projectId,
  projectName: app.projectInfo.projectName,
  taskName: '',
  repoId: '',
  branchId: '',
});

const handleSizeChange = () => {
  pager.pageNum = 1;
  getSourceTasks();
};
const handleCurrentChange = () => {
  getSourceTasks();
};
onMounted(() => {
  goSearch(app.projectInfo.projectName);
  getSourceTasks();
});
const searchList = ref([
  {
    projectId: app.projectInfo.projectId,
    projectName: app.projectInfo.projectName,
  },
]);
const searchLoading = ref(false);
const searchChange = (val) => {
  const project = searchList.value.find((item) => item.projectId === val);
  taskFilters.projectName = project?.projectName;
  getSourceTasks();
};

const goSearch = async (query) => {
  if (!query) {
    searchList.value = [];

    return;
  }

  searchLoading.value = true;

  try {
    const res = await searchProject(
      {
        params: {
          projectName: query,
          pageNum: 1,
          pageSize: 50,
        },
      },
      { canCancel: true, enabledErrorMsg: true },
    );

    searchList.value = res?.data?.list || [];
  } catch (error) {
    console.log(error);
  } finally {
    searchLoading.value = false;
  }
};

function handleSearchByTask() {
  getSourceTasks();
}
const repoList = ref([]);
const getRepoOptions = (queryString) => {
  getRepoSelectApi({
    data: {
      projectId: app.projectInfo.projectId,
      repoName: queryString,
      pageSize: 200,
      pageNum: 1,
    },
  }).then((res) => {
    if (res.code === 200) {
      repoList.value = res?.data?.data || [];
    }
  });
};
const handleRepo = () => {
  Object.assign(taskFilters, {
    branchId: '',
    taskName: '',
  });
  pager.pageNum = 1;
  getSourceTasks();
};

const branchList = ref([]);
const getBranchOptions = (queryString) => {
  if (!taskFilters.repoId) {
    branchList.value = [];
    return;
  }
  getRepoBranchList({
    params: {
      repoId: taskFilters.repoId,
      branchName: queryString,
    },
  }).then((res) => {
    if (res.code === 200) {
      branchList.value = res?.result || [];
    }
  });
};

const handleBranch = () => {
  Object.assign(taskFilters, { taskName: '' });
  pager.pageNum = 1;
  getSourceTasks();
};

const inheritLoading = ref(false);
const inheritIgnoreIssue = () => {
  inheritLoading.value = true;
  ignoredExtend({
    data: {
      sourceTaskIds: selectedTaskIds.value,
      targetTaskId: targetTaskId.value,
    },
  })
    .then((res) => {
      if (res.code === 200) {
        ElMessage.success({ message: res.data });
      } else {
        ElMessage.error({ message: res.msg });
      }
    })
    .finally(() => {
      inheritLoading.value = false;
    });
};
</script>

<template>
  <div class="layout-main">
    <div class="transfer-container">
      <div class="transfer-table">
        <div class="table-title">
          可选任务列表（选择任务添加至迁移任务列表）
        </div>
        <el-form
          label-position="right"
          :inline="true"
          :model="taskFilters"
        >
          <el-form-item label="项目名称">
            <el-select
              style="width: 160px"
              v-model="taskFilters.projectId"
              filterable
              remote
              reserve-keyword
              remote-show-suffix
              placeholder="请输入项目名称"
              :remote-method="goSearch"
              :loading="searchLoading"
              @change="searchChange"
            >
              <el-option
                v-for="item in searchList"
                :key="item.projectId"
                :label="item.projectName"
                :value="item.projectId"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="任务名称">
            <el-input
              style="width: 160px"
              v-model="taskFilters.taskName"
              clearable
              placeholder="请输入任务名称"
              @change="handleSearchByTask"
            />
          </el-form-item>
          <el-form-item label="仓库">
            <el-select
              style="width: 160px"
              v-model="taskFilters.repoId"
              filterable
              placeholder="请选择仓库"
              clearable
              reserve-keyword
              remote
              :remote-method="getRepoOptions"
              @change="handleRepo"
            >
              <el-option
                v-for="item in repoList"
                :key="item.repoId"
                :label="item.repoName"
                :value="item.repoId"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="分支">
            <el-select
              style="width: 160px"
              v-model="taskFilters.branchId"
              filterable
              placeholder="请选择分支"
              clearable
              remote
              :remote-method="getBranchOptions"
              @change="handleBranch"
            >
              <el-option
                v-for="item in branchList"
                :key="item.branchId"
                :label="item.branchName"
                :value="item.branchId"
              />
            </el-select>
          </el-form-item>
        </el-form>
        <el-table
          ref="multipleTableLeftRef"
          :data="sourceTaskList"
          fit
          show-overflow-tooltip
          @selection-change="handleSelectionLeftChange"
          :header-cell-style="{
            background: '#f4f6fa',
            height: '40px',
            fontSize: '14px',
            color: '#191919',
            fontWeight: 'bold',
            lineHeight: '20px',
          }"
          :row-style="{
            height: '40px',
            fontSize: '14px',
            color: '#191919',
          }"
        >
          <template #empty>
            <Empty />
          </template>
          <el-table-column
            type="selection"
            :selectable="selectableLeft"
            width="55"
          />
          <el-table-column label="项目名称" prop="projectName" />
          <el-table-column label="任务名称" prop="codecheckTaskName" />
          <el-table-column label="仓库" prop="repoName" />
          <el-table-column label="分支" prop="branchName" />
          <el-table-column label="屏蔽数" prop="ignoreCount" />
        </el-table>
        <el-pagination
          v-show="pager.total > 0"
          class="designed-pagination"
          v-model:current-page="pager.pageNum"
          v-model:page-size="pager.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="sizes,total,prev,pager,next"
          :total="pager.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>

      <div class="transfer-operate">
        <el-button
          :disabled="multipleSelectionRight.length === 0"
          type="primary"
          @click="popSourceTask"
        >
          <el-icon><Back /></el-icon>移除任务
        </el-button>
        <el-button
          type="primary"
          :disabled="multipleSelectionLeft.length === 0"
          @click="pushSourceTask"
        >
          添加任务<el-icon><Right /></el-icon>
        </el-button>
      </div>
      <div class="transfer-table">
        <div class="table-title">迁移任务（基于任务列表迁移屏蔽数据）</div>
        <div style="margin-bottom: 8px;">
          <el-button
            type="primary"
            :loading="inheritLoading"
            :disabled="selectedTaskIds.length === 0"
            @click="inheritIgnoreIssue"
          >
            开始迁移
          </el-button>
        </div>
        <el-table
          ref="multipleTableRightRef"
          :data="selectedTaskList"
          fit
          show-overflow-tooltip
          @selection-change="handleSelectionRightChange"
          :header-cell-style="{
            background: '#f4f6fa',
            height: '40px',
            fontSize: '14px',
            color: '#191919',
            fontWeight: 'bold',
            lineHeight: '20px',
          }"
          :row-style="{
            height: '40px',
            fontSize: '14px',
            color: '#191919',
          }"
        >
          <template #empty> 请添加迁移任务 </template>
          <el-table-column type="selection" width="55" />
          <el-table-column label="项目名称" prop="projectName" />
          <el-table-column label="任务名称" prop="codecheckTaskName" />
          <el-table-column label="仓库" prop="repoName" />
          <el-table-column label="分支" prop="branchName" />
          <el-table-column label="屏蔽数" prop="ignoreCount" />
        </el-table>
        <div class="selected-count" v-show="selectedTaskList.length > 0">
          共&nbsp;{{ selectedTaskList.length }}&nbsp;条
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
@import '#/assets/css/shared/designed/designed_pagination.less';

.layout-main {
  height: 100%;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  padding: 20px;
  .transfer-container {
    width: 100%;
    margin-top: 4px;
    overflow: hidden;
    flex: 0 1 auto;
    display: flex;
    justify-content: space-between;
    .transfer-table {
      width: 45%;
      height: 100%;
      display: flex;
      flex-direction: column;
      .table-title {
        font-size: 16px;
        font-weight: 700;
        margin-bottom: 8px;
      }
      .el-form-item {
        margin-bottom: 10px;
        margin-right: 12px;
      }
      .el-table {
        overflow: hidden;
        flex: 1;
        :deep(.el-scrollbar__view) {
          display: flex;
          height: 100%;
          flex-direction: column;
          justify-content: center;
        }
      }
    }
    .transfer-operate {
      width: 8%;
      height: 100%;
      display: flex;
      flex-direction: column;
      row-gap: 12px;
      align-items: center;
      justify-content: center;
      .el-button + .el-button {
        margin-left: 0;
      }
    }
    .selected-count {
      width: 100%;
      height: 35px;
      margin-top: 12px;
      line-height: 35px;
    }
  }
}
</style>
