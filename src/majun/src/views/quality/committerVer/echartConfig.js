const commonNameMap = [
  {
    name: 'board.0To1Hour',
    enName: 'zeroToOne',
    prop: 0,
    value: 0
  },
  {
    name: 'board.1To24Hour',
    enName: 'oneToTwentyFour',
    prop: 1,
    value: 0
  },
  {
    name: 'board.24To48Hour',
    enName: 'twentyFourToFortyEight',
    prop: 2,
    value: 0
  },
  {
    name: 'board.48To72Hour',
    enName: 'fortyEightToSeventyTwo',
    prop: 3,
    value: 0
  },
  {
    name: 'board.over72Hour',
    prop: 4,
    enName: 'seventyTwoToTop',
    value: 0
  }
]
const pinOption = {
  color: ['#41cf79', '#2edada', '#3aa1ff', '#f06178', '#fcd132'],
  legend: {
    orient: 'vertical',
    right: 0,
    top: 'center',
    icon: 'circle',
    itemWidth: 10, // 设置图例图形的宽
    itemHeight: 10,
    Align: 'right',
    itemGap: 19,
    // width:100,
    textStyle: {
      rich: {
        name: {
          width: 60,
          color: '#666666'
        },
        value: {
          width: 45,
          align: 'right',
          fontWeight: 'bold',
          fontSize: 14
        }
      }
    }
  },

  tooltip: { trigger: 'item', formatter: '{b} : {c} ({d}%) ' },
  series: [
    {
      center: ['36%', '50%'],
      type: 'pie',
      radius: ['30%', '55%'],
      data: [
        { value: 30, name: 5 },
        { value: 5, name: 4 },
        { value: 8, name: 3 },
        { value: 30, name: 2 },
        { value: 60, name: 1 }
      ],
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }
  ],
  label: {
    formatter: '{d}%'
  }
}
const chartData = [
  {
    title: 'board.PRAccessDistribution',
    tableConfig: [
      { label: 'incrementView.pr', value: 'prId', width: 100 },
      { label: 'workbench.title', value: 'title' },
      { label: 'vulnerabilityScanning.creator', value: 'createUser' },
      { label: 'platformRelease.createTime', value: 'createdAt' },
      { label: 'detail.end', value: 'closedAt' },
      { label: 'board.ProblemsNumber', value: 'issueCount' },
      { label: 'board.duration', value: 'codeCheckTime' }
    ],
    unit: 'board.UnitMinutes',
    label: 'board.duration',
    option: null,
    type: 'prIncTime',
    subType: 'timeResult',
    nameMap: [
      {
        name: 'board.0To8Minutes',
        enName: 'zeroToEightMinute',
        prop: 0,
        value: 0
      },
      {
        name: 'board.8To10Minutes',
        enName: 'eightToTenMinute',
        prop: 1,
        value: 0
      },
      {
        name: 'board.10To15Minutes',
        enName: 'tenToFifteenMinute',
        prop: 2,
        value: 0
      },
      {
        name: 'board.15To30Minutes',
        enName: 'fifteenToThirtyMinute',
        prop: 3,
        value: 0
      },
      {
        name: 'board.over30Minutes',
        prop: 4,
        enName: 'thirtyToTopMinute',
        value: 0
      }
    ]
  },
  {
    title: 'board.PRScaleDistribution',
    unit: 'board.UnitLine',
    label: 'daily.lineNum',
    option: null,
    type: 'prCount',
    tableConfig: [
      { label: 'incrementView.pr', value: 'prId', width: 100 },
      { label: 'workbench.title', value: 'title' },
      { label: 'vulnerabilityScanning.creator', value: 'createUser' },
      { label: 'platformRelease.createTime', value: 'createdAt' },
      { label: 'detail.end', value: 'closedAt' },
      { label: 'board.codeLines', value: 'codeLine' }
    ],
    subType: 'codeResult',
    nameMap: [
      {
        name: 'board.0To50Lines',
        enName: 'zeroToFifty',
        prop: 0,
        value: 0
      },
      {
        name: 'board.50To200Lines',
        enName: 'fiftyToTwoHundred',
        prop: 1,
        value: 0
      },
      {
        name: 'board.2000To500Lines',
        enName: 'twoHundredToFiveHundred',
        prop: 2,
        value: 0
      },
      {
        name: 'board.500To1000Lines',
        enName: 'fiveHundredToAThousand',
        prop: 3,
        value: 0
      },
      {
        name: 'board.over1000Lines',
        enName: 'aThousandToTop',
        value: 0,
        prop: 4
      }
    ]
  },
  {
    title: 'board.PRCommentsDistribution',
    unit: 'board.UnitPiece',
    label: 'board.Commentcount',
    option: null,
    type: 'prCommitterCount',
    subType: 'commentResult',
    nameMap: [
      {
        prop: 0,
        name: 'board.zero',
        enName: 'zero',
        value: 0
      },
      {
        prop: 1,
        name: 'board.one',
        enName: 'one',
        value: 0
      },
      {
        prop: 2,
        name: 'board.overTwo',
        enName: 'twoToTop',
        value: 0
      }
    ],
    tableConfig: [
      { label: 'incrementView.pr', value: 'prId', width: 100 },
      { label: 'workbench.title', value: 'title' },
      { label: 'vulnerabilityScanning.creator', value: 'createUser' },
      { label: 'platformRelease.createTime', value: 'createdAt' },
      { label: 'detail.end', value: 'closedAt' },
      { label: 'board.ProblemsNumber', value: 'issueCount' },
      { label: 'board.commentsNumber', value: 'commentCount' }
    ]
  },
  {
    title: 'board.PRDurationDistribution',
    unit: 'board.UnitHour',
    label: 'board.duration',
    option: null,
    type: 'prTime',
    subType: 'prTimeResult',
    tableConfig: [
      { label: 'incrementView.pr', value: 'prId', width: 100 },
      { label: 'workbench.title', value: 'title' },
      { label: 'vulnerabilityScanning.creator', value: 'createUser' },
      { label: 'platformRelease.createTime', value: 'createdAt' },
      { label: 'detail.end', value: 'closedAt' },
      { label: 'board.duration', value: 'prTime' }
    ],
    nameMap: [
      {
        enName: 'zeroToFifty',
        name: 'board.0To1Hour',
        prop: 0,
        value: 0
      },
      {
        enName: 'fiftyToTwoHundred',
        name: 'board.1To24Hour',
        prop: 1,
        value: 0
      },
      {
        enName: 'twoHundredToFiveHundred',
        name: 'board.24To48Hour',
        prop: 2,
        value: 0
      },
      {
        enName: 'fiveHundredToAThousand',
        name: 'board.48To72Hour',
        prop: 3,
        value: 0
      },
      {
        enName: 'aThousandToTop',
        name: 'board.over72Hour',
        prop: 4,
        value: 0
      }
    ]
  },
  {
    title: 'board.PRAssociatedIssueNumbers',
    unit: 'board.UnitPiece',
    label: 'board.issueCount',
    option: null,
    type: 'prIssueCount',
    subType: 'issueCountByPr',
    nameMap: [
      {
        name: 'board.zero',
        enName: 'zero',
        prop: 0,
        value: 0
      },
      {
        name: 'board.one',
        enName: 'one',
        prop: 1,
        value: 0
      },
      {
        name: 'board.overTwo',
        enName: 'twoToTop',
        prop: 2,
        value: 0
      }
    ],
    tableConfig: [
      { label: 'incrementView.pr', value: 'prId', width: 100 },
      { label: 'workbench.title', value: 'title' },
      { label: 'vulnerabilityScanning.creator', value: 'createUser' },
      { label: 'platformRelease.createTime', value: 'createdAt' },
      { label: 'detail.end', value: 'closedAt' },
      { label: 'board.ProblemsNumber', value: 'issueCount' }
    ]
  },
  {
    title: 'board.ReviewerDurationDistribution',
    unit: 'board.UnitHour',
    label: 'board.duration',
    option: null,
    type: 'reviewerFirstTime',
    subType: 'reviewDateResult',
    nameMap: [
      {
        name: 'board.0To1Hour',
        enName: 'zeroToOne',
        prop: 0,
        value: 0
      },
      {
        name: 'board.1To24Hour',
        enName: 'one',
        prop: 1,
        value: 0
      },
      {
        name: 'board.24To48Hour',
        enName: 'twoToTop',
        prop: 2,
        value: 0
      },
      {
        name: 'board.48To72Hour',
        enName: 'fiveHundredToAThousand',
        prop: 3,
        value: 0
      },
      {
        prop: 4,
        name: 'board.over72Hour',
        enName: 'aThousandToTop',
        value: 0
      }
    ],
    tableConfig: [
      { label: 'incrementView.pr', value: 'prId', width: 100 },
      { label: 'workbench.title', value: 'title' },
      { label: 'vulnerabilityScanning.creator', value: 'createUser' },
      { label: 'platformRelease.createTime', value: 'createdAt' },
      { label: 'detail.end', value: 'closedAt' },
      { label: 'board.duration', value: 'reviewer' }
    ]
  },
  {
    title: 'board.UnclosedIssuesDuration',
    unit: 'board.UnitHour',
    label: 'board.duration',
    option: null,
    type: 'notClosedTime',
    tableConfig: [
      { label: 'issue', value: 'issueNumber', width: 100 },
      { label: 'workbench.title', value: 'title' },
      { label: 'vulnerabilityScanning.creator', value: 'createUser' },
      { label: 'platformRelease.createTime', value: 'createdAt' },
      { label: 'detail.end', value: 'closedAt' },
      { label: 'board.duration', value: 'issueTime' }
    ],
    subType: 'issueCountToOpen',
    nameMap: JSON.parse(JSON.stringify(commonNameMap))
  },
  {
    title: 'board.IssueFeedbackDuration',
    unit: 'board.UnitHour',
    label: 'board.duration',
    option: null,
    type: 'issueFirstTime',
    subType: 'issueReview',
    nameMap: JSON.parse(JSON.stringify(commonNameMap)),
    tableConfig: [
      { label: 'issue', value: 'issueNumber', width: 100 },
      { label: 'workbench.title', value: 'title' },
      { label: 'vulnerabilityScanning.creator', value: 'author' },
      { label: 'platformRelease.createTime', value: 'createdAt' },
      { label: 'detail.end', value: 'finishedAt' },
      { label: 'board.duration', value: 'reviewerIssueDate' }
    ]
  }
]
const columnOption = {
  grid: {
    left: '60px',
    right: '20px',
    bottom: '90px',
    top: '10%'
    // containLabel: true
  },
  color: ['#A9BAF0'],
  title: {},
  xAxis: {
    splitLine: {
      show: false
    },
    axisTick: {
      show: false
    },
    axisLabel: {
      // margin: 20,
      interval: 0,
      rotate: 20,
      width: 100,
      overflow: 'truncate',

      formatter: value => {
        if (value.length > 10) {
          return `${value.slice(0, 10)}...`
        }
        return value
      }
    },
    type: 'category',
    data: [
      'openMajun', 'openEuler', 'openMajun', 'openEuler', 'openMajun', 'openEuler', 'openMajun', 'openEuler', 'openMajun', 'openEuler', 'openMajun', 'openEuler',
      'openMajun', 'openEuler', 'openMajun', 'openEuler', 'openMajun', 'openEuler'
    ]
  },
  tooltip: { trigger: 'item', formatter: '{a} <br /> {b} : {c}' },
  yAxis: {
    type: 'value',
    axisLine: {
      show: false
    },
    // name: "单位(个)",
    minInterval: 1,
    splitLine: {
      lineStyle: {
        type: 'dashed'
      },
      show: true
    }
  },
  series: [
    {
      data: [4, 5, 6, 4, 5, 6, 4, 5, 6, 4, 5, 6, 4, 5, 6, 4, 5, 6, 6, 8],
      type: 'bar',
      barWidth: '26',
      smooth: true,
      label: {
        normal: {
          show: true,
          position: 'top'
        }
      }
    }
  ],
  dataZoom: [
    {
      bottom: 26,
      type: 'slider',
      zoomLock: false,
      brushSelect: false,
      show: true,
      xAxisIndex: 0,
      start: 0,
      end: 50,
      // maxValueSpan: 15,
      height: 12,
      fillerColor: '#4971ff',
      borderWidth: 4,
      backgroundColor: '#e7e7e7',
      borderColor: 'white',
      showDetail: false,
      handleIcon:
        'path://M30.9,53.2C16.8,53.2,5.3,41.7,5.3,27.6S16.8,2,30.9,2C45,2,56.4,13.5,56.4,27.6S45,53.2,30.9,53.2z M30.9,3.5M36.9,35.8h-1.3z M27.8,35.8 h-1.3H27L27.8,35.8L27.8,35.8z' // 画一个圆形
    }
  ]
}
const horizontalColumnOption = {
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    }
  },
  legend: {},
  grid: {
    left: '-8%',
    right: '15%',
    bottom: '-20px',
    top: '10%',
    containLabel: true
  },
  xAxis: {
    show: false,
    type: 'value',
    axisLine: {
      show: false
    },
    nameTextStyle: {
      align: 'left',
      fontWeight: 'bold'
    }
  },
  yAxis: {
    axisLabel: {
      margin: 70,
      textStyle: {
        align: 'left'
      }
    },
    splitLine: {
      show: false
    },
    axisLine: {
      show: false
    },
    type: 'category',
    axisTick: {
      show: false
    },
    data: ['Brazil', 'USA', 'India', 'China', 'World']
  },
  series: [
    {
      type: 'bar',
      barWidth: '16',
      showBackground: true,
      label: {
        normal: {
          show: true, // 开启显示
          position: ['250', '2'], // 让数值在右侧right显示
          fontSize: 14,
          fontWeight: 'bold',
          width: 100,
          align: 'right',
          formatter: function (params) {
            return `{value|${params.data.valueFat}}`
          }
        }
      },
      data: [18203, 29034, 104970, 131744, 630230]
    }
  ]
}
export { pinOption, chartData, columnOption, horizontalColumnOption }
