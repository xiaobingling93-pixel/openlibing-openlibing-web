<template>
  <div :id="'echart' + chartId" style="height: 100%">
    <div class="centerBox">
      <Empty />
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount, markRaw, computed } from 'vue'
import { init } from 'echarts'
import { options, lineAreaStyle, getRich } from '../common'
import Empty from "@/sca/src/components/Empty.vue";

/* props */
const props = defineProps({
  dataList: { type: [Object, Array], default: null },
  chartId: { type: String, default: 'chart' },
  chartType: { type: String, default: '' },
  height: { type: String, default: '100%' },
  width: { type: String, default: '100%' },
  props: { type: Object, default: () => ({}) }
})

/* emit */
const emit = defineEmits(['echartsClick'])

/* 响应式 */
let chart = ref(null)

const yAxisName = {
  vulnerabilityCounts: '漏洞数：个',
  vulnerabilityComponents: '组件数：个',
  vulnerabilityTrends: '漏洞数：个'
}

/* 方法 */
const handleResize = () => chart.value?.resize()

const createDom = id => {
  const div = document.createElement('div')
  div.id = id
  div.style.height = props.height
  div.style.width = props.width
  document.querySelector(`#echart${props.chartId}`).appendChild(div)
}

const formatTime = ts => {
  const d = new Date(ts)
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()} `
}

const formatBar = () => {
  const xData = Object.keys(props.dataList)
  const data = xData.map(k => props.dataList[k])
  const seriesItem = options.bar.seriesItem
  const opt = {
    ...options.bar,
    series: [{ ...seriesItem, data }],
    xAxis: { ...options.bar.xAxis, data: xData }
  }
  opt.xAxis.axisLabel.rich = getRich(xData.length, props.chartId === 'license' ? 92 : 42)
  opt.xAxis.axisLabel.formatter = params => {
    const idx = xData.findIndex(i => i === params)
    return `{a${idx}|${params}}`
  }
  opt.yAxis.name = yAxisName[props.chartId]
  return opt
}

const formatLine = () => {
  let series = [], xData = [], legendData = []
  if (props.dataList?.length) {
    xData = props.dataList.map(it => it.timestamp)
    legendData = Object.keys(props.props)
    legendData.forEach((key, idx) => {
      const data = xData.map(ts => {
        const hit = props.dataList.find(it => it.timestamp === ts)
        return hit?.[props.props[key]] ?? 0
      })
      series.push({
        name: key,
        type: 'line',
        symbol: 'circle',
        symbolSize: 8,
        areaStyle: { normal: { color: lineAreaStyle(idx) } },
        data
      })
    })
  }
  return {
    ...options.line,
    series,
    legend: { ...options.line.legend, data: legendData },
    xAxis: { ...options.line.xAxis, data: xData.map(d => formatTime(d)) },
    yAxis: { ...options.line.yAxis, name: yAxisName[props.chartId] }
  }
}

const formatDataList = data => {
  const keys = Object.keys(data)
  if (keys.length <= 10) return data
  const sorted = keys.sort((a, b) => data[b] - data[a])
  const obj = {}
  let total = 0
  sorted.forEach((k, i) => {
    if (i < 10) obj[k] = data[k]
    else total += data[k]
  })
  obj['其他'] = total
  return obj
}

const formatPie = () => {
  const dataList = formatDataList(props.dataList)
  const legendData = Object.keys(dataList)
  const data = legendData.map(name => ({ name, value: dataList[name] }))
  return {
    ...options.pie,
    series: [{ ...options.pie.seriesItem, data }]
  }
}

const formatGraph = () => {
  const { nodes = [], edges = [] } = props.dataList
  return {
    tooltip: {
      formatter: param => {
        if (param.dataType === 'edge') {
          const src = nodes.find(n => n.id === param.data.source)
          const tgt = nodes.find(n => n.id === param.data.target)
          return `<div style="max-width:250px;word-break:break-all;white-space:pre-wrap">${src?.label || ''}<br/>→<br/>${tgt?.label || ''}</div>`
        }
        return param.name
      }
    },
    animationDurationUpdate: 1500,
    animationEasingUpdate: 'quinticInOut',
    series: [{
      type: 'graph',
      layout: 'none',
      data: nodes.map(node => ({
        x: node.x,
        y: node.y,
        id: node.id,
        name: node.label,
        symbolSize: node.size,
        value: { nodeType: node.nodeType, elementId: node.elementId },
        itemStyle: { color: node.color },
        label: { show: node.nodeType !== 'transitiveDep', position: 'right' }
      })),
      edges: edges.map(e => ({ source: e.sourceID, target: e.targetID })),
      emphasis: { focus: 'adjacency', label: { position: 'right', show: false } },
      roam: true,
      lineStyle: { width: 1, curveness: 0.3 }
    }]
  }
}

const initEchart = () => {
  let opt = {}
  if (props.chartType === 'bar') opt = formatBar()
  else if (props.chartType === 'line') opt = formatLine()
  else if (props.chartType === 'pie') opt = formatPie()
  else if (props.chartType === 'graph') opt = formatGraph()
  chart.value.setOption(opt)
  chart.value.off('click')
  chart.value.on('click', params => {
    if (params.name) emit('echartsClick', params.name, params)
  })
}

/* 监听 */
watch(
  () => props.dataList,
  newVal => {
    if (!newVal) {
      chart.value?.dispose()
      return
    }
    if (!document.querySelector(`#echart${props.chartId}`)) createDom(props.chartId)
    chart.value?.dispose()
    chart.value = markRaw(init(document.querySelector(`#echart${props.chartId}`)))
    initEchart()
  },
  { deep: true }
)

/* 生命周期 */
onMounted(() => {
  chart.value = markRaw(init(document.querySelector(`#echart${props.chartId}`)))
  initEchart()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  chart.value?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.centerBox {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
}
</style>
