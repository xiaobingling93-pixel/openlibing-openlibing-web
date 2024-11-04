import { formatTime } from '@/majun/src/filters/filters'
const pinOption = {
  color: [
    '#54C79A',
    '#25CBF7',
    '#96CFFF',
    '#0066FF',
    '#D7A6DA'
  ],
  tooltip: {
    trigger: 'item',
    formatter: '{b} : {c} ({d}%) '
  },
  title: {},
  legend: {
    orient: 'vertical',
    right: '6%',
    icon: 'circle',
    top: 'center'
  },
  series: [
    {
      type: 'pie',
      center: ['40%', '53%'],
      radius: ['33%', '65%'],
      data: [
        { value: 0, name: 5 },
        { value: 0, name: 4 },
        { value: 0, name: 3 },
        { value: 0, name: 2 },
        { value: 0, name: 1 }
      ],
      label: {
        show: true,
        position: 'outside',
        formatter: '{b}：{d}%',
        width: 150,
        overflow: 'break'
      },
      emphasis: {
        label: {
          show: false,
          fontSize: '16',
          fontWeight: 'normal'
        }
      },
      itemStyle: {
        borderRadius: 4,
        borderColor: '#fff',
        borderWidth: 2
      },
      labelLine: {
        show: true,
        normal: {
          length: 20,
          length2: 30,
          lineStyle: {
            width: 1
          }
        }
      }
    }
  ],
  label: {
    formatter: '{d}%'
  }
}
const categoryOption = {
  color: ['#3576F6'],
  title: {},
  grid: {
    left: 30,
    right: 30,
    bottom: 20,
    top: 40,
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: [],
    axisTick: {
      alignWithLabel: true,
      show: false
    },
    axisLabel: {
      fontSize: 12,
      color: '#333333'
    },
    axisLine: {
      lineStyle: {
        color: '#F1F1F5',
        width: 2
      },
      show: true
    }
  },
  yAxis: {
    name: '',
    offset: 10,
    axisLine: {
      show: true,
      lineStyle: {
        color: '#F1F1F5',
        width: 2
      }
    },
    axisLabel: {
      color: '#333333',
      fontSize: 12
    },
    min: 0,
    splitLine: {
      show: true,
      lineStyle: {
        type: 'dashed',
        color: '#F1F5F6',
        width: 2
      }
    },
    type: 'value'
  },
  series: [
    {
      data: [],
      type: 'bar',
      barWidth: '32',
      smooth: true,
      showBackground: true,
      backgroundStyle: {
        color: '#F1F4F6'
      },
      label: {
        normal: {
          show: true,
          position: 'top',
          color: '#999999',
          formatter: a => {
            return formatTime(a.data)
          }
        }
      }
    }
  ]
}

export { pinOption, categoryOption }
