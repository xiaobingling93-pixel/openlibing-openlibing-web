import { formatTime } from '@/majun/src/filters/filters'
const colums = [
  {
    prop: 'title',
    label: 'issueTrack.issueTitle',
    width: '200'
  },
  {
    prop: 'problemType',
    label: 'issueTrack.feedbackType',
    width: '150'
  },
  {
    prop: 'createrName',
    label: 'issueTrack.exhibitor',
    width: '150'
  },
  {
    prop: 'enteredOersonName',
    label: 'issueTrack.dataEntryClerk',
    width: '150'
  },
  {
    prop: 'manager',
    label: 'issueTrack.manager',
    width: '150'
  },
  {
    prop: 'serviceModule',
    label: 'issueTrack.module',
    width: '150'
  },
  {
    prop: 'createDate',
    label: 'issueTrack.createTime',
    time: true,
    width: '180'
  },
  {
    prop: 'expectDate',
    label: 'issueTrack.expectDate',
    time: true,
    width: '180'
  },
  {
    prop: 'waitVerifyTime',
    label: 'issueTrack.waitVerifyTime',
    time: true,
    width: '150'
  },
  {
    label: 'issueTrack.currentStatus',
    width: '100',
    prop: 'status'
  },
  {
    width: '150',
    label: 'issueTrack.currentProcess',
    prop: 'progress'
  },
  {
    label: 'issueTrack.handler',
    width: '150',
    prop: 'header'
  }
]
const devColums = [
  {
    prop: 'title',
    width: '200',
    label: 'issueTrack.issueTitle'
  },
  {
    prop: 'problemType',
    width: '150',
    label: 'issueTrack.feedbackType'
  },
  {
    prop: 'createrName',
    width: '150',
    label: 'issueTrack.exhibitor'
  },
  {
    label: 'issueTrack.dataEntryClerk',
    width: '150',
    prop: 'enteredOersonName'
  },
  {
    label: 'issueTrack.module',
    width: '150',
    prop: 'serviceModule'
  },
  {
    prop: 'createDate',
    time: true,
    width: '180',
    label: 'issueTrack.createTime'
  },
  {
    prop: 'expectDate',
    time: true,
    width: '180',
    label: 'issueTrack.expectDate'
  },
  {
    prop: 'endDate',
    width: '150',
    label: 'issueTrack.endTime',
    time: true
  },
  {
    prop: 'status',
    label: 'issueTrack.currentStatus',
    width: '100'
  },
  {
    prop: 'progress',
    width: '100',
    label: 'issueTrack.currentProcess'
  }
]
const delColums = [
  {
    label: 'issueTrack.issueTitle',
    prop: 'title',
    width: '200'
  },
  {
    label: 'issueTrack.feedbackType',
    prop: 'problemType',
    width: '150'
  },
  {
    label: 'issueTrack.exhibitor',
    prop: 'createrName',
    width: '150'
  },
  {
    label: 'issueTrack.dataEntryClerk',
    prop: 'enteredOersonName',
    width: '150'
  },
  {
    label: 'issueTrack.manager',
    prop: 'manager',
    width: '150'
  },
  {
    label: 'issueTrack.module',
    prop: 'serviceModule',
    width: '150'
  },
  {
    label: 'issueTrack.createTime',
    prop: 'createDate',
    time: true,
    width: '180'
  },
  {
    label: 'issueTrack.invalidCreateTime',
    prop: 'invalidCreateTime',
    time: true,
    width: '180'
  }
]

const issueModules = {
  tooltip: {
    trigger: 'item',
    formatter: '{b} : {c} ({d}%) '
  },
  title: {},
  legend: {
    orient: 'vertical',
    right: '3%',
    icon: 'circle',
    top: 'center'
  },
  color: [
    '#0066FF',
    '#54C79A',
    '#25CBF7',
    '#009CFF',
    '#96CFFF',
    '#636DD8',
    '#6EA0E4',
    '#D7A6DA',
    '#70B5CA',
    '#C3C5DE'
  ],
  series: [
    {
      center: ['45%', '50%'],
      name: '模块反馈分布',
      type: 'pie',
      radius: ['20%', '50%'],
      avoidLabelOverlap: false,
      emphasis: {
        label: {
          fontSize: '14',
          fontWeight: 'normal'
        }
      },
      label: {
        width: 150,
        show: true,
        formatter: '{b}：{d}%',
        position: 'outside',
        overflow: 'break'
      },
      labelLine: {
        normal: {
          lineStyle: {
            width: 1
          }
        },
        show: true
      },
      itemStyle: {
        borderColor: '#fff',
        borderRadius: 4,
        borderWidth: 2
      },
      data: []
    }
  ]
}
const issueDemand = {
  color: ['#3576F6'],
  title: {},
  grid: {
    left: 30,
    right: 30,
    bottom: 20,
    top: 40,
    containLabel: true
  },
  xAxis: [{
    type: 'category',
    data: [],
    axisTick: {
      alignWithLabel: true,
      show: false
    },
    axisLine: {
      lineStyle: {
        color: '#F1F1F5',
        width: 2
      },
      show: true
    },
    axisLabel: {
      color: '#333333',
      fontSize: 12
    }
  }],
  yAxis: {
    name: '问题数',
    nameTextStyle: {
      fontSize: 14,
      color: '#666',
      padding: [0, 0, 0, -30]
    },
    axisLabel: {
      color: '#333333',
      fontSize: 12
    },
    offset: 10,
    axisLine: {
      show: true,
      lineStyle: {
        width: 2,
        color: '#F1F1F5'
      }
    },
    splitLine: {
      lineStyle: {
        color: '#F1F5F6',
        type: 'dashed',
        width: 2
      }
    },
    min: 0,
    type: 'value'
  },
  series: [
    {
      name: '总计',
      type: 'bar',
      barWidth: '32',
      data: [],
      showBackground: true,
      label: {
        normal: {
          position: 'top',
          show: true,
          color: '#999999',
          formatter: a => {
            return formatTime(a.data)
          }
        }
      },
      backgroundStyle: {
        color: '#F1F4F6'
      }
    }
  ]
}

export { colums, devColums, issueModules, issueDemand, delColums }
