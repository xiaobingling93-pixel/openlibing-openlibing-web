<template>
  <div class="inspection-container cve-container" :style="{ minWidth: '1400px' }">
    <el-tabs v-model="activeName">
      <el-tab-pane label="CodeCheck" name="codeCheck" />
      <el-tab-pane label="AntiPoison" name="antiPoisoning" />
    </el-tabs>

    <div class="in-top">
      <el-form label-position="right" label-width="80px" :model="formInSpection">
        <el-form-item :label="$t('common.repo')">
          <el-select
              v-model="formInSpection.repoName"
              clearable
              filterable
              :placeholder="$t('home.hint.plzSelectRepo')"
              @change="handleRepo"
          >
            <el-option v-for="(item, index) in repoList" :key="index" :label="item" :value="item" />
          </el-select>
        </el-form-item>

        <el-form-item :label="$t('common.branch')">
          <el-select
              v-model="formInSpection.repoBranch"
              clearable
              :placeholder="$t('home.hint.plzSelectBranch')"
              @change="handleBranch"
          >
            <el-option v-for="(item, index) in branchList" :key="index" :label="item" :value="item" />
          </el-select>
        </el-form-item>

        <el-form-item :label="$t('staticCheck.list.taskResult')">
          <el-select v-model="formInSpection.processing" clearable @change="handleProcess">
            <template v-if="isCodeCheck">
              <el-option :label="$t('ruleConfigure.inspecting')" value="0" />
              <el-option :label="$t('ruleConfigure.CheckSuccessful')" value="2" />
              <el-option :label="$t('ruleConfigure.CheckFailed')" value="3" />
              <el-option :label="$t('ruleConfigure.dataProcessing')" value="1" />
              <el-option :label="$t('ruleConfigure.TaskNotCreated')" value="-2" />
              <el-option :label="$t('ruleConfigure.TaskNotExecuted')" value="-1" />
            </template>
            <template v-else>
              <el-option :label="$t('ruleConfigure.InspectionNotPerformed')" value="0" />
              <el-option :label="$t('ruleConfigure.inspecting')" value="1" />
              <el-option :label="$t('ruleConfigure.CheckSuccessful')" value="2" />
              <el-option :label="$t('ruleConfigure.CheckFailed')" value="3" />
            </template>
          </el-select>
        </el-form-item>

        <el-form-item v-if="isCodeCheck" :label="$t('vulnerabilityScanning.task')">
          <el-input
              v-model="formInSpection.taskName"
              clearable
              :placeholder="$t('feedBack.enter')"
              @change="handleSearchByTask"
          />
        </el-form-item>
      </el-form>
    </div>

    <div class="in-mian cve-table">
      <el-table v-if="activeName === 'codeCheck'" border
                :data="tableList" max-height="calc(100vh - 350px)">
        <template #empty>
          <Empty />
        </template>
        <el-table-column v-for="item in codeCheckTableHeader" :key="item.value"
                         :prop="item.value" :label="$t(item.label)" :min-width="item.minWidth"
                         :width="item.width" show-overflow-tooltip>
          <template #default="{ row }">
            <span>
              <template v-if="item.value === 'codecheckTaskName'">
                <div class="check-result">
                  <img src="@/assets/images/InspectionCenter/projectIcon.png"  alt=""/>
                  <span>{{ row[item.value] || '--' }}</span>
                </div>
              </template>
              <template v-else-if="item.value === 'executeTime'">
                {{ row.executeTime?.split('.')[0].replace(/[A-Z]/, ' ') || '--' }}
              </template>
              <template v-else-if="item.value === 'projectName'">
                {{ row.projectName }}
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
              <template v-else-if="item.value === 'processing'">
                <div class="check-result">
                  <img
                      :src="handleCheckResultIcon(row.processing)"
                      :class="{ 'infinite-rotation-left': row.processing === 0 }"
                  />
                  <span :class="['codecheck_' + String(row.processing)]">
                    {{
                      formatStatus(row.processing, {
                        0: $t('ruleConfigure.inspecting'),
                        1: $t('ruleConfigure.dataProcessing'),
                        2: $t('ruleConfigure.CheckSuccessful'),
                        3: $t('ruleConfigure.CheckFailed'),
                        '-1': $t('ruleConfigure.InspectionNotPerformed'),
                        '-2': $t('ruleConfigure.TaskNotCreated')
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
                  <el-dropdown trigger="click" @command="val => beginCheck(val, row)">
                    <el-button :icon="VideoPlay" link />
                    <template #dropdown>
                      <el-dropdown-item command="codeCheck" :disabled="!row.isEnableDailyCheck">
                        {{ $t('common.enableDailyCheck') }}
                      </el-dropdown-item>
                    </template>
                  </el-dropdown>
                </el-tooltip>
                <el-tooltip v-else effect="dark" :content="$t('ruleConfigure.CancelCheck')" placement="top">
                  <el-button @click="cancelCheck(row)" :icon="VideoPause" link />
                </el-tooltip>
                <el-tooltip effect="dark" :content="$t('cve.edit')" placement="top">
                  <el-button class="ml-10" @click="handleEditor(row)" :icon="Edit" link />
                </el-tooltip>
              </template>
              <template v-else-if="item.value === 'downloadLog'">
                <el-button link :disabled="row.processing < 3" @click="handleDownloadLog(row)">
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

      <el-table v-else border :data="tableList" max-height="calc(100vh - 350px)">
        <template #empty>
          <Empty />
        </template>
        <el-table-column v-for="item in antipoisoningTableHeader"
                         :key="item.value" :prop="item.value" :label="$t(item.label)"
                         :min-width="item.minWidth" :width="item.width" show-overflow-tooltip>
          <template #default="{ row }">
            <span>
              <template v-if="item.value === 'createTime'">
                {{ formatTime(row.createTime) }}
              </template>
              <template v-else-if="item.value === 'projectName'">
                {{ row.projectName }}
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
                  <img :src="getPoisonStateIcon(row.executionStatus)"  alt=""/>
                  <span :class="['antipoisoning_' + String(row.executionStatus)]">
                    {{
                      formatStatus(row.executionStatus, {
                        0: $t('ruleConfigure.InspectionNotPerformed'),
                        1: $t('ruleConfigure.inspecting'),
                        2: $t('ruleConfigure.CheckSuccessful'),
                        3: $t('ruleConfigure.CheckFailed')
                      })
                    }}
                  </span>
                </div>
              </template>
              <template v-else-if="item.value === 'operation'">
                <el-tooltip effect="dark" placement="top"
                            :content=" String(row.executionStatus) === '1' || !row.branchRepositoryId ? $t('ruleConfigure.CancelCheck') : $t('ruleConfigure.StartInspection')">
                  <el-button :disabled="String(row.executionStatus) === '1' || !row.branchRepositoryId"
                             @click="startPoisonCheck(row)" :icon="String(row.executionStatus) === '1' || !row.branchRepositoryId ? VideoPause : VideoPlay" link/>
                </el-tooltip>
                <el-tooltip effect="dark" :content="$t('cve.edit')" placement="top">
                  <el-button class="ml-10" :disabled="!row.taskRuleSetVo" @click="handleEditor(row)" :icon="Edit" link/>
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
    <div class="in-footer">
      <el-pagination
          background
          :current-page="formInSpection.pageNum"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="formInSpection.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="listCount"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
      />
    </div>

    <el-dialog v-if="logDialog.show" v-model="logDialog.show"
               width="800px" :title="$t('ruleConfigure.log')"
               class="log-dialog" @close="handleClose">
      <div v-if="logDialog.content" v-html="xssFilter(logDialog.content)" class="log-dialog-content" />
      <div v-else class="no-data">
        <img src="@/assets/images/common/no-data.png"  alt=""/>
        <p>{{ $t('common.empty') }}</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
/* -------------------- imports -------------------- */
// import {
//   getFullTaskAxios,
//   performTask,
//   terminationTask,
//   getExecutionStatus,
//   getInspectionORM,
//   downloadLog,
//   getPoisonFullTask,
//   isCompileTask
// } from '@/api/Inspection'
// import { excuteIntiPoisoning } from '@/api/antiPoisoning'
// import { download } from '@/utils/common'
import dayjs from 'dayjs'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { reactive, ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import myDialog from '@/components/myDialog.vue'
import Empty from '@/components/Empty.vue'
import {Edit, VideoPause, VideoPlay} from "@element-plus/icons-vue";
import {xssFilter} from "@/utils/until";
import checkingPng from '@/assets/images/InspectionCenter/checking.png'
import processingPng from '@/assets/images/InspectionCenter/processing.png'
import successPng from '@/assets/images/InspectionCenter/success.png'
import failedPng from '@/assets/images/InspectionCenter/failed.png'
import unexecutedPng from '@/assets/images/InspectionCenter/unexecuted.png'
import notCreatedPng from '@/assets/images/InspectionCenter/notCreated.png'

/* -------------------- static -------------------- */
const STATUS = [-2, -1, 0, 1, 2, 3]
const codeCheckTableHeader = [
  { label: 'vulnerabilityScanning.task', value: 'codecheckTaskName', minWidth: '180' },
  { label: 'common.project', value: 'projectName', minWidth: '150' },
  { label: 'common.repo', value: 'repoName', minWidth: '150' },
  { label: 'common.branch', value: 'repoBranchName', minWidth: '150' },
  { label: 'staticCheck.list.executeTime', value: 'executeTime', minWidth: '150' },
  { label: 'home.duration', value: 'dateTime', minWidth: '100' },
  { label: 'staticCheck.detail.question.unhandled', value: 'newCount', width: '100' },
  { label: 'staticCheck.detail.question.handled', value: 'solveCount', width: '100' },
  { label: 'staticCheck.list.taskResult', value: 'processing', width: '150' },
  { label: 'ruleConfigure.FailureLog', value: 'downloadLog', width: '120' },
  { label: 'ruleConfigure.operated', value: 'operation', width: '140' }
]
const antipoisoningTableHeader = [
  { label: 'common.project', value: 'projectName', minWidth: '150' },
  { label: 'common.repo', value: 'repoName', minWidth: '150' },
  { label: 'common.branch', value: 'branch', minWidth: '150' },
  { label: 'staticCheck.list.executeTime', value: 'createTime', minWidth: '150' },
  { label: 'home.duration', value: 'timeConsuming', minWidth: '100' },
  { label: 'staticCheck.list.taskResult', value: 'executionStatus', width: '150' },
  { label: 'ruleConfigure.log', value: 'logs', width: '120' },
  { label: 'ruleConfigure.operated', value: 'operation', width: '140' }
]

/* -------------------- store / router / i18n -------------------- */
const router = useRouter()
const route = useRoute()

/* -------------------- reactive -------------------- */
const activeName = ref('codeCheck')
const formInSpection = reactive({
  projectName: '',
  repoName: '',
  repoBranch: '',
  processing: '',
  taskName: '',
  pageNum: 1,
  pageSize: 10
})
const tableList = ref([])
const listCount = ref(0)
const project = ref({})
const projectList = ref([])
const repoList = ref([])
const branchList = ref([])
const timerManage = reactive({})
const loading = ref(false)
const poisonTimer = ref(null)
const logDialog = reactive({ show: false, content: '' })
const firstTaskId = ref('')

/* -------------------- computed -------------------- */
const isCodeCheck = computed(() => activeName.value === 'codeCheck')

/* -------------------- watch -------------------- */
watch(activeName, switchTab)
watch(tableList, () => tableList.value.length && openTaskSetTimeOut())

/* -------------------- lifecycle -------------------- */
// onMounted(async () => {
//   await getCommunity()
//   initRouteParams()
//   await getFullTask()
//   poisonTimer.value = setInterval(() => {
//     if (activeName.value === 'antiPoisoning') getFullTask()
//   }, 10000)
// })

onBeforeUnmount(() => {
  closeAllsetTimeOut()
  clearInterval(poisonTimer.value)
})

/* -------------------- methods -------------------- */
function formatStatus (val, map) {
  return map[val] || '--'
}
function formatTime (t) {
  return dayjs(t).format('YYYY-MM-DD HH:mm:ss')
}
function formatsTime (time) {
  if (time <= 0) return '--'
  const h = Math.floor(time / 3600)
  const m = Math.floor((time % 3600) / 60)
  const s = Math.floor(time % 60)
  const pad = n => (n > 0 ? `${n}h` : '') + (m ? `-${m}min` : '') + (s ? `-${s}s` : '')
  return h ? pad(h) : m ? `${m}min${s ? `-${s}s` : ''}` : `${s}s`
}

function switchTab () {
  repoList.value = []
  branchList.value = []
  tableList.value = []
  Object.assign(formInSpection, {
    projectName: '',
    repoName: '',
    repoBranch: '',
    processing: '',
    taskName: '',
    pageSize: 10,
    pageNum: 1
  })
  getFullTask()
}

async function getCommunity () {
  try {
    const { result } = await getInspectionORM()
    if (result) {
      project.value = result
      projectList.value = Object.keys(result)
    }
  } catch (e) {
    console.log(e)
  }
}

function initRouteParams () {
  let { project: pro, repo, branch } = route.params
  if (pro && projectList.value.includes(pro)) {
    formInSpection.projectName = pro
    handleProject(pro, false)
  }
  const repoMap = pro && project.value[pro]
  if (repoMap && Object.keys(repoMap).includes(repo)) {
    formInSpection.repoName = repo
    handleRepo(repo, false)
  }
  if (repo && repoMap && repoMap[repo].includes(decodeURIComponent(branch))) {
    formInSpection.repoBranch = branch
  }
}

function handleProject (projectName, isQuery = true) {
  repoList.value = []
  branchList.value = []
  Object.assign(formInSpection, {
    repoName: '',
    repoBranch: '',
    processing: '',
    taskName: '',
    pageNum: 1
  })
  const repo = project.value[projectName]
  if (repo) repoList.value = Object.keys(repo).sort()
  isQuery && getFullTask()
}

function handleRepo (repo, isQuery = true) {
  branchList.value = []
  formInSpection.repoBranch = ''
  Object.assign(formInSpection, { repoBranch: '', processing: '', taskName: '', pageNum: 1 })
  const repoMap = project.value[formInSpection.projectName]
  const branch = repoMap[repo]
  if (branch) branchList.value = Array.from(new Set(branch))
  isQuery && getFullTask()
}

function handleBranch () {
  Object.assign(formInSpection, { processing: '', taskName: '', pageNum: 1 })
  getFullTask()
}

function handleProcess () {
  Object.assign(formInSpection, { taskName: '', pageNum: 1 })
  getFullTask()
}

function handleSearchByTask () {
  getFullTask()
}

function handleSizeChange (size) {
  formInSpection.pageSize = size
  formInSpection.pageNum = 1
  getFullTask()
}

function handleCurrentChange (num) {
  formInSpection.pageNum = num
  getFullTask()
}

function isBegin (status) {
  return status !== 1 && status !== 0
}

function handleCheckResultIcon (status) {
  const map = {
    0: checkingPng,
    1: processingPng,
    2: successPng,
    3: failedPng,
    '-1': unexecutedPng,
    '-2': notCreatedPng,
  }
  return map[status] || ''
}

function getPoisonStateIcon (status) {
  const map = {
    0: unexecutedPng,
    1: checkingPng,
    2: successPng,
    3: failedPng,
  }
  return map[status] || ''
}

async function getFullTask (hide = false) {
  if (activeName.value === 'antiPoisoning') {
    tableList.value = [
      {
        "resultCount": 0,
        "timeConsuming": "17s",
        "taskConsuming": "1s",
        "isDownloaded": null,
        "pageSize": null,
        "language": "[Python]",
        "branch": "dev_for_es_switch",
        "issueCount": 0,
        "tips": "",
        "branchRepositoryId": "61260164e617792c89749168",
        "solveCount": 0,
        "id": "639be9d167f4ac5984b5af1a",
        "executeEndTime": "2024-07-11 17:50:59:588",
        "logs": null,
        "isSuccess": true,
        "repoUrl": "https://gitee.com/openeuler/pkgship.git",
        "reportId": null,
        "executorId": "10822144",
        "scanId": "openeuler-pkgship-dev_for_es_switch-1720691441351",
        "repoName": "pkgship",
        "executionStatus": 2,
        "pageNum": null,
        "isScan": true,
        "executorName": "wqh0122",
        "rulesName": "openeuler-pkgship-dev_for_es_switch.yaml",
        "createTime": "2024-07-11 17:50:41:354",
        "downloadConsuming": "16s",
        "taskRuleSetVo": {
          "repoUrl": null,
          "repoNameEn": "pkgship",
          "antiCheckRules": [
            {
              "language": "Python",
              "ruleSetId": "638daaa712cfa62b6a0f4fdd"
            }
          ],
          "id": "6392de2d4b202fee55003538",
          "projectName": "openeuler"
        },
        "projectName": "openeuler",
        "isPass": true,
        "taskId": "openeuler-pkgship-dev_for_es_switch",
        "executeStartTime": "2024-07-11 17:50:58:419"
      },
      {
        "resultCount": 0,
        "timeConsuming": "47s",
        "taskConsuming": "1s",
        "isDownloaded": null,
        "pageSize": null,
        "language": "[Python]",
        "branch": "master",
        "issueCount": 0,
        "tips": "",
        "branchRepositoryId": "612e5219aa1e2a3af2011bb0",
        "solveCount": 0,
        "id": "6392de3d8e4eb50a33f8cbd5",
        "executeEndTime": "2024-06-19 11:47:16:521",
        "logs": null,
        "isSuccess": true,
        "repoUrl": "https://gitee.com/openeuler/pkgship.git",
        "reportId": null,
        "executorId": "7610072",
        "scanId": "openeuler-pkgship-master-1718768788891",
        "repoName": "pkgship",
        "executionStatus": 2,
        "pageNum": null,
        "isScan": true,
        "executorName": "xiaojun_w",
        "rulesName": "openeuler-pkgship-master.yaml",
        "createTime": "2024-06-19 11:46:28:891",
        "downloadConsuming": "46s",
        "taskRuleSetVo": {
          "repoUrl": null,
          "repoNameEn": "pkgship",
          "antiCheckRules": [
            {
              "language": "Python",
              "ruleSetId": "638daaa712cfa62b6a0f4fdd"
            }
          ],
          "id": "6392de2d4b202fee55003538",
          "projectName": "openeuler"
        },
        "projectName": "openeuler",
        "isPass": true,
        "taskId": "openeuler-pkgship-master",
        "executeStartTime": "2024-06-19 11:47:15:501"
      },
      {
        "resultCount": 0,
        "timeConsuming": "8s",
        "taskConsuming": "0s",
        "isDownloaded": null,
        "pageSize": null,
        "language": "[Go]",
        "branch": "master",
        "issueCount": 0,
        "tips": "",
        "branchRepositoryId": "612e5219aa1e2a3af2011bb1",
        "solveCount": null,
        "id": "63aa914c4a6eda52dc78df92",
        "executeEndTime": "2024-06-17 16:33:07:611",
        "logs": null,
        "isSuccess": true,
        "repoUrl": "https://gitee.com/openeuler/kunpengsecl.git",
        "reportId": null,
        "executorId": "10822144",
        "scanId": "openeuler-kunpengsecl-master-1718613178917",
        "repoName": "kunpengsecl",
        "executionStatus": 2,
        "pageNum": null,
        "isScan": true,
        "executorName": "wqh0122",
        "rulesName": "openeuler-kunpengsecl-master.yaml",
        "createTime": "2024-06-17 16:32:58:918",
        "downloadConsuming": "8s",
        "taskRuleSetVo": {
          "repoUrl": null,
          "repoNameEn": "kunpengsecl",
          "antiCheckRules": [
            {
              "language": "Go",
              "ruleSetId": "632bd131912d87d17c6d65c4"
            }
          ],
          "id": "63aa913c4b202fee5549a947",
          "projectName": "openeuler"
        },
        "projectName": "openeuler",
        "isPass": true,
        "taskId": "openeuler-kunpengsecl-master",
        "executeStartTime": "2024-06-17 16:33:07:472"
      },
      {
        "resultCount": null,
        "timeConsuming": null,
        "taskConsuming": null,
        "isDownloaded": null,
        "pageSize": null,
        "language": null,
        "branch": "master",
        "issueCount": null,
        "tips": null,
        "branchRepositoryId": "612e5219aa1e2a3af2011bb2",
        "solveCount": null,
        "id": null,
        "executeEndTime": null,
        "logs": null,
        "isSuccess": null,
        "repoUrl": null,
        "reportId": null,
        "executorId": null,
        "scanId": null,
        "repoName": "release-tools",
        "executionStatus": 0,
        "pageNum": null,
        "isScan": null,
        "executorName": null,
        "rulesName": null,
        "createTime": null,
        "downloadConsuming": null,
        "taskRuleSetVo": null,
        "projectName": "openeuler",
        "isPass": null,
        "taskId": null,
        "executeStartTime": null
      },
      {
        "resultCount": null,
        "timeConsuming": null,
        "taskConsuming": null,
        "isDownloaded": null,
        "pageSize": null,
        "language": null,
        "branch": "master",
        "issueCount": null,
        "tips": null,
        "branchRepositoryId": "61438640f691e65b239b7145",
        "solveCount": null,
        "id": null,
        "executeEndTime": null,
        "logs": null,
        "isSuccess": null,
        "repoUrl": null,
        "reportId": null,
        "executorId": null,
        "scanId": null,
        "repoName": "openGauss-connector-python-psycopg2",
        "executionStatus": 0,
        "pageNum": null,
        "isScan": null,
        "executorName": null,
        "rulesName": null,
        "createTime": null,
        "downloadConsuming": null,
        "taskRuleSetVo": null,
        "projectName": "opengauss",
        "isPass": null,
        "taskId": null,
        "executeStartTime": null
      },
      {
        "resultCount": 3,
        "timeConsuming": "2s",
        "taskConsuming": "0s",
        "isDownloaded": null,
        "pageSize": null,
        "language": "[cpp]",
        "branch": "master",
        "issueCount": 3,
        "tips": "",
        "branchRepositoryId": "61438640f691e65b239b7144",
        "solveCount": 0,
        "id": "63a0114c67f4ac5984b5af9d",
        "executeEndTime": "2023-03-31 23:00:23:424",
        "logs": null,
        "isSuccess": true,
        "repoUrl": "https://gitee.com/opengauss/openGauss-connector-odbc.git",
        "reportId": null,
        "executorId": null,
        "scanId": "opengauss-openGauss-connector-odbc-master-1680274820208",
        "repoName": "openGauss-connector-odbc",
        "executionStatus": 2,
        "pageNum": null,
        "isScan": true,
        "executorName": null,
        "rulesName": "opengauss-openGauss-connector-odbc-master.yaml",
        "createTime": "2023-03-31 23:00:20:209",
        "downloadConsuming": "2s",
        "taskRuleSetVo": {
          "repoUrl": null,
          "repoNameEn": "openGauss-connector-odbc",
          "antiCheckRules": [
            {
              "language": "cpp",
              "ruleSetId": "638ead63b7b0ab7627a7247e"
            }
          ],
          "id": "63a00dfc4b202fee55459ec2",
          "projectName": "opengauss"
        },
        "projectName": "opengauss",
        "isPass": false,
        "taskId": "opengauss-openGauss-connector-odbc-master",
        "executeStartTime": "2023-03-31 23:00:22:707"
      },
      {
        "resultCount": null,
        "timeConsuming": null,
        "taskConsuming": null,
        "isDownloaded": null,
        "pageSize": null,
        "language": null,
        "branch": "master",
        "issueCount": null,
        "tips": null,
        "branchRepositoryId": "61438640f691e65b239b7143",
        "solveCount": null,
        "id": null,
        "executeEndTime": null,
        "logs": null,
        "isSuccess": null,
        "repoUrl": null,
        "reportId": null,
        "executorId": null,
        "scanId": null,
        "repoName": "openGauss-connector-jdbc",
        "executionStatus": 0,
        "pageNum": null,
        "isScan": null,
        "executorName": null,
        "rulesName": null,
        "createTime": null,
        "downloadConsuming": null,
        "taskRuleSetVo": null,
        "projectName": "opengauss",
        "isPass": null,
        "taskId": null,
        "executeStartTime": null
      },
      {
        "resultCount": null,
        "timeConsuming": null,
        "taskConsuming": null,
        "isDownloaded": null,
        "pageSize": null,
        "language": null,
        "branch": "master",
        "issueCount": null,
        "tips": null,
        "branchRepositoryId": "61438640f691e65b239b7142",
        "solveCount": null,
        "id": null,
        "executeEndTime": null,
        "logs": null,
        "isSuccess": null,
        "repoUrl": null,
        "reportId": null,
        "executorId": null,
        "scanId": null,
        "repoName": "openGauss-OM",
        "executionStatus": 0,
        "pageNum": null,
        "isScan": null,
        "executorName": null,
        "rulesName": null,
        "createTime": null,
        "downloadConsuming": null,
        "taskRuleSetVo": null,
        "projectName": "opengauss",
        "isPass": null,
        "taskId": null,
        "executeStartTime": null
      },
      {
        "resultCount": 16,
        "timeConsuming": "66s",
        "taskConsuming": "27s",
        "isDownloaded": null,
        "pageSize": null,
        "language": "[cpp]",
        "branch": "master",
        "issueCount": 16,
        "tips": "",
        "branchRepositoryId": "61438640f691e65b239b7141",
        "solveCount": 0,
        "id": "638eadcab7b0ab7627a7247f",
        "executeEndTime": "2023-03-31 23:01:31:038",
        "logs": null,
        "isSuccess": true,
        "repoUrl": "https://gitee.com/opengauss/openGauss-server.git",
        "reportId": null,
        "executorId": "7610072",
        "scanId": "opengauss-openGauss-server-master-1680274823721",
        "repoName": "openGauss-server",
        "executionStatus": 2,
        "pageNum": null,
        "isScan": true,
        "executorName": "xiaojun_w",
        "rulesName": "opengauss-openGauss-server-master.yaml",
        "createTime": "2023-03-31 23:00:23:722",
        "downloadConsuming": "39s",
        "taskRuleSetVo": {
          "repoUrl": null,
          "repoNameEn": "openGauss-server",
          "antiCheckRules": [
            {
              "language": "cpp",
              "ruleSetId": "638ead63b7b0ab7627a7247e"
            }
          ],
          "id": "638eada24b202fee559884da",
          "projectName": "opengauss"
        },
        "projectName": "opengauss",
        "isPass": false,
        "taskId": "opengauss-openGauss-server-master",
        "executeStartTime": "2023-03-31 23:01:03:111"
      },
      {
        "resultCount": null,
        "timeConsuming": null,
        "taskConsuming": null,
        "isDownloaded": null,
        "pageSize": null,
        "language": null,
        "branch": "master",
        "issueCount": null,
        "tips": null,
        "branchRepositoryId": "61438640f691e65b239b7147",
        "solveCount": null,
        "id": null,
        "executeEndTime": null,
        "logs": null,
        "isSuccess": null,
        "repoUrl": null,
        "reportId": null,
        "executorId": null,
        "scanId": null,
        "repoName": "HMPP",
        "executionStatus": 0,
        "pageNum": null,
        "isScan": null,
        "executorName": null,
        "rulesName": null,
        "createTime": null,
        "downloadConsuming": null,
        "taskRuleSetVo": null,
        "projectName": "kunpengcompute",
        "isPass": null,
        "taskId": null,
        "executeStartTime": null
      }
    ].map(item => {
      if (!STATUS.includes(item.processing) || !item.executeTime) item.processing = -1
      return { ...item }
    }).sort((a, b) => b.processing - a.processing)
  } else {
    tableList.value = [
      {
        "projectName": "opengauss",
        "repoBranchName": "master",
        "repoName": "openGauss-workbench",
        "repoUrl": "https://gitee.com/opengauss/openGauss-workbench.git",
        "isEnableDailyCheck": true,
        "codecheckTaskName": "",
        "codecheckTaskId": "",
        "executeTime": null,
        "processing": -2,
        "dateTime": 0,
        "solveCount": 0,
        "newCount": 0,
        "ignoreCount": 0
      },
      {
        "projectName": "MindSporeOpenSource",
        "repoBranchName": "master",
        "repoName": "mindformers",
        "repoUrl": "https://gitee.com/mindspore/mindformers.git",
        "isEnableDailyCheck": true,
        "codecheckTaskName": "",
        "codecheckTaskId": "",
        "executeTime": null,
        "processing": -2,
        "dateTime": 0,
        "solveCount": 0,
        "newCount": 0,
        "ignoreCount": 0
      },
      {
        "projectName": "mindspore",
        "repoBranchName": "master",
        "repoName": "mindformers",
        "repoUrl": "https://gitee.com/mindspore/mindformers.git",
        "isEnableDailyCheck": true,
        "codecheckTaskName": "mindformers",
        "codecheckTaskId": "4b0bb9e270164485a7fcb3e1ac94617a",
        "executeTime": "2025-08-20T08:41:18.350+00:00",
        "processing": -1,
        "dateTime": 0,
        "solveCount": 0,
        "newCount": 0,
        "ignoreCount": 0
      },
      {
        "projectName": "openMajun",
        "repoBranchName": "master",
        "repoName": "majun-manager-service-test",
        "repoUrl": "https://gitee.com/openmajun-mirror/majun-manager-service.git",
        "isEnableDailyCheck": true,
        "codecheckTaskName": "majun-manager-service-20250818111943",
        "codecheckTaskId": "2dee35ac25da47beaebf12ba645586ba",
        "executeTime": "2025-08-18T03:19:45.220+00:00",
        "processing": 2,
        "dateTime": 0,
        "solveCount": 0,
        "newCount": 0,
        "ignoreCount": 0
      },
      {
        "projectName": "openMajun",
        "repoBranchName": "master",
        "repoName": "pytorch",
        "repoUrl": "https://gitee.com/zhaoyanzhen11/pytorch.git",
        "isEnableDailyCheck": true,
        "codecheckTaskName": "pytorch-20250818110952",
        "codecheckTaskId": "48555991eaef46c689fe8b1ce8bd2006",
        "executeTime": "2025-08-18T11:09:54.380+00:00",
        "processing": 2,
        "dateTime": 134,
        "solveCount": 0,
        "newCount": 0,
        "ignoreCount": 0
      },
      {
        "projectName": "openInula",
        "repoBranchName": "master",
        "repoName": "inula.gitcode",
        "repoUrl": "https://gitcode.com/openInula/inula.git",
        "isEnableDailyCheck": true,
        "codecheckTaskName": "",
        "codecheckTaskId": "",
        "executeTime": null,
        "processing": -2,
        "dateTime": 0,
        "solveCount": 0,
        "newCount": 0,
        "ignoreCount": 0
      },
      {
        "projectName": "openMajun",
        "repoBranchName": "master",
        "repoName": "wwwdd",
        "repoUrl": "https://gitee.com/stridexq/test-pr-management.git",
        "isEnableDailyCheck": true,
        "codecheckTaskName": "test-pr-management",
        "codecheckTaskId": "8cbc1e3d061f4a2cb30d4fdb700827c8",
        "executeTime": "2025-08-14T17:12:32.112+00:00",
        "processing": 2,
        "dateTime": 119,
        "solveCount": 0,
        "newCount": 0,
        "ignoreCount": 0
      },
      {
        "projectName": "openMajun",
        "repoBranchName": "master",
        "repoName": "CCCCCCCCCCCCC",
        "repoUrl": "https://gitcode.com/openlibing/openlibing-codecheck.git",
        "isEnableDailyCheck": true,
        "codecheckTaskName": "openlibing-codecheck-20250814163049",
        "codecheckTaskId": "24cfb60e29e1417b8861cf7d3180160e",
        "executeTime": "2025-08-14T16:30:50.876+00:00",
        "processing": 2,
        "dateTime": 99,
        "solveCount": 0,
        "newCount": 0,
        "ignoreCount": 0
      },
      {
        "projectName": "HiSpark",
        "repoBranchName": "master",
        "repoName": "test",
        "repoUrl": "https://gitee.com/taojiaming123/test.git",
        "isEnableDailyCheck": true,
        "codecheckTaskName": "test-20250813171747",
        "codecheckTaskId": "8912f7c3ad93486a9c6c0e1c65d4d12f",
        "executeTime": "2025-08-14T01:42:18.524+00:00",
        "processing": -1,
        "dateTime": 0,
        "solveCount": 0,
        "newCount": 0,
        "ignoreCount": 0
      },
      {
        "projectName": "openMajun",
        "repoBranchName": "master",
        "repoName": "ascend_devkit",
        "repoUrl": "https://gitee.com/cann/ascend_devkit.git",
        "isEnableDailyCheck": true,
        "codecheckTaskName": "",
        "codecheckTaskId": "",
        "executeTime": null,
        "processing": -2,
        "dateTime": 0,
        "solveCount": 0,
        "newCount": 0,
        "ignoreCount": 0
      }
    ].map(item => {
      if (!STATUS.includes(item.processing) || !item.executeTime) item.processing = -1
      return { ...item }
    }).sort((a, b) => b.processing - a.processing)
  }
  // if (isCodeCheck.value) {
  //   closeAllsetTimeOut()
  //   try {
  //     tableList.value = []
  //     const {
  //       result: { fullTaskVos, count }
  //     } = await getFullTask(formInSpection, false)
  //     if (fullTaskVos) {
  //       tableList.value = fullTaskVos.map(item => {
  //         if (!STATUS.includes(item.processing) || !item.executeTime) item.processing = -1
  //         return { ...item }
  //       })
  //       tableList.value.sort((a, b) => b.processing - a.processing)
  //     }
  //     listCount.value = count
  //   } catch (e) {
  //     listCount.value = 0
  //   }
  // } else {
  //   const data = {
  //     projectName: formInSpection.projectName,
  //     repoName: formInSpection.repoName,
  //     branch: formInSpection.repoBranch,
  //     pageSize: formInSpection.pageSize,
  //     pageNum: formInSpection.pageNum,
  //     executionStatus: formInSpection.processing && ~~formInSpection.processing
  //   }
  //   const { result } = await getPoisonFullTask(data)
  //   tableList.value = result.list
  //   listCount.value = result.total
  // }
}

function closeAllsetTimeOut () {
  Object.keys(timerManage).forEach(k => clearTimeout(timerManage[k]))
  Object.keys(timerManage).forEach(k => delete timerManage[k])
}

function openTaskSetTimeOut () {
  tableList.value.forEach(item => {
    if (item.processing === 0 || item.processing === 1) {
      const {
        projectName,
        repoName,
        repoBranchName,
        codecheckTaskId,
        isCompile,
        compileTaskId
      } = item
      const timer = `${projectName}_${repoName}_${repoBranchName}`
      getExcuteStatus(codecheckTaskId, timer, compileTaskId, isCompile)
    }
  })
}

function getExcuteStatus (codecheckTaskId, timer, compileTaskId, isCompile) {
  clearTimeout(timerManage[timer])
  timerManage[timer] = setTimeout(async () => {
    try {
      const { result } = await isCompileTask({
        taskId: codecheckTaskId || null,
        compileTaskId: compileTaskId || null
      })
      const { code, result: res } = await getExecutionStatus({
        taskId: result ? compileTaskId : codecheckTaskId
      })
      if (code === 200) {
        getExcuteStatus(codecheckTaskId, timer, compileTaskId, isCompile)
        if (res.processing === 1) changeStatus(codecheckTaskId, res.processing)
        if (res.processing === 2 || res.processing === 3) {
          getFullTask(true)
          clearTimeout(timerManage[timer])
        }
      }
    } catch (e) {
      clearTimeout(timerManage[timer])
    }
  }, 10000)
}

function changeStatus (taskId, status) {
  tableList.value = tableList.value.map(item => {
    if (item.codecheckTaskId === taskId) item.processing = STATUS.includes(status) ? status : '--'
    return item
  })
}

async function beginCheck (val, row) {
  const { projectName, repoName, repoUrl, repoBranchName, compileTaskId, isCompile } = row
  firstTaskId.value = row.codecheckTaskId
  const res = await performTask(repoUrl, repoBranchName, projectName, repoName)
  if (res.code === 200) {
    if (!firstTaskId.value) {
      try {
        const {
          result: { fullTaskVos }
        } = await getFullTask({ projectName, repoName, repoBranch: repoBranchName }, true)
        firstTaskId.value = fullTaskVos[0].codecheckTaskId
        row.processing = fullTaskVos[0].processing
      } catch (e) {
        console.log(e)
      }
    }
    changeStatus(firstTaskId.value, 0)
    const timer = `${projectName}_${repoName}_${repoBranchName}`
    getExcuteStatus(firstTaskId.value, timer, compileTaskId, isCompile)
  } else {
    ElMessage.error(res.message)
  }
}

async function cancelCheck (row) {
  if (loading.value) return
  loading.value = true
  const { codecheckTaskId, projectName, repoName, repoBranchName } = row
  const timer = `${projectName}_${repoName}_${repoBranchName}`
  const cancelTaskId = codecheckTaskId || firstTaskId.value
  try {
    const res = await terminationTask(cancelTaskId, projectName, repoName, repoBranchName)
    if (res.code === 200) {
      await getFullTask()
      clearTimeout(timerManage[timer])
    } else ElMessage.error(res.message)
  } catch (e){
    console.log(e)
  }
  loading.value = false
}

async function startPoisonCheck (row) {
  const { code, message } = await excuteIntiPoisoning({ id: row.branchRepositoryId })
  if (code === 200) ElMessage.success('启动成功')
  else ElMessage.error(message)
  getFullTask()
}

function handleEditor (row) {
  const {
    projectName,
    repoName,
    codecheckTaskName,
    repoBranchName,
    codecheckTaskId,
    compileTaskId,
    isEnableDailyCheck,
    isCompile,
    branch
  } = row
  if (isCodeCheck.value) {
    router.push({
      path: `inspection/editor/basic-info/${projectName}/${repoName}`,
      query: {
        taskName: codecheckTaskName,
        branch: repoBranchName || branch,
        projectName,
        repoName,
        codecheckTaskName,
        repoBranchName,
        codecheckTaskId,
        compileTaskId,
        isEnableDailyCheck,
        isCompile
      }
    })
  } else {
    router.push(
        `inspection-editor/antipoisoning/${row.projectName}/${row.repoName}/${row.branch}/basic-info/${row.taskRuleSetVo.id}`
    )
  }
}

async function handleDownloadLog (row) {
  if (loading.value) return
  loading.value = true
  const {
    codecheckTaskId,
    projectName,
    repoBranchName,
    repoName,
    executeTime
  } = row
  const excuteTimeFormat = executeTime
      ? dayjs(executeTime.split('.')[0]).format('YYYYMMDDHHmmss')
      : ''
  const tableName = `${projectName}_${repoName}_${repoBranchName}${excuteTimeFormat && '_'}${excuteTimeFormat}`
  try {
    const res = await downloadLog(projectName, codecheckTaskId, tableName)
    const blob = new Blob([res])
    const url = URL.createObjectURL(blob)
    url && download(url, `${tableName}.log`)
    URL.revokeObjectURL(url)
  } catch (e) {
    console.log(e)
  }
  loading.value = false
}

function readLog (row) {
  logDialog.show = true
  logDialog.content = row.logs || ''
}

function handleClose () {
  logDialog.show = false
}
</script>

<style lang="less" scoped>
.ml-10 {
  margin-left: 10px;
}
.inspection-container {
  width: 100%;
  height: 100%;
  background: #fff;
  padding: 0 20px 20px 20px;
  box-sizing: border-box;
  overflow-y: auto;
  border-radius: 12px;
  .el-form {
    width: 100%;
    display: flex;
    align-items: center;
    margin-bottom: 22px;
    .el-form-item {
      width: 20%;
      margin-left: -25px;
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
  }
  .in-footer {
    margin-top: 20px;
    display: flex;
    flex-direction: row;
    justify-content: flex-end;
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

:deep(.libing-table-height){
  .el-table{
    .el-table__body-wrapper{
      max-height: calc(100vh - 290px)!important;
    }
  }
}
</style>