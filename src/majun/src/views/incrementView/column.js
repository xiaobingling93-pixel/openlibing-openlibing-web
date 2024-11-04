const headFilterList = {
  checkTotal: {
    prop: 'checkResult',
    type: 'radio',
    options: [
      { label: 'SUCCESS', value: 'SUCCESS' },
      { label: 'FAILED', value: 'FAILED' },
      { label: 'EXCEPTION', value: 'EXCEPTION' }
    ]
  },
  failStage: {
    prop: 'failStage',
    options: []
  },
  isMisReport: {
    prop: 'isMisReport',
    type: 'radio',
    options: [
      { label: 'CVETable.yes', value: 1 },
      { label: 'CVETable.no', value: 0 }
    ]
  },
  mistakeType: {
    prop: 'mistakeType',
    options: []
  },
  mistakeStage: {
    prop: 'mistakeStage',
    options: []
  }
}
const incrementColumns = [
  {
    label: 'incrementView.pr',
    prop: 'pr',
    linkType: 'url',
    urlProp: 'prUrl',
    minWidth: '100'
  },
  { label: 'incrementView.buildNo', prop: 'buildNo', minWidth: '100' },
  { label: 'incrementView.prTitle', prop: 'prTitle', minWidth: '200' },
  { label: 'incrementView.prCommitter', prop: 'prCommitter' },
  { label: 'incrementView.organization', prop: 'organization' },
  { label: 'incrementView.repository', prop: 'repository' },
  { label: 'incrementView.prBranch', prop: 'prBranch' },
  {
    label: 'incrementView.checkTotal',
    prop: 'checkTotal',
    linkType: 'dialog',
    subProp: 'result',
    headFilter: headFilterList.checkTotal,
    minWidth: '150'
  },
  {
    label: 'incrementView.failStage',
    prop: 'failStage',
    type: 'arr',
    minWidth: '200',
    headFilter: headFilterList.failStage
  },
  { label: 'incrementView.buildAtTime', prop: 'buildAtTime' },
  { label: 'incrementView.buildTimeMin', prop: 'buildTimeMin' },
  {
    label: 'incrementView.buildUrls',
    prop: 'buildUrls',
    linkType: 'urls',
    minWidth: '400'
  },
  {
    label: 'incrementView.isMisReport',
    prop: 'isMisReport',
    subProp: 'ciMistake',
    linkType: 'dialog',
    headFilter: headFilterList.isMisReport
  },
  {
    label: 'incrementView.mistakeType',
    prop: 'mistakeType',
    headFilter: headFilterList.mistakeType
  },
  {
    label: 'incrementView.mistakeStage',
    prop: 'mistakeStage',
    type: 'arr',
    headFilter: headFilterList.mistakeStage
  }
]

const dialogColumns = {
  ciMistake: [
    { label: 'incrementView.isMisReport', prop: 'ciMistakeStatus' },
    {
      label: 'incrementView.mistakeStage',
      prop: 'ci_mistake_stage',
      type: 'arr'
    },
    { label: 'incrementView.mistakeType', prop: 'ci_mistake_type' },
    {
      label: 'incrementView.mistakeDescription',
      prop: 'description',
      type: 'html'
    },
    { label: 'incrementView.committer', prop: 'committer' },
    { label: 'incrementView.time', prop: 'ciMistakeTimestamp' }
  ],
  result: [
    { label: 'incrementView.buildTimeMin', prop: 'buildTimeMin' },
    { label: 'common.modified', prop: 'resultUpdateAt' },
    {
      label: 'incrementView.checkTotal',
      prop: 'checkTotal',
      type: 'btn',
      linkType: 'dialog'
    }
  ],
  checkDetails: [
    { label: 'type', prop: 'type' },
    { label: 'Check Name', prop: 'checkName' },
    { label: 'Build Result', prop: 'buildResult', type: 'btn' },
    { label: 'Build Details', prop: 'buildDetails', type: 'link' }
  ]
}

export { incrementColumns, dialogColumns }
