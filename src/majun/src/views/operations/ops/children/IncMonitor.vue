<template>
  <div class="inc-monitor">
    <div class="e-container">
      <div class="e-title-wrap">
        <div class="e-title">
          <span style="color:#4971FF;">{{titleKey}}</span>
          <span>PR回写状态统计</span>
        </div>
      </div>
      <div class="e-pie e-height"></div>
    </div>
    <div class="e-container">
      <div class="e-title-wrap">
        <div class="e-title">
          <span style="color:#4971FF;">{{titleKey}}</span>
          <span>PR回写详情</span>
        </div>
        <div @click="handleMagnify">
          <img src="@/majun/src/assets/images/全屏.png" alt />
        </div>
      </div>
      <div class="e-line e-height"></div>
    </div>
    <div>
      <el-dialog :title="titleKey+'PR回写详情'" :visible.sync="dialogVisible" width="60%" :before-close="handleClose">
        <div class="e-full-line" style="height:350px"></div>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import { incMonitor } from '@/majun/src/api/monthlyReport'
import { pieChart, trendLine } from '@/majun/src/utils/echartConfig'
import { generateChartOption } from '../opsConfig'
import { init } from 'echarts'
import dayjs from 'dayjs'
export default {
  data () {
    return {
      resultDetail: '',
      ePie: null,
      eline: null,
      fullELine: null,
      titleKey: '领域下',
      dialogVisible: false,
      eChartdata: {}
    }
  },

  components: {},

  computed: {},

  mounted () {
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy () {
    window.removeEventListener('resize', this.handleResize)
  },
  methods: {
    handleTitle (params) {
      let { domain, projectName, repoName } = params
      repoName
        ? (this.titleKey = `${repoName}仓库`)
        : projectName
          ? (this.titleKey = `${projectName}社区下各仓库`)
          : domain
            ? (this.titleKey = `${domain}领域下各社区`)
            : (this.titleKey = '领域下')
    },
    handleMagnify () {
      this.dialogVisible = true
      this.$nextTick(() => {
        if (this.fullELine) {
          this.fullELine.dispose()
          this.fullELine = null
        }
        const domNode = document.querySelector('.e-full-line')
        this.fullELine = init(domNode)
        let { xData, ySeries } = this.eChartdata
        const option = generateChartOption(xData, ySeries, ['#41cf79', '#f06178'])
        this.fullELine.setOption(option)
      })
    },
    handleClose () {
      this.dialogVisible = false
    },
    drawPieChart (data) {
      if (this.ePie) {
        this.ePie.dispose()
        this.ePie = null
      }
      const domNode = document.querySelector('.e-pie')
      this.ePie = init(domNode)
      const option = pieChart(data, '单位:个', true, ['#41cf79', '#f06178'])
      this.ePie.setOption(option)
    },
    handleResize () {
      this.ePie && this.ePie.resize()
      this.eline && this.eline.resize()
      this.fullELine && this.fullELine.resize()
    },
    drawLineChart (x, y, ySeries) {
      if (this.eline) {
        this.eline.dispose()
        this.eline = null
      }
      const domNode = document.querySelector('.e-line')
      this.eline = init(domNode)
      let optionConfig = { xData: x, yData: y, ySeries }
      const option = trendLine(optionConfig, false, ['#41cf79', '#f06178'], 10, true, true, { right: '5%' }, true)
      this.eline.setOption(option)
    },
    async getIncMonitorDetail (params) {
      try {
        this.handleTitle(params)
        let { result } = await incMonitor(params)
        const map = { true: '成功', false: '失败' }
        if (result) {
          this.resultDetail = result
          let { backReport, incTaskMap } = result
          const data = []
          const xData = []
          const seriesFasle = []
          const seriesTrue = []
          const keys = Object.keys(map)
          keys.forEach(k => {
            data.push({ value: backReport[k] || 0, name: map[k] })
          })
          let timeLen = dayjs(params.endTime).diff(dayjs(params.startTime), 'days')
          for (let i = 0; i < timeLen; i++) {
            let time = dayjs(params.startTime).add(i, 'day').format('YYYY-MM-DD')
            xData.push(time)
            if (incTaskMap['false']) {
              let targetItem = incTaskMap['false'].find((item) => item.date === time)
              targetItem ? seriesFasle.push(targetItem.total) : seriesFasle.push(0)
            } else {
              seriesFasle.push(0)
            }
            if (incTaskMap['true']) {
              let targetItem = incTaskMap['true'].find((item) => item.date === time)
              targetItem ? seriesTrue.push(targetItem.total) : seriesTrue.push(0)
            } else {
              seriesTrue.push(0)
            }
          }
          let ySeries = [
            { name: '成功', data: seriesTrue },
            { name: '失败', data: seriesFasle }
          ]
          this.eChartdata = { xData, ySeries }
          this.drawLineChart(xData, ['(个)'], ySeries)
          this.drawPieChart(data)
        }
      } catch (error) {
        throw new Error(error)
      }
    }
  }
}
</script>
<style lang='less' scoped>
.inc-monitor {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border: 1px solid rgb(235, 235, 235);
  border-radius: 12px;
  .e-height {
    height: 350px;
    width: 100%;
  }
  .e-container {
    width: 49%;
    border: 1px solid rgb(235, 235, 235);
    border-radius: 12px;
    padding: 16px;
    box-sizing: border-box;
    .e-title-wrap {
      display: flex;
      justify-content: space-between;
      align-items: center;
      img {
        width: 30px;
        height: 30px;
      }
    }
    .e-title {
      font-size: 16px;
      font-weight: bold;
    }
  }
  .vertical-center {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}
</style>
