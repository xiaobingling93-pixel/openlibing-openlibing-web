<template>
  <div class="e-chat-dailog">
    <el-dialog
      :title="title"
      :visible.sync="dialogVisible"
      width="70%"
      @close="handleClose"
    >
      <div class="chart"></div>
    </el-dialog>
  </div>
</template>

<script>
import { trendLine, repoBaranch } from '@/majun/src/utils/echartConfig'
import { init } from 'echarts'
export default {
  props: {
    title: String,
    dialogVisible: {
      type: Boolean,
      default: false
    },
    option: {
      type: Object,
      default: () => {
        return {
          xData: [],
          ySeries: {
            name: '',
            data: []
          },
          yData: [],
          metricsData: []
        }
      }
    },
    chartType: String
  },
  data () {
    return {
      totalTrend: null
    }
  },

  components: {},

  computed: {},

  mounted () {
    this.$nextTick(() => {
      this.initTotalTrend()
    })
  },
  beforeDestroy () {
    if (this.totalTrend) {
      this.totalTrend.dispose()
      this.totalTrend = null
    }
  },

  methods: {
    // 初始总体趋势折线图
    initTotalTrend () {
      let { xAxis, ySeries, yAxis, yData, metricsData } = this.option
      if (this.totalTrend) {
        this.totalTrend.dispose()
        this.totalTrend = null
      }
      const totalDom = document.querySelector('.chart')
      this.totalTrend = init(totalDom)
      let options = ''
      if (this.chartType === 'bar') {
        options = repoBaranch(xAxis, yAxis, metricsData)
      }
      if (this.chartType === 'line') {
        options = trendLine({ xData: xAxis, ySeries, yData }, false,null, 20)
      }
      if (this.chartType === 'tline') {
        options = trendLine({ xData: xAxis, ySeries, yData }, true,null, 20)
      }
      this.totalTrend.setOption(options)
    },
    handleClose () {
      this.$emit('update:dialogVisible', false)
    }
  }
}
</script>
<style lang="less" scoped>
.chart {
  height: 500px;
  overflow-x: auto;
}
</style>
