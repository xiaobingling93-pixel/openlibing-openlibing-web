<script setup>
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import {
  getPipelineWhitelistAxios,
  postPipelineWhitelistStatusAxios,
} from '@/api/api';
import batchOperation from '@/components/BatchOperation.vue';
import filterDropdown from '@/components/filterDropdown.vue';
import useRouterActive from '@/hooks/routerActive.js';
import Empty from '@/majun/src/components/Empty.vue';
import { useAppStore } from '@/stores/app';
import { Back, Search } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

const router = useRouter();
const route = useRoute();
const app = useAppStore();
const pipelineTable = ref(null);
const tableData = ref([]);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const active = useRouterActive();
const pipelineNameLike = ref('');
const statusFilter = ref([]);
const multipleSelection = ref([]);
onMounted(() => {});

const getPipelineWhiteData = (reset) => {
  if (reset) {
    currentPage.value = 1;
  }

  getPipelineWhitelistAxios(
    {
      data: {
        offset: (currentPage.value - 1) * pageSize.value,
        limit: pageSize.value,
        name: pipelineNameLike.value,
        status: statusFilter.value,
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
      tableData.value = res?.data?.pipelines || [];
      total.value = res?.data?.total || 0;
    })
    .catch(() => {
      tableData.value = [];
      total.value = 0;
    });
};

const changeStatus = (status, row) => {
  postPipelineWhitelistStatusAxios(
    {
      params: {
        pipelineId: row.pipelineId,
        status,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  )
    .then((res) => {
      if (res.code === 200) {
        ElMessage.success('状态更新成功');
      }
    })
    .finally(() => {
      getPipelineWhiteData();
    });
};

// 批量请求限流
const requestWithLimit = (tasks, limit = 5) => {
  const results = [];
  let running = 0;
  let index = 0;
  return new Promise((resolve) => {
    const next = () => {
      if (index === tasks.length && running === 0) {
        return resolve(results);
      }
      while (running < limit && index < tasks.length) {
        const currentIndex = index++;
        const task = tasks[currentIndex];
        running++;
        task()
          .then(
            (res) =>
              (results[currentIndex] = { status: 'fulfilled', value: res }),
          )
          .catch(
            (error) =>
              (results[currentIndex] = { status: 'rejected', reason: error }),
          )
          .finally(() => {
            running--;
            next();
          });
      }
    };
    next();
  });
};
const operationItems = ref([
  {
    type: 'turnOn',
    iconName: 'Open',
    iconColor: '#7166f0',
    name: '开启白名单',
  },
  {
    type: 'turnOff',
    iconName: 'TurnOff',
    iconColor: '#f89898',
    name: '关闭白名单',
  },
]);
const batchOpeateLoading = ref(false);
const batchChangeStatus = (status, rows) => {
  const changeList = rows;
  const apis = [];
  changeList.forEach((item) => {
    const api = () =>
      postPipelineWhitelistStatusAxios(
        {
          params: {
            pipelineId: item.pipelineId,
            status,
          },
        },
        {
          restfulParams: {
            projectId: app.projectInfo?.projectId,
          },
          disabledLoading: true,
        },
      );
    apis.push(api);
  });
  batchOpeateLoading.value = true;
  requestWithLimit(apis, 10)
    .then((res) => {
      const total = res.length;
      const successRequest = res
        .filter((result) => result.status === 'fulfilled')
        .map((result) => result.value)
        .filter((value) => value.code === 200);
      const failedCount = total - successRequest.length;
      if (failedCount > 0) {
        ElMessage.warning(`部分更新失败：${failedCount}/${total}`);
      } else {
        ElMessage.success('批量更新成功');
      }
    })
    .finally(() => {
      batchOpeateLoading.value = false;
      getPipelineWhiteData();
    });
};
const handleSizeChange = (val) => {
  currentPage.value = 1;
  pageSize.value = val;
  getPipelineWhiteData();
};

const handleCurrentChange = (val) => {
  currentPage.value = val;
  getPipelineWhiteData();
};
const toggleSelection = (rows, ignoreSelectable) => {
  if (rows) {
    rows.forEach((row) => {
      pipelineTable.value?.toggleRowSelection(row, undefined, ignoreSelectable);
    });
  } else {
    pipelineTable.value?.clearSelection();
  }
};
const handleSelectionChange = (val) => {
  multipleSelection.value = val;
};
const handleBatchOperate = (val) => {
  const { type } = val;
  if (type === 'turnOn') {
    batchChangeStatus(1, multipleSelection.value);
  } else if (type === 'turnOff') {
    batchChangeStatus(0, multipleSelection.value);
  }
};
const handleStatusFilterChange = (val) => {
  const { data } = val;
  statusFilter.value = data?.map((v) => v.value) ?? [];
  currentPage.value = 1;
  getPipelineWhiteData();
};
const returnPipeline = () => {
  router.push({ name: 'pipeline' });
};

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      getPipelineWhiteData(true);
    }
  },
  {
    immediate: true,
  },
);
</script>

<template>
  <div class="pipeline-container">
    <div class="top back-icon" @click="returnPipeline">
      <el-icon size="16" style="margin-right: 5px"> <Back /> </el-icon>返回
    </div>
    <div class="pipeline-main" v-loading="batchOpeateLoading">
      <el-form @submit.prevent>
        <el-form-item label="流水线名称">
          <el-input
            v-model="pipelineNameLike"
            style="width: 300px"
            :suffix-icon="Search"
            placeholder="请输入流水线名称"
            clearable
            @change="getPipelineWhiteData"
          />
        </el-form-item>
      </el-form>

      <el-table
        ref="pipelineTable"
        :data="tableData"
        max-height="calc(100vh - 240px)"
        style="width: 100%"
        class="table-common"
        @selection-change="handleSelectionChange"
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column type="selection" width="55" />
        <el-table-column label="名称" prop="pipelineName" />
        <el-table-column label="操作者" prop="updateUser">
          <template #default="scope">
            <div>{{ scope.row.updateUser || '--' }}</div>
          </template>
        </el-table-column>
        <el-table-column label="更新时间" prop="updateTime">
          <template #default="scope">
            <div>{{ scope.row.updateTime || '--' }}</div>
          </template>
        </el-table-column>
        <el-table-column label="流水线白名单" prop="status">
          <template #header>
            <filter-dropdown
              name="status"
              prop="status"
              type="radio"
              label="流水线白名单"
              :options="[
                { label: '开启', value: '1' },
                { label: '关闭', value: '0' },
              ]"
              @change="handleStatusFilterChange"
              style="color: #000; cursor: pointer; font-size: 13px"
            />
          </template>
          <template #default="scope">
            <el-switch
              v-model="scope.row.status"
              :active-value="1"
              :inactive-value="0"
              inline-prompt
              active-text="开启"
              inactive-text="关闭"
              @change="changeStatus($event, scope.row)"
            />
          </template>
        </el-table-column>
      </el-table>
      <div v-if="total > 0" class="pagination-common">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 30, 50]"
          layout="sizes, total, prev, pager, next"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
      <batch-operation
        :target-ref="pipelineTable"
        :visible="multipleSelection.length > 0"
        :selected-count="multipleSelection.length"
        :operation-items="operationItems"
        @close="toggleSelection()"
        @operate="handleBatchOperate"
      />
    </div>
  </div>
</template>

<style lang="less" scoped>
.pipeline-container {
  padding: 20px;
  height: 100%;
  .pipeline-main {
    background-color: #ffffff;
    border-radius: 4px;
    padding: 20px;
    height: calc(100% - 20px);
  }
  .top {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin-bottom: 12px;
  }

  .back-icon {
    font-size: 14px;
    font-weight: 700;
    width: 70px;
    cursor: pointer;
    &:hover {
      color: #5e7ce0;
    }
  }
}

.nj-flex-center {
  display: flex;
  align-items: center;
}

.pointer {
  cursor: pointer;
}
</style>
