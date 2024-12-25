<template>
  <div class="committer-ver">
    <div class="header">
      <el-form label-position="left" label-width="auto">
        <el-row :gutter="20" style="width:100%">
          <el-col :span="5">
            <el-form-item :label="$t('communityPanel.domain')" style="margin-left: 0">
              <el-select
                style="width:100%"
                filterable
                v-model="formInline.domainName"
                @change="handleDomain"
                clearable
              >
                <el-option
                  v-for="item in formInline.domainList"
                  :key="item"
                  :label="item"
                  :value="item"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item :label="$t('communityPanel.community')">
              <el-select
                style="width:100%"
                filterable
                v-model="formInline.projectName"
                @change="handleProject"
                clearable
              >
                <el-option
                  v-for="item in formInline.projectList"
                  :key="item"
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
                style="width:100%"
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
          <el-col :span="6" :offset="3">
            <el-form-item :label="$t('daily.date')">
              <el-date-picker
                style="width:100%"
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
      <div>
        <div class="count-statistics">
          <TotalDetail
            :count="totalDetail.pr"
            :img="prImg"
            :title="$t('board.TotalPR')"
            :tip="$t('board.TotalPRTip')"
          ></TotalDetail>
          <TotalDetail
            :count="totalDetail.notCompliance"
            :img="notComplianceImg"
            :title="$t('board.NonCompliancesTotal')"
            :tip="$t('board.NonCompliancesTotalTip')"
          ></TotalDetail>
          <TotalDetail
            :count="totalDetail.developer"
            :img="developerImg"
            :title="$t('board.DevelopersNumber')"
            :tip="$t('board.DevelopersNumberTip')"
          ></TotalDetail>
          <TotalDetail
            :count="totalDetail.committer"
            :img="committerImg"
            :title="$t('board.CommitteesNumber')"
            :tip="$t('board.CommitteesNumberTip')"
          ></TotalDetail>
        </div>
      </div>
      <div class="chart-out">
        <div class="chart">
          <div v-for="item in chartData" :key="item.type" class="echart-item">
            <pin-echart
              :option="item.option"
              :title="item.title"
              :unit="item.unit"
              :type="item.type"
              :subType="item.subType"
              @dialogShow="openDialog"
              :time="timeParams"
              :avg="item.avg"
            >
            </pin-echart>
          </div>
        </div>
      </div>
      <div class="committer-statistics out">
        <p class="committer-title"><span>·{{ $t('board.CommitteeStatistics') }}</span></p>
        <div>
          <div class="chart-header">
            <p class="chart-title">
              <span>{{ $t('board.CommitteeDistributionMap') }}</span>
              <el-tooltip effect="dark" placement="bottom-start">
                <div slot="content" class="tip-cotent">
                  {{ $t('board.CommitteeDistributionMapTip') }}
                </div>
                <img
                  style="height:18px;margin-left:5px"
                  src="@/majun/src/assets/images/operation/问号.png"
                  alt=""
                />
              </el-tooltip>
            </p>
          </div>
          <column-echart
            :option="committerCountOption"
            :title="$t('board.CommitteeDistributionMap')"
            :data="committerCountData"
            @dialogShow="openDetailDialog"
            type="committerCountOption"
          >
          </column-echart>
        </div>
        <div>
          <div class="chart-header">
            <p class="chart-title">
              <span>{{ $t('board.CommitteeIssuesReviewedNumber')  }}</span>
              <el-tooltip effect="dark" placement="bottom-start">
                <div slot="content" class="tip-cotent">
                  {{ $t('board.CommitteeIssuesReviewedNumberTip')  }}
                </div>
                <img
                  style="height:18px;margin-left:5px"
                  src="@/majun/src/assets/images/operation/问号.png"
                  alt=""
                />
              </el-tooltip>
            </p>
            <!-- <el-button type="primary" size="small" @click="exportIssueCount"
              >导出</el-button
            > -->
          </div>
          <column-echart
            :option="issueCountOption"
            :title="$t('board.CommitteeIssuesReviewedNumber')"
            :data="issueCountData">
          </column-echart>
        </div>
        <div>
          <div class="chart-header">
            <p class="chart-title">{{ $t('board.CommitteeStatisticsTable') }}</p>
            <!-- <el-button
              type="primary"
              size="small"
              @click="exportCommitterStatistics"
            >导出</el-button> -->
          </div>
          <committer-table
            :tableHeader="comiitterTableHeader"
            :title="$t('board.CommitteeStatisticsTable')"
            type="comiitterTable"
            ref="comiitterTable"
            :params="timeParams"
          >
          </committer-table>
        </div>
      </div>
      <div class="out">
        <div class="out-header">
          <p class="committer-title"><span>·{{ $t('board.DeveloperStatisticsTable') }}</span></p>
          <el-tooltip effect="dark" placement="bottom-start">
            <div slot="content" class="tip-cotent">
              {{ $t('board.DeveloperStatisticsTableTip') }}
            </div>
            <img
              style="height:18px;margin-left:5px"
              src="@/majun/src/assets/images/operation/问号.png"
              alt=""
            />
          </el-tooltip>
        </div>
        <committer-table
          :tableHeader="developerTableHeader"
          :title="$t('board.DeveloperStatisticsTable')"
          type="developerTable"
          ref="developerTable"
          :params="timeParams"
        >
        </committer-table>
      </div>
      <div class="out">
        <div class="out-header">
          <p class="committer-title"><span>·{{ $t('board.ActivityDisplay') }}</span></p>
          <img src="@/majun/src/assets/images/committerVer/TOP20.png" alt="" />
          <el-tooltip effect="dark" placement="bottom-start">
            <div slot="content" class="tip-cotent">
              {{ $t('board.ActivityDisplayTip1') }}
              <br />
              {{ $t('board.ActivityDisplayTip2') }}
              <br />
              {{ $t('board.ActivityDisplayTip3') }}
            </div>
            <img
              style="height:18px;margin-left:-15px"
              src="@/majun/src/assets/images/operation/问号.png"
              alt=""
            />
          </el-tooltip>
        </div>
        <column-echart
          :option="activityOption"
          :data="activityData">
        </column-echart>
      </div>
      <div class="out">
        <div class="out-header">
          <p class="committer-title"><span>·{{ $t('board.PRReviewsNumber') }}</span></p>
          <img src="@/majun/src/assets/images/committerVer/TOP20.png" alt="" />
          <el-tooltip effect="dark" placement="bottom-start">
            <div slot="content" class="tip-cotent">
              {{ $t('board.PRReviewsNumberTip') }}
            </div>
            <img
              style="height:18px;margin-left:-15px"
              src="@/majun/src/assets/images/operation/问号.png"
              alt=""
            />
          </el-tooltip>
        </div>
        <column-echart
          :option="prFrequencyOption"
          :data="prFrequencyData"
        > </column-echart>
      </div>
      <div class="out">
        <div class="out-header">
          <p class="committer-title"><span>·{{ $t('board.PRReviewsAverageDuration') }}</span></p>
          <img src="@/majun/src/assets/images/committerVer/TOP20.png" alt="" />
          <el-tooltip effect="dark" placement="bottom-start">
            <div slot="content" class="tip-cotent">
              {{ $t('board.PRReviewsAverageDurationTip') }}
            </div>
            <img
              style="height:18px;margin-left:-15px"
              src="@/majun/src/assets/images/operation/问号.png"
              alt=""
            />
          </el-tooltip>
        </div>
        <column-echart
          :option="prDurationOption"
          :data="prDurationData"
        > </column-echart>
      </div>
      <div class="out">
        <p class="committer-title"><span>·{{ $t('board.PRDataDashboard') }}</span></p>
        <committer-table
          :tableHeader="prTableHeader"
          type="prTable"
          @dialogShow="openDetailDialog"
          ref="prTable"
          :params="timeParams"
        >
        </committer-table>
      </div>
    </div>
    <div class="dialog">
      <el-dialog
        :title="$t(dialogInfo.title)"
        :visible.sync="dialogVisible"
        width="1400px"
      >
        <template slot="title">
          <div class="dialog-title">
            {{$t(dialogInfo.title) }}
            <span v-if="dialogInfo.unit">
              {{ $t(dialogInfo.unit) }}
            </span>
          </div>
        </template>
        <div style="margin-bottom:10px" v-if="dialogInfo.selectList.length">
          <span class="se-label">{{ $t(dialogInfo.selectLabel) }}</span>
          <el-select
            v-model="dialogInfo.selectValue"
            @change="selectChange"
            size="small"
            clearable
          >
            <el-option
              v-for="item in dialogInfo.selectList"
              :key="item.label"
              :label="$t(item.label)"
              :value="item.prop"
            ></el-option>
          </el-select>
        </div>
        <!-- <div
          style="margin-bottom:10px;text-align:right"
          v-if="dialogInfo.type === 'prTable'"
        >
          <el-button type="primary" size="small" @click="exportPrTable"
            >导出</el-button
          >
        </div> -->
        <el-table
          :data="dialogInfo.data"
          border
          class="committerTabel"
        >
          <el-table-column
            v-for="item in dialogInfo.tableHeader"
            :key="item.value"
            :label="$t(item.label)"
            :width="item.width"
          >
            <template slot-scope="scope">
              <span
                v-if="
                  item.value === 'createdAt' ||
                    item.value === 'closedAt' ||
                    item.value === 'reviewerTime' ||
                    item.value === 'finishedAt'
                "
              >
                {{ scope.row[item.value] | formatTime }}
              </span>
              <span v-else-if="item.value === 'prId'">
                <a target="_blank" rel="noopener noreferrer" :href="scope.row['url']">{{
                  scope.row[item.value]
                }}</a>
              </span>
              <span v-else-if="item.value === 'url'">
                <a target="_blank" rel="noopener noreferrer" :href="scope.row['url']">{{
                  scope.row[item.value]
                }}</a>
              </span>
              <span v-else-if="item.value === 'issueId'">
                <a target="_blank" rel="noopener noreferrer" :href="scope.row['url']">{{
                  scope.row[item.value]
                }}</a>
              </span>
              <span v-else-if="item.value === 'author'">
                {{ scope.row[item.value]['userName'] }}
              </span>
              <span v-else>
                {{
                  scope.row[item.value] === 0 ? 0 : scope.row[item.value] || '--'
                }}
              </span>
            </template>
          </el-table-column>
        </el-table>
        <div style="text-align:right;margin-top:20px">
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
</template>

<script>
import {
  pinOption,
  chartData,
  columnOption,
  horizontalColumnOption
} from './echartConfig.js'
import TotalDetail from './TotalDetail.vue'
import PinEchart from './PinEchart.vue'
import ColumnEchart from './ColumnEchart.vue'
import CommitterTable from './CommitterTable.vue'
import prImg from '@/majun/src/assets/images/committerVer/pr总数图标.png'
import developerImg from '@/majun/src/assets/images/committerVer/Developer图标.png'
import committerImg from '@/majun/src/assets/images/committerVer/Committer数图标.png'
import notComplianceImg from '@/majun/src/assets/images/committerVer/不合规总数图标.png'
import {
  getMrIncTime,
  getMrCount,
  getMrCommitterCount,
  getMrTime,
  getMrIssueCount,
  getReviewerFirstTime,
  getIssueFirstTime,
  getNotClosedTime,
  getDetail,
  getNotClosedDetail,
  getCommitterCount,
  getIssueCount,
  getPrFrequency,
  getActivity,
  getPrDuration,
  getCommitterBoard,
  getComiitterTableDetailData,
  getPrCountDetail,
  getSelect,
  getcodeCheckTime
} from '@/majun/src/api/committer'
import { formatTime } from '@/majun/src/filters/filters.js'
import { exportTable } from '@/majun/src/utils/exportTable'
const pickerOptions = {
  shortcuts: [
    {
      text: '最近一个月',
      onClick (picker) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
        picker.$emit('pick', [start, end])
      }
    },
    {
      text: '最近三个月',
      onClick (picker) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
        picker.$emit('pick', [start, end])
      }
    },
    {
      text: '最近一年',
      onClick (picker) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 365)
        picker.$emit('pick', [start, end])
      }
    }
  ]
}
// 表格
const comiitterTableHeader = [
  {
    label: 'board.PRReviewsNumber',
    value: 'prCommCount',
    explain: 'board.PRReviewsNumberCellTip'
  },
  { label: 'board.name', value: 'userName' },
  { label: 'board.noteCodeLineCount', value: 'noteCodeLineCount' },
  { label: 'board.SubmittedLines', value: 'addLine' },
  { label: 'board.DeletedLines', value: 'delLine' },
  { label: 'board.PRSubmissionFrequency', value: 'frequency' },
  {
    label: 'board.InspectionQuestionsNumber',
    value: 'commentCount',
    explain: 'board.InspectionQuestionsNumberTip'
  },
  {
    label: 'board.CheckPRNumber',
    value: 'reviewPrCount',
    explain: 'board.CheckPRNumberTip'
  }
]
const developerTableHeader = [
  {
    label: 'board.PRReviewsNumber',
    value: 'prCommCount',
    explain: 'board.PRReviewsNumberCellTip'
  },
  { label: 'board.name', value: 'userName' },
  { label: 'board.noteCodeLineCount', value: 'noteCodeLineCount' },
  { label: 'board.SubmittedLines', value: 'addLine' },
  { label: 'board.DeletedLines', value: 'delLine' },
  { label: 'board.PRSubmissionFrequency', value: 'frequency' },
  {
    label: 'board.InspectionQuestionsNumber',
    value: 'commentCount',
    explain: 'board.InspectionQuestionsNumberTip'
  },
  {
    label: 'board.CheckPRNumber',
    value: 'reviewPrCount',
    explain: 'board.CheckPRNumberTip'
  }
]
const prTableHeader = [
  { label: 'communityPanel.domain', value: 'domain' },
  { label: 'communityPanel.repo', value: 'repoName' },
  { label: 'common.branch', value: 'branch' },
  { label: 'board.TotalPR', value: 'prCount' },
  {
    label: 'board.NonCompliantPRTotal',
    value: 'invalidCount',
    explain:
      'board.NonCompliantPRTotalTip'
  },
  {
    label: 'board.UnassignedReviewersTotal',
    value: 'committer',
    explain: 'board.UnassignedReviewersTotalTip'
  },
  {
    label: 'board.mergeCount',
    value: 'mergeCount',
    explain: 'board.mergeCountTip'
  },
  {
    label: 'board.scaCount',
    value: 'scaCount',
    explain: 'board.scaCountTip'
  },
  {
    label: 'board.commentCount',
    value: 'commentCount',
    explain: 'board.commentCountTip'
  },
  {
    label: 'board.incCheck',
    value: 'incCheck',
    explain: 'board.incCheckTip'
  }
]
const committerDetailTabelHeader = [
  { label: 'communityPanel.domain', value: 'domain' },
  { label: 'communityPanel.community', value: 'projectName' },
  { label: 'communityPanel.repo', value: 'repoName' },
  { label: 'platformRelease.userId', value: 'userId' },
  { label: 'platformRelease.userName', value: 'userName' },
  { label: 'management.giteeUniqueIdentifier', value: 'userLogin' }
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
const dialogInfo = {
  type: 'notClosedTime',
  data: [{}, {}],
  title: '',
  unit: '',
  selectLabel: '',
  selectValue: 0,
  selectList: [],
  pageSize: 10,
  pageNum: 1,
  total: 0,
  params: {},
  tableHeader: []
}
export default {
  data () {
    return {
      prImg,
      developerImg,
      committerImg,
      notComplianceImg,
      totalDetail: {
        pr: 0,
        developer: 0,
        notCompliance: 0,
        committer: 0
      },
      pinOption: JSON.parse(JSON.stringify(horizontalColumnOption)),
      chartData,
      // 图表
      pickerOptions,
      committerCountOption: null,
      issueCountOption: null,
      prFrequencyOption: null,
      activityOption: null,
      prDurationOption: null,
      // 表格
      comiitterTableHeader,
      developerTableHeader,
      prTableHeader,
      committerDetailTabelHeader,
      prDetailTabelHeader,
      dialogVisible: false,
      allRepo: [],
      dialogInfo,
      formInline: {
        time: null,
        domainName: '',
        domainList: [],
        projectName: '',
        projectList: [],
        repoName: '',
        repoList: [],
        branchName: '',
        branchList: []
      },
      committerCount: [],
      committerCountData: [],
      issueCountData: [],
      activityData: [],
      prFrequencyData: [],
      prDurationData: []
    }
  },
  computed: {
    chartDataMap () {
      let obj = {}
      this.chartData.forEach(item => {
        obj[item.type] = item
      })
      return obj
    },
    timeParams () {
      const startTime = this.formInline.time ? this.formInline.time[0] : ''
      const endTime = this.formInline.time ? this.formInline.time[1] : ''
      const domain = this.formInline.domainName
      const projectName = this.formInline.projectName
      const repoName = this.formInline.repoName
      const branch = this.formInline.branchName
      return { startTime, endTime, domain, projectName, repoName, branch }
    }
  },
  watch: {
    '$i18n.locale': function () {
      this.init()
    }
  },
  components: {
    TotalDetail,
    PinEchart,
    ColumnEchart,
    CommitterTable
  },
  methods: {
    async exportIssueCount () {},
    // 社区筛选
    handleDomain () {
      this.formInline.repoList = []
      this.formInline.repoName = ''
      this.formInline.projectName = ''
      if (this.formInline.domainName) {
        this.formInline.projectList = Object.keys(
          this.allRepo.find(item => item.domain === this.formInline.domainName)
            .resultMap
        )
      } else {
        this.formInline.projectList = []
      }
      this.refresh()
      this.formatCommitterCount()
    },
    handleProject () {
      this.formInline.repoName = ''
      if (this.formInline.projectName) {
        const tmp = this.allRepo.find(item => item.domain === this.formInline.domainName)
        this.formInline.repoList = Object.keys(tmp['resultMap'][this.formInline.projectName])
      } else {
        this.formInline.repoList = []
      }
      this.refresh()
      this.formatCommitterCount()
    },
    handleRepo () {
      this.refresh()
      this.formatCommitterCount()
    },
    async getRepo () {
      const { result } = await getSelect({
        type: 'inc'
      })
      Object.assign(this.allRepo)
      result.forEach(item => {
        this.formInline.domainList.push(item.domain)
      })
      this.allRepo = result
    },
    // 弹窗表格
    selectChange (val) {
      this.setDialogInfoParams()
      this.dialogInfo.pageNum = 1
      this.getDetail()
    },
    handleSizeChange (val) {
      this.dialogInfo.pageNum = 1
      this.dialogInfo.pageSize = val
      this.getDetail()
    },
    handleCurrentChange (val) {
      this.dialogInfo.pageNum = val
      this.getDetail()
    },
    handleTimeChange () {
      this.refresh()
      this.getCommitterCount()
    },
    setDialogInfoParams () {
      let params = {}
      params.selectedCount = this.dialogInfo.selectValue
      params.selectedField = this.dialogInfo.subType
      this.dialogInfo.params = params
    },
    async openDialog ({ type, param, subType }) {
      let selectList = this.chartDataMap[type].nameMap.map(item => {
        return {
          label: this.$t(item.name),
          value: item.enName,
          prop: item.prop
        }
      })
      const selectValue = selectList.find(item => item.label === param).prop
      Object.assign(this.dialogInfo, {
        type,
        subType,
        title: this.chartDataMap[type].title,
        unit: this.chartDataMap[type].unit,
        selectLabel: this.chartDataMap[type].label,
        selectList,
        tableHeader: this.chartDataMap[type].tableConfig,
        selectValue,
        pageSize: 10,
        pageNum: 1,
        total: 0
      })
      this.setDialogInfoParams()
      await this.getDetail()
      this.dialogVisible = true
      this.addLogGlobal({
        tableName: 'quality_log',
        operationModule: '质量看板',
        projectName: this.timeParams.project,
        repoName: this.timeParams.repo,
        branchName: this.timeParams.branch,
        operation: '查询',
        remark: `查看${this.dialogInfo.title}`
      })
    },
    async openDetailDialog ({ type, param }) {
      Object.assign(this.dialogInfo, {
        pageSize: 10,
        pageNum: 1,
        total: 0,
        selectList: [],
        unit: '',
        type
      })
      if (type === 'committerCountOption') {
        Object.assign(this.dialogInfo, {
          tableHeader: this.committerDetailTabelHeader,
          title: this.$t('board.CommitteeDetails'),
          params: {}
        })
        if (this.formInline.projectName) {
          this.dialogInfo.params.repoName = param
        } else if (this.formInline.domainName) {
          this.dialogInfo.params.projectName = param
        } else {
          this.dialogInfo.params.domain = param
        }
      } else {
        Object.assign(this.dialogInfo, {
          tableHeader: this.prDetailTabelHeader,
          title: 'PR数量列表',
          params: param
        })
      }

      await this.getDetail()
      this.dialogVisible = true
    },
    async getDetail () {
      let params = {
        ...this.timeParams,
        ...this.dialogInfo.params,
        pageSize: this.dialogInfo.pageSize,
        pageNum: this.dialogInfo.pageNum
      }
      if (this.dialogInfo.type === 'committerCountOption') {
        const { result } = await getComiitterTableDetailData(params)
        this.dialogInfo.total = result.total
        this.dialogInfo.data = result.list || []
      } else if (this.dialogInfo.type === 'prTable') {
        delete params.url
        const {
          result: { total, list }
        } = await getPrCountDetail(params)
        list.forEach(item => {
          item.createUser = item.author ? item.author.userName : ''
          item.assigneeList = item.assignees
            ? item.assignees.map(p => p.userName).join(',')
            : ''
          item.mergerLogin = item.mergeUser
            ? item.mergeUser.map(p => p.userName).join(',')
            : ''
        })
        this.dialogInfo.total = total
        this.dialogInfo.data = list
      } else {
        const {
          result: { list, total }
        } = await getDetail(params)
        list.forEach(item => {
          item.createUser = item.author ? item.author.userName : ''
        })
        this.dialogInfo.total = total
        this.dialogInfo.data = list
      }
    },
    // 设置饼图数据
    setPinOption (targetData, data, showTotal = false) {
      targetData.avg = data ? data.avg : ''
      let option = JSON.parse(JSON.stringify(pinOption))
      option.series[0].data = []
      targetData.nameMap.forEach(item => {
        item.value = data && data[item.enName] ? data[item.enName] : 0
        option.series[0].data.push({
          value: item.value,
          name: this.$t(item.name)
        })
      })
      option.legend.formatter = name => {
        const tmp = targetData.nameMap.find(item => this.$t(item.name) === name)
        return `{name|${name}：}{value|${
          tmp ? tmp.value : 0
        }}`
      }
      option.label.formatter = data => data.percent.toFixed(1) + '%'
      if (showTotal) {
        option.series[0].radius = ['48%', '55%']
        option.graphic = [
          {
            type: 'text',
            style: {
              text: (data && data.total ? data.total : 0) + '\n' + this.$t('board.TotalDataVolume'),
              fontSize: 14,
              align: 'center'
            },
            left: '29%',
            top: 'center'
          }
        ]
        option.color = ['#41cf79', '#3aa1ff', '#fcd132']
      }
      targetData.option = option
    },
    // pr规模分布柱状图
    setPrCountOption (targetData, data) {
      let option = JSON.parse(JSON.stringify(horizontalColumnOption))
      option.series[0].data = []
      option.yAxis.data = []
      targetData.nameMap.reverse().forEach(item => {
        option.yAxis.data.push(item.name)
        option.series[0].data.push(data[item.enName] || 0)
      })
      option.series[0].itemStyle = {
        normal: {
          color: function (params) {
            // 颜色列表长度需要设置大于柱的数量，颜色循环结束不会继续循环
            let colorList = [
              '#41cf79',
              '#2edada',
              '#3aa1ff',
              '#f06178',
              '#fcd132'
            ].reverse()
            return colorList[params.dataIndex]
          }
        }
      }
      let echartWidth = document.getElementsByClassName('echart-item')[0]
        .clientWidth
      option.series[0].label.normal.position[0] = `${echartWidth - 120}`
      targetData.option = option
    },
    async getMrIncTime () {
      const params = {
        type: 'inc',
        ...this.timeParams
      }
      const { result } = await getcodeCheckTime(params)
      if (result) {
        result.timeResult.avg = result.dateAvg ? result.dateAvg / 60 : 0
      }
      this.setPinOption(this.chartData[0], result.timeResult)
    },
    async getMrCount () {
      const { result } = await getMrCount(this.timeParams)
      if (result) {
        result.codeResult.avg = result.codeResult.codeAvg
        result.commentResult.avg = result.commentResult.commentAvg
        result.commentResult.total = result.commentResult.commentTotal
      }
      this.setPinOption(this.chartData[1], result.codeResult)
      this.setPinOption(this.chartData[2], result.commentResult, 'showTotal')
    },
    async getMrTime () {
      const { result } = await getMrTime(this.timeParams)
      if (result) {
        result.prTimeResult.avg = result.prTimeResult.prTimeAvg
        result.reviewDateResult.avg = result.reviewDateResult.reviewDateAvg
      }
      this.setPinOption(this.chartData[3], result.prTimeResult)
      this.setPinOption(this.chartData[5], result.reviewDateResult)
    },
    async getMrIssueCount () {
      const { result } = await getMrIssueCount(this.timeParams)
      if (result) {
        result.issueCountByPr.avg = result.issueCountByPr.prIssueAve
        result.issueCountByPr.total = result.issueCountByPr.prCount
        result.issueCountToOpen.avg = result.issueCountToOpen.openIssueAve
      }
      this.setPinOption(this.chartData[4], result.issueCountByPr, 'showTotal')
      this.setPinOption(this.chartData[6], result.issueCountToOpen)
    },
    async getIssueFirstTime () {
      const { result } = await getIssueFirstTime(this.timeParams)
      if (result) {
        result.avg = result.issueReviewAve
      }
      this.setPinOption(this.chartData[7], result)
    },
    // 设置柱状图数据
    setColumnOption (targetData, data) {
      this[targetData] = JSON.parse(JSON.stringify(columnOption))
      this[targetData].color = ['#4971ff']
      this[targetData].xAxis.data = []
      this[targetData].series[0].data = []
      if (data.length <= 15) {
        this[targetData].dataZoom[0].end = 100
        this[targetData].dataZoom[0].show = false
      } else {
        this[targetData].dataZoom[0].end = 1500 / data.length
      }
      if (targetData === 'activityOption') {
        this[targetData].series.push(
          JSON.parse(JSON.stringify(this[targetData].series[0]))
        )
        data.forEach(item => {
          this[targetData].xAxis.data.push(Object.keys(item)[0])
          this[targetData].series[0].data.push(
            Object.values(item)[0]['codeLine']
          )
          this[targetData].series[1].data.push(
            Object.values(item)[0]['reviewLine']
          )
        })
      } else {
        data.forEach(item => {
          this[targetData].xAxis.data.push(Object.keys(item)[0])
          this[targetData].series[0].data.push(Object.values(item)[0])
        })
      }
      this.setColumnOptionBase(targetData)
    },
    setColumnOptionBase (targetData) {
      switch (targetData) {
        case 'committerCountOption':
          this[targetData].series[0].name = 'Committer数'
          this[targetData].yAxis.name = '单位(个)'
          break
        case 'activityOption':
          this[targetData].yAxis.name = '单位(行)'
          this[targetData].legend = { bottom: 0 }
          this[targetData].series[0].name = '提交代码量'
          this[targetData].series[1].name = '检视代码量'
          this[targetData].color = ['#4971ff', '#41cf79']
          break
        case 'issueCountOption':
          this[targetData].yAxis.name = '单位(个)'
          this[targetData].series[0].name = 'Committer检视问题数'
          break
        case 'prFrequencyOption':
          this[targetData].yAxis.name = '单位(个)'
          this[targetData].series[0].name = 'PR审核个数'
          break
        case 'prDurationOption':
          this[targetData].yAxis.name = '单位(小时)'
          this[targetData].series[0].name = 'PR平均审核时长'
      }
    },
    async getCommitterCount () {
      const { startTime, endTime } = this.timeParams
      const { result } = await getCommitterCount({ startTime, endTime })
      this.committerCount = result
      this.formatCommitterCount()
    },
    formatCommitterCount () {
      let data = this.committerCount
      const { domain, projectName, repoName } = this.timeParams
      let res = []
      if (domain) {
        data = data.length
          ? data.filter(item => item.domain === domain)[0].pullRequestVos
          : []
        if (projectName) {
          data = data.length
            ? data.filter(item => item.projectName === projectName)[0]
              .pullRequestVos
            : []
          if (repoName) {
            data = data.length
              ? data.filter(item => item.repoName === repoName)[0]
                .pullRequestVos
              : []
          }
        }
      }
      data &&
        data.length &&
        data.forEach(tip => {
          let obj = {}
          const objName = tip.repoName || tip.projectName || tip.domain
          obj[objName] = tip.count
          res.push(obj)
        })
      this.committerCountData = res
      this.setColumnOption('committerCountOption', res)
    },
    async getIssueCount () {
      const { result } = await getIssueCount(this.timeParams)
      let resData = []
      const keys = result ? Object.keys(result) : []
      keys && keys.forEach(key => {
        let obj = {}
        obj[key] = result[key]
        resData.push(obj)
      })
      this.issueCountData = resData
      this.setColumnOption('issueCountOption', resData)
    },
    async getPrFrequency () {
      const { result } = await getPrFrequency(this.timeParams)
      let resData = []
      result.length &&
        result.forEach(item => {
          let obj = {}
          obj[item.userName] = item.total
          resData.push(obj)
        })
      this.prFrequencyData = resData
      this.setColumnOption('prFrequencyOption', resData)
    },
    async getActivity () {
      const { result } = await getActivity(this.timeParams)
      let resData = []
      result.length &&
        result.forEach(item => {
          let obj = {}
          obj[item.userName] = {
            codeLine: item.submitCodeLine,
            reviewLine: item.addLine
          }
          resData.push(obj)
        })
      this.activityData = resData
      this.setColumnOption('activityOption', resData)
    },
    async getPrDuration () {
      const { result } = await getPrDuration(this.timeParams)
      let resData = []
      result.length &&
        result.forEach(item => {
          let obj = {}
          obj[item.userName] = item.prTime
          resData.push(obj)
        })
      this.prDurationData = resData
      this.setColumnOption('prDurationOption', resData)
    },
    async getCommitterBoard () {
      const {
        result: { committerCount, developerCount, invalidCount, prCount }
      } = await getCommitterBoard(this.timeParams)
      ;[
        this.totalDetail.pr,
        this.totalDetail.developer,
        this.totalDetail.notCompliance,
        this.totalDetail.committer
      ] = [prCount, developerCount, invalidCount, committerCount]
    },
    refresh () {
      // 获取饼图数据
      this.getMrIncTime()
      this.getMrCount()
      this.getMrTime()
      this.getMrIssueCount()
      this.getIssueFirstTime()
      // 获取柱状图数据
      this.getIssueCount()
      this.getPrFrequency()
      this.getActivity()
      this.getPrDuration()
      this.getCommitterBoard()
    },
    // 导出PR问题详情
    async exportPrTable () {
      let params = {
        ...this.timeParams,
        ...this.dialogInfo.params,
        pageSize: 10000000,
        pageNum: 1
      }
      const fileName = this.prTableHeader.find(
        item => item.value === params.selectedField
      ).label
      const header = []
      const dataSource = []
      this.prDetailTabelHeader.forEach(item => {
        header.push(item.label)
      })
      const {
        result: { list }
      } = await getPrCountDetail(params)
      list.forEach(item => {
        let line = []
        this.prDetailTabelHeader.forEach(element => {
          if (element.label === '合入时间') {
            line.push(formatTime(item[element.value]))
          } else {
            line.push(item[element.value])
          }
        })
        dataSource.push(line)
      })
      exportTable(header, dataSource, fileName)
    },
    init () {
      this.getRepo()
      this.refresh()
      this.getCommitterCount() // 获得committer看板初始化所有数据
      this.addLogGlobal({
        tableName: 'quality_log',
        operationModule: '质量看板',
        projectName: this.timeParams.project,
        repoName: this.timeParams.repo,
        branchName: this.timeParams.branch,
        operation: '查询',
        remark: '查看committer看板'
      })
    }
  },
  created () {
    const currentTime = new Date().getTime()
    const presentTime = currentTime - 30 * 24 * 60 * 60 * 1000
    this.formInline.time = [
      formatTime(presentTime, 'YYYY-MM-DD'),
      formatTime(currentTime, 'YYYY-MM-DD')
    ]
  },
  mounted () {
    this.init()
  }
}
</script>

<style lang="less" scoped>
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
    margin-bottom: 5px;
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
      // height: 274px;
      // > div {
      //   height: 100%;
      //   background: white;
      //   border-radius: 12px;
      //   margin: 5px 0;
      //   padding: 20px 0;
      //   display: flex;
      //   > div {
      //     width: 50%;
      //     height: 100%;
      //     display: flex;
      //     flex-direction: column;
      //     justify-content: space-between;
      //   }
      //   > div:first-of-type {
      //     border-right: 1px dashed #ccc;
      //   }
      // }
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
      margin: 10px 0;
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
      color: #191A36;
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
    max-height:calc(100% - 30px);
    max-width: calc(100% - 30px);
    border-radius: 15px;
    .committerTabel .el-table__body-wrapper{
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
