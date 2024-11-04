<template>
  <div class="detail">
    <div class="d-top">
      <div class="d-health">
        <h3>社区健康度</h3>
        <div>
          <img :src="statusItem.bg" alt="" />
          <div class="health-icon">
            <img :src="statusItem.icon" alt="" />
            <p>{{ statusItem.text }}</p>
          </div>
        </div>
      </div>
      <div class="d-code-ct common">
        <div>代码量以及扫描问题数</div>
        <div class="count">
          <div>
            <span>{{ parseInt(healthData.codeSize) || 0 }}</span>
            <span>代码量(KLOC)</span>
          </div>
          <div>
            <span style="color: #f56c6c">{{ healthData.proCount || 0 }}</span>
            <span>扫描问题数(个)</span>
          </div>
        </div>
      </div>
      <div class="d-rule-ct common">
        <div class="d-rule-tl">
          <span>通用规则</span>
          <span style="font-size: 14px; color: #d1d1d1">单位:个</span>
        </div>
        <div class="count">
          <div>
            <span style="color: #f56c6c">{{ healthData.deadly || 0 }}</span>
            <el-tooltip class="item" effect="dark" content="违反通用编程规范致命类缺陷问题总数" placement="bottom">
              <span><i class="icon-cl icon-d"></i> 致命类规则</span>
            </el-tooltip>
          </div>
          <div>
            <span style="color: #f56c6c">{{ healthData.serious || 0 }}</span>
            <el-tooltip class="item" effect="dark" content="违反通用编程规范严重类缺陷问题总数" placement="bottom">
              <span><i class="icon-cl icon-s"></i> 严重类规则</span>
            </el-tooltip>
          </div>
          <div>
            <span style="color: #f56c6c">{{ healthData.general || 0 }}</span>
            <el-tooltip class="item" effect="dark" content="违反通用编程规范一般类缺陷问题总数" placement="bottom">
              <span><i class="icon-cl icon-g"></i> 一般类规则</span>
            </el-tooltip>
          </div>
          <div>
            <span style="color: #f56c6c">{{ healthData.prompt || 0 }}</span>
            <el-tooltip class="item" effect="dark" content="违反通用编程规范提示类缺陷问题总数" placement="bottom">
              <span> <i class="icon-cl icon-t"></i> 提示类规则</span>
            </el-tooltip>
          </div>
        </div>
      </div>
      <div class="d-cmts-ct common">
        <div>代码度量</div>
        <div class="count">
          <div>
            <span style="color: #f56c6c">{{
              healthData.metricInfoCount || 0
            }}</span>
            <span>代码度量</span>
          </div>
          <div>
            <span style="color: #f56c6c">{{
              healthData.defectDensity || 0
            }}</span>
            <el-tooltip class="item" effect="dark" content="缺陷密度(个/KLOC)=问题总数/代码量" placement="bottom">
              <span>缺陷密度(个/KLOC)</span>
            </el-tooltip>
          </div>
        </div>
      </div>
    </div>
    <div class="d-chart">
      <div class="d-chart-top">
        <span>总体概览</span>
        <el-date-picker size="small" v-model="filterTime" :clearable="false" type="daterange"
          :picker-options="pickerOptions" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期"
          align="center" value-format="yyyy-MM-dd" prefix-icon="el-icon-time" @change="handleTimeChange">
        </el-date-picker>
      </div>
      <div class="chart-wrap">
        <div class="left">
          <div class="lrt-top">
            <span class="lrt-title">总体趋势</span>
            <div>
              <el-select v-model="queryType" @change="getQualityTrend" size="small" style=" width: 193px;">
                <el-option v-for="(item, index) in totalTrendQuery" :key="index" :label="$t(item.label)"
                  :value="item.value">
                </el-option>
              </el-select>
            </div>
            <img @click.stop="handleAmplificationEchart('t')" src="../../assets/images/全屏.png" alt="" />
          </div>
          <div class="total-trend" v-if="totalisTrend"></div>
          <div style="height: 348px" v-else>
            <empty></empty>
          </div>
        </div>

        <div class="right">
          <div class="lrt-top">
            <span class="lrt-title">仓库问题分布</span>
            <div>
              <el-radio-group v-model="radio" size="small" @change="changeChart">
                <el-radio-button label="trend">趋势</el-radio-button>
                <el-radio-button label="distribution">分布</el-radio-button>
              </el-radio-group>
            </div>
            <div>
              <el-select style=" width: 193px;" clearable v-model="repoBranch" size="small" @change="handleChange"
                placeholder="请选择仓库">
                <el-option v-for="(item, index) in repoList" :key="index" :label="item" :value="item">
                </el-option>
              </el-select>
            </div>
            <img @click.stop="handleAmplificationEchart('d')" src="../../assets/images/全屏.png" alt="" />
          </div>
          <template v-if="repoIsEmpty">
            <div class="repo-distribution" v-if="radio === 'distribution'"></div>
            <div class="repo-trend" v-else></div>
          </template>
          <div style="height: 348px" v-else>
            <empty></empty>
          </div>
        </div>
      </div>
    </div>
    <div class="d-table">
      <div>
        <span>代码质量分析</span>
        <el-date-picker size="small" prefix-icon="el-icon-time" v-model="analysisTime" type="date" :clearable="false"
          @change="handleTime" value-format="yyyy-MM-dd">
        </el-date-picker>
      </div>
      <el-table :data="qualityAnalysis" :header-cell-class-name="setHeader" :header-cell-style="{
          textAlign: 'left',
          height: '38px',
          fontSize: '14px',
          background: '#f8f9ff',
          lineHeight: '24px',
          fontWeight: '600',
          paddingLeft: '14px'
        }" :row-style="{
          height: '50px'
        }" :cell-class-name="setCell" :cell-style="{
          fontSize: '14px',
          textAlign: 'left',
          paddingLeft: '14px',
          height: '47px',
          color: '#000'
        }" row-key="id" lazy :load="handleSpread" :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
        style="width: 100%">
        <el-table-column v-for="(item, index) in codeQualityDetail" :prop="item.prop" :label="$t(item.label)"
          :min-width="item.minWidth || 150" :key="index" :show-overflow-tooltip="true">
          <template v-if="item.children">
            <el-table-column v-for="(element, indey) in item.children" :key="indey" :label="$t(element.label)"
              :prop="element.prop" :min-width="element.minWidth || 150">
              <template slot-scope="childScope">
                <div @click="
                    !childScope.row.hasChildren &&
                      handleClick(childScope.row, element.prop)
                  ">
                  <span :style="linkStyle(childScope.row, element.prop)">{{
                    childScope.row[element.prop] || '--'
                  }}</span>
                </div>
              </template>
            </el-table-column>
          </template>
          <template slot-scope="{ row }">
            <span v-if="row.hasChildren">
              <span v-if="item.prop === 'repoNameEn'">
                <i style="margin:0 10px;" class="iconfont icon-24gf-folderOpen"></i>{{ row['repoNameEn'] || '--' }}
              </span>
              <span v-else>{{ row[item.prop] || '--' }}</span>
            </span>
            <span v-else>
              <span v-if="item.prop === 'repoNameEn'">
                <i style="margin:0 10px 0 0" class="iconfont icon-wenjian"></i>
                {{ row['branch'] || '--' }}
              </span>
              <span v-else>{{ row[item.prop] || '--' }}</span>
            </span>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <e-chart-dailog v-if="dialogVisible" :title="title" :option="chartOption" :chart-type="chartType"
      :dialog-visible.sync="dialogVisible"></e-chart-dailog>
  </div>
</template>

<script>
import { codeQualityDetail, totalTrendQuery } from './column'
import { trendLine, repoBaranch } from '@/majun/src/utils/echartConfig'
import dayjs from 'dayjs'
import { mapGetters } from 'pinia'
import {
  getQualityAnalysis,
  getQualityMeasure,
  getQualityTrend,
  getQualityRepoTrend
} from '@/majun/src/api/home'
import MyTable from '../../components/myTable.vue'
import { init } from 'echarts'
import Empty from '../../components/Empty.vue'
import EChartDailog from './EChartDailog.vue'
const pickerOptions = {
  shortcuts: [
    {
      text: '最近一周',
      onClick (picker) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
        picker.$emit('pick', [start, end])
      }
    },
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
      text: '最近半年',
      onClick (picker) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 180)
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
const defectLevel = {
  deadly: 0,
  serious: 1,
  general: 2,
  prompt: 3
}

export default {
  data () {
    return {
      radio: 'distribution',
      filterTime: '',
      analysisTime: dayjs().format('YYYY-MM-DD'),
      queryType: 'cmetrics',
      pickerOptions,
      codeQualityDetail,
      totalTrendQuery,
      qualityAnalysis: [],
      healthData: {
        codeSize: 0,
        metricInfoCount: 0,
        proCount: 0,
        deadly: 0,
        serious: 0,
        general: 0,
        prompt: 0,
        defectDensity: 0
      },
      repoBranch: '',
      totalTrend: null,
      totalisTrend: true,
      repoIsEmpty: true,
      repoBar: null,
      repoList: [],
      statusItem: {
        bg: require('../../assets/images/健康背景.png'),
        icon: require('../../assets/images/健康图标.png'),
        text: '健康'
      },
      dialogVisible: false,
      chartOption: '',

      totalTrendData: '',
      componetnData: '',
      chartType: ''
    }
  },
  components: { MyTable, Empty, EChartDailog },

  computed: { ...mapGetters(['getCommunity']) },
  mounted () {
    this.handleQueryTime()
    this.init()
  },
  methods: {
    async init () {
      this.getQualityTrend()
      this.changeChart(this.radio)
      this.getQualityMeasure()
      this.qualityAnalysis = await this.getQualityAnalysis()
    },
    async handleTime (value) {
      this.analysisTime = value
      this.qualityAnalysis = await this.getQualityAnalysis()
    },
    handleClick (row, level) {
      let { taskId, pid } = row
      this.$router.push({
        path: `/code/dailychecks/dailycheck/${pid}/${taskId}/detail`,
        query: {
          serverity: defectLevel[level]
        }
      })
    },
    handleTimeChange (value) {
      this.filterTime = [value[0], value[1]]
      this.changeChart(this.radio)
      this.getQualityTrend()
    },
    handleAmplificationEchart (title) {
      if (title === 't') {
        this.chartType = 'tline'
        this.title = '总体趋势'
        this.chartOption = this.totalTrendData
      }
      if (title === 'd') {
        this.title = '仓库问题分布'
        if (this.radio === 'trend') {
          this.chartType = 'line'
        } else {
          this.chartType = 'bar'
        }
        this.chartOption = this.componetnData
      }
      this.dialogVisible = true
    },

    async handleSpread (tree, treeNode, resolve) {
      let repoList = await this.getQualityAnalysis(tree.repoNameEn)
      resolve(repoList)
    },
    handleQueryTime () {
      if (!this.filterTime) {
        let date = dayjs().subtract(30, 'day')
        let startTime = date.format('YYYY-MM-DD')
        let endTime = dayjs().format('YYYY-MM-DD')
        this.filterTime = [startTime, endTime]
      }
    },
    coumputedDay () {
      let formatStartTime = dayjs(this.filterTime[0]).format('YYYY-MM-DD')
      let formatEndTime = dayjs(this.filterTime[1]).format('YYYY-MM-DD')
      let dayDiff = dayjs(formatEndTime).diff(dayjs(formatStartTime), 'day')
      let xAxis = []
      for (let i = 0; i < dayDiff + 1; i++) {
        xAxis.push(
          dayjs(formatStartTime)
            .add(i, 'day')
            .format('YYYY-MM-DD')
        )
      }
      return xAxis
    },

    async handleChange (value) {
      this.repoBranch = value
      this.changeChart(this.radio)
    },
    // 代码质量分析数据
    async getQualityAnalysis (repoName = '') {
      let data = {
        projectName: this.getCommunity[1],
        repoName,
        defectStatus: '0',
        startTime: this.analysisTime,
        endTime: this.analysisTime
      }
      try {
        let res = await getQualityAnalysis(data)
        let newResult = {}
        if (res && res.result) {
          let keyArr = Object.keys(res.result).filter(
            item => !item.includes('@')
          )
          newResult = keyArr.reduce((cur, next) => {
            cur[next] = {}
            const keys = Object.keys(res.result)
            keys.forEach(k => {
              const isIncludes =
                next.length > k.length ? next.includes(k) : k.includes(next)
              if (isIncludes) {
                if (res.result[k] instanceof Object) {
                  cur[next] = {
                    ...cur[next],
                    ...res.result[k]
                  }
                } else {
                  cur[next][k] = res.result[k]
                }
              }
            })
            return cur
          }, {})
          const repoList = this.getRepoList(newResult, repoName)
          return repoList
        } else {
          return []
        }
      } catch (error) {
        throw new Error(error.message)
      }
    },
    getRepoList (newResult, repoName) {
      let repoList = []
      const keys = Object.keys(newResult)
      keys.forEach(k => {
        const item = {
          taskId: newResult[k].task_id,
          pid: newResult[k].id,
          repoNameEn: newResult[k].repoNameEn,
          branch: !repoName ? '' : newResult[k].git_branch,
          deadly: newResult[k][0] || 0,
          serious: newResult[k][1] || 0,
          general: newResult[k][2] || 0,
          prompt: newResult[k][3] || 0,
          codeCmCount: newResult[k]['release-tools@cmetCount'],
          codeLine: newResult[k].code_line,
          ...newResult[k].metric_info
        }
        item.id = !repoName ? (newResult[k].id + item.repoNameEn) : (newResult[k].id + item.branch)
        item.hasChildren = !repoName ? true : ''
        repoList.push(item)
      })
      return repoList
    },
    // 健康度
    getQualityMeasure () {
      let data = {
        projectName: this.getCommunity[1],
        defectStatus: '0',
        startTime: dayjs().format('YYYY-MM-DD'),
        endTime: dayjs().format('YYYY-MM-DD')
      }
      getQualityMeasure(data)
        .then(res => {
          if (res && res.result) {
            this.healthData.codeSize = res.result.codeSize
            this.healthData.metricInfoCount = res.result.metricInfoCount
            this.healthData.proCount = res.result.proCount
            this.healthData.deadly = res.result.commCount[0]
            this.healthData.serious = res.result.commCount[1]
            this.healthData.general = res.result.commCount[2]
            this.healthData.prompt = res.result.commCount[3]
            this.healthData.defectDensity =
              (res.result.codeSize &&
                (res.result.proCount / res.result.codeSize).toFixed(2)) ||
              0
          }
          this.computedHealth()
        })
        .catch(error => {
          throw new Error(error.message)
        })
    },
    // 总体趋势图
    getQualityTrend () {
      let data = {
        projectName: this.getCommunity[1],
        startTime: this.filterTime[0],
        endTime: this.filterTime[1]
      }
      if (['0', '1', '2', '3'].includes(this.queryType)) {
        data.defectLevel = this.queryType
        data.defectStatus = '0'
      }
      getQualityTrend(data)
        .then(res => {
          if (res && res.result) {
            this.totalisTrend = true
            let xAxis = this.coumputedDay()
            let yData = []
            let yAxis = []
            const { kItem, kItemY } = this.getKItem(res, xAxis)
            yAxis.push(kItem)
            if (kItemY.data.length) {
              yData = ['问题数(个)', '代码总量']
              yAxis.push(kItemY)
            } else {
              yData =
                this.queryType === 'file_duplication_ratio' ||
                  this.queryType === 'code_duplication_ratio'
                  ? ['问题数 (%)']
                  : ['问题数 (个)']
            }
            this.$nextTick(() => {
              xAxis = xAxis.map(item => dayjs(item).format('YYYYMMDD'))
              this.initTotalTrend(xAxis, yAxis, yData)
            })
          } else {
            this.totalisTrend = false
            if (this.totalTrend) {
              this.totalTrend.dispose()
              this.totalTrend = null
            }
          }
        })
        .catch(err => {
          if (this.totalTrend) {
            this.totalTrend.dispose()
            this.totalTrend = null
          }
          throw new Error(err.message)
        })
    },
    getKItem (res, xAxis) {
      let kItem = { name: '问题总数', data: [], color: '#4971ff' }
      let kItemY = { name: '代码总量', data: [], color: '#fbb623' }
      xAxis.forEach(item => {
        if (this.queryType.includes('cmetrics')) {
          res.result[item]
            ? kItem.data.push(parseInt(res.result[item].issue_count))
            : kItem.data.push(0)
          if (this.queryType === 'cmetrics') {
            res.result[item]
              ? kItemY.data.push(res.result[item].code_line)
              : kItemY.data.push(0)
          }
        } else if (['0', '1', '2', '3'].includes(this.queryType)) {
          res.result[item]
            ? kItem.data.push(parseInt(res.result[item].total))
            : kItem.data.push(0)
        } else {
          res.result[item]
            ? kItem.data.push(
              parseInt(res.result[item].metric_info[this.queryType])
            )
            : kItem.data.push(0)
        }
      })
      return { kItem, kItemY }
    },
    // 组件问题问题分布
    async getQualityRepoTrend (startTime, endTime, option) {
      let data = {
        projectName: this.getCommunity[1],
        repoName: (option && option[0]) || '',
        branch: (option && option[1]) || '',
        defectStatus: '0',
        startTime,
        endTime
      }
      try {
        let { result } = await getQualityRepoTrend(data)
        if (result) {
          this.repoIsEmpty = true
          if (this.radio === 'distribution') {
            let repoList = []
            let cmertricCount = [] // 代码度量问题数
            let issueCount = []// 代码规范问题数
            let key = Object.keys(result)[0]
            result[key].forEach(item => {
              repoList.push(item.repoNameCn)
              cmertricCount.push(item.new_count)
              issueCount.push(item.issue_count)
            })
            this.$nextTick(() => {
              this.initRepoBar(
                repoList,
                issueCount,
                '',
                cmertricCount
              )
            })
          } else {
            this.handleRepoTrend(result)
          }
        } else {
          this.repoIsEmpty = false
          this.disposeEchart()
        }
      } catch (error) {
        this.disposeEchart()
        this.repoIsEmpty = false
        throw new Error(error.message)
      }
    },
    handleRepoTrend (result) {
      let xAxis = []
      let ySeries = []
      let repoMap = new Map()
      const keys = Object.keys(result)
      keys.forEach(k => {
        if (!repoMap.size) {
          result[k].forEach(ix => {
            repoMap.set(ix.repoNameCn, [ix.issue_count])
          })
        } else {
          result[k].forEach(item => {
            if (repoMap.has(item.repoNameCn)) {
              let data = repoMap.get(item.repoNameCn)
              data.push(item.issue_count)
            } else {
              let arr = new Array(xAxis.length)
              arr.fill(0)
              repoMap.set(item.repoNameCn, [...arr, item.issue_count])
            }
          })
          // 当天没有扫描的仓 数值为0
          for (let i of repoMap.keys()) {
            let isExit = result[k].find(item => item.repoNameCn === i)

            if (!isExit) {
              let data = repoMap.get(i)
              data.push(0)
            }
          }
        }
        xAxis.push(k)
      })
      for (let i of repoMap.keys()) {
        let item = {
          name: i,
          data: repoMap.get(i)
        }
        ySeries.push(item)
      }
      this.$nextTick(() => {
        this.initRepoBar(xAxis, ySeries, ['问题数 (个)'])
      })
    },
    // 组件问题趋势和分布图切换
    async changeChart (value) {
      this.radio = value
      let option = []
      let start, endTime
      if (this.radio === 'trend') {
        this.repoList = []
        start = this.filterTime[0]
        endTime = this.filterTime[1]
      } else {
        this.repoList = []
        start = endTime = dayjs().format('YYYY-MM-DD')
      }
      if (this.repoBranch) {
        option = this.repoBranch.split('@')
      }
      this.getQualityRepoTrend(start, endTime, option)
    },

    // 初始总体趋势折线图
    initTotalTrend (xAxis, yAxis, yData) {
      if (this.totalTrend) {
        this.totalTrend.dispose()
        this.totalTrend = null
      }
      const totalDom = document.querySelector('.total-trend')
      this.totalTrend = init(totalDom)
      this.totalTrendData = { xAxis, ySeries: yAxis, yData }
      const option = trendLine({ xData: xAxis, ySeries: yAxis, yData }, true, null, 10, true, false, { bottom: '8%' })
      this.totalTrend.setOption(option)
    },
    // 初始化仓库柱状图和折线图
    initRepoBar (xAxis, yAxis, yData = '', metricsData = '') {
      if (this.repoBar) {
        this.repoBar.dispose()
        this.repoBar = null
      }

      let totalDom = ''
      let option = ''
      if (this.radio === 'distribution') {
        totalDom = document.querySelector('.repo-distribution')
        this.componetnData = { xAxis, yAxis, metricsData }
        option = repoBaranch(xAxis, yAxis, metricsData)
      } else {
        totalDom = document.querySelector('.repo-trend')
        xAxis = xAxis.map(item => dayjs(item).format('YYYYMMDD'))
        this.componetnData = { xAxis, ySeries: yAxis, yData }
        option = trendLine({ xData: xAxis, ySeries: yAxis, yData }, false, null, 10, true, false, { bottom: '8%' })
      }
      this.repoBar = init(totalDom)
      this.repoBar.setOption(option)
    },

    disposeEchart () {
      if (this.repoBar) {
        this.repoBar.dispose()
        this.repoBar = null
      }
    },

    setCell ({ columnIndex }) {
      if (columnIndex >= 4) {
        return 'border-rnone'
      }
    },
    setHeader ({ rowIndex, columnIndex }) {
      if (rowIndex === 0 && columnIndex >= 5) {
        return 'border-dashed'
      }
      if (rowIndex === 1 && columnIndex >= 5) {
        return 'border-rnone'
      }
    },
    linkStyle (row, prop) {
      let { hasChildren } = row
      let propList = ['deadly', 'serious', 'general', 'prompt']
      if (!hasChildren && row[prop] && propList.includes(prop)) {
        return {
          color: '#409eff',
          cursor: 'pointer',
          textDecoration: 'underLine'
        }
      }
    },
    computedHealth () {
      if (this.healthData.proCount > 0) {
        this.statusItem = {
          bg: require('../../assets/images/严重背景.png'),
          icon: require('../../assets/images/严重图标.png'),
          text: '严重'
        }
      }
      if (
        this.healthData.proCount === 0 &&
        this.healthData.metricInfoCount > 0
      ) {
        this.statusItem = {
          bg: require('../../assets/images/警告背景.png'),
          icon: require('../../assets/images/警告图标.png'),
          text: '警告'
        }
      }
      if (
        this.healthData.proCount === 0 &&
        this.healthData.metricInfoCount === 0
      ) {
        this.statusItem = {
          bg: require('../../assets/images/健康背景.png'),
          icon: require('../../assets/images/健康图标.png'),
          text: '健康'
        }
      }
    }
  }
}
</script>
<style lang="less" scoped>
.detail {
  background-color: #f8f8f8;
  box-sizing: border-box;
  height: 100%;
  overflow: auto;
  min-width: 1600px;
  margin-top: 20px;

  .d-top {
    width: 100%;
    height: 200px;
    display: flex;
    > div {
      background: #fff;
      border-radius: 12px;
      padding: 15px;
    }
    .common {
      > div:first-child {
        font-size: 18px;
        font-weight: 400;
        color: #000000;
        line-height: 18px;
        margin-bottom: 30px;
      }
      .count {
        display: flex;
        justify-content: space-evenly;
        > div {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          span {
            &:first-child {
              font-size: 30px;
              font-family: Lato;
              font-weight: 600;
              color: #000000;
              line-height: 80px;
            }
            &:last-child {
              font-size: 14px;
              color: #97a5b5;
            }
          }
        }
      }
    }
    .d-health {
      width: 200px;
      h3 {
        font-size: 18px;
        font-weight: 500;
        color: #000;
        line-height: 18px;
      }
      > div {
        display: flex;
        justify-content: center;
        align-items: center;
        position: relative;
        > img:first-child {
          width: 168px;
          height: 120px;
          margin-top: 30px;
          border-radius: 15px;
        }
        .health-icon {
          position: absolute;
          top: 40px;
          left: 50%;
          z-index: 99;
          transform: translateX(-50%);
          display: flex;
          justify-content: center;
          align-items: center;
          flex-wrap: wrap;
          p {
            width: 100%;
            margin-top: 8px;
            text-align: center;
            color: #fff;
            font-size: 16px;
          }
          img {
            width: 50px;
            height: 50px;
          }
        }
      }
    }
    .d-code-ct {
      flex: 1;
      margin: 0 20px;
    }
    .d-rule-ct {
      flex: 2;
      margin-right: 20px;
      .d-rule-tl {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .icon-cl {
        position: relative;
        &::before {
          content: '';
          position: absolute;
          top: 2px;
          left: -16px;
          display: block;
          width: 13px;
          height: 13px;

          opacity: 0.1;
          border-radius: 50%;
        }
        &::after {
          content: '';
          position: absolute;
          top: 6px;
          left: -12px;
          display: block;
          width: 5px;
          height: 5px;

          border-radius: 50%;
        }
      }
      .icon-d {
        &::before {
          background: #f10022;
        }
        &::after {
          background: #f10022;
        }
      }
      .icon-s {
        &::before {
          background: #f17d00;
        }
        &::after {
          background: #f17d00;
        }
      }
      .icon-g {
        &::before {
          background: #f1c100;
        }
        &::after {
          background: #f1c100;
        }
      }
      .icon-t {
        &::before {
          background: #4971ff;
        }
        &::after {
          background: #4971ff;
        }
      }
    }
    .d-cmts-ct {
      flex: 1;
    }
  }
  .d-chart {
    background-color: #fff;
    border-radius: 12px;
    margin: 24px 0;
    /deep/.el-date-editor {
      width: 348px;
      .el-range-separator {
        padding: 0;
        color: #000000;
      }
      .el-icon-time {
        color: #4971ff;
      }
    }
    .d-chart-top {
      padding: 24px 15px;
      box-sizing: border-box;
      border-bottom: 1px solid #eee;
      display: flex;
      justify-content: space-between;
      align-items: center;
      span {
        font-size: 18px;
        font-family: Source Han Sans CN;
        font-weight: 500;
        color: #000000;
        line-height: 18px;
      }
    }
    .chart-wrap {
      padding: 24px 15px;
      box-sizing: border-box;
      display: flex;
      justify-content: space-between;
      align-items: center;
      > div {
        flex: 1;
        .lrt-top {
          display: flex;
          align-items: center;
          margin-bottom: 10px;
          > span.lrt-title {
            font-size: 16px;
            font-weight: 500;
            color: #000000;
            line-height: 20px;
            position: relative;
            padding-left: 10px;
            &::before {
              content: '';
              display: block;
              top: 0;
              left: 0;
              position: absolute;
              width: 4px;
              height: 18px;
              background: #4971ff;
              border-radius: 2px;
            }
          }
          > div {
            flex: 1;
            text-align: right;
            margin: 0 15px;
          }
          img {
            width: 32px;
            height: 32px;
            margin-right: 45px;
            border: 1px dashed #888;
          }
        }
        .total-trend {
          height: 348px;
        }
      }
      .left {
        padding-right: 20px;
        box-sizing: border-box;
      }
      .right {
        padding-left: 20px;
        box-sizing: border-box;
        .repo-trend {
          height: 348px;
        }
        .repo-distribution {
          height: 348px;
        }
      }
    }
  }
  .d-table {
    padding: 24px 15px;
    box-sizing: border-box;
    border-radius: 12px;
    background-color: #fff;
    > div:first-child {
      margin-bottom: 15px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      span {
        font-size: 18px;
        font-family: Source Han Sans CN;
        font-weight: 500;
        color: #000000;
        line-height: 18px;
      }
      .el-date-editor {
        /deep/ .el-icon-time {
          color: #4971ff;
        }
      }
    }
    .el-table {
      border-radius: 12px;
      /deep/ .border-rnone {
        border-right: none;
      }
      /deep/ .border-dashed {
        border-bottom: 1px dashed #eee;
      }
      /deep/ .icon-24gf-folderOpen {
        color: #333662;
      }
      /deep/ .icon-wenjian {
        color: #5076ff;
      }
    }
  }
}
</style>
