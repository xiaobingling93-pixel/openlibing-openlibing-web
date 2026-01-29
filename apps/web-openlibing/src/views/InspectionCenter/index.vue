<template>
  <div
    class="inspection-container cve-container"
    :style="{ minWidth: '1400px' }"
  >
    <el-tabs
      class="designed-segmented-tab"
      v-model="activeName"
      @tab-change="switchTab"
    >
      <el-tab-pane label="CodeCheck" name="codeCheck" />
      <el-tab-pane label="AntiPoison" name="antiPoisoning" />
    </el-tabs>
    <div class="ow-container">
      <div class="in-top">
        <el-form label-position="right" :model="formInSpection">
          <el-form-item>
            <el-select
              v-model="formInSpection.repoId"
              filterable
              placeholder="请选择仓库"
              clearable
              reserve-keyword
              remote
              remote-show-suffix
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

          <el-form-item>
            <el-select
              v-model="formInSpection.branchId"
              filterable
              placeholder="请选择分支"
              clearable
              remote
              remote-show-suffix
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

          <el-form-item>
            <el-select
              v-model="formInSpection.processing"
              clearable
              @change="handleProcess"
              placeholder="请选择任务状态"
            >
              <template v-if="isCodeCheckData">
                <el-option :label="$t('ruleConfigure.inspecting')" value="0" />
                <el-option
                  :label="$t('ruleConfigure.CheckSuccessful')"
                  value="2"
                />
                <el-option :label="$t('ruleConfigure.CheckFailed')" value="3" />
                <el-option
                  :label="$t('ruleConfigure.dataProcessing')"
                  value="1"
                />
                <el-option
                  :label="$t('ruleConfigure.TaskNotCreated')"
                  value="-2"
                />
                <el-option
                  :label="$t('ruleConfigure.TaskNotExecuted')"
                  value="-1"
                />
              </template>
              <template v-else>
                <el-option
                  :label="$t('ruleConfigure.InspectionNotPerformed')"
                  value="0"
                />
                <el-option :label="$t('ruleConfigure.inspecting')" value="1" />
                <el-option
                  :label="$t('ruleConfigure.CheckSuccessful')"
                  value="2"
                />
                <el-option :label="$t('ruleConfigure.CheckFailed')" value="3" />
              </template>
            </el-select>
          </el-form-item>

          <el-form-item v-if="isCodeCheckData">
            <el-input
              v-model="formInSpection.taskName"
              clearable
              placeholder="请输入任务名称"
              @change="handleSearchByTask"
            />
          </el-form-item>
        </el-form>
      </div>

      <div class="in-mian cve-table">
        <el-table
          v-if="activeName === 'codeCheck'"
          border
          :data="tableList"
          :max-height="tableHeight"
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
            v-for="item in codeCheckTableHeader"
            :key="item.value"
            :prop="item.value"
            :label="$t(item.label)"
            :min-width="item.minWidth"
            :width="item.width"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <span>
                <template v-if="item.value === 'codecheckTaskName'">
                  <div class="check-result">
                    <img
                      src="@/assets/images/InspectionCenter/projectIcon.png"
                      alt=""
                    />
                    <span>{{ row[item.value] || '--' }}</span>
                  </div>
                </template>
                <template v-else-if="item.value === 'dateTime'">
                  {{ formatsTime(row.dateTime) }}
                </template>
                <template v-else-if="item.value === 'codecheckExecuteTime'">
                  {{ formatTime(row.codecheckExecuteTime) }}
                </template>
                <template v-else-if="item.value === 'newCount'">
                  {{ row.newCount || '0' }}
                </template>
                <template v-else-if="item.value === 'solveCount'">
                  {{ row.solveCount || '0' }}
                </template>
                <template v-else-if="item.value === 'processing'">
                  <div class="check-result">
                    <img
                      :src="handleCheckResultIcon(row.processing)"
                      :class="{
                        'infinite-rotation-left': row.processing === 0,
                      }"
                      alt=""
                    />
                    <span :class="['codecheck_' + String(row.processing)]">
                      {{
                        formatStatus(row.processing, {
                          0: $t('ruleConfigure.inspecting'),
                          1: $t('ruleConfigure.dataProcessing'),
                          2: $t('ruleConfigure.CheckSuccessful'),
                          3: $t('ruleConfigure.CheckFailed'),
                          '-1': $t('ruleConfigure.InspectionNotPerformed'),
                          '-2': $t('ruleConfigure.TaskNotCreated'),
                        })
                      }}
                    </span>
                  </div>
                </template>
                <template v-else-if="item.value === 'operation'">
                  <el-tooltip
                    v-if="isBegin(row.processing)"
                    effect="dark"
                    :content="$t('ruleConfigure.StartInspection')"
                    placement="top"
                  >
                    <el-dropdown
                      trigger="click"
                      @command="(val) => beginCheck(val, row)"
                    >
                      <el-button class="icon-btn" :icon="VideoPlay" link />
                      <template #dropdown>
                        <el-dropdown-item
                          command="codeCheck"
                          :disabled="!row.isCodecheck"
                        >
                          {{ $t('common.enableDailyCheck') }}
                        </el-dropdown-item>
                      </template>
                    </el-dropdown>
                  </el-tooltip>
                  <el-tooltip
                    v-else
                    effect="dark"
                    :content="$t('ruleConfigure.CancelCheck')"
                    placement="top"
                  >
                    <el-button
                      class="icon-btn"
                      @click="cancelCheck(row)"
                      :icon="VideoPause"
                      link
                    />
                  </el-tooltip>
                  <el-tooltip
                    effect="dark"
                    :content="$t('cve.edit')"
                    placement="top"
                  >
                    <el-button
                      class="icon-btn ml-10"
                      @click="handleEditor(row)"
                      :icon="Edit"
                      link
                    />
                  </el-tooltip>
                </template>
                <template v-else-if="item.value === 'downloadLog'">
                  <el-button
                    link
                    :type="row.processing < 3 ? 'plain' : 'primary'"
                    :disabled="row.processing < 3"
                    @click="handleDownloadLog(row)"
                  >
                    {{ $t('staticCheck.scanning.downloadLink') }}
                  </el-button>
                </template>
                <template v-else>
                  {{ row[item.value] || '--' }}
                </template>
              </span>
            </template>
          </el-table-column>
        </el-table>

        <el-table
          v-else
          border
          :data="tableList"
          :max-height="tableHeight"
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
            v-for="item in antipoisoningTableHeader"
            :key="item.value"
            :prop="item.value"
            :label="$t(item.label)"
            :min-width="item.minWidth"
            :width="item.width"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <span>
                <template v-if="item.value === 'createTime'">
                  {{ formatTime(row.createTime) }}
                </template>
                <template v-else-if="item.value === 'dateTime'">
                  {{ formatsTime(row.dateTime) }}
                </template>
                <template v-else-if="item.value === 'newCount'">
                  {{ row.newCount || '0' }}
                </template>
                <template v-else-if="item.value === 'solveCount'">
                  {{ row.solveCount || '0' }}
                </template>
                <template v-else-if="item.value === 'executionStatus'">
                  <div class="check-result">
                    <img
                      :src="getPoisonStateIcon(row.executionStatus)"
                      alt=""
                    />
                    <span
                      :class="['antipoisoning_' + String(row.executionStatus)]"
                    >
                      {{
                        formatStatus(row.executionStatus, {
                          0: $t('ruleConfigure.InspectionNotPerformed'),
                          1: $t('ruleConfigure.inspecting'),
                          2: $t('ruleConfigure.CheckSuccessful'),
                          3: $t('ruleConfigure.CheckFailed'),
                        })
                      }}
                    </span>
                  </div>
                </template>
                <template v-else-if="item.value === 'operation'">
                  <el-tooltip
                    effect="dark"
                    placement="top"
                    :content="
                      String(row.executionStatus) === '1'
                        ? $t('ruleConfigure.CancelCheck')
                        : $t('ruleConfigure.StartInspection')
                    "
                  >
                    <el-button
                      class="icon-btn"
                      :disabled="String(row.executionStatus) === '1'"
                      @click="startPoisonCheck(row)"
                      link
                      :icon="
                        String(row.executionStatus) === '1'
                          ? VideoPause
                          : VideoPlay
                      "
                    />
                  </el-tooltip>
                  <el-tooltip
                    effect="dark"
                    :content="$t('cve.edit')"
                    placement="top"
                  >
                    <el-button
                      class="icon-btn ml-10"
                      @click="handleEditor(row)"
                      :icon="Edit"
                      link
                    />
                  </el-tooltip>
                </template>
                <template v-else-if="item.value === 'logs'">
                  <el-button :disabled="!row.logs" @click="readLog(row)" link>
                    {{ $t('platformRelease.detail') }}
                  </el-button>
                </template>
                <template v-else>
                  {{ row[item.value] || '--' }}
                </template>
              </span>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <el-pagination
        v-show="listCount > 0"
        class="designed-pagination"
        background
        :current-page="formInSpection.pageNum"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="formInSpection.pageSize"
        layout="sizes,total,prev,pager,next"
        :total="listCount"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <el-dialog
      v-if="logDialog.show"
      v-model="logDialog.show"
      width="800px"
      :title="$t('ruleConfigure.log')"
      class="log-dialog"
      @close="handleClose"
    >
      <div
        v-if="logDialog.content"
        v-html="xssFilter(logDialog.content)"
        class="log-dialog-content"
      />
      <div v-else class="no-data">
        <img src="@/assets/images/common/no-data.png" alt="" />
        <p>{{ $t('common.empty') }}</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
/* -------------------- imports -------------------- */
import dayjs from 'dayjs';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { reactive, ref, computed, watch, onBeforeUnmount } from 'vue';
import Empty from '@/components/Empty.vue';
import { Edit, VideoPause, VideoPlay } from '@element-plus/icons-vue';
import { xssFilter } from '@/utils/until';
import checkingPng from '@/assets/images/InspectionCenter/checking.png';
import processingPng from '@/assets/images/InspectionCenter/processing.png';
import successPng from '@/assets/images/InspectionCenter/success.png';
import failedPng from '@/assets/images/InspectionCenter/failed.png';
import unexecutedPng from '@/assets/images/InspectionCenter/unexecuted.png';
import notCreatedPng from '@/assets/images/InspectionCenter/notCreated.png';
import { useAppStore } from '@/stores/app';
import {
  downloadCodeCheckLog,
  getCodeCheckTask,
  getExecutionStatus,
  getRepoBranchList,
  performTask,
  poisonScan,
  queryAntiTask,
  terminationTask,
} from '@/api/ruleSetAndInspection/api';
import { download } from '@/majun/src/utils/common';
import { getRepoSelectApi, queryRepo } from '@/api/api';
import { useVbenMainContentHeight } from '#/hooks/useVbenMainContentHeight.ts';

/* -------------------- static -------------------- */
const STATUS = [-2, -1, 0, 1, 2, 3];
const codeCheckTableHeader = [
  {
    label: 'vulnerabilityScanning.task',
    value: 'codecheckTaskName',
    minWidth: '180',
  },
  { label: 'common.repo', value: 'repoName' },
  { label: 'common.branch', value: 'branchName' },
  { label: 'staticCheck.list.executeTime', value: 'codecheckExecuteTime' },
  { label: 'home.duration', value: 'dateTime' },
  { label: 'staticCheck.detail.question.unhandled', value: 'newCount' },
  { label: 'staticCheck.detail.question.handled', value: 'solveCount' },
  { label: 'staticCheck.list.taskResult', value: 'processing' },
  { label: 'ruleConfigure.FailureLog', value: 'downloadLog' },
  { label: 'ruleConfigure.operated', value: 'operation', width: '120' },
];
const antipoisoningTableHeader = [
  {
    label: 'vulnerabilityScanning.task',
    value: 'taskName',
    minWidth: '180',
  },
  { label: 'common.repo', value: 'repoName' },
  { label: 'common.branch', value: 'branch' },
  { label: 'staticCheck.list.executeTime', value: 'executeStartTime' },
  { label: 'home.duration', value: 'timeConsuming' },
  { label: 'staticCheck.list.taskResult', value: 'executionStatus' },
  { label: 'ruleConfigure.operated', value: 'operation', width: '120' },
];

/* -------------------- store / router / i18n -------------------- */
const router = useRouter();
const route = useRoute();
const app = useAppStore();

/* -------------------- reactive -------------------- */
const activeName = ref('codeCheck');
const formInSpection = reactive({
  repoId: '',
  repoName: '',
  branchId: '',
  branchName: '',
  processing: '',
  taskName: '',
  pageNum: 1,
  pageSize: 10,
});
const tableList = ref([]);
const listCount = ref(0);
const repoList = ref([]);
const branchList = ref([]);
const loading = ref(false);
const logDialog = reactive({ show: false, content: '' });
const firstTaskId = ref('');
const codeCheckTimers = ref({});

/* -------------------- computed -------------------- */
const isCodeCheckData = computed(() => activeName.value === 'codeCheck');
const { computedHeight: tableHeight } = useVbenMainContentHeight(228);

/* -------------------- watch -------------------- */
watch(
  () => app.projectInfo,
  async () => {
    if (app.projectInfo?.projectId) {
      await initRouteParams();
      await getFullTask();
    }
  },
  {
    immediate: true,
  },
);

watch(
  () => tableList.value,
  () => {
    if (tableList.value.length > 0) {
      let processing = false;
      if (isCodeCheckData.value) {
        processing = tableList.value.filter(
          (row) => row.processing === 0 || row.processing === 1,
        );
        processing.length > 0
          ? startCodeCheckPolling(processing)
          : stopCodeCheckPolling();
      } else {
        processing = tableList.value.some((row) => row.executionStatus === 1);
        processing ? startPolling() : stopPolling();
      }
    }
  },
);

onBeforeUnmount(() => {
  stopPolling();
  stopCodeCheckPolling();
});

/* -------------------- methods -------------------- */
function formatStatus(val, map) {
  return map[val] || '--';
}
function formatTime(t) {
  return t ? dayjs(t).format('YYYY-MM-DD HH:mm:ss') : '--';
}
function formatsTime(time) {
  if (time <= 0) return '--';
  const h = Math.floor(time / 3600);
  const m = Math.floor((time % 3600) / 60);
  const s = Math.floor(time % 60);
  const pad = (n) =>
    (n > 0 ? `${n}h` : '') + (m ? ` ${m}min` : '') + (s ? ` ${s}s` : '');
  return h ? pad(h) : m ? `${m}min${s ? ` ${s}s` : ''}` : `${s}s`;
}

function switchTab() {
  repoList.value = [];
  branchList.value = [];
  tableList.value = [];
  Object.assign(formInSpection, {
    projectName: '',
    repoName: '',
    repoBranch: '',
    processing: '',
    taskName: '',
    pageSize: 10,
    pageNum: 1,
  });
  router.replace({
    query: { ...route.query, activeMenu: activeName.value },
  });
  getFullTask();
}

async function initRouteParams() {
  let { repo, branch, activeMenu } = route.query;
  formInSpection.repoId = '';
  formInSpection.branchId = '';
  activeName.value = activeMenu || 'codeCheck';
  if (repo && Number(repo)) {
    await getRepoInit(repo);
    formInSpection.repoId = Number(repo);
    if (branch) {
      getBranchOptions();
      formInSpection.branchId = Number(branch);
    }
  }
  formInSpection.pageNum = 1;
  formInSpection.pageSize = 10;
}

async function getRepoInit(repoId) {
  await queryRepo(
    {
      data: {
        repoId,
        pageNum: 1,
        pageSize: 10,
      },
    },
    {
      enabledErrorMsg: false,
    },
  ).then((res) => {
    if (res.code === 200) {
      repoList.value = res?.data?.list || [];
    }
  });
}

function getRepoOptions(queryString) {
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
}

function handleRepo() {
  Object.assign(formInSpection, {
    branchId: '',
    processing: '',
    taskName: '',
    pageNum: 1,
  });
  getFullTask();
}

function getBranchOptions(queryString) {
  if (!formInSpection.repoId) {
    branchList.value = [];
    return;
  }
  getRepoBranchList({
    params: {
      repoId: formInSpection.repoId,
      branchName: queryString,
    },
  }).then((res) => {
    if (res.code === 200) {
      branchList.value = res?.result || [];
    }
  });
}

function handleBranch() {
  Object.assign(formInSpection, { processing: '', taskName: '', pageNum: 1 });
  getFullTask();
}

function handleProcess() {
  Object.assign(formInSpection, { taskName: '', pageNum: 1 });
  getFullTask();
}

function handleSearchByTask() {
  getFullTask();
}

function handleSizeChange(size) {
  formInSpection.pageSize = size;
  formInSpection.pageNum = 1;
  getFullTask();
}

function handleCurrentChange(num) {
  formInSpection.pageNum = num;
  getFullTask();
}

function isBegin(status) {
  return status !== 1 && status !== 0;
}

function handleCheckResultIcon(status) {
  const map = {
    0: checkingPng,
    1: processingPng,
    2: successPng,
    3: failedPng,
    '-1': unexecutedPng,
    '-2': notCreatedPng,
  };
  return map[status] || '';
}

function getPoisonStateIcon(status) {
  const map = {
    0: unexecutedPng,
    1: checkingPng,
    2: successPng,
    3: failedPng,
  };
  return map[status] || '';
}

async function getFullTask() {
  if (isCodeCheckData.value) {
    try {
      tableList.value = [];
      const {
        result: { fullTaskVos, count },
      } = await getCodeCheckTask({
        data: {
          ...formInSpection,
          projectId: app.projectInfo.projectId,
          projectName: app.projectInfo.projectName,
        },
      });
      if (fullTaskVos) {
        tableList.value = fullTaskVos.map((item) => {
          if (!STATUS.includes(item.processing) || !item.codecheckExecuteTime)
            item.processing = -1;
          return { ...item };
        });
        tableList.value.sort((a, b) => b.processing - a.processing);
      }
      listCount.value = count;
    } catch (e) {
      listCount.value = 0;
    }
  } else {
    const data = {
      ...formInSpection,
      executionStatus: formInSpection.processing && ~~formInSpection.processing,
      projectId: app.projectInfo.projectId,
      projectName: app.projectInfo.projectName,
    };
    const { result } = await queryAntiTask({
      data: { ...data },
    });
    tableList.value = result?.list || [];
    listCount.value = result?.total || 0;
  }
}

function startCodeCheckPolling(processingList) {
  processingList.forEach((row) => {
    codeCheckTimers.value[row.codecheckTaskId] = setInterval(() => {
      getExecutionStatus({
        params: {
          taskId: row.codecheckTaskId,
        },
      })
        .then((res) => {
          if (res?.data?.processing === 1) {
            changeStatus(row.codecheckTaskId, res?.data?.processing);
          }
          if (res?.data?.processing === 2 || res?.data?.processing === 3) {
            getFullTask();
            clearInterval(codeCheckTimers.value[row.codecheckTaskId]);
            codeCheckTimers.value[row.codecheckTaskId] = null;
          }
        })
        .catch(() => {
          clearInterval(codeCheckTimers.value[row.codecheckTaskId]);
          codeCheckTimers.value[row.codecheckTaskId] = null;
        });
    }, 10000);
  });
}

function stopCodeCheckPolling() {
  Object.keys(codeCheckTimers.value).forEach((key) => {
    if (codeCheckTimers.value[key]) {
      clearInterval(codeCheckTimers.value[key]);
    }
    codeCheckTimers.value[key] = null;
  });
  codeCheckTimers.value = {};
}

let intervalId = null;

// 开始轮询
function startPolling() {
  if (intervalId) return; // 防止重复启动轮询
  intervalId = setInterval(getFullTask, 10000);
}

function stopPolling() {
  if (intervalId) {
    clearInterval(intervalId); // 清除轮询
    intervalId = null;
  }
}

function changeStatus(taskId, status) {
  tableList.value = tableList.value.map((item) => {
    if (item.codecheckTaskId === taskId)
      item.processing = STATUS.includes(status) ? status : '--';
    return item;
  });
}

async function beginCheck(val, row) {
  const { branchId } = row;
  firstTaskId.value = row.codecheckTaskId;
  const res = await performTask({
    params: { branchId: branchId },
  });
  if (res.code === 200) {
    if (!firstTaskId.value) {
      try {
        const {
          result: { fullTaskVos },
        } = await getFullTask({
          ...formInSpection,
          branchId: branchId,
          projectId: app.projectInfo.projectId,
          projectName: app.projectInfo.projectName,
        });
        firstTaskId.value = fullTaskVos[0].codecheckTaskId;
        row.processing = fullTaskVos[0].processing;
      } catch (e) {
        console.log(e);
      }
    }
    changeStatus(firstTaskId.value, 0);
  } else {
    ElMessage.error(res.message);
  }
}

async function cancelCheck(row) {
  if (loading.value) return;
  loading.value = true;
  const { codecheckTaskId } = row;
  const cancelTaskId = codecheckTaskId || firstTaskId.value;
  try {
    const res = await terminationTask({
      params: { taskId: cancelTaskId },
    });
    if (res.code === 200) {
      await getFullTask();
    } else ElMessage.error(res.message);
  } catch (e) {
    console.log(e);
  }
  loading.value = false;
}

async function startPoisonCheck(row) {
  const { code, message } = await poisonScan({
    data: {
      repoId: row.repoId,
      branchId: row.branchId,
    },
  });
  if (code === 200) ElMessage.success('启动成功');
  else ElMessage.error(message);
  getFullTask();
}

function handleEditor(row) {
  const { repoId, branchId, codecheckTaskId } = row;
  if (isCodeCheckData.value) {
    router.push({
      name: `inspectionEditor`,
      query: {
        branch: branchId,
        repo: repoId,
        codecheckTaskId,
      },
    });
  } else {
    router.push({
      name: 'inspectionEditorAnti',
      query: {
        repoId: repoId,
        branchId: branchId,
      },
    });
  }
}

async function handleDownloadLog(row) {
  if (loading.value) return;
  ElMessageBox.confirm('是否确定下载失败日志？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      loading.value = true;
      const projectName = app.projectInfo.projectName;
      const { codecheckTaskId, branchName, repoName, executeTime } = row;
      const excuteTimeFormat = executeTime
        ? dayjs(executeTime.split('.')[0]).format('YYYYMMDDHHmmss')
        : '';
      const tableName = `${projectName}_${branchName}_${repoName}${excuteTimeFormat && '_'}${excuteTimeFormat}`;
      try {
        const res = await downloadCodeCheckLog({
          params: {
            projectId: app.projectInfo.projectId,
            taskId: codecheckTaskId,
            fileName: tableName,
          },
        });
        const blob = new Blob([res]);
        const url = URL.createObjectURL(blob);
        url && download(url, `${tableName}.log`);
        URL.revokeObjectURL(url);
      } catch (e) {
        console.log(e);
      }
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消',
      });
    });
  loading.value = false;
}

function readLog(row) {
  logDialog.show = true;
  logDialog.content = row.logs || '';
}

function handleClose() {
  logDialog.show = false;
}
</script>

<style lang="less" scoped>
@import '#/assets/css/shared/designed/designed_segmented_tab.less';
@import '#/assets/css/shared/designed/designed_pagination.less';

.ml-10 {
  margin-left: 10px;
}
.inspection-container {
  width: 100%;
  height: 100%;
  padding: 20px;
  .ow-container {
    width: 100%;
    height: calc(100% - 52px);
    padding: 20px;
    box-sizing: border-box;
    overflow: auto;
    background: #fff;
    border-radius: 6px;
  }
  .el-form {
    width: 100%;
    display: flex;
    align-items: center;
    margin-bottom: 16px;
    .el-form-item {
      width: 200px;
      .el-select {
        width: 100%;
      }
    }
    .el-form-item:not(.el-form-item:first-child) {
      margin-left: 0;
    }
  }
  .el-table {
    width: 100%;
    .check-result {
      width: 100%;
      display: flex;
      align-items: center;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      img {
        width: 16px;
        height: auto;
        margin-right: 10px;
      }
      .loading {
        margin-right: 10px;
      }
      .codecheck_0,
      .antipoisoning_1 {
        color: #399fff;
      }
      .codecheck_1 {
        color: #4971ff;
      }
      .codecheck_2,
      .antipoisoning_2 {
        color: #25c351;
      }
      .codecheck_3,
      .antipoisoning_3 {
        color: #f06077;
      }
      .codecheck_-1,
      .antipoisoning_0 {
        color: #fe8a00;
      }
      .codecheck_-2 {
        color: #a7a8bc;
      }
    }
    :deep(.cell) {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      .el-tooltip {
        margin-right: 10px;
        display: inline-block;
      }
    }
    .el-button.icon-btn {
      font-size: 16px;
    }
  }
  .log-dialog {
    .log-dialog-content {
      white-space: pre-wrap;
      height: 50vh;
      overflow-y: auto;
    }
    .no-data {
      height: 50vh;
      display: flex;
      justify-content: center;
      align-items: center;
      flex-direction: column;
    }
  }
}

:deep(.libing-table-height) {
  .el-table {
    .el-table__body-wrapper {
      max-height: calc(100vh - 290px) !important;
    }
  }
}
</style>
