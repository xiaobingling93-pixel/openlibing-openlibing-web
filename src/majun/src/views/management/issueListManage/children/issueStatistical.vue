<template>
  <div class="statustical">
    <div class="chart">
      <div class="title">
        <span>需求反馈统计</span>
        <div class="tip">单位：个</div>
      </div>
      <div class="bar-chart"></div>
    </div>
    <div class="chart">
      <div class="title">
        <span>模块反馈分布</span>
      </div>
      <div class="pie-chart"></div>
    </div>
    <div class="chart">
      <div class="title">
        <span>服务单评价分析</span>
      </div>
      <div class="service-pie-chart"></div>
    </div>
  </div>
</template>

<script>
import { issueModules, issueDemand } from './column'
import { init } from 'echarts'
import { getModuleStatistics } from '@/majun/src/api/home'
const modules = [
  {
    value: '0',
    name: '代码'
  },
  {
    value: '0',
    name: 'CICD'
  },
  {
    value: '0',
    name: '测试'
  },
  {
    value: '0',
    name: '制品'
  },
  {
    value: '0',
    name: '发布部署'
  },
  {
    value: '0',
    name: '社区度量'
  },
  {
    value: '0',
    name: '运维运营'
  },
  {
    value: '0',
    name: '检测中心'
  },
  {
    value: '0',
    name: '后台配置'
  },
  {
    value: '0',
    name: '其他'
  }
]
const level = [
  {
    num: '5',
    value: '0',
    name: '非常满意'
  },
  {
    num: '4',
    value: '0',
    name: '满意'
  },
  {
    num: '3',
    value: '0',
    name: '一般'
  },
  {
    num: '2',
    value: '0',
    name: '不满意'
  },
  {
    num: '1',
    value: '0',
    name: '非常不满意'
  }
]
export default {
  data () {
    return {
      pieInstance: null,
      servicePieInstance: null,
      barInstance: null,
      issueModulesChart: JSON.parse(JSON.stringify(issueModules)),
      issueLevelsChart: JSON.parse(JSON.stringify(issueModules)),
      issueDemandChart: JSON.parse(JSON.stringify(issueDemand)),
      module: modules,
      level: level
    }
  },

  components: {},

  computed: {},

  mounted () {
    this.getModuleStatistics()
    window.addEventListener('resize', this.resizeEchart)
  },

  methods: {
    initPieECharts (option) {
      if (this.pieInstance) {
        this.pieInstance.dispose()
        this.pieInstance = null
      }
      const eChartContainer = document.querySelector('.pie-chart')
      this.pieInstance = init(eChartContainer)
      this.pieInstance.setOption(option)
    },
    initBarECharts (option) {
      if (this.barInstance) {
        this.barInstance.dispose()
        this.barInstance = null
      }
      const eChartContainer = document.querySelector('.bar-chart')
      this.barInstance = init(eChartContainer)
      this.barInstance.setOption(option)
    },
    initServicePieChart (option) {
      if (this.servicePieInstance) {
        this.servicePieInstance.dispose()
        this.servicePieInstance = null
      }
      const eChartContainer = document.querySelector('.service-pie-chart')
      this.servicePieInstance = init(eChartContainer)
      this.servicePieInstance.setOption(option)
    },
    async getModuleStatistics () {
      getModuleStatistics()
        .then(res => {
          let { result } = res
          this.issueModulesChart.series[0].data = this.module
          this.issueLevelsChart.series[0].data = this.level
          const SMkeys = Object.keys(result['serviceModules'])
          SMkeys.forEach(k => {
            this.issueModulesChart.series[0].data.forEach(item => {
              if (item.name === k) {
                item.value = result['serviceModules'][k]
              }
            })
          })
          const PTkeys = Object.keys(result['problemTypes'])
          PTkeys.forEach(k => {
            this.issueDemandChart.series[0].data.push(
              result['problemTypes'][k]
            )
            this.issueDemandChart.xAxis[0].data.push(k)
          })
          const SLkeys = Object.keys(result['serviceLevels'])
          SLkeys.forEach(k => {
            this.issueLevelsChart.series[0].data.forEach(item => {
              if (item.num === k) {
                item.value = result['serviceLevels'][k]
              }
            })
          })
          this.$nextTick(() => {
            this.initPieECharts(this.issueModulesChart)
            this.initBarECharts(this.issueDemandChart)
            this.initServicePieChart(this.issueLevelsChart)
          })
        })
        .catch(error => {
          throw new Error(error.message)
        })
    },
    resizeEchart () {
      this.pieInstance && this.pieInstance.resize()
      this.barInstance && this.barInstance.resize()
      this.servicePieInstance && this.servicePieInstance.resize()
    },
    disposeEcharts () {
      if (this.pieInstance) {
        this.pieInstance.dispose()
        this.pieInstance = null
      }
      if (this.barInstance) {
        this.barInstance.dispose()
        this.barInstance = null
      }
      if (this.servicePieInstance) {
        this.servicePieInstance.dispose()
        this.servicePieInstance = null
      }
    }
  },
  beforeDestroy () {
    this.disposeEcharts()
    window.removeEventListener('resize', this.resizeEchart)
  }
}
</script>
<style lang="less" scoped>
.statustical {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: space-between;
  .left-chart {
    width: calc(50% - 10px);
    background: #fff;
    border-radius: 4px;
    box-sizing: border-box;
    .bar-chart {
      width: 100%;
      height: 330px;
      overflow-x: auto;
      overflow-y: hidden;
    }
  }
  .chart {
    width: calc(33% - 10px);
    background: #fff;
    border-radius: 4px;
    box-sizing: border-box;
    .bar-chart,
    .service-pie-chart,
    .pie-chart{
      width: 100%;
      height: 330px;
      overflow-x: auto;
      overflow-y: hidden;
    }
  }
  .right-chart {
    width: calc(50% - 10px);
    background: #fff;
    border-radius: 4px;
    box-sizing: border-box;
    .pie-chart {
      width: 100%;
      height: 330px;
      overflow-x: auto;
      overflow-y: hidden;
    }
  }
  .title{
    height: 48px;
    padding: 0 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 2px solid #F1F1F5;
    span{
      font-size: 14px;
      font-weight: bold;
      color: #000000;
    }
    .tip{
      background: #FFFFFF;
      border: 1px solid #DCDCDC;
      border-radius: 11px;
      color: #666666;
      font-size: 12px;
      padding: 5px 10px 2px 10px;
    }
  }
}
</style>
