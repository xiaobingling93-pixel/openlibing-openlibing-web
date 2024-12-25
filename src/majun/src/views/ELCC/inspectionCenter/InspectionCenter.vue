<template>
  <div class="inspection-container cve-container">
    <el-tabs v-model="activeName">
      <el-tab-pane label="CodeCheck" name="codeCheck"></el-tab-pane>
      <el-tab-pane label="AntiPoison" name="antiPoisoning"></el-tab-pane>
    </el-tabs>

    <div class="in-top">
      <el-form
        label-position="right"
        label-width="120px"
        :model="formInSpection"
      >
        <el-form-item :label="$t('common.project')">
          <el-select
            v-model="formInSpection.projectName"
            :placeholder="$t('home.hint.plzSelectPro')"
            clearable
            @change="handleProject"
          >
            <el-option
              v-for="(item, index) in projectList"
              :key="index"
              :label="renameProjectName(item)"
              :value="item"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('common.repo')">
          <el-select
            v-model="formInSpection.repoName"
            filterable
            :placeholder="$t('home.hint.plzSelectRepo')"
            clearable
            @change="handleRepo"
          >
            <el-option
              v-for="(item, index) in repoList"
              :key="index"
              :label="item"
              :value="item"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('common.branch')">
          <el-select
            v-model="formInSpection.repoBranch"
            :placeholder="$t('home.hint.plzSelectBranch')"
            clearable
            @change="handleBranch"
          >
            <el-option
              v-for="(item, index) in branchList"
              :key="index"
              :label="item"
              :value="item"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('staticCheck.list.taskResult')" v-if="isCodeCheck">
          <el-select
            v-model="formInSpection.processing"
            clearable
            @change="handleProcess"
          >
            <el-option :label="$t('ruleConfigure.inspecting')" value="0"></el-option>
            <el-option :label="$t('ruleConfigure.CheckSuccessful')" value="2"></el-option>
            <el-option :label="$t('ruleConfigure.CheckFailed')" value="3"></el-option>
            <el-option :label="$t('ruleConfigure.dataProcessing')" value="1"></el-option>
            <el-option :label="$t('ruleConfigure.TaskNotCreated')" value="-2"></el-option>
            <el-option :label="$t('ruleConfigure.TaskNotExecuted')" value="-1"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('staticCheck.list.taskResult')" v-else>
          <el-select
            v-model="formInSpection.processing"
            clearable
            @change="handleProcess"
          >
            <el-option :label="$t('ruleConfigure.InspectionNotPerformed')" value="0"></el-option>
            <el-option :label="$t('ruleConfigure.inspecting')" value="1"></el-option>
            <el-option :label="$t('ruleConfigure.CheckSuccessful')" value="2"></el-option>
            <el-option :label="$t('ruleConfigure.CheckFailed')" value="3"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('vulnerabilityScanning.task')" v-if="isCodeCheck">
          <el-input
            v-model="formInSpection.taskName"
            @change="handleSerchByTask"
            :placeholder="$t('feedBack.enter')"
            clearable
          ></el-input>
        </el-form-item>
      </el-form>
    </div>
    <div class="in-mian cve-table">
      <el-table v-if="activeName === 'codeCheck'" :data="tableList" border>
        <template slot="empty">
          <Empty />
        </template>
        <el-table-column
          v-for="item in codeCheckTableHeader"
          :prop="item.value"
          :label="$t(item.label)"
          :min-width="item.minWidth"
          :width="item.width"
          :key="item.value"
          show-overflow-tooltip
        >
          <template slot-scope="{ row }">
            <span>
              <template v-if="item.value === 'codecheckTaskName'">
                <div class="check-result">
                  <img src="@/majun/src/assets/images/codecheck/projectIcon.png" alt="" />
                  <span>{{ row[item.value] || "--" }}</span>
                </div>
              </template>
              <template v-else-if="item.value === 'executeTime'">
                {{
                  (row.executeTime &&
                    row.executeTime.split(".")[0].replace(/[A-Z]/, " ")) ||
                    "--"
                }}
              </template>
              <template v-else-if="item.value === 'projectName'">{{
                renameProjectName(row.projectName)
              }}</template>
              <template v-else-if="item.value === 'dateTime'">{{
                formatsTime(row.dateTime)
              }}</template>
              <template v-else-if="item.value === 'newCount'">{{
                row.newCount || "0"
              }}</template>
              <template v-else-if="item.value === 'solveCount'">{{
                row.solveCount || "0"
              }}</template>
              <template v-else-if="item.value === 'processing'">
                <div class="check-result">
                  <img
                    :src="handleCheckResultIcon(row.processing)"
                    :class="{
                      'infinite-rotation-left': row.processing === 0
                    }"
                  />
                  <span :class="['codecheck_' + String(row.processing)]">
                    {{
                      row.processing
                        | formatStatus({
                          "0": $t('ruleConfigure.inspecting'),
                          "1": $t('ruleConfigure.dataProcessing'),
                          "2": $t('ruleConfigure.CheckSuccessful'),
                          "3": $t('ruleConfigure.CheckFailed'),
                          "-1": $t('ruleConfigure.InspectionNotPerformed'),
                          "-2": $t('ruleConfigure.TaskNotCreated')
                        })
                    }}
                  </span>
                </div>
              </template>
              <template v-else-if="item.value === 'operation'">
                <el-tooltip
                  class="item"
                  effect="dark"
                  :content="$t('ruleConfigure.StartInspection')"
                  placement="top"
                  v-if="isBegin(row.processing)"
                >
                  <div>
                    <!-- <el-button type="text" size="mini" @click="beginCheck(row)">
                      <img src="@/majun/src/assets/images/codecheck/start.png" alt="" />
                    </el-button> -->
                    <el-dropdown
                      trigger="click"
                      placement="bottom"
                      @command="val => beginCheck(val, row)"
                    >
                      <el-button type="text" size="mini">
                        <img src="@/majun/src/assets/images/codecheck/start.png" alt="" />
                      </el-button>
                      <el-dropdown-menu slot="dropdown">
                        <el-dropdown-item
                          command="codeCheck"
                          :disabled="!row.isEnableDailyCheck"
                          >{{ $t('common.enableDailyCheck') }}</el-dropdown-item
                        >
                      </el-dropdown-menu>
                    </el-dropdown>
                  </div>
                </el-tooltip>
                <!-- <el-tooltip
                  class="item"
                  effect="dark"
                  content="请到仓库管理,开启仓库全量检查权限"
                  placement="top"
                  v-else-if="isBegin(row.processing)"
                >
                  <div>
                    <el-button
                      type="text"
                      size="mini"
                      :disabled="!row.enableDailyCheck"
                    >
                      <img src="@/majun/src/assets/images/codecheck/start.png" alt="" />
                    </el-button>
                  </div>
                </el-tooltip> -->
                <el-tooltip
                  class="item"
                  effect="dark"
                  :content="$t('ruleConfigure.CancelCheck')"
                  placement="top"
                  v-else
                >
                  <div>
                    <el-button
                      type="text"
                      size="mini"
                      @click="cancelCheck(row)"
                    >
                      <img src="@/majun/src/assets/images/codecheck/stop.png" alt="" />
                    </el-button>
                  </div>
                </el-tooltip>
                <el-tooltip
                  class="item"
                  effect="dark"
                  :content="$t('cve.edit')"
                  placement="top"
                >
                  <el-button type="text" size="mini" @click="handleEditor(row)">
                    <!-- :disabled="row.processing < 2" -->
                    <img src="@/majun/src/assets/images/codecheck/edit.png" alt="" />
                  </el-button>
                </el-tooltip>
              </template>
              <template v-else-if="item.value === 'downloadLog'">
                <el-button
                  type="text"
                  size="mini"
                  @click="handleDownloadLog(row)"
                  :disabled="row.processing < 3"
                  >{{ $t('staticCheck.scanning.downloadLink') }}</el-button
                >
              </template>
              <template v-else>
                {{ row[item.value] || "--" }}
              </template>
            </span>
          </template>
        </el-table-column>
      </el-table>

      <el-table v-else :data="tableList" border>
        <template slot="empty">
          <Empty />
        </template>
        <el-table-column
          v-for="item in antipoisoningTableHeader"
          :prop="item.value"
          :label="$t(item.label)"
          :min-width="item.minWidth"
          :width="item.width"
          :key="item.value"
          show-overflow-tooltip
        >
          <template slot-scope="{ row }">
            <span>
              <template v-if="item.value === 'createTime'">
                {{ row.createTime | formatTime }}
              </template>
              <template v-else-if="item.value === 'projectName'">{{
                renameProjectName(row.projectName)
              }}</template>
              <template v-else-if="item.value === 'dateTime'">{{
                formatsTime(row.dateTime)
              }}</template>
              <template v-else-if="item.value === 'newCount'">{{
                row.newCount || "0"
              }}</template>
              <template v-else-if="item.value === 'solveCount'">{{
                row.solveCount || "0"
              }}</template>
              <template v-else-if="item.value === 'executionStatus'">
                <div class="check-result">
                  <img :src="getPoisonStateIcon(row.executionStatus)" />
                  <span
                    :class="['antipoisoning_' + String(row.executionStatus)]"
                  >
                    {{
                      row.executionStatus
                        | formatStatus({
                          "0": $t('ruleConfigure.InspectionNotPerformed'),
                          "1": $t('ruleConfigure.inspecting'),
                          "2": $t('ruleConfigure.CheckSuccessful'),
                          "3": $t('ruleConfigure.CheckFailed')
                        })
                    }}
                  </span>
                </div>
              </template>
              <template v-else-if="item.value === 'operation'">
                <el-tooltip
                  class="item"
                  effect="dark"
                  :content="
                    String(row.executionStatus) === '1' ||
                    !row.branchRepositoryId
                      ? $t('ruleConfigure.CancelCheck')
                      : $t('ruleConfigure.StartInspection')
                  "
                  placement="top"
                >
                  <el-button
                    :disabled="
                      String(row.executionStatus) === '1' ||
                        !row.branchRepositoryId
                    "
                    type="text"
                    size="mini"
                    @click="startPoisonCheck(row)"
                  >
                    <img
                      v-if="
                        String(row.executionStatus) === '1' ||
                          !row.branchRepositoryId
                      "
                      src="@/majun/src/assets/images/codecheck/stop.png"
                      alt=""
                    />
                    <img
                      v-else
                      src="@/majun/src/assets/images/codecheck/start.png"
                      alt=""
                    />
                  </el-button>
                </el-tooltip>
                <el-tooltip
                  class="item"
                  effect="dark"
                  :content="$t('cve.edit')"
                  placement="top"
                >
                  <el-button
                    type="text"
                    size="mini"
                    @click="handleEditor(row)"
                    :disabled="!row.taskRuleSetVo"
                  >
                    <img src="@/majun/src/assets/images/codecheck/edit.png" alt="" />
                  </el-button>
                </el-tooltip>
              </template>
              <template v-else-if="item.value === 'logs'">
                <el-button
                  type="text"
                  size="mini"
                  @click="readLog(row)"
                  :disabled="!row.logs"
                  >{{ $t('platformRelease.detail') }}</el-button
                >
              </template>
              <template v-else>
                {{ row[item.value] || "--" }}
              </template>
            </span>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="in-footer">
      <el-pagination
        background
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="formInSpection.pageNum"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="formInSpection.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="listCount"
      ></el-pagination>
    </div>
    <myDialog
      :showDialog="logDialog.show"
      width="800px"
      :title="$t('ruleConfigure.log')"
      :showCancel="false"
      :showConfirm="false"
      class="log-dialog"
      @close="handleClose"
    >
      <div
        v-if="logDialog.content"
        v-html="xssFilter(logDialog.content)"
        class="log-dialog-content"
      ></div>
      <div class="no-data" v-else>
        <img src="@/majun/src/assets/images/no-data.png" alt="" />
        <p>{{ $t('common.empty') }}</p>
      </div>
    </myDialog>
  </div>
</template>

<script>
import {
  getFullTask,
  performTask,
  terminationTask,
  getExecutionStatus,
  getInspectionORM,
  downloadLog,
  getPoisonFullTask,
  isCompileTask
} from '@/majun/src/api/Inspection'
import { excuteIntiPoisoning } from '@/majun/src/api/antiPoisoning'
import { download } from '@/majun/src/utils/common'
import dayjs from 'dayjs'
import { mapGetters } from 'pinia'
import myDialog from '@/majun/src/components/myDialog.vue'
import Empty from '@/majun/src/components/Empty.vue'

const STATUS = [-2, -1, 0, 1, 2, 3]
const codeCheckTableHeader = [
  {
    label: 'vulnerabilityScanning.task',
    value: 'codecheckTaskName',
    minWidth: '180'
  },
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
  // { label: 'staticCheck.detail.question.unhandled', value: 'newCount', width: '100' },
  // { label: 'staticCheck.detail.question.handled', value: 'solveCount', width: '100' },
  { label: 'staticCheck.list.taskResult', value: 'executionStatus', width: '150' },
  { label: 'ruleConfigure.log', value: 'logs', width: '120' },
  { label: 'ruleConfigure.operated', value: 'operation', width: '140' }
]
export default {
  data () {
    return {
      codeCheckTableHeader,
      antipoisoningTableHeader,
      activeName: 'codeCheck',
      formInSpection: {
        projectName: '',
        repoName: '',
        repoBranch: '',
        processing: '',
        taskName: '',
        pageNum: 1,
        pageSize: 10
      },
      tableList: [],
      listCount: 0,
      project: [],
      projectList: [],
      repoList: [],
      branchList: [],
      timerManage: {},
      firstTaskId: '',
      loading: false,
      poisonTimer: null,
      logDialog: {
        show: false,
        content: ''
      }
    }
  },

  components: { myDialog, Empty },

  computed: {
    ...mapGetters(['getUser']),
    isCodeCheck () {
      return this.activeName === 'codeCheck'
    }
  },
  watch: {
    activeName () {
      this.switchTab()
    },
    tableList (newVal, oldVal) {
      newVal.length && this.openTasksetTimeOut()
    }
  },

  mounted () {
    this.init()
  },
  beforeDestroy () {
    this.closeAllsetTimeOut()
    clearInterval(this.poisonTimer)
  },

  methods: {
    switchTab () {
      this.repoList = []
      this.branchList = []
      this.tableList = []
      this.clearForm({
        projectName: '',
        repoName: '',
        repoBranch: '',
        processing: '',
        taskName: '',
        pageSize: 10
      })
      this.getFullTask()
    },
    async init () {
      await this.getCommunity()
      let { project, repo, branch, repourl } = this.$route.params
      if (project && this.projectList.includes(project)) {
        this.formInSpection.projectName = project
        this.handleProject(project, false)
      }
      let repolist = project && this.project[project]
      if (repolist && Object.keys(repolist).includes(repo)) {
        this.formInSpection.repoName = repo
        this.handleRepo(repo, false)
      }
      if (
        repo &&
        repolist &&
        repolist[repo].includes(decodeURIComponent(branch))
      ) {
        this.formInSpection.repoBranch = branch
      }
      this.getFullTask()
      this.poisonTimer = setInterval(() => {
        if (this.activeName === 'antiPoisoning') {
          this.getFullTask()
        }
      }, 10000)
    },

    isBegin (status) {
      if (status !== 1 && status !== 0) {
        return true
      } else {
        return false
      }
    },

    handleDownloadLog (data) {
      if (this.loading) return
      this.loading = true
      let {
        codecheckTaskId,
        projectName,
        repoBranchName,
        repoName,
        executeTime
      } = data
      let excuteTimeFormat =
        (executeTime &&
          dayjs(executeTime.split('.')[0]).format('YYYYMMDDHHmmss')) ||
        ''
      let tableName = `${projectName}_${repoName}_${repoBranchName}${excuteTimeFormat &&
        '_'}${excuteTimeFormat}`
      downloadLog(projectName, codecheckTaskId, tableName)
        .then(res => {
          let blob = new Blob([res])
          let url = URL.createObjectURL(blob)
          url && download(url, `${tableName}.log`)
          URL.revokeObjectURL(url)
          this.loading = false
        })
        .catch(err => {
          throw new Error(err.message)
        })
    },
    getPoisonStateIcon (state) {
      switch (String(state)) {
        case '0':
          return require('@/majun/src/assets/images/codecheck/unexecuted.png')
        case '1':
          return require('@/majun/src/assets/images/codecheck/checking.png')
        case '2':
          return require('@/majun/src/assets/images/codecheck/success.png')
        case '3':
          return require('@/majun/src/assets/images/codecheck/failed.png')
      }
    },
    handleCheckResultIcon (status) {
      switch (status.toString()) {
        case '0':
          return require('@/majun/src/assets/images/codecheck/checking.png')
        case '1':
          return require('@/majun/src/assets/images/codecheck/processing.png')
        case '2':
          return require('@/majun/src/assets/images/codecheck/success.png')
        case '3':
          return require('@/majun/src/assets/images/codecheck/failed.png')
        case '-1':
          return require('@/majun/src/assets/images/codecheck/unexecuted.png')
        case '-2':
          return require('@/majun/src/assets/images/codecheck/notCreated.png')
      }
    },

    formatsTime (time) {
      if (time <= 0) return '--'
      let timeStr = ''
      let minute = 0
      let second = 0
      let hours = 0

      if (time < 60) {
        return `${time}s`
      } else if (time >= 60 && time < 3600) {
        minute = parseInt(time / 60)
        second = parseInt(time % 60)
        timeStr = `${minute}min` + (second ? `-${second}s` : '')
        return timeStr
      } else {
        let t = parseInt(time % 3600)
        hours = parseInt(time / 3600)
        minute = parseInt(t / 60)
        second = parseInt(t % 60)
        timeStr =
          `${hours}h` +
          (minute ? `-${minute}min` : '') +
          (second ? `-${second}s` : '')
        return timeStr
      }
    },
    readLog (row) {
      this.logDialog.show = true
      this.logDialog.content = row.logs || ''
    },
    handleClose () {
      this.logDialog.show = false
    },
    handleSizeChange (pageSize) {
      this.formInSpection.pageNum = 1
      this.formInSpection.pageSize = pageSize
      this.getFullTask()
    },
    handleCurrentChange (pageNum) {
      this.formInSpection.pageNum = pageNum
      this.getFullTask()
    },
    handleProject (projectName, isQuery = true) {
      this.repoList = []
      this.branchList = []
      this.clearForm({
        repoName: '',
        repoBranch: '',
        processing: '',
        taskName: ''
      })
      let repo = this.project[projectName]
      repo && (this.repoList = this.sortLetterGlobal(Object.keys(repo)))
      isQuery && this.getFullTask()
    },
    handleRepo (repo, isQuery = true) {
      this.branchList = []
      this.formInSpection.repoBranch = ''
      this.clearForm({ repoBranch: '', processing: '', taskName: '' })
      let repoList = this.project[this.formInSpection.projectName]
      let branch = repoList[repo]
      branch && (this.branchList = Array.from(new Set(branch)))
      isQuery && this.getFullTask()
    },
    handleBranch () {
      this.clearForm({ processing: '', taskName: '' })
      this.getFullTask()
    },
    handleProcess () {
      this.clearForm({ taskName: '' })
      this.getFullTask()
    },

    handleSerchByTask () {
      this.getFullTask()
    },
    handleEditor (row) {
      let {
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
      if (this.isCodeCheck) {
        this.$router.push({
          path: `/inspection/editor/basic-info/${projectName}/${repoName}?taskName=${codecheckTaskName}&branch=${repoBranchName || branch}`,
          query: {
            projectName,
            repoName,
            codecheckTaskName,
            repoBranchName,
            codecheckTaskId,
            compileTaskId,
            isEnableDailyCheck,
            isCompile,
            branch: repoBranchName || branch
          },
          params: {
            projectName,
            repoName,
            codecheckTaskId,
            compileTaskId,
            isEnableDailyCheck,
            isCompile
          }
        })
      } else {
        this.$router.push(
          `/inspection-editor/antipoisoning/${row.projectName}/${row.repoName}/${row.branch}/basic-info/${row.taskRuleSetVo.id}`)
      }
    },

    clearForm (data) {
      this.formInSpection = {
        ...this.formInSpection,
        pageNum: 1,
        ...data
      }
    },

    closeAllsetTimeOut () {
      const keys = Object.keys(this.timerManage)
      if (!keys.length) return
      keys.forEach(key => {
        clearTimeout(this.timerManage[key])
      })
      this.timerManage = {}
    },

    openTasksetTimeOut () {
      this.tableList.length &&
        this.tableList.forEach(item => {
          if (item.processing === 0 || item.processing === 1) {
            let {
              projectName,
              repoName,
              repoBranchName,
              codecheckTaskId,
              isCompile,
              compileTaskId
            } = item
            let taskTimer = `${projectName}_${repoName}_${repoBranchName}`
            this.getExcuteStatus(
              codecheckTaskId,
              taskTimer,
              compileTaskId,
              isCompile
            )
          }
        })
    },

    // 列表查询
    async getFullTask (ishide = false) {
      if (this.activeName === 'codeCheck') {
        this.closeAllsetTimeOut()
        try {
          this.tableList = []
          const { result: { fullTaskVos, count } } = await getFullTask(
            this.formInSpection,
            false
          )
          if (fullTaskVos) {
            this.tableList = fullTaskVos.map(item => {
              if (!STATUS.includes(item.processing) || !item.executeTime) {
                item.processing = -1
              }
              return { ...item }
            })
            this.tableList.sort((a, b) => {
              return b.processing - a.processing
            })
          }
          this.listCount = count
        } catch (error) {
          this.listCount = 0
          throw new Error(error.message)
        }
      } else {
        const data = {
          projectName: this.formInSpection.projectName,
          repoName: this.formInSpection.repoName,
          branch: this.formInSpection.repoBranch,
          pageSize: this.formInSpection.pageSize,
          pageNum: this.formInSpection.pageNum,
          executionStatus:
            this.formInSpection.processing && ~~this.formInSpection.processing
        }
        const { result } = await getPoisonFullTask(data)
        this.tableList = result.list
        this.listCount = result.total
      }
    },
    // 定时获取任务执行状态
    getExcuteStatus (codecheckTaskId, timer, compileTaskId, isCompile) {
      this.timerManage[timer] && clearTimeout(this.timerManage[timer])
      this.timerManage[timer] = setTimeout(() => {
        isCompileTask({
          taskId: codecheckTaskId || null,
          compileTaskId: compileTaskId || null
        }).then(({ result }) => {
          getExecutionStatus({
            taskId: result ? compileTaskId : codecheckTaskId
          })
            .then(res => {
              if (res.code === 200) {
                this.getExcuteStatus(
                  codecheckTaskId,
                  timer,
                  compileTaskId,
                  isCompile
                )
                if (res.result.processing === 1) {
                  this.changeStatus(
                    codecheckTaskId,
                    res.result.processing
                  )
                }
                if (res.result.processing === 2 || res.result.processing === 3) {
                  this.getFullTask(true)
                  clearTimeout(this.timerManage[timer])
                }
              }
            })
            .catch(error => {
              clearTimeout(this.timerManage[timer])
              throw new Error(error.message)
            })
        })
      }, 10000)
    },

    // 开始检查任务
    async beginCheck (val, row) {
      let {
        projectName,
        repoName,
        repoUrl,
        repoBranchName,
        compileTaskId,
        isCompile
      } = row
      this.firstTaskId = row.codecheckTaskId
      let res = {}
      res = await performTask(repoUrl, repoBranchName, projectName, repoName)
      if (res.code === 200) {
        if (!this.firstTaskId) {
          try {
            let { result: { fullTaskVos } } = await getFullTask(
              { projectName, repoName, repoBranch: repoBranchName },
              true
            )
            this.firstTaskId = fullTaskVos[0].codecheckTaskId
            row.processing = fullTaskVos[0].processing
          } catch (error) {
            throw new Error(error.message)
          }
        }
        this.changeStatus(this.firstTaskId, 0)
        let taskTimer = `${projectName}_${repoName}_${repoBranchName}`
        this.getExcuteStatus(
          this.firstTaskId,
          taskTimer,
          compileTaskId,
          isCompile
        )
        this.addLogGlobal({
          tableName: 'inspectionTask_log',
          operationModule: '检测中心',
          projectName,
          repoName,
          branchName: repoBranchName,
          operation: '开始检查',
          remark: '开启了全量检查'
        })
      } else {
        this.$message({ type: 'error', message: res.message })
      }
    },

    changeStatus (taskId, status) {
      this.tableList = this.tableList.map(item => {
        if (item.codecheckTaskId === taskId) {
          item.processing = STATUS.includes(status) ? status : '--'
        }
        return item
      })
    },

    // 终止任务执行
    cancelCheck (row) {
      if (this.loading) return
      this.loading = true
      let { codecheckTaskId, projectName, repoName, repoBranchName } = row
      let timer = `${projectName}_${repoName}_${repoBranchName}`
      let cancelTaskId = ''
      codecheckTaskId
        ? (cancelTaskId = codecheckTaskId)
        : (cancelTaskId = this.firstTaskId)
      terminationTask(cancelTaskId, projectName, repoName, repoBranchName)
        .then(async res => {
          this.loading = false
          if (res.code === 200) {
            this.getFullTask()
            clearTimeout(this.timerManage[timer])
          } else {
            this.$message({
              type: 'error',
              message: res.message
            })
          }
        })
        .catch(error => {
          throw new Error(error.message)
        })
    },
    // 开始执行AntiPoison
    async startPoisonCheck (row) {
      const { code, message } = await excuteIntiPoisoning({
        id: row.branchRepositoryId
      })
      if (code === 200) {
        this.$message({
          type: 'success',
          message: '启动成功'
        })
      } else {
        this.$message({ type: 'error', message: message })
      }
      this.getFullTask()
    },
    // 取消执行
    async cancelPoisonCheck () {},
    // 获取社区、仓库、分支
    async getCommunity () {
      try {
        let { result } = await getInspectionORM()
        if (result) {
          this.project = result
          this.projectList = Object.keys(result)
        }
      } catch (error) {
        throw new Error(error)
      }
    }
  },
  beforeRouteEnter (to, from, next) {
    // 在渲染该组件的对应路由被验证前调用
    // 不能获取组件实例 `this` ！
    // 因为当守卫执行时，组件实例还没被创建！
    next(vm => {
      if (from.path.includes('antipoisoning')) {
        vm.activeName = 'antiPoisoning'
      }
    })
  }
}
</script>
<style lang="less" scoped>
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
      margin-left: 0px;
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
    /deep/ .cell {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      .el-tooltip {
        margin-right: 10px;
        display: inline-block;
      }
      // .mj-overflow {
      //   overflow: hidden;
      //   text-overflow: ellipsis;
      //   white-space: nowrap;
      // }
    }
  }
  .in-footer {
    margin-top: 20px;
    text-align: right;
  }
  .log-dialog {
    .log-dialog-content {
      white-space: pre-wrap;
      height: 50vh;
      overflow-y: auto;
    }
    // /deep/ .el-dialog__body {
    //   padding-top: 0;
    // }
    .no-data {
      height: 50vh;
      display: flex;
      justify-content: center;
      align-items: center;
      flex-direction: column;
    }
  }
}
</style>
