<template>
  <div class="publish-review-template-container">
    <div
      class="goback"
      v-uem-record="{ operationModule: '返回发布评审' }"
      @click="goBack"
    >
      <el-icon class="back-icon" size="18">
        <Back />
      </el-icon>
      返回
    </div>
    <div class="main">
      <div class="top">
        <el-button
          v-if="canHandle('platform_release_config')"
          type="primary"
          v-uem-record="{ operationModule: '新建发布模板' }"
          @click="addPublishConfig"
        >
          新建发布模板
        </el-button>
        <el-button
          v-if="canHandle('platform_release_config')"
          type="primary"
          v-uem-record="{ operationModule: '批量删除发布模板' }"
          @click="deleteTableData(null)"
        >
          批量删除
        </el-button>
        <el-input
          v-model="templateName"
          style="width: 300px"
          class="ml-10"
          :prefix-icon="Search"
          @change="search"
          placeholder="请输入发布模版名称"
          clearable
        >
        </el-input>
      </div>
      <publishTable
        :multiple="true"
        :data-list="tableData"
        :columns="columns"
        :pagination="pagination"
        @handleCellClick="handleCellClick"
        @currentPageChange="currentPageChange"
        @sizeChange="sizeChange"
        @selectionChange="selectionChange"
      />
    </div>
    <el-dialog
      :title="dialogTitle"
      v-model="showDialog"
      destroy-on-close
      append-to-body
      width="800px"
      :close-on-click-modal="false"
      class="dialog-common"
    >
      <configReview
        :currentReview="dialogInfo"
        :currentGroup="currentGroup"
        @refresh="refresh"
        @cancel="closeDialog"
      />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, toRefs } from 'vue';
import { useAppStore } from '@/stores/app';
import { useRouter, useRoute } from 'vue-router';
import publishTable from '../components/publishTable.vue';
import configReview from './configReview.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Search, Back } from '@element-plus/icons-vue';
import {
  getPublishReviewTemplateData,
  deleteConfigTemplate,
} from '@/api/api';
import useRouterActive from '@/hooks/routerActive.js';

const active = useRouterActive();
const app = useAppStore();
const router = useRouter();
const route = useRoute();
const columns = ref([
  {
    label: '发布模版名称',
    prop: 'templateName',
    fnName: 'goDetail',
    operationModule: '查看发布执行历史',
  },
  {
    label: '最近一次执行',
    prop: 'lastExecution',
    fnName: 'goDetail',
    operationModule: '查看发布评审详情',
  },
  { label: '最后一次执行时间', prop: 'createTime', type: 'date' },
  {
    label: '操作',
    prop: 'operation',
    width: '200',
    icons: [
      {
        label: '配置',
        icon: 'iconfont icon-shezhi',
        fnName: 'handleConfig',
        auth: 'platform_release_config',
        type: 'icon',
        operationModule: '配置发布模版',
      },
      {
        label: '删除',
        icon: 'iconfont icon-shanchu',
        fnName: 'handleDelete',
        auth: 'platform_release_config',
        type: 'icon',
        operationModule: '删除发布模版',
      },
    ],
  },
]);
const tableData = ref([]);
const selectedTableData = ref([]);
const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});

const templateName = ref('');
const showDialog = ref(false);
const dialogTitle = ref('');
const dialogType = ref('');
const dialogInfo = ref({});

const goBack = () => {
  router.push({
    name: 'publishReview',
  });
};

const search = () => {
  pagination.value.pageNum = 1;
  getTableData();
};

const currentPageChange = (val) => {
  pagination.value.pageNum = val;
  getTableData();
};

const sizeChange = (val) => {
  pagination.value.pageSize = val;
  search();
};

const selectionChange = (val) => {
  selectedTableData.value = val;
};

const getTableData = () => {
  const { pageNum, pageSize } = pagination.value;
  getPublishReviewTemplateData(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        pageNum,
        pageSize,
        groupId: route.query.groupId || '',
        templateName: templateName.value,
      },
    },
    {
      enabledAuth: active.value,
    },
  )
    .then((res) => {
      const { code, data } = res;
      if (code === 200) {
        const { list, total } = data;
        list.forEach((item) => {
          const { releaseReviewVo } = item;
          const { runNumber, repoName, creatorName, createTime } =
            releaseReviewVo || {};
          item.lastExecution = releaseReviewVo
            ? [`# ${runNumber} ${repoName}`, `${creatorName}`]
            : null;
          item.createTime = createTime;
        });
        tableData.value = list || [];
        pagination.value.total = total || 0;
      } else {
        tableData.value = [];
        pagination.value.total = 0;
      }
    })
    .catch(() => {
      tableData.value = [];
      pagination.value.total = 0;
    });
};

const functionsMap = {
  goDetail: (prop, row) => {
    const { templateName, releaseReviewVo } = row;
    const { id, runNumber, repoName, targetBranch } = releaseReviewVo || {};
    const query = {
      templateId: row.id,
      reviewId: id,
      templateName,
      runNumber,
      repoName,
      targetBranch,
    };
    router.push({
      name:
        prop === 'lastExecution'
          ? 'publishReviewDetail'
          : 'publishReviewHistory',
      query: { query: encodeURIComponent(JSON.stringify(query)) },
    });
  },
  handleConfig: (prop, row) => {
    dialogTitle.value = '配置发布模板';
    dialogType.value = 'config';
    dialogInfo.value = row || {};
    showDialog.value = true;
  },
  handleDelete: (prop, row) => {
    deleteTableData(row);
  },
};

const handleCellClick = (fnName, { prop, data }) => {
  const func = functionsMap[fnName];
  if (typeof func === 'function') {
    func(prop, data);
  }
};

const addPublishConfig = () => {
  dialogTitle.value = '新建发布模板';
  dialogType.value = 'review';
  dialogInfo.value = {};
  showDialog.value = true;
};

const deleteTableData = (data) => {
  if (!data && !selectedTableData.value.length) {
    ElMessage({
      type: 'warning',
      message: '请选择数据',
    });
    return;
  }
  ElMessageBox.confirm('是否确定删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      const ids = data
        ? [data.id]
        : selectedTableData.value.map((item) => item.id);
      deleteConfigTemplate({
        params: {
          projectId: app.projectInfo?.projectId,
        },
        data: ids,
      }).then((res) => {
        if (res.code === 200) {
          ElMessage({
            type: 'success',
            message: '删除成功',
          });
          search();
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

const refresh = () => {
  search();
  showDialog.value = false;
};

const closeDialog = () => {
  showDialog.value = false;
};

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      const flag = route.meta.isPublishPlatform;
      if (app.projectInfo?.projectName === 'openEuler' && flag) {
        // openEuler社区跳转至openEuler社区定制版发布平台
        router.push({ name: 'openeulerPublishReview' });
        return;
      }
      search();
    }
  },
  {
    immediate: true,
  },
);
</script>

<style lang="less" scoped>
.publish-review-template-container {
   height: 100%;
  width: 100%;
  padding: 20px;
  .goback {
    display: flex;
    align-items: center;
    cursor: pointer;
    margin-bottom: 15px;
    width: 70px;
    .back-icon {
      margin-right: 6px;
    }
    &:hover {
      color: #4971ff;
    }
  }
  .main {
    height: calc(100% - 30px);
    background-color: #ffffff;
    padding: 15px;
    border-radius: 4px;
    .top {
      display: flex;
      align-items: center;
      margin-bottom: 12px;
      .el-input {
        margin-left: 12px;
      }
    }
  }
}
</style>
