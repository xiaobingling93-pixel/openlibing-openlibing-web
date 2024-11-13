import i18n from '@/majun/src/i18n/index';
interface ColumnItem {
  pid: number
  id: number
  label: string
  width?: number
  prop: string
  linkUrl?: string
  isLink?: boolean
  isTime?: boolean
  isSort?: boolean
  isDefault?: boolean
  isTimeStamp?: boolean
  isStatus?: boolean
  isResult?: boolean
  disabled?: boolean
  isfixed?: string
  children?: Array<ColumnItem>
  list?: Array<ColumnItem>
  filters?: Array<any>
  filterType?: string
}
export const columns: Array<ColumnItem> = [
  {
    id: 1,
    pid: 0,
    label: 'incrementView.pr',
    width: 100,
    prop: 'mrId',
    linkUrl: 'mrUrl',
    isLink: true,
    isDefault: true,
    disabled: true
  },
  {
    id: 5,
    pid: 0,
    label: 'common.repo',
    width: 140,
    prop: 'repositoryName',
    linkUrl: 'gitUrl',
    isLink: true,
    isDefault: true,
    disabled: true
  },
  {
    id: 6,
    pid: 0,
    label: 'CVETable.branchFrom',
    width: 140,
    prop: 'sourceBranch',
    isDefault: true,
    disabled: true
  },
  {
    id: 21,
    pid: 0,
    label: 'CVETable.branchTo',
    width: 140,
    prop: 'targetBranch',
    isDefault: true,
    disabled: true
  },
  // {
  //   id: 4,
  //   pid: 0,
  //   label: 'common.project',
  //   width: 140,
  //   prop: 'projectName',
  //   isDefault: true,
  //   disabled: true
  // },

  {
    id: 3,
    pid: 0,
    label: 'staticCheck.list.executeTime',
    width: 160,
    prop: 'startTime',
    isDefault: true,
    // isTime: true,
    disabled: true
  },
  {
    id: 2,
    pid: 0,
    label: 'common.owner',
    width: 120,
    prop: 'owner',
    isDefault: true
  },
  {
    id: 7,
    pid: 0,
    label: 'staticCheck.list.taskStatus',
    width: 100,
    prop: 'taskStatus',
    isDefault: true,
    isStatus: true
  },
  // {
  //   id: 17,
  //   pid: 0,
  //   label: 'staticCheck.list.failureErrorCode',
  //   width: 120,
  //   prop: 'errorCode',
  //   isDefault: true
  // },
  // {
  //   id: 18,
  //   pid: 0,
  //   label: 'home.failReason',
  //   width: 200,
  //   prop: 'errorMsg',
  //   isDefault: true
  // },
  // {
  //   id: 19,
  //   pid: 0,
  //   width: 150,
  //   label: 'ruleConfigure.FailureLog',
  //   prop: 'FailureLog',
  //   isDefault: true
  // },
  // {
  //   id: 8,
  //   pid: 0,
  //   label: 'common.dataTime',
  //   width: 130,
  //   prop: 'dateTime',
  //   isSort: true,
  //   isDefault: true,
  //   isTimeStamp: true
  // },
  {
    id: 9,
    pid: 0,
    width: 180,
    label: 'staticCheck.list.unresolvedCount',
    prop: 'issueCount',
    isDefault: true,
    list: [
      {
        id: 120,
        pid: 1,
        width: 100,
        isSort: true,
        label: 'staticCheck.detail.question.unhandled',
        prop: 'unsolvedIssueCount',
      },
      {
        id: 140,
        pid: 1,
        width: 100,
        isSort: true,
        label: 'staticCheck.detail.question.ignored',
        prop: 'ignoredIssueCount',
      },
    ]
  },
  // {
  //   id: 20,
  //   pid: 0,
  //   label: 'staticCheck.list.resolvedCount',
  //   width: 180,
  //   prop: 'solveCount',
  //   isSort: true,
  //   isDefault: true
  // },
  // {
  //   id: 11,
  //   pid: 0,
  //   label: 'staticCheck.list.ignoreCount',
  //   width: 180,
  //   prop: 'ignoreCount',
  //   isDefault: true,
  //   list: [
  //     {
  //       id: 140,
  //       pid: 1,
  //       width: 100,
  //       isSort: true,
  //       label: 'staticCheck.detail.question.ignored',
  //       prop: 'ignoreCount',
  //     },
  //     {
  //       id: 141,
  //       pid: 1,
  //       width: 100,
  //       isSort: true,
  //       label: 'staticCheck.detail.question.invalid',
  //       prop: 'invalidCount',
  //     }
  //   ]
  // },
  {
    id: 12,
    pid: 0,
    width: 150,
    label: 'staticCheck.list.complexity',
    prop: 'cyclomaticComplexityPerFile',
    isSort: true,
    isfixed: 'right'
  },
  {
    id: 13,
    pid: 0,
    width: 150,
    label: 'staticCheck.list.duplicationRatio',
    prop: 'duplicationRatio',
    isSort: true,
    isfixed: 'right'
  },
  // {
  //   id: 14,
  //   pid: 0,
  //   width: 150,
  //   label: 'staticCheck.list.codeLine',
  //   prop: 'codeLine',
  //   isSort: true,
  //   isDefault: true
  // },
  {
    id: 15,
    pid: 0,
    width: 150,
    label: 'staticCheck.list.fileDuplicationRatio',
    prop: 'fileDuplicationRatio',
    isSort: true
    // isfixed: 'right'
  },
  {
    id: 16,
    pid: 0,
    label: 'staticCheck.list.taskResult',
    width: 120,
    prop: 'codeCheckStatus',
    isDefault: true,
    isResult: true,
    disabled: true,
    isfixed: 'right',
    filters: [
      { label: i18n.t('staticCheck.list.pass'), value: 'pass' },
      { label: i18n.t('staticCheck.list.failed'), value: 'failed' }
    ],
    filterType: 'radio'
  }
]
export const fullColumns: Array<ColumnItem> = [
  {
    id: 1,
    pid: 0,
    label: 'common.project',
    width: 140,
    prop: 'projectName',
    isDefault: true,
    disabled: true
  },
  {
    id: 2,
    pid: 0,
    label: 'common.repo',
    width: 140,
    prop: 'repoNameEn',
    linkUrl: 'gitUrl',
    isLink: true,
    isDefault: true,
    disabled: true
  },
  {
    id: 3,
    pid: 0,
    label: 'common.branch',
    width: 140,
    prop: 'git_branch',
    isDefault: true,
    disabled: true
  },
  {
    id: 4,
    pid: 0,
    label: 'staticCheck.list.executeTime',
    width: 160,
    prop: 'executeTime',
    isDefault: true,
    isTime: true,
    disabled: true
  },

  {
    id: 5,
    pid: 0,
    label: 'staticCheck.list.taskStatus',
    width: 100,
    prop: 'codeCheckStatus',
    isDefault: true,
    isStatus: true
  },
  {
    id: 6,
    pid: 0,
    label: 'common.dataTime',
    width: 130,
    prop: 'dateTime',
    isSort: true,
    isDefault: true,
    isTimeStamp: true
  },
  {
    id: 7,
    pid: 0,
    width: 180,
    label: 'staticCheck.list.unresolvedCount',
    prop: 'issueCount',
    isDefault: true,
    list: [
      {
        id: 120,
        pid: 1,
        width: 100,
        isSort: true,
        label: 'staticCheck.detail.question.unhandled',
        prop: 'issue_count',
      },
      {
        id: 121,
        pid: 1,
        width: 100,
        isSort: true,
        label: 'staticCheck.detail.question.examine',
        prop: 'inReviewCount',
      }
    ]
  },
  {
    id: 8,
    pid: 0,
    label: 'staticCheck.list.resolvedCount',
    width: 180,
    prop: 'solve_count',
    isSort: true,
    isDefault: true
  },
  {
    id: 10,
    pid: 0,
    label: 'staticCheck.list.ignoreCount',
    width: 180,
    prop: 'ignoreCount',
    isDefault: true,
    list: [
      {
        id: 140,
        pid: 1,
        width: 100,
        isSort: true,
        label: 'staticCheck.detail.question.ignored',
        prop: 'ignoreCount',
      },
      {
        id: 141,
        pid: 1,
        width: 100,
        isSort: true,
        label: 'staticCheck.detail.question.invalid',
        prop: 'invalidCount',
      }
    ]
  },
  {
    id: 11,
    pid: 0,
    width: 180,
    label: 'staticCheck.list.complexity',
    prop: 'cyclomatic_complexity_per_file',
    isSort: true,
    isfixed: 'right'
  },
  {
    id: 12,
    pid: 0,
    width: 180,
    label: 'staticCheck.list.duplicationRatio',
    prop: 'duplication_ratio',
    isSort: true,
    isfixed: 'right'
  },
  {
    id: 13,
    pid: 0,
    width: 180,
    label: 'staticCheck.list.codeLine',
    prop: 'code_line',
    isSort: true,
    // isfixed: 'right',
    isDefault: true
  },
  {
    id: 14,
    pid: 0,
    width: 180,
    label: 'staticCheck.list.fileDuplicationRatio',
    prop: 'file_duplication_ratio',
    isSort: true
    // isfixed: 'right'
  },
  {
    id: 15,
    pid: 0,
    label: 'staticCheck.list.taskResult',
    width: 120,
    prop: 'codeCheckStatus',
    isDefault: true,
    isResult: true,
    disabled: true,
    isfixed: 'right',
    filters: [
      { label: i18n.t('staticCheck.list.pass'), value: 'pass' },
      { label: i18n.t('staticCheck.list.failed'), value: 'failed' }
    ],
    filterType: 'radio'
  }
]
