import * as echarts from 'echarts';
export function severityOptConstructor(
  isTemplate = true,
  isStatistics = false,
) {
  const legend = isTemplate
    ? {
        left: isStatistics ? '75%' : 20, // 图例组件离右边的距离
        top: isStatistics ? 'center' : 50,
        orient: 'vertical', // 布局  纵向布局 图例标记居文字的左边 vertical则反之
        icon: 'circle',
        itemWidth: 10, // 图例标记的图形宽度
        itemHeight: 10, // 图例标记的图形高度
        itemGap: 20,
        data: isStatistics
          ? [
              {
                name: 'statistic.success',
                label: 'buildSuccessTotal',
                count: 0,
                percentage: 0,
              },
              {
                name: 'statistic.failed',
                label: 'buildfieldTotal',
                count: 0,
                percentage: 0,
              },
              {
                name: 'statistic.service',
                label: 'businessTotal',
                count: 0,
                percentage: 0,
              },
              {
                name: 'statistic.environment',
                label: 'environmentTotal',
                count: 0,
                percentage: 0,
              },
              {
                name: 'statistic.tool',
                label: 'toolTotal',
                count: 0,
                percentage: 0,
              },
            ]
          : [
              'staticCheck.detail.question.terminal',
              'staticCheck.detail.question.serious',
              'staticCheck.detail.question.normal',
              'staticCheck.detail.question.hint',
            ],
        textStyle: { color: '#666666', fontSize: 12, fontWeight: 500 },
      }
    : {
        icon: 'circle',
        itemWidth: 10,
        itemHeight: 10,
        data: isStatistics
          ? ['statistic.service', 'statistic.environment', 'statistic.tool']
          : [
              'staticCheck.detail.question.terminal',
              'staticCheck.detail.question.serious',
              'staticCheck.detail.question.normal',
              'staticCheck.detail.question.hint',
            ],
      };
  return {
    tooltip: { trigger: 'item', formatter: '{b} : {c} ({d}%) ' },
    color: isStatistics
      ? ['#fff', '#FA9723', '#F6DD71', '#6CBEF8']
      : ['#f92d26', '#FF9000', '#7361E1', '#e4bb7d'],
    legend,
    series: [
      {
        name: '内圈', // 系列名称
        type: 'pie', // 类型 pie表示饼图
        selectedMode: 'single',
        startAngle: 315,
        radius: isStatistics ? '' : ['40%', '60%'],
        center: isStatistics ? ['28%', '50%'] : ['50%', '50%'], // 图的位置，距离左跟上的位置
        label: isStatistics
          ? {
              fontSize: 12,
              position: 'inside',
              color: '#fff',
              rich: { a: { fontSize: 18, lineHeight: 24 } },
              formatter(params: any) {
                const str1 = `${params.name}: ${params.value}\n{a|${params.percent}%}`;
                return str1;
              },
            }
          : { formatter: '{b} : {c}' },
        [isStatistics ? 'radius' : '']: ['0', '65%'], // 饼图的半径,第一项是内半径,第二项是外半径,内半径为0就是真的饼,不是环形
        data: isStatistics
          ? [
              {
                value: 0,
                name: 'statistic.success',
                itemStyle: { color: '#41CF79' },
              },
              {
                value: 0,
                name: 'statistic.failed',
                selected: true,
                itemStyle: { color: '#F06178' },
              },
            ]
          : [
              {
                value: 0,
                name: 'staticCheck.detail.question.terminal',
                type: 0,
                level: 'criticalCount',
              },
              {
                value: 0,
                name: 'staticCheck.detail.question.serious',
                type: 1,
                level: 'majorCount',
              },
              {
                value: 0,
                name: 'staticCheck.detail.question.normal',
                type: 2,
                level: 'minorCount',
              },
              {
                value: 0,
                name: 'staticCheck.detail.question.hint',
                type: 3,
                level: 'suggestionCount',
              },
            ],
      },
      {
        name: '外圈', // 系列名称
        type: 'pie', // 类型 pie表示饼图
        selectedMode: 'single',
        startAngle: 315,
        radius: isStatistics ? ['80%', '96%'] : '',
        center: isStatistics ? ['28%', '50%'] : ['50%', '50%'], // 图的位置，距离左跟上的位置
        label: {
          show: false,
          position: 'inner',
        },
        data: isStatistics
          ? [
              {
                value: 50,
                name: 'statistic.success',
                tooltip: { show: false, cursor: 'unset' },
                key: 'buildSuccessTotal',
              },
              { value: 16.6, name: 'statistic.service', key: 'businessTotal' },
              { value: 16.6, name: 'statistic.tool', key: 'toolTotal' },
              {
                value: 16.7,
                name: 'statistic.environment',
                key: 'environmentTotal',
              },
            ]
          : [
              {
                value: 0,
                name: 'staticCheck.detail.question.terminal',
                type: 0,
                level: 'criticalCount',
              },
              {
                value: 0,
                name: 'staticCheck.detail.question.serious',
                type: 1,
                level: 'majorCount',
              },
              {
                value: 0,
                name: 'staticCheck.detail.question.normal',
                type: 2,
                level: 'minorCount',
              },
              {
                value: 0,
                name: 'staticCheck.detail.question.hint',
                type: 3,
                level: 'suggestionCount',
              },
            ],
      },
    ],
  };
}
export const TrendOptions = {
  grid: {
    left: 50,
    right: 50,
  },
  tooltip: {
    // 设置tip提示
    trigger: 'axis',
  },
  legend: {
    bottom: 0,
    padding: [5, 20],
    itemGap: 50,
    data: [
      'staticCheck.detail.question.terminal',
      'staticCheck.detail.question.serious',
      'staticCheck.detail.question.normal',
      'staticCheck.detail.question.hint',
    ],
  },
  color: ['#fa2c26', '#f95f5b', '#ec8c45', '#e5ba7a'], // 设置区分（每条线是什么颜色，和 legend 一一对应）
  xAxis: {
    // 设置x轴
    type: 'category',
    boundaryGap: false, // 坐标轴两边不留白
    data: ['1', '2', '3', '4', '5', '6', '7'],
    name: '', // X轴 name
    nameTextStyle: {
      // 坐标轴名称的文字样式
      color: '#999',
      fontSize: 16,
      padding: [0, 0, 0, 20],
    },
    axisLine: {
      // 坐标轴轴线相关设置。
      lineStyle: {
        color: '#999',
      },
    },
    axisLabel: {
      interval: 0,
      rotate: 0, // 倾斜度 -90 至 90 默认为0
      margin: 5,
      fontWeight: 'normal',
      color: '#999',
    },
  },
  yAxis: {
    name: 'staticCheck.detail.question.unit',
    nameTextStyle: {
      color: '#999',
      fontSize: 16,
      padding: [0, 0, 10, 0],
    },
    axisLine: {
      lineStyle: {
        color: '#999',
      },
    },
    type: 'value',
  },
  series: [
    {
      name: 'staticCheck.detail.question.terminal',
      value: 0,
      data: [0, 0, 0, 0, 0, 0, 0],
      type: 'line',
      symbol: 'none', // 去掉折线图中的节点
      smooth: true, // true 为平滑曲线，false为直线
      rotate: 0, // 倾斜度 -90 至 90 默认为0
      lineStyle: {
        color: '#E54335',
      },
      areaStyle: {
        normal: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 1,
              color: 'rgba(229, 67, 53, 0)',
            },
            {
              offset: 0,
              color: 'rgba(229, 67, 53, 0.5)',
            },
          ]),
        },
      },
    },
    {
      name: 'staticCheck.detail.question.serious',
      value: 1,
      data: [0, 0, 0, 0, 0, 0, 0],
      type: 'line',
      symbol: 'none', // 去掉折线图中的节点
      smooth: true, // true 为平滑曲线，false为直线
      rotate: 0, // 倾斜度 -90 至 90 默认为0
      lineStyle: {
        color: '#DF6A7A',
      },
      areaStyle: {
        normal: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 1,
              color: 'rgba(223, 106, 122, 0)',
            },
            {
              offset: 0,
              color: 'rgba(223, 106, 122, 0.5)',
            },
          ]),
        },
      },
    },
    {
      name: 'staticCheck.detail.question.normal',
      value: 2,
      data: [0, 0, 0, 0, 0, 0, 0],
      type: 'line',
      symbol: 'none', // 去掉折线图中的节点
      smooth: true, // true 为平滑曲线，false为直线
      rotate: 0, // 倾斜度 -90 至 90 默认为0
      lineStyle: {
        color: '#FA9723',
      },
      areaStyle: {
        normal: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 1,
              color: 'rgba(250, 151, 35, 0)',
            },
            {
              offset: 0,
              color: 'rgba(250, 151, 35, 0.5)',
            },
          ]),
        },
      },
    },
    {
      name: 'staticCheck.detail.question.hint',
      value: 3,
      data: [0, 0, 0, 0, 0, 0, 0],
      type: 'line',
      symbol: 'none', // 去掉折线图中的节点
      smooth: true, // true 为平滑曲线，false为直线
      rotate: 0, // 倾斜度 -90 至 90 默认为0
      lineStyle: {
        color: '#FCD132',
      },
      areaStyle: {
        normal: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 1,
              color: 'rgba(252, 209, 50, 0)',
            },
            {
              offset: 0,
              color: 'rgba(252, 209, 50, 0.5)',
            },
          ]),
        },
      },
    },
  ],
};

export const DaylibuildTrendOptions = {
  grid: {
    left: 50,
    right: 50,
    top: 30,
  },
  tooltip: {
    // 设置tip提示
    trigger: 'axis',
  },
  legend: {
    origin: 'horizontal',
    bottom: 10,
    show: true,
    left: 'center',
    icon: 'roundRect',
    itemWidth: 20,
    itemHeight: 10,
    itemGap: 50,
    textStyle: { color: '#000000', fontSize: 12, fontWeight: 500 },
    data: ['statistic.service', 'statistic.environment', 'statistic.tool'],
  },
  color: ['#FA9723', '#6CBEF8', '#FDDA5B', '#41CF79'], // 设置区分（每条线是什么颜色，和 legend 一一对应）
  xAxis: {
    // 设置x轴
    type: 'category',
    boundaryGap: false, // 坐标轴两边不留白
    data: ['1', '2', '3', '4', '5', '6', '7'],
    name: '', // X轴 name
    nameTextStyle: {
      // 坐标轴名称的文字样式
      color: '#999',
      fontSize: 16,
      padding: [0, 0, 0, 20],
    },
    axisLine: {
      // 坐标轴轴线相关设置。
      lineStyle: {
        color: '#999',
      },
    },
    axisLabel: {
      interval: 0,
      rotate: 0, // 倾斜度 -90 至 90 默认为0
      margin: 5,
      fontWeight: 'normal',
      color: '#333',
    },
  },
  yAxis: {
    name: '',
    nameTextStyle: {
      color: '#999',
      fontSize: 16,
      padding: [0, 0, 10, 0],
    },
    axisLine: {
      lineStyle: {
        color: '#999',
      },
    },
    splitLine: {
      lineStyle: {
        color: '#EEF0F1',
        type: 'dashed',
      },
    },
    type: 'value',
  },
  series: [
    {
      name: 'statistic.service',
      data: [0, 0, 0, 0, 0, 0, 0],
      type: 'line',
      symbol: 'none', // 去掉折线图中的节点
      smooth: true, // true 为平滑曲线，false为直线
      rotate: 0, // 倾斜度 -90 至 90 默认为0
      lineStyle: {
        color: '#fa2c26',
      },
    },
    {
      name: 'statistic.environment',
      data: [0, 0, 0, 0, 0, 0, 0],
      type: 'line',
      symbol: 'none', // 去掉折线图中的节点
      smooth: true, // true 为平滑曲线，false为直线
      rotate: 0, // 倾斜度 -90 至 90 默认为0
      lineStyle: {
        color: '#f95f5b',
      },
    },
    {
      name: 'statistic.tool',
      data: [0, 0, 0, 0, 0, 0, 0],
      type: 'line',
      symbol: 'none', // 去掉折线图中的节点
      smooth: true, // true 为平滑曲线，false为直线
      rotate: 0, // 倾斜度 -90 至 90 默认为0
      lineStyle: {
        color: '#ec8c45',
      },
    },
  ],
};
export const StatisticItems = {
  metrics: [
    {
      title: 'staticCheck.list.complexity',
      desc: 'staticCheck.list.complexityDesc',
      key: 'cyclomatic_complexity_per_file',
      count: '0',
    },
    {
      title: 'staticCheck.list.duplicationRatio',
      key: 'duplication_ratio',
      desc: 'staticCheck.list.duplicationRatioDesc',
      count: 0,
    },
    {
      title: 'staticCheck.list.codeLine',
      key: 'code_line',
      count: 0,
      desc: 'staticCheck.list.codeLineDesc',
    },
    {
      title: 'staticCheck.list.codeLineTotal',
      key: 'code_line_total',
      count: 0,
      desc: 'staticCheck.list.codeLineTotalDesc',
    },
  ],
  questions: [
    {
      desc: 'staticCheck.list.unresolvedCount',
      key: 'issue_count',
      prop: '0',
      title: 'staticCheck.detail.question.unhandled',
      count: 0,
    },
    // {
    //   desc: 'staticCheck.list.resolvedCount',
    //   key: 'solveCount',
    // title: 'staticCheck.detail.question.handled',
    //   count: '0'
    // },
    {
      desc: 'staticCheck.list.ignoreCount',
      key: 'ignoreCount',
      prop: '2',
      title: 'staticCheck.detail.question.ignored',
      count: '0',
    },
  ],
  sensitives: [
    {
      desc: 'staticCheck.list.unresolvedCount',
      key: 'issue_count',
      prop: '0',
      title: 'staticCheck.detail.question.unhandled',
      count: 0,
    },
    // {
    //   desc: 'staticCheck.list.resolvedCount',
    //   key: 'solveCount',
    // title: 'staticCheck.detail.question.handled',
    //   count: '0'
    // },
    {
      desc: 'staticCheck.list.ignoreCount',
      key: 'ignoreCount',
      prop: '2',
      title: 'staticCheck.detail.question.ignored',
      count: '0',
    },
  ],
};

export const filterNodes = [
  {
    label: 'staticCheck.level',
    type: 'levelReport',
    id: 'serverity',
    select: [],
    textClassName: ['first-level'],
    children: [
      {
        pType: 'defectLevel',
        label: 'staticCheck.detail.question.terminal',
        value: '0',
        type: 'criticalCount',
        count: 0,
        level: 'criticalCount',
        textClassName: ['defectLevel'],
        iconClassName: ['terminal'],
      },
      {
        pType: 'defectLevel',
        label: 'staticCheck.detail.question.serious',
        value: '1',
        type: 'majorCount',
        count: 0,
        level: 'majorCount',
        textClassName: ['defectLevel'],
        iconClassName: ['serious'],
      },
      {
        pType: 'defectLevel',
        label: 'staticCheck.detail.question.normal',
        value: '2',
        type: 'minorCount',
        count: 0,
        level: 'minorCount',
        textClassName: ['defectLevel'],
        iconClassName: ['normal'],
      },
      {
        pType: 'defectLevel',
        label: 'staticCheck.detail.question.hint',
        value: '3',
        type: 'suggestionCount',
        count: 0,
        level: 'suggestionCount',
        textClassName: ['defectLevel'],
        iconClassName: ['hint'],
      },
    ],
  },
  {
    label: 'staticCheck.status',
    type: 'statusReport',
    id: 'status',
    textClassName: ['first-level'],
    children: [
      {
        pType: 'defectStatus',
        label: 'staticCheck.detail.question.unhandled',
        value: '0',
        type: 'issueCount',
        count: 0,
        level: 'issueCount',
        textClassName: ['defectStatus', 'not-solve'],
      },
      {
        pType: 'defectStatus',
        label: 'staticCheck.detail.question.handled',
        value: '1',
        type: 'solve_count',
        count: 0,
        // level: 'solveCount'
        level: 'solve_count',
        textClassName: ['defectStatus', 'already-solve'],
      },
      {
        pType: 'defectStatus',
        label: 'staticCheck.detail.question.ignored',
        value: '2',
        type: 'ignoreCount',
        count: 0,
        level: 'ignoreCount',
        textClassName: ['defectStatus', 'ignored'],
      },
      {
        pType: 'defectStatus',
        label: 'staticCheck.detail.question.examine',
        value: '3',
        type: 'examineCount',
        count: 0,
        level: 'examineCount',
        textClassName: ['defectStatus', 'audit'],
      },
      {
        pType: 'defectStatus',
        label: 'staticCheck.detail.question.invalid',
        value: '4',
        type: 'examineCount',
        count: 10,
        level: 'examineCount',
        textClassName: ['defectStatus', 'invalid'],
      },
    ],
  },
  {
    label: 'staticCheck.RuleType',
    type: 'ruleTypeReport',
    id: 'ruleType',
    select: [],
    textClassName: ['first-level'],
    children: [
      {
        pType: 'ruleType',
        label: 'staticCheck.detail.question.allRules',
        value: 'all',
        type: 'criticalCount',
        count: 0,
        level: 'criticalCount',
        textClassName: ['defectStatus'],
      },
      {
        pType: 'ruleType',
        label: 'staticCheck.detail.question.CompilationClass',
        value: 'compile',
        type: 'majorCount',
        count: 0,
        level: 'majorCount',
        textClassName: ['defectStatus'],
      },
      {
        pType: 'ruleType',
        label: 'staticCheck.detail.question.NonCompiled',
        value: 'non_compile',
        type: 'minorCount',
        count: 0,
        level: 'minorCount',
        textClassName: ['defectStatus'],
      },
    ],
  },
  {
    label: 'staticCheck.shieldingType',
    type: 'shieldType',
    textClassName: ['first-level'],
    children: [
      {
        pType: 'shieldType',
        label: 'board.ReviewPassedNotResolved',
        count: 0,
        value: 0,
        type: 0,
        level: 0,
        textClassName: ['shieldType', 'file-text'],
        lineClassName: ['border'],
      },
      {
        pType: 'shieldType',
        label: 'board.NoriskAssessment',
        count: 0,
        value: 1,
        type: 1,
        level: 1,
        textClassName: ['shieldType', 'file-text'],
        lineClassName: ['border'],
      },
      {
        pType: 'shieldType',
        label: 'board.MisreportingTools',
        count: 0,
        value: 2,
        type: 2,
        level: 2,
        textClassName: ['shieldType', 'file-text'],
        lineClassName: ['border'],
      },
      {
        pType: 'shieldType',
        label: 'board.OpenSourceThirdParty',
        count: 0,
        value: 3,
        type: 3,
        level: 3,
        textClassName: ['shieldType', 'file-text'],
        lineClassName: ['border'],
      },
      {
        pType: 'shieldType',
        label: 'board.PerformanceSensitive',
        count: 0,
        value: 5,
        type: 5,
        level: 5,
        textClassName: ['shieldType', 'file-text'],
        lineClassName: ['border'],
      },
      {
        pType: 'shieldType',
        label: 'board.CompatibleThirdParties',
        count: 0,
        value: 6,
        type: 6,
        level: 6,
        textClassName: ['shieldType', 'file-text'],
        lineClassName: ['border'],
      },
      {
        pType: 'shieldType',
        label: 'board.UnsupportedKernel',
        count: 0,
        value: 7,
        type: 7,
        level: 7,
        textClassName: ['shieldType', 'file-text'],
        lineClassName: ['border'],
      },
      {
        pType: 'shieldType',
        label: 'board.NormativeExceptionScenarios',
        count: 0,
        value: 8,
        type: 8,
        level: 8,
        textClassName: ['shieldType', 'file-text'],
        lineClassName: ['border'],
      },
      {
        pType: 'shieldType',
        label: 'common.failReasons.others',
        count: 0,
        value: 4,
        type: 4,
        level: 4,
        textClassName: ['shieldType', 'file-text'],
        lineClassName: ['border'],
      },
    ],
  },
  {
    label: 'staticCheck.rule',
    type: 'defectNameReport',
    id: 'toolName',
    textClassName: ['first-level'],
    children: [
      {
        label: 'staticCheck.searchRule',
        type: 'defectNameReport',
        mode: 1,
        search: '',
        className: ['search'],
      },
    ],
    // children:[]
  },
  {
    label: 'staticCheck.filePath',
    type: 'filePathReport',
    textClassName: ['first-level'],
    children: [
      {
        label: 'staticCheck.searchDir',
        type: 'filePathReport',
        mode: 1,
        search: '',
        className: ['search'],
      },
    ],
  },
  {
    label: 'staticCheck.file',
    type: 'fileNameReport',
    textClassName: ['first-level'],
    children: [
      {
        label: 'staticCheck.searchFile',
        type: 'fileNameReport',
        mode: 1,
        search: '',
        className: ['search'],
      },
    ],
  },
];
// 获取近7天数据
export function getDays() {
  const sevenDay = [];
  for (let i = -6; i < 1; i++) {
    sevenDay.push(getDay(i));
  }
  return sevenDay;
}
function getDay(day: any) {
  const today = new Date();
  const targetdayMilliseconds = today.getTime() + 1000 * 60 * 60 * 24 * day;
  today.setTime(targetdayMilliseconds); // 注意，这行是关键代码
  const tYear = today.getFullYear();
  let tMonth = today.getMonth();
  let tDate = today.getDate();
  tMonth = doHandleMonth(tMonth + 1);
  tDate = doHandleMonth(tDate);
  return `${tYear}-${tMonth}-${tDate}`;
}
function doHandleMonth(month: any) {
  let m = month;
  if (month.toString().length === 1) {
    m = `0${month}`;
  }
  return m;
}

export const getEventCol = [
  { colName: 'PR提交个数/PR Count', value: 'prCommitNum' },
  {
    colName: '门禁触发次数/Access Control Trigger Times',
    value: 'eventTriggerNum',
  },
  {
    colName: '门禁失败次数/Access Control Failure Times',
    value: 'eventFailNum',
  },
  {
    colName: '平均触发次数(PR/次)/Access Control Trigger Times per PR',
    value: 'prCommitAvg',
  },
  {
    colName: '平均提交失败次数(PR/次)/Failure Times per PR',
    value: 'prFailAvg',
  },
  {
    colName: '门禁成功率/Access Control Success Rate',
    value: 'successRate',
  },
];

export const dateSet = [
  { label: 'board.today', value: 1 },
  { label: 'board.ThisWeek', value: 7 },
  { label: 'board.lastMonth', value: 30 },
  { label: 'board.last3Month', value: 90 },
];

export const getBuildCol = [
  { colName: '业务/Developer', value: 'businessFailCount' },
  { colName: '工具/Tool', value: 'toolFailCount' },
  { colName: '环境/Environment', value: 'environmentFailCount' },
];

export const typeMap = [
  {
    label: 'board.ReviewPassedNotResolved',
    value: 0,
    color: '#4971ff',
  },
  {
    label: 'board.NoriskAssessment',
    value: 1,
    color: '#ffdb49',
  },
  {
    label: 'board.MisreportingTools',
    value: 2,
    color: '#ffb849',
  },
  {
    label: 'board.OpenSourceThirdParty',
    value: 3,
    color: '#ff8949',
  },
  {
    label: 'board.PerformanceSensitive',
    value: 5,
    color: '#15e170',
  },
  {
    label: 'board.CompatibleThirdParties',
    value: 6,
    color: '#39ffc5',
  },
  {
    label: 'board.UnsupportedKernel',
    value: 7,
    color: '#49e3ff',
  },
  {
    label: 'board.NormativeExceptionScenarios',
    value: 8,
    color: '#49c1ff',
  },
  {
    label: 'common.failReasons.others',
    value: 4,
    color: '#499aff',
  },
];

export const operationList = {
  撤销历史: 'undoHistory',
  批量撤销历史: 'BatchRevocationHistory',
  批量屏蔽: 'BatchBlocking',
  批量撤销: 'BatchRevocation',
  批量审核: 'BatchReview',
  批量转审: 'BatchTransferReview',
  消息推送: 'MessagePush',
  批量修改: 'BatchModify',
  申请屏蔽: 'ApplyForBlocking',
  修改: 'Modify',
  延期: 'Extension',
  审核: 'Examine',
  转审: 'Transfer',
  屏蔽: 'Shield',
  撤销: 'Revoke',
  详情: 'Detail',
};
