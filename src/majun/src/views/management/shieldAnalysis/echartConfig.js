import { formatTime } from '@/majun/src/filters/filters'
const pinOption = {
  title: {
    text: ''
  },
  legend: {
    orient: 'horizontal',
    bottom: '20',
    icon: 'circle',
    itemWidth: 8, // 设置图例图形的宽
    itemHeight: 8,
    itemGap: 20
  },
  tooltip: { trigger: 'item', formatter: '{b} : {c} ({d}%) ' },
  series: [
    {
      type: 'pie',
      center: ['50%', '40%'],
      radius: ['18%', '60%'],
      data: [],
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }
  ],
  graphic: [
    {
      type: 'image',
      style: {
        image: require('@/majun/src/assets/images/屏蔽-keyhole-块.png'), // 你的图片地址
        width: 20,
        height: 25,
        color: '#fff'
      },
      left: 'center',
      top: '37%'
    }
  ],
  label: {
    formatter: '{b} {d}%'
  }
}
const columnOption = {
  grid: {
    left: '60px',
    right: '4%',
    bottom: '20%',
    top: 50
  },
  color: ['#A9BAF0'],
  title: {},
  xAxis: {
    axisLabel: {
      interval: 0,
      rotate: 20,
      formatter: value => {
        if (value.length > 10) {
          return `${value.slice(0, 10)}...`
        }
        return value
      }
    },
    type: 'category',
    data: []
  },
  tooltip: { trigger: 'item', formatter: '{b}' },
  yAxis: {
    axisLine: {
      show: true
    },
    name: '屏蔽数量',
    type: 'value',
    minInterval: 1,
    splitLine: {
      show: true,
      lineStyle: {
        type: 'dashed'
      }
    }
  },
  series: [
    {
      data: [],
      type: 'bar',
      barWidth: '20',
      smooth: true,
      label: {
        normal: {
          show: true,
          position: 'top',
          formatter: a => {
            return formatTime(a.data)
          }
        }
      },
      itemStyle: {}
    }
  ]
}
export { pinOption, columnOption }
