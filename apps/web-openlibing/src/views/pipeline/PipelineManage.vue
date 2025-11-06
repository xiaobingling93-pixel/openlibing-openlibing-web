<template>
  <div class="pipeline-container">
    <div class="top back-icon" @click="returnPipeline">
      <el-icon size="16" style="margin-right: 5px"> <Back /> </el-icon>返回
    </div>
    <div class="pipeline-main">
      <el-table
        :data="tableData"
        max-height="calc(100vh - 260px)"
        style="width: 100%"
        class="table-common"
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column label="名称" prop="pipelineName"></el-table-column>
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
        <el-table-column label="流水线白名单">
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
      <div class="pagination-common">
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
    </div>
  </div>
</template>

<script setup>
import {
  ref,
  onMounted,
  onUnmounted,
  watch,
  nextTick,
  reactive,
  computed,
} from 'vue';
import {
  getPipelineWhitelistAxios,
  postPipelineWhitelistStatusAxios,
} from '@/api/api';
import { ElMessage, ElMessageBox } from 'element-plus';
import Empty from '@/majun/src/components/Empty.vue';
import { Back } from '@element-plus/icons-vue';
import { useAppStore } from '@/stores/app';
import { useRoute, useRouter } from 'vue-router';
import useRouterActive from '@/hooks/routerActive.js';

const router = useRouter();
const route = useRoute();
const app = useAppStore();
const tableData = ref([]);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const active = useRouterActive();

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

const handleSizeChange = (val) => {
  currentPage.value = 1;
  pageSize.value = val;
  getPipelineWhiteData();
};

const handleCurrentChange = (val) => {
  currentPage.value = val;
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
