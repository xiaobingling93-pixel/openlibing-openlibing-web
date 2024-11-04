export const columns = [
  {
    label: 'common.project',
    prop: 'projectName'
  },
  {
    label: 'common.repo',
    prop: 'repoNameEn'
  },

  {
    label: 'staticCheck.list.executeTime',
    prop: 'date'
  },
  {
    label: 'staticCheck.list.failureErrorCode',
    minWidth: '120',
    prop: 'errorCode'
  },
  {
    label: 'home.failReason',
    minWidth: '300',
    prop: 'errorMsg',
    showToolTip: true
  }
]
