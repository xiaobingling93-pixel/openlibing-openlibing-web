<template>
  <div class="my-container">
    <div class="my-content">
      <div class="committer-ver">
        <div class="header">
          <el-form label-position="left" label-width="auto">
            <el-row :gutter="20" style="width: 100%">
              <el-col :span="5">
                <el-form-item :label="$t('home.project')">
                  <el-select
                    filterable
                    style="width: 100%"
                    v-model="formInline.projectName"
                    clearable
                    :disabled="true"
                    :placeholder="$t('home.hint.plzSelectPro')"
                  >
                    <el-option
                      v-for="(item, index) in [formInline.projectName]"
                      :key="`${item}/${index}`"
                      :label="renameProjectName(item)"
                      :value="item"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="5">
                <el-form-item :label="$t('communityPanel.repo')">
                  <el-select
                    style="width: 100%"
                    filterable
                    v-model="formInline.repoName"
                    @change="handleRepo"
                    clearable
                  >
                    <el-option
                      v-for="item in formInline.repoList"
                      :key="item"
                      :label="item"
                      :value="item"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item :label="$t('home.branch')">
                  <el-select
                    filterable
                    v-model="formInline.branchNames"
                    :placeholder="$t('home.hint.plzSelectBranch')"
                    clearable
                    multiple
                    style="width: 100%"
                  >
                    <template v-for="(item, index) in formInline.branchList">
                      <el-option v-if="item" :key="`${item}/${index}`" :label="item" :value="item">
                      </el-option>
                    </template>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item :label="$t('daily.date')">
                  <el-date-picker
                    style="width: 100%"
                    v-model="formInline.time"
                    type="daterange"
                    :range-separator="$t('cve.to')"
                    :start-placeholder="$t('cve.startTime')"
                    :end-placeholder="$t('cve.endTime')"
                    value-format="yyyy-MM-dd"
                    :picker-options="pickerOptions"
                    @change="handleTimeChange"
                    :clearable="false"
                  >
                  </el-date-picker>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
        <div class="committer-main">
          <div class="out">
            <p class="committer-title">
              <span>·{{ $t('board.PRDataDashboard') }}</span>
            </p>
            <committer-table
              :tableHeader="prTableHeader"
              type="prReviewTable"
              @dialogShow="openDetailDialog"
              ref="prTable"
              :params="timeParams"
            >
            </committer-table>
          </div>
        </div>
        <div class="dialog">
          <el-dialog :title="$t(dialogInfo.title)" :visible.sync="dialogVisible" width="1400px">
            <template slot="title">
              <div class="dialog-title">
                {{ $t(dialogInfo.title) }}
              </div>
            </template>
            <el-table :data="dialogInfo.data" border class="committerTabel">
              <el-table-column
                v-for="item in dialogInfo.tableHeader"
                :key="item.value"
                :label="$t(item.label)"
                :width="item.width"
              >
                <template slot-scope="scope">
                  <span v-if="item.value === 'closedAt'">
                    {{ scope.row[item.value] | formatTime }}
                  </span>
                  <span v-else-if="item.value === 'prId'">
                    <a target="_blank" rel="noopener noreferrer" :href="scope.row['url']">{{
                      scope.row[item.value]
                    }}</a>
                  </span>
                  <span v-else>
                    {{ scope.row[item.value] === 0 ? 0 : scope.row[item.value] || '--' }}
                  </span>
                </template>
              </el-table-column>
            </el-table>
            <div style="text-align: right; margin-top: 20px">
              <el-pagination
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
                :current-page="dialogInfo.pageNum"
                :page-sizes="[10, 20, 50, 100]"
                :page-size="dialogInfo.pageSize"
                :total="dialogInfo.total"
                background
                layout="total ,sizes, prev, pager, next , jumper"
                class="pagination"
              >
              </el-pagination>
            </div>
          </el-dialog>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getSelect, getPrCountDetail, getRepoBranch } from '@/majun/src/api/committer'
import { formatTime } from '@/majun/src/filters/filters.js'
import CommitterTable from '@/majun/src/views/quality/committerVer/CommitterTable.vue'
import { mapGetters } from 'pinia'

const pickerOptions = {
  shortcuts: [
    {
      text: '最近一个月',
      onClick(picker) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
        picker.$emit('pick', [start, end])
      }
    },
    {
      text: '最近三个月',
      onClick(picker) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
        picker.$emit('pick', [start, end])
      }
    },
    {
      text: '最近一年',
      onClick(picker) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 365)
        picker.$emit('pick', [start, end])
      }
    }
  ]
}

const prTableHeader = [
  { label: 'communityPanel.repo', value: 'repoName' },
  { label: 'common.branch', value: 'branch', width: 200 },
  { label: 'board.TotalPR', value: 'prCount', sortable: true, width: 150 },
  {
    label: 'board.NonCompliantPRTotal',
    value: 'invalidCount',
    explain: 'board.NonCompliantPRTotalTip',
    sortable: true,
    width: 180
  },
  {
    label: 'board.NonReviewMemberPR',
    value: 'commentCount',
    explain: 'board.NonReviewMemberPRTip',
    sortable: true,
    width: 280
  },
  {
    label: 'board.incCheck2',
    value: 'incCheck',
    explain: 'board.incCheckTip2',
    sortable: true
  },
  {
    label: 'board.notPRBot',
    value: 'botCount',
    explain: 'board.notPRBotTip',
    prop: 'botCheck',
    sortable: true
  }
]

const prDetailTabelHeader = [
  { label: 'incrementView.pr', value: 'prId' },
  { label: 'workbench.title', value: 'title' },
  { label: 'board.AddLine', value: 'addLine' },
  { label: 'board.DeleteLine', value: 'delLine' },
  { label: 'cve.status', value: 'state' },
  { label: 'vulnerabilityScanning.creator', value: 'createUser' },
  { label: 'board.examiner', value: 'assigneeList' },
  { label: 'board.Merger', value: 'mergerLogin' },
  { label: 'board.MergerTime', value: 'closedAt' }
]

export default {
  data() {
    return {
      formInline: {
        domainName: '',
        projectName: '',
        repoName: '',
        repoList: [],
        branchNames: [],
        branchList: [],
        time: null
      },
      pickerOptions,
      allRepo: [],
      prTableHeader,
      dialogInfo: {
        title: '',
        data: [{}, {}],
        tableHeader: prDetailTabelHeader,
        pageSize: 10,
        pageNum: 1,
        total: 0,
        params: {}
      },
      dialogVisible: false
    }
  },
  computed: {
    timeParams() {
      const startTime = this.formInline.time ? this.formInline.time[0] : ''
      const endTime = this.formInline.time ? this.formInline.time[1] : ''
      const domain = this.formInline.domainName
      const projectName = this.formInline.projectName
      const repoName = this.formInline.repoName
      const branch = this.formInline.branchNames.join(',')
      return { startTime, endTime, domain, projectName, repoName, branch }
    },
    ...mapGetters(['getCommunity'])
  },
  watch: {},
  components: {
    CommitterTable
  },
  methods: {
    handleProject() {
      this.formInline.repoName = ''
      this.formInline.repoList = []

      if (this.formInline.projectName) {
        const tmp = this.allRepo.find(item => item.domain === this.formInline.domainName)
        if (tmp) {
          this.formInline.repoList = Object.keys(tmp['resultMap'][this.formInline.projectName])
        }
        this.handleRepo()
      } else {
        this.formInline.repoList = []
      }
    },
    handleRepo() {
      this.formInline.branchNames = []
      this.formInline.branchList = []

      let repoParams = {}

      if (this.formInline.repoName) {
        repoParams = {
          projectName: this.formInline.projectName,
          repoName: this.formInline.repoName,
          startTime: this.formInline.time ? this.formInline.time[0] : '',
          endTime: this.formInline.time ? this.formInline.time[1] : ''
        }
      } else {
        repoParams = {
          projectName: this.formInline.projectName,
          startTime: this.formInline.time ? this.formInline.time[0] : '',
          endTime: this.formInline.time ? this.formInline.time[1] : ''
        }
      }

      getRepoBranch(repoParams).then(res => {
        if (res.code === 200) {
          this.formInline.branchList = res.result
        }
      })
    },
    async handleTimeChange() {
      await this.getRepo()
    },
    async getRepo() {
      this.allRepo = []
      const { result } = await getSelect({
        type: 'prReview',
        startTime: this.formInline.time ? this.formInline.time[0] : '',
        endTime: this.formInline.time ? this.formInline.time[1] : ''
      })
      this.allRepo = result
      await this.getCurrentCommunity()
    },
    async openDetailDialog({ type, param }) {
      Object.assign(this.dialogInfo, {
        pageSize: 10,
        pageNum: 1,
        total: 0,
        title: 'PR数量列表',
        params: { ...param, prReview: 'type' }
      })

      await this.getDetail()
      this.dialogVisible = true
    },
    async getDetail() {
      let params = {
        ...this.timeParams,
        ...this.dialogInfo.params,
        pageSize: this.dialogInfo.pageSize,
        pageNum: this.dialogInfo.pageNum
      }
      delete params.url
      const {
        result: { total, list }
      } = await getPrCountDetail(params)
      list.forEach(item => {
        item.createUser = item.author ? item.author.userName : ''
        item.assigneeList = item.assignees ? item.assignees.map(p => p.userName).join(',') : ''
        item.mergerLogin = item.mergeUser ? item.mergeUser.map(p => p.userName).join(',') : ''
      })
      this.dialogInfo.total = total
      this.dialogInfo.data = list
    },
    handleSizeChange(val) {
      this.dialogInfo.pageNum = 1
      this.dialogInfo.pageSize = val
      this.getDetail()
    },
    handleCurrentChange(val) {
      this.dialogInfo.pageNum = val
      this.getDetail()
    },
    getCurrentCommunity() {
      const community = this.getCommunity
      this.formInline.domainName = community[0]
      this.formInline.projectName = community[1]
      this.handleProject()
    },
    init() {
      this.getRepo()
    }
  },
  created() {
    const currentTime = new Date().getTime()
    const presentTime = currentTime - 30 * 24 * 60 * 60 * 1000
    this.formInline.time = [
      formatTime(presentTime, 'YYYY-MM-DD'),
      formatTime(currentTime, 'YYYY-MM-DD')
    ]
  },
  mounted() {
    this.init()
  }
}
</script>

<style lang="less" scoped>
.my-container {
  height: 100%;
  background-color: #ffffff;

  .my-content {
    padding: 20px;
  }
}

.committer-ver {
  height: 100%;
  width: 100%;
  background: #f5f5f5;
  // overflow-y: auto;
  position: relative;
  .header {
    width: 100%;
    background: white;
    border-radius: 6px;
    padding: 20px 0 0 20px;
    top: 0;
    .head-form {
      display: flex;
      flex-wrap: wrap;
      > div:not(:last-of-type) {
        margin-right: 20px;
      }
      > div:last-of-type {
        margin-left: auto;
      }
    }
  }
  .committer-main {
    height: calc(100% - 84px);
    overflow-y: auto;

    .count-statistics {
      display: flex;
      justify-content: space-between;
      background: white;
      margin: 6px 0;
      border-radius: 6px;
      > div {
        width: 25%;
      }
      .count-statistic:not(:last-of-type) {
        border-right: 1px dashed #ccc;
      }
    }
    .chart-out {
      width: 100%;
      overflow-x: auto;
      .chart {
        min-width: 1600px;
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        > div {
          width: calc(25% - 8px);
        }
      }
    }
    .out {
      background: white;
      padding: 20px 0 10px;
      border-radius: 12px;
      .out-header {
        display: flex;
        align-items: center;
        > img {
          height: 26px;
        }
      }
    }
    .committer-statistics {
      > div {
        border: 1px solid #ebebeb;
        border-radius: 12px;
        margin: 14px;
        .chart-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 10px;
          .chart-title {
            font-size: 16px;
            font-weight: bold;
            color: #000000;
            line-height: 24px;
            display: flex;
            align-items: center;
            padding-left: 24px;
          }
        }
      }
    }
    .committer-title {
      border-radius: 0 20px 20px 0;
      background: #4971ff;
      width: fit-content;
      letter-spacing: 1px;
      span {
        background: #2300ce;
        padding: 8px 15px;
        border-radius: 0 20px 20px 0;
        color: #fff;
        font-weight: 600;
        font-size: 15px;
        display: inline-block;
        margin-right: 10px;
      }
    }
    /deep/ .el-range-separator {
      padding: 0 !important;
    }
  }
  .dialog {
    .se-label {
      display: inline-block;
      margin-right: 10px;
    }
    .dialog-title {
      font-weight: 700;
      font-size: 18px;
      display: flex;
      align-items: center;
      color: #191a36;
      > span {
        font-weight: normal;
        font-size: 12px;
        color: #666666;
        border: 1px solid #dcdcdc;
        border-radius: 11px;
        padding: 1px 6px;
        margin-left: 4px;
        display: inline-block;
      }
    }
  }
}
</style>

<style lang="less">
.committer-ver {
  .el-dialog {
    border-radius: 16px;
    z-index: 4000 !important;
    display: flex;
    display: -ms-flex; /* 兼容IE */
    flex-direction: column;
    -ms-flex-direction: column; /* 兼容IE */
    margin: 0 !important;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    max-height: calc(100% - 30px);
    max-width: calc(100% - 30px);
    border-radius: 15px;
    .committerTabel .el-table__body-wrapper {
      max-height: calc(100vh - 260px);
      overflow: auto;
    }
  }
  .el-dialog__header {
    .el-dialog__title {
      font-weight: bold;
    }
  }
  .el-dialog__footer {
    padding: 0 20px 20px;
    text-align: center;
  }
  .el-dialog__body {
    padding: 10px 20px 20px;
  }
}
</style>
