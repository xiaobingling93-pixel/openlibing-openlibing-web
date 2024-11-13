import i18n from '@/majun/src/i18n'
const multiArchColumns = [
  {
    label: 'platformRelease.reviewFormName',
    prop: 'reviewName',
    minWidth: '150',
    showToolTip: true,
    showImg: true,
    defaultImg: 'file',
    fnName: 'openMultiArchDetail'
  },
  { label: 'platformRelease.creatorName', prop: 'creatorName', showImg: true, defaultImg: 'avatar' },
  { label: 'platformRelease.createTime', prop: 'createTime' },
  {
    label: 'platformRelease.status',
    prop: 'reviewStatus',
    type: 'txtColored',
    className: 'statusColor',
    filterAble: true,
    filterType: 'radio',
    filters: [
      { label: i18n.t('platformRelease.underReview'), value: '评审中' },
      { label: i18n.t('platformRelease.complete'), value: '完成' },
    ]
  },
  { label: 'platformRelease.operation',
    prop: 'operation',
    width: '200',
    icons: [
      {
        label: 'platformRelease.edit',
        icon: 'iconfont icon-bianji1-copy',
        fnName: 'handleEdit',
        type: 'icon',
        auth: 'publish:lts:base'
      },
      {
        label: 'platformRelease.delete',
        icon: 'iconfont icon-shanchu',
        fnName: 'handleDelete',
        type: 'icon',
        auth: 'publish:lts:base'
      }
    ]
  }
]

// CVE&Bugfix
const cveAndBugfixColumns = [
  { 
    label: 'platformRelease.name',
    prop: 'issueTitle',
    showToolTip: true,
    minWidth: '150',
    filterAble: true
  },
  {
    label: 'CVETable.IssueID',
    prop: 'issueId',
    minWidth: '100',
    link: true,
    fnName: 'goIssueUrl',
    filterAble: true
  },
  {
    label: 'cve.type',
    prop: 'type',
    filterAble: true
  },
  {
    label: 'platformRelease.score',
    prop: 'score',
    filterAble: true
  },
  {
    label: 'CVETable.softwarePackage',
    prop: 'software',
    showToolTip: true,
    filterAble: true
  },
  { label: 'platformRelease.AbiChange', prop: 'abiChange' },
  {
    label: 'platformRelease.source',
    prop: 'sourceType',
    filterAble: true,
    showToolTip: true
  },
  {
    label: 'platformRelease.errorMessage',
    prop: 'failMsg',
    filterAble: true,
    showToolTip: true
  },
  { label: 'platformRelease.status',
    prop: 'status',
    type: 'txtColored',
    className: 'statusColor'
  }
]

export {
  multiArchColumns,
  cveAndBugfixColumns
}