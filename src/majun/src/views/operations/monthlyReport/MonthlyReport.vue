<template>
  <div class="month-report">
    <div class="m-report" ref="posters">
      <div class="dwonload" @click="handleGenPosters" v-if="conceal">
        <span>{{ $t('board.DownloadMonthlyReport') }}</span>
      </div>
      <div class="banner-inset"></div>
      <div class="top">
        <div>
          <div class="mth">
            <div class="month">
              <div class="m-number">{{ monthValue }}</div>
              <div class="unit">{{ $t('board.month') }}</div>
            </div>
            <div class="select">
              <div @click.stop="isActive = !isActive">
                <span style="margin-right: 5px; cursor: pointer">{{ $t('cve.month') }}</span>
                <i class="el-icon-caret-bottom"></i>
              </div>
              <transition name="fade">
                <ul v-if="isActive">
                  <el-scrollbar style="height: 100%; width: 100%">
                    <li v-for="i in 12" :key="i" @click.stop="handleMonthChange(i)">
                      <span>{{ i }}</span>
                    </li>
                  </el-scrollbar>
                </ul>
              </transition>
            </div>
          </div>
          <div class="t-title">
            <div class="t-year">
              <div>
                <div class="year">
                  <span>{{ yearValue }}</span>
                  <i class="el-icon-caret-bottom"></i>
                </div>
                <el-date-picker
                  popper-class="position"
                  v-model="yearValue"
                  type="year"
                  :clearable="false"
                  :editable="false"
                  prefix-icon="#"
                  @change="handleYearChange"
                ></el-date-picker>
              </div>
              <span>MAJUN</span>
            </div>
            <div>
              <img src="@/majun/src/assets/images/monthreport/operation-report.png" alt="title" />
            </div>
          </div>
        </div>
        <div class="features">
          <span>{{ $t('board.OverallModuleStatistics') }}</span>
          <el-divider direction="vertical"></el-divider>
          <span>{{ $t(`board.featuresLaunched.${monthValue}`) }}</span>
          <el-divider direction="vertical"></el-divider>
          <span>{{ $t(`board.featuresLaunched.${monthValue + 1 > 12 ? '1' : monthValue + 1}`) }}</span>
        </div>
      </div>
      <div class="main">
        <!-- 需求/问题 -->
        <div class="l-p-d">
          <div style="margin-right: 20px">
            <div class="item-title">
              <div>
                <img src="@/majun/src/assets/images/monthreport/titlestyle.png" alt />
                <span>{{ $t('board.userProblem') }}</span>
                <el-tooltip class="item" effect="dark" placement="top">
                  <div slot="content">
                    {{ $t('board.userProblem') }}:
                    <br />
                    <span>{{ $t('board.userProblemTip') }}</span>
                  </div>
                  <img style="width: 19px; margin-left: 5px" src="@/majun/src/assets/images/operation/问号.png" alt />
                </el-tooltip>
              </div>
              <span>
                {{ $t('board.total') }}
                <span class="statistics">{{ counselCount }}</span>
                {{ $t('cve.acount') }}
              </span>
            </div>
            <div>
              <ul>
                <li v-for="(item, itemInex) in questionAndDemandConfig" :key="itemInex">
                  <img :src="item.imgSrc" alt />
                  <span @click="openDetailDialog(item, 'questionData')">{{ question[item.prop] || 0 }}</span>
                  <span>{{ $t(item.label) }}</span>
                </li>
              </ul>
            </div>
          </div>
          <div>
            <div class="item-title">
              <div>
                <img src="@/majun/src/assets/images/monthreport/titlestyle.png" alt />
                <span>{{ $t('board.UserRequirement') }}</span>
                <el-tooltip class="item" effect="dark" placement="top">
                  <div slot="content">
                    {{ $t('board.UserRequirement') }}:
                    <br />
                    <span>{{ $t('board.UserRequirementTip') }}</span>
                  </div>
                  <img style="width: 19px; margin-left: 5px" src="@/majun/src/assets/images/operation/问号.png" alt />
                </el-tooltip>
              </div>
              <span>
                {{ $t('board.total') }}
                <span class="statistics">{{ demandCount }}</span>
                {{ $t('cve.acount') }}
              </span>
            </div>
            <div>
              <ul>
                <li v-for="(item, itemInex) in questionAndDemandConfig" :key="itemInex">
                  <img :src="item.imgSrc" alt />
                  <span @click="openDetailDialog(item, 'demandData')">{{ demand[item.prop] || 0 }}</span>
                  <span>{{ $t(item.label) }}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <!-- 用户 -->
        <div class="l-list" style="min-height: 400px; width: 100%; background: #fff">
          <div class="item-title" style="margin-bottom: 20px">
            <div>
              <img src="@/majun/src/assets/images/monthreport/titlestyle.png" alt />
              <span>{{ $t('board.UserVisits') }}</span>
            </div>
            <span>
              {{ $t(`board.months.${monthValue}`) }}{{ $t('board.userTip1') }}
              <span class="statistics">{{ UVCount }}</span>{{ $t('board.userTip2') }}
              <span class="statistics">{{ pvCount }}</span>{{ $t('board.userTip3') }}
              <span class="statistics">{{ newAddUVCount }}</span>{{ $t('board.userTip4') }}
            </span>
          </div>
          <div class="user-uv" style="width: 100%; height: 350px"></div>
        </div>
        <!-- 仓库接入 -->
        <div class="l-list" style="min-height: 400px; width: 100%; background: #fff">
          <div class="item-title" style="margin-bottom: 20px">
            <div>
              <img src="@/majun/src/assets/images/monthreport/titlestyle.png" alt />
              <span>{{ $t('board.CommunityAccessStatistics') }}</span>
            </div>
            <span>
              {{ $t(`board.months.${monthValue}`) }}{{ $t('board.repoTip1') }}
              <span class="statistics">{{ repoCount }}</span>
              {{ $t('board.repoTip2') }}
              <span class="statistics">{{ fullRepoCount }}</span>
              {{ $t('board.repoTip3') }}
            </span>
          </div>
          <div class="change">
            <el-radio-group v-model="repoChange" size="small" @change="switchPlat('repo')">
              <el-radio-button label="majun">{{ $t('common.code') }}</el-radio-button>
              <el-radio-button label="sca">{{ $t('controlCenter.ultrasca') }}</el-radio-button>
            </el-radio-group>
          </div>
          <div class="repo" style="width: 100%; height: 350px"></div>
        </div>
        <!-- pr统计 -->
        <div class="l-list" style="min-height: 400px; width: 100%; background: #fff">
          <div class="item-title" style="margin-bottom: 20px">
            <div>
              <img src="@/majun/src/assets/images/monthreport/titlestyle.png" alt />
              <span>{{ $t('board.PRstatistics') }}</span>
            </div>
            <span>
              {{ $t('board.DailyAveragePRSubmission') }}
              <span class="statistics">{{ prCodeLineCount || 0}}</span>
              {{ $t('cve.acount') }}
            </span>
          </div>
          <div class="change">
            <el-radio-group v-model="prChange" size="small" @change="switchPlat('pr')">
              <el-radio-button label="majun">{{ $t('board.AccessControl') }}</el-radio-button>
              <el-radio-button label="sca">{{ $t('controlCenter.ultrasca') }}</el-radio-button>
            </el-radio-group>
          </div>
          <div class="inc-scanning" style="width: 100%; height: 350px"></div>
        </div>
        <!-- 版本扫描 -->
        <div class="l-list" style="min-height: 400px; width: 100%; background: #fff">
          <div class="item-title" style="margin-bottom: 20px">
            <div>
              <img src="@/majun/src/assets/images/monthreport/titlestyle.png" alt />
              <span>
                <span class="back"
                  v-if="isversionChangeSca&&scaProjectName"
                  @click="handleBack"
                >
                  {{scaProjectName}} {{ $t('communityPanel.community') }}
                </span>
                {{ $t('board.VersionLevelScanning') }}
              </span>
            </div>
            <span v-if="isversionChangeSca">
              {{ $t('board.averageDailyScanRisk') }}
              <span class="statistics">{{ codeLineCount || 0 }}</span>
              {{ $t('cve.acount') }}
            </span>
            <span v-else>
              {{ $t('board.averageDailyScan') }}
              <span class="statistics">{{ codeLineCount || 0 }}</span>
              {{ $t('board.averageDailyScanLine') }}
            </span>
          </div>
          <div class="change">
            <el-radio-group v-model="versionChange" size="small" @change="switchPlat('vs')">
              <el-radio-button label="majun">{{ $t('board.codeReview') }}</el-radio-button>
              <el-radio-button label="sca">{{ $t('board.OpenSourceFragmentCheck') }}</el-radio-button>
            </el-radio-group>
          </div>
          <div class="full-scanning" style="width: 100%; height: 350px"></div>
        </div>
        <!-- 特性概览 -->
        <div class="l-list" style="height: auto; width: 100%; background: #fff">
          <div class="item-title editer" style="margin-bottom: 20px">
            <div>
              <img src="@/majun/src/assets/images/monthreport/titlestyle.png" alt />
            <span>{{ $t(`board.OverviewFeatures.${monthValue}`) }}</span>
            </div>
            <div v-if="!canHandle('monthly_report:add') && conceal" class="btn">
              <div v-if="isEditedStatus">
                <span @click="handleAddOrEdited(modifyData.id ? false : true)">{{ modifyData.id ? $t('platformRelease.modify') : $t('CVETable.add') }}</span>
              </div>
              <span @click="hanleClose" v-else>{{ $t('feedBack.cancel') }}</span>
            </div>
          </div>
          <div v-if="!isEditedStatus" class="md-ed">
            <mavonEditor
              v-model="documentArticle"
              :toolbars="toolbars"
              @save="
                value => {
                  handleSaveArticle(value)
                }
              "
            />
          </div>
          <div class="md-preview" v-else>
            <mavonEditor
              v-if="documentArticle"
              v-model="documentArticle"
              :editable="false"
              :subfield="false"
              :boxShadow="false"
              :toolbarsFlag="false"
              :html="false"
              :defaultOpen="'preview'"
              :xssOptions="{
                whiteList: whiteListObj,
                stripIgnoreTag: true,
                stripIgnoreTagBody: ['script']
              }"
            />
            <empty :descript-content="title" v-else />
          </div>
        </div>
        <div class="l-list" style="height: auto; width: 100%; background: #fff">
          <div class="pre-character" style="margin-bottom: 20px">
            <img src="@/majun/src/assets/images/monthreport/titlestyle.png" alt />
            <span>{{ $t(`board.OverviewFeatures.${monthValue - 1 <= 0 ? '12' : monthValue - 1}`) }}</span>
          </div>
          <div class="md-preview">
            <mavonEditor
              v-model="predocument"
              :editable="false"
              :subfield="false"
              :boxShadow="false"
              :toolbarsFlag="false"
              :html="false"
              :defaultOpen="'preview'"
            />
          </div>
        </div>
      </div>
    </div>
    <QuestionAndDemandDetail
      ref="questionAndDemandDetail"
      :questionData="questionData"
      :demandData="demandData"
    />
  </div>
</template>

<script>
import dayjs from 'dayjs'
import { init } from 'echarts'
import html2canvas from 'html2canvas'
import { mavonEditor } from 'mavon-editor'
import { download } from '@/majun/src/utils/common'
import {
  trendLine,
  barChart,
  prStatisticalBar,
  fullChart
} from '@/majun/src/utils/echartConfig'
import { conputedMonthOrYear } from '../operation-utils'
import {
  getUserQuestion,
  getRepoStatistical,
  getFullScanning,
  saveRelease,
  modifyRelease,
  queryRelease,
  getUserAccess,
  getPrCommitStatistics
} from '@/majun/src/api/monthlyReport'

import Empty from '../../../components/Empty.vue'
import QuestionAndDemandDetail from './questionAndDemandDetail.vue'
import { whiteListObj } from '@/majun/src/utils/until'
const toolbars = {
  bold: true, // 粗体
  italic: true, // 斜体
  header: true, // 标题
  underline: true, // 下划线
  strikethrough: true, // 中划线
  mark: true, // 标记
  superscript: true, // 上角标
  subscript: true, // 下角标
  quote: true, // 引用
  ol: true, // 有序列表
  ul: true, // 无序列表
  link: false, // 链接
  imagelink: false, // 图片链接
  code: true, // code
  table: false, // 表格
  fullscreen: true, // 全屏编辑
  readmodel: true, // 沉浸式阅读
  htmlcode: true, // 展示html源码
  help: true, // 帮助
  /* 1.3.5 */
  undo: true, // 上一步
  redo: true, // 下一步
  trash: true, // 清空
  save: true, // 保存（触发events中的save事件）
  /* 1.4.2 */
  navigation: true, // 导航目录
  /* 2.1.8 */
  alignleft: true, // 左对齐
  aligncenter: true, // 居中
  alignright: true, // 右对齐
  /* 2.2.1 */
  subfield: true, // 单双栏模式
  preview: true // 预览
}
const title = '暂无相关内容，点击“<span style="color:#748fff">新增</span>”创建新特性'
const questionAndDemandConfig = [
  { label: 'feedBack.ToBeAllocated', prop: 'toBeAllocated', imgSrc: require('@/majun/src/assets/images/monthreport/toBeAllocated.png'), name: '0' },
  { label: 'feedBack.PendingProcessing', prop: 'dispose', imgSrc: require('@/majun/src/assets/images/monthreport/dispose.png'), name: '1' },
  { label: 'feedBack.ToBeVerified', prop: 'toBeVerified', imgSrc: require('@/majun/src/assets/images/monthreport/reply.png'), name: '2' },
  { label: 'cve.completed', prop: 'completed', imgSrc: require('@/majun/src/assets/images/monthreport/close.png'), name: '3' }
]
const initData = {
  toBeAllocated: [],
  dispose: [],
  toBeVerified: [],
  completed: []
}
const initValue = {
  toBeAllocated: 0,
  dispose: 0,
  toBeVerified: 0,
  completed: 0
}
export default {
  data () {
    return {
      whiteListObj,
      title,
      yearValue: dayjs().format('YYYY'),
      monthValue: dayjs().month() + 1,
      question: initValue,
      demand: initValue,
      userTrend: null,
      fullScanningTrend: null,
      repoTrend: null,
      incScanningTrend: null,
      toolbars,
      documentArticle: '',
      predocument: '',
      isEditedStatus: true,
      isAdd: '',
      modifyData: {
        completed: '',
        id: '',
        createDate: ''
      },
      repoCount: 0,
      fullRepoCount: 0,
      UVCount: 0,
      pvCount: 0,
      newAddUVCount: 0,
      codeLineCount: 0,
      prCodeLineCount: 0,
      isActive: false,
      conceal: true,
      repoChange: 'majun',
      prChange: 'majun',
      versionChange: 'majun',
      scaFullScan: '',
      scaProjectName: '',
      questionData: initData,
      demandData: initData,
      questionAndDemandConfig: questionAndDemandConfig
    }
  },

  components: { mavonEditor, Empty, QuestionAndDemandDetail },

  computed: {
    counselCount () {
      const keys = Object.keys(this.question)
      let counts = 0
      keys.forEach(key => {
        counts += this.question[key]
      })
      return counts
    },
    demandCount () {
      const keys = Object.keys(this.demand)
      let counts = 0
      keys.forEach(key => {
        counts += this.demand[key]
      })
      return counts
    },
    isCurrenMonth () {
      return dayjs().format('M') === this.monthValue.toString()
    },
    isversionChangeSca () {
      return this.versionChange === 'sca'
    }
  },
  beforeDestroy () {
    window.removeEventListener('click', () => { })
    window.addEventListener('resize', () => { })
  },
   watch: {
    '$i18n.locale': function () {
      this.init()
    }
  },
  mounted () {
    window.addEventListener('resize', () => {
      this.fullScanningTrend && this.fullScanningTrend.resize()
      this.repoTrend && this.repoTrend.resize()
      this.incScanningTrend && this.incScanningTrend.resize()
      this.userTrend && this.userTrend.resize()
    })
    this.init()
    window.addEventListener('click', () => {
      // 点击任意部位，关闭月份下拉框
      this.isActive = false
    })
  },
  

  methods: {
    init () {
      this.getUserQuestion()
      this.getRepoStatistical()
      this.getFullScanning()
      this.queryRelease()
      this.queryPreMonthRelease()
      this.getUserAccess()
      this.getPrCommitStatistics()
      this.addLogGlobal({
        operationModule: '运营运维',
        tableName: 'operationOverViews_log',
        operation: '月报查询',
        remark: '',
        projectName: '',
        repoName: '',
        branchName: ''
      })
    },
    handleGenPosters () {
      this.conceal = false
      this.$nextTick(() => {
        const elements = this.$refs.posters
        html2canvas(elements, {
          scale: 3,
          windowHeight: elements.offsetHeight
        }).then(canvas => {
          const url = canvas.toDataURL('image/png')
          download(
            url,
            `Majun平台${this.yearValue}年${this.monthValue}月运营月报`
          )
          this.conceal = true
        })
      })
    },
    hanleClose () {
      this.isEditedStatus = true
      this.documentArticle = this.modifyData.completed
    },
    handleAddOrEdited (value) {
      if (value) {
        this.documentArticle = ''
      }
      this.isAdd = value
      this.isEditedStatus = false
    },
    queryRelease () {
      const data = this.conputedTime()
      queryRelease(data).then(res => {
        if (res.code === 200) {
          this.modifyData = res.result || {
            completed: '',
            id: '',
            createDate: ''
          }
          this.documentArticle = this.modifyData.completed
        }
      })
    },
    queryPreMonthRelease () {
      const time = this.conputedTime()
      const data = {
        startTime: dayjs(time.startTime)
          .subtract(1, 'month')
          .format('YYYY-MM'),
        endTime: dayjs(time.endTime)
          .subtract(1, 'month')
          .format('YYYY-MM')
      }
      queryRelease(data).then(res => {
        if (res.code === 200) {
          this.predocument = (res.result && res.result.completed) || ''
        }
      })
    },
    handleYearChange (value) {
      this.yearValue = dayjs(value).format('YYYY')
      this.init()
    },
    handleMonthChange (value) {
      this.monthValue = value
      this.isActive = !this.isActive
      this.init()
    },
    conputedTime () {
      let startTime = dayjs(`${this.yearValue}-${this.monthValue}`).format('YYYY-MM')

      let endTime = dayjs(`${this.yearValue}-${this.monthValue}`)
        .add(1, 'month')
        .format('YYYY-MM')
      return {
        startTime,
        endTime
      }
    },
    conputedXAsix () {
      try {
        const timeFormat = dayjs(`${this.yearValue}-${this.monthValue}`).format(
          'YYYY-MM'
        )
        let len = dayjs(`${this.yearValue}-${this.monthValue}`)
          .endOf('month')
          .format('DD')
        let xAxis = []
        for (let i = 1; i <= len; i++) {
          let days = i < 10 ? '0' + i : i
          xAxis.push(`${timeFormat}-${days}`)
        }
        return xAxis
      } catch (error) {
        new Error(error.message)()
      }
    },
    initRepoTrend (xData, yData = [], ySeries) {
      if (this.repoTrend) {
        this.repoTrend.dispose()
        this.repoTrend = null
      }
      let repoChartDom = document.querySelector('.repo')
      this.repoTrend = init(repoChartDom)
      const option = barChart(xData, yData, ySeries, ['#7462e1', '#6cc0f8', '#4971ff', '#6bd7d8'], false)
      this.repoTrend.setOption(option)
    },
    initTrendLine (config) {
      let { xData, yData = [], ySeries, color } = config
      if (this.userTrend) {
        this.userTrend.dispose()
        this.userTrend = null
      }
      let trendDom = document.querySelector('.user-uv')
      this.userTrend = init(trendDom)
      const option = trendLine({ xData, yData, ySeries }, true, color)
      this.userTrend.setOption(option)
    },
    initPrBarChat (x, series) {
      if (this.incScanningTrend) {
        this.incScanningTrend.dispose()
        this.incScanningTrend = null
      }
      let incDom = document.querySelector('.inc-scanning')
      this.incScanningTrend = init(incDom)
      let option = prStatisticalBar(x, [this.$t('board.PRpieces')], series)
      this.incScanningTrend.setOption(option)
    },
    initFullChart (xData, yData, ySeries, hasZoom) {
      if (this.fullScanningTrend) {
        this.fullScanningTrend.dispose()
        this.fullScanningTrend = null
      }
      let incDom = document.querySelector('.full-scanning')
      this.fullScanningTrend = init(incDom)
      let option = fullChart({ xData, yData, ySeries }, ['#4971ff', '#fab623'], hasZoom)
      this.fullScanningTrend.setOption(option)
      this.isversionChangeSca && (this.fullScanningTrend.on('click', (params) => {
        this.handleScaClick(params)
      }))
    },
    handleScaClick (params) {
      let { name, data } = params
      let result = this.scaFullScan[name]
      if (result) {
        this.scaProjectName = name
        this.handleScaFullScanning(result)
      }
    },
    handleBack () {
      this.scaProjectName = ''
      this.handleScaFullScanning(this.scaFullScan)
    },
    switchPlat (type) {
      const fnList = {
        'repo': () => this.getRepoStatistical(),
        'pr': () => this.getPrCommitStatistics(),
        'vs': () => { this.getFullScanning(); this.scaProjectName = '' }
      }
      fnList[type]()
    },

    /**
     * 用户提单统计
     *  0: 待分配
     *  1：待处理
     *  2：待验证
     *  3：已完成
     */
    async getUserQuestion () {
      try {
        let data = this.conputedTime()
        let { code, result } = await getUserQuestion(data)
        this.question = {
          toBeAllocated: 0,
          dispose: 0,
          toBeVerified: 0,
          completed: 0
        }
        this.demand = {
          toBeAllocated: 0,
          dispose: 0,
          toBeVerified: 0,
          completed: 0
        }
        if (code === 200) {
          // 问题-需求
          if (result.question) {
            this.formatQuestionAndDemandData(result.question, 'question')
          }
          // 需求-咨询
          if (result.demand) {
            this.formatQuestionAndDemandData(result.demand, 'demand')
          }
        }
      } catch (error) {
        throw new Error(error.message)
      }
    },
    formatQuestionAndDemandData (data, type) {
      const keys = Object.keys(data)
      if (keys.length) {
        let counts = {}
        let list = {}
        keys.forEach(key => {
          const k = this.questionAndDemandConfig.find(item => item.name === key).prop
          counts[k] = data[key].length
          list[k] = data[key]
        })
        this[type] = {
          ...this[type],
          ...counts
        }
        this[type + 'Data'] = { ...list }
      }
    },
    openDetailDialog (item, type) {
      this.$refs.questionAndDemandDetail.openDialog(item, type)
    },
    // 社区接入的仓库数
    async getRepoStatistical () {
      try {
        this.repoCount = 0
        let data = this.conputedTime()
        if (this.repoChange === 'sca') {
          data.type = this.repoChange
        }
        let { code, result } = await getRepoStatistical(data)
        let fullCurCount = []
        let fullBeforeCount = []
        let incCurCount = []
        let incBeforCount = []
        let xAxis = this.conputedXAsix()
        let len = xAxis.length
        if (this.isCurrenMonth) {
          len = dayjs().diff(dayjs().startOf('month'), 'days')
        }
        if (code === 200 && result) {
          let { full: { approvalCount: fullApprovalCount }, inc: { approvalCount: incApprovalCount } } = result
          let fullTatol = 0
          let incTatol = 0
          for (let i = 0; i < len; i++) {
            fullTatol += ~~fullApprovalCount[xAxis[i]] || 0
            incTatol += ~~incApprovalCount[xAxis[i]] || 0
            if ([6, 13, 20, len - 1].includes(i)) {
              fullCurCount.push(fullTatol)
              incCurCount.push(incTatol)
              fullTatol = 0
              incTatol = 0
            }
          }
          fullCurCount.reduce((pre, cur) => {
            fullBeforeCount.push(pre)
            return pre + cur
          }, result.full.beforeCount)
          incCurCount.reduce((pre, cur) => {
            incBeforCount.push(pre)
            return pre + cur
          }, result.inc.beforeCount)
          this.$nextTick(() => {
            this.setTrendChart(fullBeforeCount, fullCurCount, incBeforCount, incCurCount)
          })
        } else {
          this.repoTrend && this.repoTrend.dispose()
          this.repoTrend = null
        }
      } catch (error) {
        throw new Error(error.message)
      }
    },
    setTrendChart (fullBeforeCount, fullCurCount, incBeforCount, incCurCount) {
      this.repoCount = incCurCount.reduce((pre, cur) => {
        return pre + cur
      }, 0)
      this.fullRepoCount = fullCurCount.reduce((pre, cur) => {
        return pre + cur
      }, 0)
      const x = [this.$t('board.firstWeek'), this.$t('board.secondWeek'), this.$t('board.thirdWeek'), this.$t('board.fourthWeek')]
      const ySeries = [
        {
          name: this.$t('board.ExistingWarehouseVersion'),
          stack: 'full',
          data: fullBeforeCount

        },
        {
          name: this.$t('board.addedWarehousVersione'),
          stack: 'full',
          data: fullCurCount
        },
        {
          name: this.$t('board.ExistingWarehouseAccess'),
          stack: 'inc',
          data: incBeforCount
        },
        {
          name: this.$t('board.addedWarehousAccess'),
          stack: 'inc',
          data: incCurCount
        }

      ]
      this.initRepoTrend(
        x,
        [this.$t('board.warehousesNumber')],
        ySeries
      )
    },
    // 版本级代码扫描
    async getFullScanning () {
      try {
        let data = this.conputedTime()
        this.isversionChangeSca && (data.type = this.versionChange)
        let { code, result } = await getFullScanning(data)
        if (code === 200 && result) {
          if (this.isversionChangeSca) {
            this.scaFullScan = result
            this.handleScaFullScanning(result)
          } else {
            this.handleMajunFullScanning(result)
          }
        } else {
          this.fullScanningTrend && this.fullScanningTrend.dispose()
          this.fullScanningTrend = null
        }
      } catch (error) {
        throw new Error(error.message)
      }
    },
    handleMajunFullScanning (result) {
      let YItem = []
      let Yktem = []
      let tatol = 0
      let xAxis = this.conputedXAsix()
      let x = xAxis.map(item => {
        let index = result.findIndex(it => it._id === item)
        if (index < 0) {
          YItem.push(0)
          Yktem.push(0)
        } else {
          YItem.push(result[index].codeCount)
          Yktem.push(result[index].issueCount)
        }
        return dayjs(item).format('MM-DD')
      })
      let totalCodeCount =
        result &&
        result.reduce((pre, cur) => {
          return pre + cur.codeCount
        }, 0)

      this.cumputedCodeAvg(totalCodeCount, xAxis)
      let ySeries = [
        {
          name: this.$t('board.codeVolume'),
          type: 'bar',
          data: YItem
        },
        {
          name: this.$t('board.ProblemsNumber'),
          type: 'line',
          data: Yktem
        }
      ]
      this.$nextTick(() => {
        this.initFullChart(x, [this.$t('board.codeVolumeLine'), this.$t('staticCheck.detail.question.unit')], ySeries, false)
      })
    },
    handleScaFullScanning (result) {
      let riskList = []
      let totalRiskList = []
      let xAxis = []
      if (Array.isArray(result)) {
        result.forEach(item => {
          xAxis.push(item.repository)
          riskList.push(item.risk)
          totalRiskList.push(item.total)
        })
      } else {
        xAxis = Object.keys(result)
        xAxis.forEach(item => {
          let { risk, total } = result[item].reduce((pre, cur) => {
            let { risk, total } = pre
            risk += ~~cur.risk
            total += ~~cur.total
            return { risk, total }
          }, { risk: 0, total: 0 })
          riskList.push(risk)
          totalRiskList.push(total)
        })
      }
      let totalCodeCount = totalRiskList.reduce((pre, cur) => pre + cur, 0)
      this.cumputedCodeAvg(totalCodeCount, xAxis)

      let ySeries = [
        {
          name: this.$t('board.TotalRisk'),
          type: 'bar',
          data: totalRiskList
        },
        {
          name: this.$t('board.PendingRisks'),
          type: 'line',
          data: riskList
        }
      ]
      this.$nextTick(() => {
        this.initFullChart(xAxis, [this.$t('board.TotalRiskPieces'), this.$t('board.PendingRisksPieces')], ySeries, true)
      })
    },
    cumputedCodeAvg (totalCodeCount, xAxis) {
      this.codeLineCount = 0
      let avgTotal = 0
      if (this.isCurrenMonth) {
        let dayValue = dayjs().diff(dayjs(this.conputedTime().startTime), 'day')
        avgTotal = totalCodeCount / (dayValue + 1)
      } else {
        avgTotal = totalCodeCount / xAxis.length
      }
      if (avgTotal >= 10 ** 8) {
        this.codeLineCount = (avgTotal / 10 ** 8).toFixed(2) + this.$t('board.billion')
      } else if (avgTotal < 10 ** 8 && avgTotal >= 10 ** 4) {
        this.codeLineCount = (avgTotal / 10 ** 4).toFixed(2) + this.$t('board.tenThousand')
      } else {
        this.codeLineCount = avgTotal.toFixed(2)
      }
    },
    // PR提交个数统计
    async getPrCommitStatistics () {
      try {
        this.prCodeLineCount = 0
        let data = this.conputedTime()
        let series = []
        this.prChange === 'sca' && (data.type = this.prChange)
        let { code, result } = await getPrCommitStatistics(data)
        if (code === 200 && result.length) {
          let xAxis = this.conputedXAsix()
          let x = xAxis.map(item => {
            let itemData = result.find(k => k.day === item)
            itemData ? series.push(itemData.num) : series.push(0)
            return dayjs(item).format('MM-DD')
          })
          let totalCodeCount = result.reduce((pre, cur) => {
            return pre + (~~cur.num)
          }, 0)
          let avgTotal = 0
          if (this.isCurrenMonth) {
            let dayValue = dayjs().diff(dayjs(data.startTime), 'day')
            avgTotal = totalCodeCount / (dayValue + 1)
          } else {
            avgTotal = totalCodeCount / xAxis.length
          }
          if (avgTotal >= 10 ** 8) {
            this.prCodeLineCount = (avgTotal / 10 ** 8).toFixed(2) + this.$t('board.billion')
          } else if (avgTotal < 10 ** 8 && avgTotal >= 10 ** 4) {
            this.prCodeLineCount = (avgTotal / 10 ** 4).toFixed(2) + this.$t('board.tenThousand')
          } else {
            this.prCodeLineCount = avgTotal.toFixed(2)
          }
          this.$nextTick(() => {
            this.initPrBarChat(x, series)
          })
        } else {
          this.incScanningTrend && this.incScanningTrend.dispose()
          this.incScanningTrend = null
        }
      } catch (error) {
        throw new Error(error.message)
      }
    },
    // 用户量统计
    async getUserAccess () {
      try {
        this.newAddUVCount = 0
        this.UVCount = 0
        this.pvCount = 0
        let {
          startTime,
          endTime,
          comparisonStart,
          comparisonEnd
        } = conputedMonthOrYear(
          true,
          'month',
          `${this.yearValue}-${this.monthValue}`
        )
        let data = {
          startTime: dayjs(startTime).format('YYYY-MM'),
          endTime: dayjs(startTime)
            .add(1, 'month')
            .format('YYYY-MM'),
          comparisonStart: dayjs(comparisonStart).format('YYYY-MM'),
          comparisonEnd: dayjs(startTime).format('YYYY-MM')
        }
        const {
          code,
          result
        } = await getUserAccess(data)
        this.formatAccessData(code, result)
      } catch (error) {
        throw new Error(error.message)
      }
    },
    formatAccessData (code, result) {
      const { retained, current, pageList, currentAllCount, retainedAllCount } = result
      const xAxis = this.conputedXAsix()
      let newUsersData = []
      let currentData = []
      let pvCountList = []
      if (code === 200 && (retained || current || pageList)) {
        xAxis.forEach(item => {
          let newUsersCount = 0
          current[item]
            ? currentData.push(current[item])
            : currentData.push(0)
          pageList[item]
            ? pvCountList.push(pageList[item])
            : pvCountList.push(0)
          if (current[item] && retained[item]) {
            newUsersCount =
                current[item] - retained[item] < 0
                  ? 0
                  : current[item] - retained[item]
          } else {
            current[item]
              ? (newUsersCount = current[item])
              : (newUsersCount = 0)
          }
          newUsersData.push(newUsersCount)
        })
        this.UVCount = currentAllCount
        this.pvCount = pvCountList.reduce((pre, cur) => {
          return pre + cur
        }, 0)
        this.newAddUVCount = currentAllCount - retainedAllCount
      }
      this.setLineChart(xAxis, currentData, pvCountList, newUsersData)
    },
    setLineChart (xAxis, currentData, pvCountList, newUsersData) {
      let ySeries = [
        {
          name: this.$t('board.UV'),
          type: 'line',
          data: currentData
        },
        {
          name: this.$t('board.PV'),
          type: 'line',
          data: pvCountList
        },
        {
          name: this.$t('board.newUsersNumber'),
          type: 'line',
          data: newUsersData
        }
      ]
      this.$nextTick(() => {
        this.initTrendLine({
          xData: xAxis,
          ySeries,
          yData: [this.$t('board.visitsNumber')],
          color: ['#765fe8', '#fab623', '#41cf79']
        })
      })
    },
    // 特性保存和修改
    async handleSaveArticle (value) {
      try {
        this.documentArticle = value
        if (this.isAdd) {
          let { code, result } = await saveRelease({
            completed: this.documentArticle,
            createDate: `${this.conputedTime().startTime}-01`
          })
          if (code === 200) {
            this.isEditedStatus = true
            this.queryRelease()
          }
        } else {
          let { completed, id, createDate } = this.modifyData
          if (completed || id || createDate) {
            this.modifyData.completed = this.documentArticle
            let { code, result } = await modifyRelease(this.modifyData)
            if (code === 200) {
              this.isEditedStatus = true
              this.queryRelease()
            }
          }
        }
      } catch (error) {
        throw new Error(error.message)
      }
    }
  }
}
</script>
<style lang="less" scoped>
.month-report {
  width: 100%;
  height: 100%;
  overflow: auto;
  border-radius: 12px;
  background: #291f6b;

  overflow-x: auto;

  .m-report {
    width: 100%;
    min-width: 1600px;
    box-sizing: border-box;
    border-radius: 12px;
    position: relative;
    .dwonload {
      position: absolute;
      right: 68px;
      top: 29px;
      min-width: 72px;
      height: 41px;
      padding: 0 10px;
      background: #4971ff;
      border: 1px solid #f0f4f5;
      border-radius: 8px;
      text-align: center;
      line-height: 41px;
      color: #fff;
      cursor: pointer;
    }

    .banner-inset {
      position: absolute;
      width: 800px;
      height: 318px;
      top: 68px;
      right: 81px;
      background-image: url('../../../assets/images/monthreport/banner_1.png');
      background-repeat: no-repeat;
      background-size: cover;
    }
    .top {
      width: 100%;
      height: 432px;
      display: flex;
      justify-content: flex-start;
      flex-direction: column;
      background-image: linear-gradient(#4856e0, #291e6b);

      > div:not(div.features) {
        width: 520px;
        margin: 92px 0 0 100px;
        display: flex;
        justify-content: flex-start;
        align-items: center;

        .mth {
          width: 148px;
          height: 158px;
          position: relative;
          background: url('../../../assets/images/monthreport/calendar.png');

          .select {
            position: absolute;
            top: 0;
            left: 50%;
            width: 66px;
            height: 21px;
            transform: translateX(-50%);
            background: #4971ff;
            border-radius: 21px;
            font-size: 12px;
            color: #fff;
            text-align: center;
            line-height: 21px;

            ul {
              list-style: none;
              height: 150px;
              // overflow-y: auto;
              box-shadow: 0 0 2px #bbb;
              background: #fff;
              border-radius: 5px;
              position: relative;
              margin-top: 5px;

              li {
                color: #333;
                padding: 5px 0;
                cursor: pointer;

                &:hover {
                  background: #f5f7fa;
                }
              }
            }

            .fade-enter-active {
              opacity: 1;
              transition: opacity 0.5s;
            }

            .fade-enter

            /* .fade-leave-active below version 2.1.8 */ {
              opacity: 0;
            }
          }
          .month {
            height: 100%;
            width: 100%;
            display: flex;
            align-items: center;
            font-family: PangMenZhengDao;
            font-size: 92px;
            color: #3a3ca9;
            .m-number{
              flex: 2;
              text-align: right;
            }
            .unit{
              flex: 1;
              height: 40px;
              font-size: 25px;
              margin-top: 32px;
              padding-left:8px ;
              box-sizing: border-box;
            }
          }
        }

        .t-title {
          margin-left: 31px;
          .t-year {
            display: flex;
            justify-content: space-between;
            align-items: center;

            > div {
              margin-bottom: 17px;
              display: flex;
              position: relative;

              .year {
                width: 138px;
                height: 41px;
                background: #444fce;
                border: 1px solid #ffffff;
                border-radius: 4px;
                text-align: center;
                line-height: 41px;

                > span {
                  font-size: 34px;
                  font-family: PangMenZhengDao;
                  font-weight: 400;
                  color: #ffffff;
                  cursor: pointer;
                }

                .el-icon-caret-bottom {
                  color: #fff;
                  font-size: 16px;
                  vertical-align: 14px;
                }
              }

              .el-date-editor {
                position: absolute;
                left: 0 px;
                top: 2px;
                width: 138px;

                /deep/ .el-input__inner {
                  border: none;
                  font-weight: 600;
                  line-height: 20px;
                  height: 41px;
                  padding: 10px;
                  background-color: transparent;
                  color: transparent;
                  cursor: pointer;
                }
              }
            }

            > span {
              font-size: 24px;
              font-family: PingFang SC;
              font-weight: 400;
              color: #ffffff;
            }
          }
        }
      }

      div.features {
        width: 520px;
        margin: 58px 0 0 100px;
        padding: 11px 26px;
        border-radius: 54px;
        color: #fff;
        font-size: 16px;

        background-image: linear-gradient(to right, #8b0aff, #5251ff, #07b0ff);

        > span:first-child {
          position: relative;
          padding-left: 18px;

          &::before {
            display: block;
            content: '';
            position: absolute;
            width: 16px;
            height: 16px;
            background: #fff;
            border-radius: 50%;
            top: 50%;
            left: 0;
            transform: translateY(-50%);
          }
        }
      }
    }

    .main {
      padding: 0 59px;
      background: #291f6b;
      box-sizing: border-box;

      > div.l-p-d {
        width: 100%;
        display: flex;
        // height: 150px;
        margin-bottom: 20px;
        border-radius: 12px;

        > div {
          flex: 1;
          background: #fff;
          border-radius: 12px;
          padding: 20px;
          box-sizing: border-box;

          .item-title {
            margin-top: 0;
            display: flex;
            justify-content: space-between;

            > div {
              .min-class();
            }

            span {
              font-size: 14px;
              font-weight: bold;
              color: #000;
            }

            .statistics {
              color: #ffd040;
              font-size: 16px;
              margin: 0 3px;
            }
          }

          > div {
            margin-top: 20px;

            ul {
              list-style: none;
              display: flex;
              justify-content: space-around;

              li {
                flex: 1;
                margin: 0 10px;
                display: flex;
                flex-direction: column;
                justify-content: space-around;
                align-items: center;
                border: 1px solid #eeeeee;
                padding: 24px 0;

                span:nth-of-type(2) {
                  background: #f1f1f1;
                  border-radius: 11px;
                  font-size: 14px;
                  font-family: PingFang SC;
                  font-weight: 500;
                  color: #666666;
                  padding: 3px 8px;
                }

                span:nth-of-type(1) {
                  font-size: 36px;
                  font-family: Lato;
                  font-weight: 600;
                  color: #000000;
                  margin-top: 25px;
                  cursor: pointer;
                  &:hover{
                    color: #4971ff;
                  }
                }
              }
            }
          }
        }
      }

      .l-list {
        width: 100%;
        margin-bottom: 20px;
        border-radius: 12px;
        padding: 20px;

        box-sizing: border-box;

        .item-title {
          display: flex;
          justify-content: space-between;
          > div:not(div.btn) {
            .min-class();
          }
          span {
            font-size: 14px;
            font-weight: bold;
            color: #000;
          }
          .back {
            cursor: pointer;
            color: #333662 !important;
          }
          .statistics {
            color: #ffd040;
            font-size: 16px;
            margin: 0 3px;
          }
        }
        .pre-character {
          .min-class();
        }

        .editer {
          display: flex;
          justify-content: space-between;
          > div:first-child {
            font-size: 14px;
            font-weight: normal;
            color: #66a6ff;
            cursor: pointer;

            span:hover {
              text-decoration: underline;
            }
          }
          .btn {
            width: 55px;
            height: 34px;
            background: #4971ff;
            border-radius: 4px;
            text-align: center;
            line-height: 34px;
            font-size: 14px;
            cursor: pointer;
            span {
              color: #fff;
              font-weight: normal;
            }
          }
        }

        .md-ed {
          overflow: auto;
          height: auto;
          box-shadow: none !important;
          border: 1px solid #eeeeee;

          .v-note-wrapper {
            border: none;

            /deep/ .v-show-content {
              background: #f0f0f0 !important;
            }
          }
        }

        .md-preview {
          .v-note-wrapper {
            border: none;
          }
        }

        .change {
          text-align: center;
          margin: 10px 0;
          .el-radio-group {
            /deep/
              .el-radio-button__orig-radio:checked
              + .el-radio-button__inner {
              background-color: #333662;
              border-color: #333662;
            }
            /deep/.el-radio-button:first-child .el-radio-button__inner {
              border-radius: 8px 0 0 8px;
            }
            /deep/.el-radio-button:last-child .el-radio-button__inner {
              border-radius: 0 8px 8px 0;
            }
          }
        }
      }
    }

    .min-class {
      margin-top: 0;
      display: flex;
      align-items: center;
      justify-content: flex-start;

      img {
        margin-right: 5px;
      }

      span {
        font-size: 16px;
        font-family: PingFang SC;
        font-weight: bold;
        color: #444fce;
      }
    }
  }
}
</style>
<style lang="less">
.m-report {
  .top {
    .select {
      .el-scrollbar {
        .el-scrollbar__wrap {
          overflow-x: hidden;
        }
      }
    }
  }
}
</style>
