<template>
  <div class="execution-history-container">
    <div class="query-list">
      <div class="query-item">
        <div class="label">创建时间:</div>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          unlink-panels
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :shortcuts="shortcuts"
          size="default"
          :clearable="false"
          value-format="YYYY-MM-DD"
          @change="search"
        />
      </div>
      <div class="query-item">
        <div class="label">仓库:</div>
        <repoSelect :currentReview="currentReview" @change="getRepoValue" />
      </div>
    </div>
    <div class="publish-table">
      <publishTable
        :data-list="tableData"
        :columns="columns"
        :pagination="pagination"
        @currentPageChange="currentPageChange"
        @sizeChange="sizeChange"
        @handleCellClick="handleCellClick"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAppStore } from '@/stores/app';
const router = useRouter();
const route = useRoute();
const app = useAppStore();
import dayjs from 'dayjs';
import publishTable from '../components/publishTable.vue';
import repoSelect from '../components/repoSelect.vue';
import { getPublishReviewHistoryById } from '@/api/api';
import { goToNotice } from '@/utils/until.js';
import useRouterActive from '@/hooks/routerActive.js';

const active = useRouterActive();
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
const dateRange = ref([
  dayjs().subtract(1, 'month').format('YYYY-MM-DD'),
  dayjs().format('YYYY-MM-DD'),
]);
const columns = ref([
  {
    label: '执行信息',
    prop: 'executionInfor',
    fnName: 'goDetail',
    operationModule: '查看评审详情',
  },
  {
    label: '仓库',
    prop: 'repoName',
    fnName: 'goPath',
    operationModule: '查看远程仓库详情',
  },
  { label: '分支', prop: 'targetBranch' },
  { label: '创建人', prop: 'creatorName' },
  { label: '创建时间', prop: 'createTime', type: 'date' },
  {
    label: '状态',
    prop: 'status',
    type: 'txtColored',
    className: 'statusColor',
  },
]);
const statusZh = ref({
  0: '评审中',
  1: '发布中',
  2: '失败',
  3: '成功',
});
const statusColors = ref({
  评审中: 'lightBlue',
  发布中: 'darkBlue',
  失败: 'red',
  成功: 'lightGreen',
});
const repo = ref('');
const currentReview = ref({
  templateId: null,
  runNumber: null,
  templateName: '',
  repoName: '',
  targetBranch: '',
  type: '',
});
const tableData = ref([]);

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});

const getRepoValue = (value) => {
  repo.value = value;
  search();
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

const getTableData = () => {
  const { pageNum, pageSize } = pagination.value;
  const createTimeStart = dateRange.value[0];
  const createTimeEnd = dateRange.value[1];
  getPublishReviewHistoryById(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        pageNum,
        pageSize,
        createTimeStart,
        createTimeEnd,
        repoId: repo.value,
        templateId: currentReview.value.templateId,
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
          ((item.executionInfor = `# ${item.runNumber}`),
            (item.status =
              statusZh.value[item.reviewStatus] || item.reviewStatus),
            (item.statusColor =
              statusColors.value[item.status] || 'lightBlue'));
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

const getParams = () => {
  const { query } = route.query;
  const tmp = Array.isArray(query) ? query[0] : query || '';
  currentReview.value = tmp ? JSON.parse(decodeURIComponent(tmp)) : {};
  const { templateId } = currentReview.value;
  currentReview.value.templateId =
    templateId || templateId === 0 ? templateId : '';
};

const handleCellClick = (fnName, { prop, data }) => {
  const func = functionsMap[fnName];
  if (typeof func === 'function') {
    func(prop, data);
  }
};

const functionsMap = {
  goDetail: (prop, data) => {
    const tmpQuery = {
      ...currentReview.value,
      reviewId: data.id,
      runNumber: data.runNumber,
      repoName: data.repoName,
      targetBranch: data.targetBranch,
    };
    router.push({
      name: 'publishReviewDetail',
      query: { query: encodeURIComponent(JSON.stringify(tmpQuery)) },
    });
  },
  goPath: (prop, data) => {
    if (data.repoUrl) {
      goToNotice(data.repoUrl);
    }
  },
};

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      getParams();
      search();
    }
  },
  {
    immediate: true,
  },
);
</script>

<style lang="less" scoped>
.execution-history-container {
  .query-list {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin-bottom: 12px;
    .query-item {
      display: flex;
      align-items: center;
      margin-right: 12px;
      width: 400px;
      text-align: right;
      .label {
        width: 65px;
        margin-right: 12px;
        color: #666666;
      }
    }
  }
}
</style>
