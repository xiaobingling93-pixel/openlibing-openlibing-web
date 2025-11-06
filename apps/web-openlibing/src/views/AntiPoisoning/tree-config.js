export const treeConfig = [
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
        label: 'staticCheck.detail.question.examine',
        value: '1',
        type: 'solve_count',
        count: 0,
        // level: 'solveCount'
        level: 'solve_count',
        textClassName: ['defectStatus', 'audit'],
      },
      {
        pType: 'defectStatus',
        label: 'staticCheck.detail.question.blocked',
        value: '2',
        type: 'ignoreCount',
        count: 0,
        level: 'ignoreCount',
        textClassName: ['defectStatus', 'already-solve'],
      },
    ],
  },
  {
    label: 'staticCheck.rule',
    type: 'ruleNameReport',
    id: 'toolName',
    textClassName: ['first-level'],
    children: [
      {
        label: 'staticCheck.searchRule',
        type: 'ruleNameReport',
        mode: 1,
        search: '',
        className: ['search'],
      },
    ],
    // children:[]
  },
  {
    label: 'common.filesPath',
    type: 'fileNameReport',
    textClassName: ['first-level'],
    children: [
      {
        label: 'staticCheck.searchDir',
        type: 'fileNameReport',
        mode: 1,
        search: '',
        className: ['search'],
      },
    ],
  },
  // {
  //   label: 'staticCheck.file',
  //   type: 'fileNameReport',
  //   children: [
  //     {
  //       label: 'staticCheck.searchFile',
  //       type: 'fileNameReport',
  //       mode: 1,
  //       search: ''
  //     }
  //   ]
  // }
];
export const typeMap = [
  {
    label: '有风险',
    value: 0,
    dsc: '有抄袭，需要整改',
    color: '#4971ff',
  },
  {
    label: '无风险',
    value: 1,
    dsc: '虽有相似，但业务评估，没有风险，无需整改',
    color: '#4971ff',
  },
  {
    label: '未确认',
    value: 2,
    dsc: '',
    color: '#4971ff',
  },
  {
    label: '误报',
    value: 3,
    dsc: '纯工具的误报',
    color: '#4971ff',
  },
];
