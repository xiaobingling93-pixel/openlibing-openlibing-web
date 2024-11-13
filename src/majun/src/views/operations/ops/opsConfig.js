import dayjs from 'dayjs'
// 导出excel 配置,写死的。0.0。
const header1 = ['领域', '社区', '编码规范', '', '', '', '开源合规', '', '', '', '防投毒', '', '']
const header2 = [
  '',
  '',
  '编码规范门禁仓库数(个)',
  '版本级代码检查扫描仓库数(个)',
  '版本级已解决问题数',
  '版本级未解决问题数',
  '开源引用门禁仓库数(个)',
  '版本级开源引用扫描仓库数(个)',
  '版本级开源引用已解决问题数',
  '版本级开源引用未解决问题数',
  '防投毒门禁仓库数(个)',
  '版本级防投毒扫描仓库数(个)',
  '版本级防投毒已解决问题数',
  '版本级防投毒未解决问题数'

]
const herderEn = ['domain', 'projectName', 'inc', 'full', 'fullSolveCount', 'fullIssueCount', 'scaInc', 'scaFull', 'scaSFullSolveCount', 'scaFullIssueCount', 'prPoisonRepoCount', 'poisonRepoCount', 'poisonSolveCount', 'poisonIssueCount']
const merges = [
  // 社区
  {
    s: {
      c: 0,
      r: 0
    },
    e: {
      c: 0,
      r: 1
    }
  },
  // 仓库
  {
    s: {
      c: 1,
      r: 0
    },
    e: {
      c: 1,
      r: 1
    }
  },
  // 编码规范
  {
    s: {
      c: 2,
      r: 0
    },
    e: {
      c: 5,
      r: 0
    }
  },
  // 开源合规
  {
    s: {
      c: 6,
      r: 0
    },
    e: {
      c: 9,
      r: 0
    }
  },
  {
    s: {
      c: 10,
      r: 0
    },
    e: {
      c: 13,
      r: 0
    }
  }

]
const excelOptions = {
  header1,
  header2,
  herderEn,
  merges
}
// 查询时间设置
const timeOptions = [
  {
    label: '本周',
    value: 'thisWeek'
  },

  {
    label: '本月',
    value: 'thisMonth'
  },
  {
    label: '今年',
    value: 'thisYear'
  },

  {
    label: '上周',
    value: 'lastWeek'
  },
  {
    label: '上月',
    value: 'lastMonth'
  },
  {
    label: '去年',
    value: 'lastYear'
  },

  {
    label: '最近一个月',
    value: 'lastOneMonth'
  },
  {
    label: '最近三个月',
    value: 'lastThreeMonth'
  },
  {
    label: '最近半年',
    value: 'lastSixMonth'
  }
]

const ruleTable = [
  {
    label: '日期',
    prop: 'createDate',
    fixed: 'left',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
    minWidth: '180'
  },
  { label: 'Java', prop: 'Java', fixed: 'left', change: 'JavaChangeCount' },
  {
    label: 'Python',
    prop: 'Python',
    fixed: 'left',
    change: 'PythonChangeCount'
  },
  { label: 'Go', prop: 'Go', fixed: 'left', change: 'GoChangeCount' },
  { label: 'C/C++', prop: 'C/C++', fixed: 'left', change: 'cppChangeCount' },
  { label: 'CSS', prop: 'CSS', change: 'CSSChangeCount' },
  { label: 'HTML', prop: 'HTML', change: 'HTMLChangeCount' },
  { label: 'JavaScript', prop: 'JavaScript', change: 'JavaScriptChangeCount' },
  { label: 'PHP', prop: 'PHP', change: 'PHPChangeCount' },
  { label: 'TypeScript', prop: 'TypeScript', change: 'TypeScriptChangeCount' },
  { label: '总计', prop: 'total', change: 'totalChangeCount' }
]
const defaultOptions = {
  tooltip: {
    // 设置tip提示
    trigger: 'axis'
  },
  legend: {
    icon: 'roundRect',
    data: ['Java', 'C/C++', 'Go', 'Python']
  },
  grid: {
    // 设置图表距离顶部,左侧，右侧和底部的高度
    left: '5%',
    right: '5%'
    // bottom: '8%',
  },
  xAxis: [
    {
      // 设置x轴
      type: 'category',
      boundaryGap: false, // 坐标轴两边不留白
      name: '', // X轴 name
      nameTextStyle: {
        // 坐标轴名称的文字样式
        color: '#999',
        fontSize: 16,
        padding: [0, 0, 0, 20]
      },
      axisLine: {
        // 坐标轴轴线相关设置。
        lineStyle: {
          color: '#999'
        }
      },
      axisLabel: {
        rotate: 0, // 倾斜度 -90 至 90 默认为0
        margin: 5,
        fontWeight: 'normal',
        color: '#999'
      }
    }
  ],
  yAxis: [
    {
      name: '',
      nameTextStyle: {
        color: '#999',
        fontSize: 12,
        padding: [0, 0, 20, 0]
      },
      offset: 10,
      axisLine: {
        lineStyle: {
          color: '#999'
        }
      },
      min: 0,
      splitLine: {
        lineStyle: {
          type: 'dashed',
          color: ['#eee']
        }
      },
      type: 'value'
    }
  ]
}
const dataZoom = {
  start: 0,
  type: 'slider',
  show: true,
  borderColor: 'transparent',
  borderCap: 'round',
  xAxisIndex: [0],
  height: 15, // 组件高度
  left: 20, // 左边的距离
  right: 20, // 右边的距离
  bottom: 2, //
  fillerColor: '#4971ff',
  handleIcon:
    'path://M30.9,53.2C16.8,53.2,5.3,41.7,5.3,27.6S16.8,2,30.9,2C45,2,56.4,13.5,56.4,27.6S45,53.2,30.9,53.2z M30.9,3.5M36.9,35.8h-1.3z M27.8,35.8 h-1.3H27L27.8,35.8L27.8,35.8z', // 画一个圆形
  handleSize: '100%',
  handleStyle: {
    color: '#fff',
    borderWidth: 0
  },
  backgroundColor: '#ccc', // 两边未选中的滑动条区域的颜色
  showDataShadow: false, // 是否显示数据阴影 默认auto
  showDetail: false, // 即拖拽时候是否显示详细数值信息 默认true
  filterMode: 'filter',
  brushSelect: false // 去掉hover
}
function generateChartOption (x, s, color) {
  const option = {
    ...defaultOptions,
    color,
    series: s.map((item, index) => {
      let kItem = {
        name: item.name,
        data: item.data,
        type: 'line',
        symbol: 'none', // 去掉折线图中的节点
        smooth: false, // true 为平滑曲线，false为直线
        rotate: 0, // 倾斜度 -90 至 90 默认为0
        lineStyle: {
          color: color[index]
        }
      }
      return kItem
    })
  }
  let end = ''
  x.length > 200 ? end = 10 : end = 50
  option.xAxis[0].data = x
  if (x.length > 30) {
    option.dataZoom = { ...dataZoom, end }
  } else {
    option.dataZoom = { show: false }
  }
  return option
}

const scaTable = [
  { label: '社区', prop: 'community', fixed: 'left', minWidth: '130' },
  { label: '仓库', prop: 'repository', minWidth: '130' },
  {
    label: '开源门禁PR统计',
    children: [
      { label: '已解决合入（个）', prop: 'prMerged', minWidth: '100' },
      { label: '未解决合入（个）', prop: 'prUnmerged', minWidth: '100' },
      { label: '未解决合入比例（%）', prop: 'prUnmergedRatio', minWidth: '100' }
    ]
  },
  {
    label: '开源版本级风险问题统计',
    children: [
      { label: '风险问题总数（个）', prop: 'vTotal', minWidth: '100' },
      { label: '待解决风险问题数（个）', prop: 'vMerged', minWidth: '100' }
    ]
  }
]

const pickerOptions = {
  shortcuts: [{
    text: '最近一个月',
    onClick (picker) {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
      picker.$emit('pick', [start, end])
    }
  }, {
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
  ],
  disabledDate: (value) => {
    return dayjs(value).diff(dayjs().format('YYYY-MM-DD'), 'day') > 0
  }
}

export {
  excelOptions,
  timeOptions,
  ruleTable,
  generateChartOption,
  scaTable,
  pickerOptions
}
