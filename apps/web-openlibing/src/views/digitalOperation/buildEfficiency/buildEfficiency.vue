<template>
  <div class="container-build-efficiency">
    <div class="ow-container">
      <div class="header">
        <el-form
          v-model="formData"
          :inline="true"
          label-width="100px"
          class="header-form"
        >
          <el-form-item label="平台" prop="platform">
            <el-select
              size="small"
              style="width: 200px"
              v-model="formData.platform"
              @change="changePlatform"
              :disabled="!app.user?.haveUniportal"
            >
              <el-option value="gitee" label="gitee"></el-option>
              <el-option value="gitcode" label="gitcode"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="组织" prop="platformOwner">
            <el-select
              size="small"
              style="width: 200px"
              v-model="formData.platformOwner"
              @change="changeOwner"
              :disabled="!app.user?.haveUniportal"
            >
              <el-option
                v-for="item in platformOwnerList"
                :key="item"
                :value="item.value"
                :label="item.label"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="仓库" prop="repo">
            <el-select
              size="small"
              style="width: 200px"
              v-model="formData.repoId"
              @change="queryData"
              :disabled="!app.user?.haveUniportal"
            >
              <el-option
                v-for="item in repoList"
                :key="item.repoId"
                :value="item.repoId"
                :label="item.repoName"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="选择时间">
            <el-date-picker
              size="small"
              v-model="formData.times"
              type="daterange"
              range-separator="至"
              start-placeholder="请选择开始时间"
              end-placeholder="请选择结束时间"
              :clearable="false"
              :shortcuts="shortcuts"
              @change="queryData"
              :disabled="!app.user?.haveUniportal"
            />
          </el-form-item>
        </el-form>
      </div>
      <div class="content">
        <div class="charts-content">
          <div id="duration" class="duration-statistics"></div>
          <div id="failed" class="failed-statistics"></div>
          <div id="average" class="average-duration"></div>
        </div>
        <div class="table-content">
          <div class="table-title">
            <span>MR级时长分布详情</span>
          </div>
          <el-form v-model="tableFormData" :inline="true" label-width="auto">
            <el-form-item label="MR级时长统计" prop="durationIndex">
              <el-select
                size="small"
                style="width: 200px"
                v-model="tableFormData.durationIndex"
                clearable
                @change="queryTable(true)"
              >
                <el-option
                  v-for="(item, key, index) in durationIndexOptions"
                  :label="key"
                  :value="key"
                  :key="index"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="失败统计" prop="failReason">
              <el-select
                size="small"
                style="width: 200px"
                v-model="tableFormData.failReason"
                clearable
                @change="queryTable(true)"
              >
                <el-option
                  v-for="(item, index) in failedNameList"
                  :key="index"
                  :value="item.name"
                  :label="item.name"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-form>
          <el-table
            class="statistic-table"
            max-height="400"
            :data="tableData"
            header-cell-class-name="center-cell"
            fit
            stripe
            :tooltip-options="{
              popperClass: 'max-popper',
              effect: 'light',
            }"
          >
            <template #empty>
              <Empty />
            </template>
            <el-table-column
              label="组织名称"
              min-width="140px"
              show-overflow-tooltip
              align="center"
            >
              <template #default="{ row }">
                <span>{{ row.pr.orgName }}</span>
              </template>
            </el-table-column>
            <el-table-column
              label="蓝区链接"
              min-width="250px"
              prop="taskUrl"
              show-overflow-tooltip
              align="center"
            >
              <template #default="{ row }">
                <el-link
                  type="primary"
                  @click="goToNotice(row.taskUrl)"
                  target="_blank"
                  >{{ row.pr.orgName }}/{{ row.pr.repoName }}-{{
                    row.pr.number
                  }}</el-link
                >
              </template>
            </el-table-column>
            <el-table-column
              label="黄区链接"
              min-width="250px"
              show-overflow-tooltip
              align="center"
            >
              <template #default="{ row }">
                <el-link
                  type="primary"
                  @click="goToNotice(row.pr.yellowUrl)"
                  target="_blank"
                >
                  {{ row.pr.yellowUrl }}
                </el-link>
              </template>
            </el-table-column>
            <el-table-column
              label="源分支"
              min-width="150px"
              show-overflow-tooltip
              align="center"
            >
              <template #default="{ row }">
                <span>{{ row.pr.sourceBranch }}</span>
              </template>
            </el-table-column>
            <el-table-column
              label="目标分支"
              min-width="150px"
              show-overflow-tooltip
              align="center"
            >
              <template #default="{ row }">
                <span>{{ row.pr.targetBranch }}</span>
              </template>
            </el-table-column>
            <el-table-column
              label="构建状态"
              min-width="80px"
              show-overflow-tooltip
              align="center"
            >
              <template #default="{ row }">
                <span :class="row.status">{{ statusMap[row.status] }}</span>
              </template>
            </el-table-column>
            <el-table-column
              label="失败原因"
              min-width="200px"
              prop="failReason"
              show-overflow-tooltip
              align="center"
            />
            <el-table-column
              label="构建时长"
              min-width="100px"
              prop="duration"
              show-overflow-tooltip
              align="center"
            />
            <el-table-column
              label="启动时间"
              min-width="180px"
              prop="startTime"
              show-overflow-tooltip
              align="center"
            />
            <el-table-column
              label="启动人"
              min-width="150px"
              prop="execUser"
              show-overflow-tooltip
              align="center"
            />
            <el-table-column
              label="问题分类"
              min-width="120px"
              prop="questionType"
              show-overflow-tooltip
              align="center"
            />
            <el-table-column
              label="详细分析"
              prop="detailAnalyse"
              show-overflow-tooltip
              align="center"
              min-width="200px"
            />
            <el-table-column
              label="PR 序号"
              min-width="80px"
              prop="pr.number"
              show-overflow-tooltip
              align="center"
            />
            <el-table-column
              label="操作"
              fixed="right"
              align="center"
              width="80px"
            >
              <template #default="{ row }">
                <el-button link @click="editPr(row)" type="primary"
                  >编辑</el-button
                >
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
            background
            style="margin-top: 20px"
            :current-page="currentPage"
            :page-size="pageSize"
            :page-sizes="[10, 20, 30, 50]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
      <el-drawer
        v-model="showDrawer"
        size="800px"
        destroy-on-close
        title="编辑"
        footer-class="text-center"
        @close="closeDrawer"
      >
        <div class="ml-10">
          <div class="detail-info">
            <el-descriptions
              title="详细信息"
              column="1"
              size="large"
              label-width="120px"
              :border="true"
            >
              <el-descriptions-item label="蓝区链接">
                <el-link type="primary" @click="goToNotice(detailData.taskUrl)">
                  {{ detailData.pr.orgName }}/{{ detailData.pr.repoName }}-{{
                    detailData.pr.number
                  }}
                </el-link>
              </el-descriptions-item>
              <el-descriptions-item label="黄区链接">
                <el-link
                  type="primary"
                  @click="goToNotice(detailData.pr.yellowUrl)"
                >
                  {{ detailData.pr.yellowUrl }}
                </el-link>
              </el-descriptions-item>
              <el-descriptions-item label="源分支">
                {{ detailData.pr.sourceBranch }}
              </el-descriptions-item>
              <el-descriptions-item label="目标分支">
                {{ detailData.pr.targetBranch }}
              </el-descriptions-item>
              <el-descriptions-item label="构建状态">
                <span :class="detailData.status">{{
                  statusMap[detailData.status]
                }}</span>
              </el-descriptions-item>
              <el-descriptions-item label="构建时长">
                {{ detailData.duration }}
              </el-descriptions-item>
              <el-descriptions-item label="启动时间">
                {{ detailData.startTime }}
              </el-descriptions-item>
              <el-descriptions-item label="启动人">
                {{ detailData.execUser }}
              </el-descriptions-item>
            </el-descriptions>
          </div>
          <div class="problem-analyze mt-20">
            <el-descriptions
              title="问题分析"
              column="1"
              size="large"
              label-width="120px"
              direction="vertical"
            >
              <el-descriptions-item label="问题分类">
                <el-input
                  v-model="detailData.questionType"
                  placeholder="请输入问题分类"
                ></el-input>
              </el-descriptions-item>
              <el-descriptions-item label="详细分析" rowspan="3">
                <el-input
                  v-model="detailData.detailAnalyse"
                  :rows="3"
                  maxlength="1000"
                  type="textarea"
                  autosize
                  show-word-limit
                  placeholder="请输入详细分析"
                ></el-input>
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </div>
        <template #footer>
          <el-button type="primary" @click="submitAnalyse">确 定</el-button>
          <el-button @click="closeDrawer">取 消</el-button>
        </template>
      </el-drawer>
    </div>
  </div>
</template>

<script setup>
import { computed, onActivated, reactive, ref, watch } from 'vue';
import * as echarts from 'echarts';
import Empty from '@/components/Empty.vue';
import dayjs from 'dayjs';
import {
  analysePrDetail,
  getPrDetail,
  getPrDuration,
  queryPlatformOwner,
  queryRepo,
} from '@/api/api';
import { ElMessage, ElMessageBox } from 'element-plus';
import { goToNotice } from '@/utils/until.js';
import { useAppStore } from '@/stores/app';
import useRouterActive from '@/hooks/routerActive.js';
import { useRouter } from 'vue-router';

const app = useAppStore();
const active = useRouterActive();
const router = useRouter();
const projectId = computed(() => {
  return app.projectInfo?.projectId;
});
const formData = reactive({
  platformOwner: '', // 组织
  repoId: '',
  times: [dayjs().subtract(7, 'day'), dayjs()],
  startTime: dayjs().subtract(7, 'day').format('YYYY-MM-DD'),
  endTime: dayjs().format('YYYY-MM-DD'),
  platform: 'gitee',
});
let chartsData = reactive({
  durationCounts: [], // MR级时长统计
  totalAvgDuration: 0, // MR级时长统计平均时长（总计）
  failCounts: [], // 失败统计
  avgDurationPoints: [], // MR级时长统计平均时长（按日）
  successRatePoints: [], // 触发成功率（按日）
});
const durationMap = {
  0: '0-5min',
  1: '5-15min',
  2: '15-30min',
  3: '30min-1h',
  4: '1h以上',
};
const statusMap = {
  success: '成功',
  failure: '失败',
  running: '运行中',
  start: '运行中',
};
const platformOwnerList = ref([]);
const repoList = ref([]);
const tableData = ref([]);
const pageSize = ref(10);
const currentPage = ref(1);
const total = ref(0);
const showDrawer = ref(false);
const detailData = ref();

const tableFormData = ref({
  durationIndex: '',
  failReason: '',
});

const durationIndexOptions = {
  '0-5min': {
    minDuration: 0,
    maxDuration: 5,
  },
  '5-15min': {
    minDuration: 5,
    maxDuration: 15,
  },
  '15-30min': {
    minDuration: 15,
    maxDuration: 30,
  },
  '30min-1h': {
    minDuration: 30,
    maxDuration: 60,
  },
  '1h以上': {
    minDuration: 60,
  },
};

const failedNameList = ref([]);

let durationCharts = null;
let failedCharts = null;
let averageCharts = null;

watch(
  projectId,
  async (value) => {
    if (value) {
      tableFormData.value = {
        durationIndex: '',
        failReason: '',
      };
      await queryAllData();
    }
  },
  { immediate: true },
);

onActivated(() => {
  checkUniport();
});

const shortcuts = [
  {
    text: '最近一周',
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
      return [start, end];
    },
  },
  {
    text: '最近一个月',
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
      return [start, end];
    },
  },
  {
    text: '最近三个月',
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
      return [start, end];
    },
  },
  {
    text: '最近半年',
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 182);
      return [start, end];
    },
  },
  {
    text: '最近一年',
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 365);
      return [start, end];
    },
  },
];

const queryData = async () => {
  tableFormData.value = {
    durationIndex: '',
    failReason: '',
  };
  const [startTime, endTime] = formData.times;
  formData.startTime = dayjs(startTime).format('YYYY-MM-DD');
  formData.endTime = dayjs(endTime).format('YYYY-MM-DD');
  await queryPrDuration();
  queryTable(true);
  initCharts();
};

const initDuration = () => {
  durationCharts && durationCharts.dispose();
  durationCharts = echarts.init(document.querySelector('#duration'));
  const data = chartsData.durationCounts?.map((item, index) => {
    return {
      value: item,
      name: durationMap[index],
    };
  });
  const durationOptions = {
    title: {
      text: 'MR级时长统计',
      left: 'left',
    },
    tooltip: {
      trigger: 'item',
    },
    graphic: {
      left: 'center',
      type: 'text',
      top: 'center',
      style: {
        text: `平均时长\n\n${chartsData.totalAvgDuration}min`,
        textAlign: 'center',
        fill: '#333',
        fontSize: 20,
        fontWeight: 600,
      },
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: '30',
      icon: 'circle',
      formatter: (name) => {
        return `${name}  ${data.find((item) => item.name === name)?.value || 0}`;
      },
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        label: {
          show: false,
        },
        data: data,
      },
    ],
  };
  durationCharts.setOption(durationOptions);

  durationCharts.on('click', (params) => {
    tableFormData.value.durationIndex = params.name;
    queryTable(true);
  });
};
const initFailed = () => {
  failedCharts && failedCharts.dispose();
  failedCharts = echarts.init(document.querySelector('#failed'));
  const data = chartsData.failCounts?.map((item) => {
    return {
      ...item,
      value: item.count,
    };
  });
  const failedOptions = {
    title: {
      text: '失败统计',
      left: 'left',
    },
    tooltip: {
      trigger: 'item',
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: '30',
      icon: 'circle',
      formatter: (name) => {
        return `${name}  ${data.find((item) => item.name === name)?.value || 0}`;
      },
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        label: {
          show: false,
        },
        data: data,
      },
    ],
  };
  failedCharts.setOption(failedOptions);

  failedCharts.on('click', (params) => {
    tableFormData.value.failReason = params.name;
    queryTable(true);
  });
};
const getDaysList = () => {
  const days = [];
  let current = dayjs(formData.startTime).clone();
  let end = dayjs(formData.endTime).subtract(1, 'day').clone();
  while (current.isBefore(end) || current.isSame(end, 'day')) {
    days.push(current.format('MM-DD'));
    current = current.add(1, 'day');
  }
  return days;
};
const initAverage = () => {
  const days = getDaysList();
  averageCharts && averageCharts.dispose();
  averageCharts = echarts.init(document.querySelector('#average'));
  const averageOptions = {
    title: {
      text: 'MR级平均时长与触发成功率趋势图',
    },
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['平均时长', '触发成功率'],
      top: '30',
    },
    xAxis: {
      type: 'category',
      data: days,
    },
    yAxis: [
      {
        type: 'value',
        name: '平均时长',
        position: 'left',
        axisLabel: {
          formatter: '{value} min',
        },
        axisLine: {
          show: true,
        },
      },
      {
        type: 'value',
        name: '触发成功率',
        position: 'right',
        axisLabel: {
          formatter: '{value} %',
        },
        axisLine: {
          show: true,
        },
      },
    ],
    series: [
      {
        name: '平均时长',
        top: '30',
        type: 'line',
        yAxisIndex: 0,
        data: chartsData.avgDurationPoints,
      },
      {
        name: '触发成功率',
        top: '30',
        type: 'line',
        yAxisIndex: 1,
        data: chartsData.successRatePoints,
      },
    ],
  };
  averageCharts.setOption(averageOptions);
};
const initCharts = () => {
  initDuration();
  initFailed();
  initAverage();
};
const handleSizeChange = (val) => {
  pageSize.value = val;
  currentPage.value = 1;
  queryTable();
};
const handleCurrentChange = (val) => {
  currentPage.value = val;
  queryTable();
};

const queryPrDuration = async () => {
  if (!formData.platformOwner || !formData.repoId) {
    return;
  }
  const param = {
    repoId: formData.repoId,
    startTime: formData.startTime,
    endTime: formData.endTime,
  };
  await getPrDuration(
    {
      params: { ...param },
    },
    {
      restfulParams: {
        projectId: projectId.value,
      },
      enabledAuth: active.value,
    },
  ).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      chartsData = { ...data };
      failedNameList.value = [...data.failCounts];
    } else {
      ElMessage({
        message: msg || '获取统计数据失败',
        type: 'error',
      });
    }
  });
};

const queryTable = (reset) => {
  if (!formData.platformOwner || !formData.repoId) {
    return;
  }
  if (reset) {
    currentPage.value = 1;
  }
  let durationIndex = tableFormData.value.durationIndex;
  const param = {
    startTime: formData.startTime,
    endTime: formData.endTime,
    pageSize: pageSize.value,
    pageNumber: currentPage.value,
    minDuration: durationIndexOptions?.[durationIndex]?.minDuration,
    maxDuration: durationIndexOptions?.[durationIndex]?.maxDuration,
    failReason: tableFormData.value.failReason,
  };
  getPrDetail(
    {
      data: { ...param },
      params: {
        repoId: formData.repoId,
      },
    },
    {
      restfulParams: {
        projectId: projectId.value,
      },
      enabledAuth: active.value,
    },
  ).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      tableData.value = data.list || [];
      total.value = data.totalCount || 0;
    } else {
      ElMessage({
        message: msg || '获取分布详情失败',
        type: 'error',
      });
    }
  });
};

async function changePlatform() {
  await queryOwners();
  await queryData();
}

async function changeOwner() {
  await queryRepoList();
  await queryData();
}

async function queryOwners() {
  await queryPlatformOwner(
    {
      params: {
        projectId: app.projectInfo?.projectId,
        platform: formData.platform,
      },
    },
    {
      enabledAuth: active.value,
    },
  ).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      platformOwnerList.value = data.map((item) => {
        return {
          value: item,
          label: item,
        };
      });
      formData.platformOwner = data[0];
    }
  });
  await queryRepoList();
}

async function queryRepoList() {
  await queryRepo({
    data: {
      projectId: app.projectInfo?.projectId,
      platformOwner: formData.platformOwner,
      platform: formData.platform,
      pageSize: 200,
      pageNum: 1,
    },
  }).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      repoList.value = data.list;
      formData.repoId = data.list?.[0]?.repoId || '';
    }
  });
}

async function queryAllData() {
  if (!app.user.haveUniportal) {
    return;
  }
  await queryOwners();
  await queryPrDuration();
  initCharts();
  queryTable(true);
  window.removeEventListener('resize', () => {});
  window.addEventListener('resize', () => {
    averageCharts && averageCharts.resize();
    failedCharts && failedCharts.resize();
    durationCharts && durationCharts.resize();
  });
}

function checkUniport() {
  if (!app.user.haveUniportal) {
    ElMessageBox.close();
    ElMessageBox.alert(
      '该功能需绑定uniport账号才有权访问，确认是否跳转绑定？',
      '通知',
      {
        confirmButtonText: '确认',
        callback: (action) => {
          if (action === 'confirm') {
            router.push({ name: 'accountBind' });
          }
        },
      },
    );
  }
}

function editPr(row) {
  detailData.value = { ...row };
  showDrawer.value = true;
}

function closeDrawer() {
  showDrawer.value = false;
}

function submitAnalyse() {
  const params = {
    id: detailData.value.id,
    questionType: detailData.value.questionType,
    detailAnalyse: detailData.value.detailAnalyse,
  };
  analysePrDetail({
    data: { ...params },
    params: { projectId: app.projectInfo?.projectId },
  }).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      ElMessage.success('问题分析提交成功');
      closeDrawer();
      queryTable();
    }
  });
}
</script>

<style scoped lang="less">
.ml-10 {
  margin-left: 10px;
}
.mt-20 {
  margin-top: 20px;
}
.container-build-efficiency {
  height: 100%;
  padding: 20px;
  .ow-container {
    height: 100%;
    background: #fff;
    padding: 5px;
    overflow: auto;
  }
  .header {
    background: #fff;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    border-radius: 6px;
    .header-form {
      margin-left: 20px;
      padding: 5px;
      :deep(.el-form-item) {
        margin-bottom: 0;
      }
    }
  }
  .content {
    height: calc(100% - 85px);
    margin-top: 5px;
    background: #fff;
    padding: 20px;
    border-radius: 6px;
    .charts-content {
      display: flex;
      flex-wrap: nowrap;
      align-items: center;
      flex-direction: row;
      width: 100%;
      justify-content: space-between;
      .duration-statistics,
      .failed-statistics {
        width: 25%;
        height: 400px;
      }
      .average-duration {
        width: 45%;
        height: 400px;
      }
    }
    .table-content {
      margin-top: 20px;
      .table-title {
        font-size: 16px;
        font-weight: 700;
        margin-bottom: 10px;
      }
      :deep(.statistic-table) {
        .running {
          color: #409eff;
        }
        .start {
          color: #409eff;
        }
        .success {
          color: #43d03c;
        }
        .failure {
          color: #f14333;
        }
        .max-popper {
          max-width: 300px;
          max-height: 300px;
          overflow-y: scroll;
          &::-webkit-scrollbar {
            height: 0;
            width: 0;
          }
        }
      }
      :deep(.center-cell) {
        .cell {
          display: flex;
          justify-content: center;
        }
      }
    }
  }
  :deep(.text-center) {
    text-align: center;
  }
}
</style>
