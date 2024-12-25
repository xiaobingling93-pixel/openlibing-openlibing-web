import { nanoid } from 'nanoid'
import router from '../../router'
import { messageTip } from '../../utils/loading'
import { windowOpenNewTab } from '@/majun/src/utils/until'
import { GITEE_BASE_URL } from '@/majun/src/assets/js/config.json'

// 二级节点model
export const TYPE_CODE = 'Code'
export const TYPE_BILL = 'Bill'
export const TYPE_SCA = 'Sca'
export const TYPE_PUBLISH = 'Publish'
export const TYPE_ISSUE = 'Issue'

const codeIcon = require('@/majun/src/assets/images/work_bench/code.png')
const scaIcon = require('@/majun/src/assets/images/work_bench/sca.png')
const supportIcon = require('@/majun/src/assets/images/work_bench/support.png')
const publishIcon = require('@/majun/src/assets/images/work_bench/publish.png')

// 三级节点type
export const INC = 'inc'
export const FULL = 'full'
export const PR = 'pr'
export const SCA = 'sca'
export const DEMAND = 'demand'
export const REPAIR = 'repair'
export const CONSULT = 'consulting'
export const PLATFORM = 'platform'
export const ISSUE = 'issueItem'

// 服务单跳转地址
const billLinkUrl = {
  'dispose': '/service', // 我的服务单
  'check': '/management/issue',
  'query': '/servicerecord', // 历史服务
  'bill': '/protectiveNet/issueTrack'
}

// 问题详情tab名称
const codeDetailTabItem = {
  back: 'myExamine',
  apply: 'myAplication',
  history: 'examineHistory'
}

// sca审核tab名称
const scaCheckPageTab = {
  back: 'review',
  apply: 'confirm',
  history: 'history'
}

// 服务单跳转
function linkToBill (row, mode) {
  let { problemType, id, status, serviceModule, headerId } = row
  const currentUserId = ''
  const isOpenDetail = '1'
  let path = ''
  if (mode === 'back') {
    // 我的待办
    if (status === 0) {
      path = billLinkUrl['bill']
    } else if (status === 1) {
      path = billLinkUrl['dispose']
    } else if (status === 2) {
      path = billLinkUrl['query']
    }
  } else if (mode === 'apply') {
    // 我的申请
    path = billLinkUrl['query']
  } else if (mode === 'history') {
    // 审批历史
    if (headerId === currentUserId) { // 责任人为当前用户
      path = billLinkUrl['dispose']
    } else {
      path = billLinkUrl['bill']
    }
  }
  const { href } = router.resolve({
    path,
    query: { problemType, id, status, serviceModule, isOpenDetail }
  })
  windowOpenNewTab(href)
}

// 发布平台详情跳转
function linkToPublish (row) {
  const { href } = router.resolve({
    path: '/develop/platformRelease/updateVersion',
    query: {
      reviewId: row.reviewId
    }
  })
  windowOpenNewTab(href)
}

// pr跳转码云
function linkToGitee (row, mode) {
  let { projectName, repoName, mrId } = row
  let url = `${GITEE_BASE_URL}/${projectName}/${repoName}/pulls/${parseInt(mrId)}`
  windowOpenNewTab(url)
}

// 跳转码云issue
function linkToGiteeIssue (row) {
  let { htmlUrl } = row
  windowOpenNewTab(htmlUrl)
}

// 跳转问题详情
function linkToDetail (row, mode) {
  let { type, taskId, markId, id, applyId, applyAssociatedIds } = row
  let url = ''
  if (taskId && markId && id) {
    if (type === INC) {
      url = `/code/incrementchecks/inc/${taskId}/reports/${markId}/detail`
    } else {
      url = `/code/dailychecks/dailycheck/${markId}/${taskId}/detail`
    }
    const { href } = router.resolve({
      path: url,
      query: { id, tagName: codeDetailTabItem[mode], count: applyAssociatedIds.length }
    })
    windowOpenNewTab(href)
  } else if (type === SCA && applyId) {
    url = '/personalScandTaskInfor'
    const { href } = router.resolve({
      path: url,
      query: { type: 'notification', tabName: scaCheckPageTab[mode], applyId }
    })
    windowOpenNewTab(href)
  } else {
    messageTip('error', '参数错误')
  }
}

// 树形菜单栏目
const treeNode = [
  {
    id: '1',
    label: 'workbench.MyToDo',
    icon: require('@/majun/src/assets/images/work_bench/todo.png'),
    model: 'back',
    children: [
      {
        id: '1-1',
        label: 'common.code',
        model: TYPE_CODE,
        icon: codeIcon,
        propName: 'backCodeTotal',
        value: 0,
        children: [
          {
            id: '1-1-1',
            label: 'controlCenter.Incrementcheck',
            type: INC,
            propName: 'backincCount',
            value: 0
          },
          {
            id: '1-1-2',
            label: 'controlCenter.Dailycheck',
            type: FULL,
            propName: 'backfullCount',
            value: 0
          },
          {
            id: '1-1-3',
            label: 'incrementView.pr',
            type: PR,
            propName: 'backprCount',
            value: 0
          }
        ]
      },
      {
        id: '1-2',
        label: 'controlCenter.ultrasca',
        model: TYPE_SCA,
        icon: scaIcon,
        propName: 'backScaTotal',
        value: 0,
        children: [
          {
            id: '1-2-1',
            label: 'controlCenter.ultsource',
            type: SCA,
            propName: 'backscaCount',
            value: 0
          }
        ]

      },
      {
        id: '1-3',
        label: 'common.issueTrack',
        model: TYPE_BILL,
        icon: supportIcon,
        propName: 'backBillTotal',
        value: 0,
        children: [
          {
            id: '1-3-1',
            label: 'workbench.NewDemand',
            propName: 'backdemandCount',
            type: DEMAND,
            value: 0
          },
          {
            id: '1-3-2',
            label: 'workbench.ProblemFixing',
            propName: 'backrepairCount',
            type: REPAIR,
            value: 0
          },
          {
            id: '1-3-3',
            label: 'workbench.Consulting',
            propName: 'backconsultCount',
            type: CONSULT,
            value: 0
          }
        ]
      },
      {
        id: '1-4',
        label: 'controlCenter.publish',
        model: TYPE_PUBLISH,
        icon: publishIcon,
        propName: 'backPublishTotal',
        value: 0,
        children: [
          {
            id: '1-4-1',
            label: 'controlCenter.platformRelease',
            propName: 'backpublishReviewCount',
            type: PLATFORM,
            value: 0
          }
        ]
      },
      {
        id: '1-5',
        label: 'Issues',
        model: TYPE_ISSUE,
        icon: scaIcon,
        propName: 'backissueCount',
        value: 0,
        children: [
          {
            id: '1-5-1',
            label: 'Issues',
            type: ISSUE,
            propName: 'backissueCount',
            value: 0
          }
        ]
      }
    ]
  },
  {
    id: '2',
    label: 'staticCheck.MyApplication',
    icon: require('@/majun/src/assets/images/work_bench/apply.png'),
    model: 'apply',
    children: [
      {
        id: '2-1',
        label: 'common.code',
        propName: 'applyCodeTotal',
        model: TYPE_CODE,
        icon: codeIcon,
        value: 0,
        children: [
          {
            id: '2-1-1',
            label: 'controlCenter.Incrementcheck',
            type: INC,
            propName: 'applyincCount',
            value: 0

          },
          {
            id: '2-1-2',
            label: 'controlCenter.Dailycheck',
            type: FULL,
            propName: 'applyfullCount',
            value: 0
          },
          {
            id: '2-1-3',
            label: 'incrementView.pr',
            type: PR,
            propName: 'applyprCount',
            value: 0
          }
        ]
      },
      {
        id: '2-2',
        label: 'controlCenter.ultrasca',
        model: TYPE_SCA,
        icon: scaIcon,
        propName: 'applyScaTotal',
        value: 0,
        children: [
          {
            id: '2-2-1',
            label: 'controlCenter.ultsource',
            type: SCA,
            propName: 'applyscaCount',
            value: 0
          }
        ]

      },
      {
        id: '2-3',
        label: 'common.issueTrack',
        model: TYPE_BILL,
        icon: supportIcon,
        propName: 'applyBillTotal',
        value: 0,
        children: [
          {
            id: '2-3-1',
            label: 'workbench.NewDemand',
            type: DEMAND,
            propName: 'applydemandCount',
            value: 0

          },
          {
            id: '2-3-2',
            label: 'workbench.ProblemFixing',
            type: REPAIR,
            propName: 'applyrepairCount',
            value: 0
          },
          {
            id: '2-3-3',
            label: 'workbench.Consulting',
            type: CONSULT,
            propName: 'applyconsultCount',
            value: 0
          }
        ]
      },
      {
        id: '2-4',
        label: 'controlCenter.publish',
        model: TYPE_PUBLISH,
        icon: publishIcon,
        propName: 'applyPublishTotal',
        value: 0,
        children: [
          {
            id: '2-4-1',
            label: 'controlCenter.platformRelease',
            propName: 'applypublishReviewCount',
            type: PLATFORM,
            value: 0
          }
        ]
      },
      {
        id: '2-5',
        label: 'Issues',
        model: TYPE_ISSUE,
        icon: scaIcon,
        propName: 'applyissueCount',
        value: 0,
        children: [
          {
            id: '2-5-1',
            label: 'Issues',
            type: ISSUE,
            propName: 'applyissueCount',
            value: 0
          }
        ]
      }
    ]
  },
  {
    id: '3',
    label: 'staticCheck.ApprovalHistory',
    icon: require('@/majun/src/assets/images/work_bench/history.png'),
    model: 'history',
    children: [
      {
        id: '3-1',
        label: 'common.code',
        model: TYPE_CODE,
        icon: codeIcon,
        propName: 'historyCodeTotal',
        value: 0,
        children: [
          {
            id: '3-1-1',
            label: 'controlCenter.Incrementcheck',
            type: INC,
            propName: 'historyincCount',
            value: 0
          },
          {
            id: '3-1-2',
            label: 'controlCenter.Dailycheck',
            type: FULL,
            propName: 'historyfullCount',
            value: 0
          },
          {
            id: '3-1-3',
            label: 'incrementView.pr',
            type: PR,
            propName: 'historyprCount',
            value: 0
          }
        ]
      },
      {
        id: '3-2',
        label: 'controlCenter.ultrasca',
        model: TYPE_SCA,
        icon: scaIcon,
        propName: 'historyScaTotal',
        value: 0,
        children: [
          {
            id: '3-2-1',
            label: 'controlCenter.ultsource',
            type: SCA,
            propName: 'historyscaCount',
            value: 0
          }
        ]
      },
      {
        id: '3-3',
        label: 'common.issueTrack',
        model: TYPE_BILL,
        icon: supportIcon,
        propName: 'historyBillTotal',
        value: 0,
        children: [
          {
            id: '3-3-1',
            label: 'workbench.NewDemand',
            type: DEMAND,
            propName: 'historydemandCount',
            value: 0
          },
          {
            id: '3-3-2',
            label: 'workbench.ProblemFixing',
            type: REPAIR,
            propName: 'historyrepairCount',
            value: 0
          },
          {
            id: '3-3-3',
            label: 'workbench.Consulting',
            type: CONSULT,
            propName: 'historyconsultCount',
            value: 0
          }
        ]
      },
      {
        id: '3-4',
        label: 'controlCenter.publish',
        model: TYPE_PUBLISH,
        icon: publishIcon,
        propName: 'historyPublishTotal',
        value: 0,
        children: [
          {
            id: '3-4-1',
            label: 'controlCenter.platformRelease',
            propName: 'historypublishReviewCount',
            type: PLATFORM,
            value: 0
          }
        ]
      },
      {
        id: '3-5',
        label: 'Issues',
        model: TYPE_ISSUE,
        icon: scaIcon,
        propName: 'historyissueCount',
        value: 0,
        children: [
          {
            id: '3-5-1',
            label: 'Issues',
            type: ISSUE,
            propName: 'historyissueCount',
            value: 0
          }
        ]
      }
    ]

  }
]
// 树形菜单样式定义
const treeStyleConfig = {
  1: {
    style: {
      fontSize: '16px',
      lineHeight: '20px',
      marginTop: '2px'
    },
    imgStyle: {
      marginRight: '9px',
      marginLeft: '9px'
    }
  },
  2: {
    style: {
      fontSize: '14px'
    },
    imgStyle: {
      marginRight: '9px',
      marginLeft: '9px'
    }
  },
  3: {
    style: {
      fontSize: '14px',
      marginLeft: '38px'
    }
  }

}
// 代码表格表头
const codeTableHeader = [
  {
    id: nanoid(),
    label: 'workbench.title',
    props: 'title',
    isTip: true
  },
  {
    id: nanoid(),
    label: 'staticCheck.applicant',
    props: 'userName'
  },
  {
    id: nanoid(),
    label: 'staticCheck.reviewer',
    props: 'reviewerName'
  },
  {
    id: nanoid(),
    label: 'staticCheck.state',
    props: 'status'
  },

  {
    id: nanoid(),
    label: 'staticCheck.time',
    props: 'createTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss'
  },
  {
    id: nanoid(),
    label: 'ruleConfigure.operated',
    props: 'operate',
    button: true,
    buttonName: 'staticCheck.list.detail',
    fnName: linkToDetail,
    width: 100
  }
]
// 服务单表格表头
const billTableHeader = [
  {
    id: nanoid(),
    label: 'workbench.title',
    props: 'title',
    isTip: true
  },
  {
    id: nanoid(),
    label: 'ruleConfigure.createTime',
    props: 'createDate',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss'
  },
  {
    id: nanoid(),
    label: 'workbench.questionType',
    props: 'problemType'
  },
  {
    id: nanoid(),
    label: 'issueTrack.exhibitor',
    props: 'createrName'
  },
  {
    id: nanoid(),
    label: 'staticCheck.reviewer',
    props: 'manager'
  },
  {
    id: nanoid(),
    label: 'workbench.director',
    props: 'header',
    width: 200
  },
  {
    id: nanoid(),
    label: 'staticCheck.state',
    props: 'status'
  },
  {
    id: nanoid(),
    label: 'workbench.Progress',
    props: 'progress'
  },
  {
    id: nanoid(),
    fixed: 'right',
    label: 'ruleConfigure.operated',
    props: 'operate',
    buttonName: 'staticCheck.list.detail',
    button: true,
    fnName: linkToBill,
    width: 100
  }
]

// 平台发布表格表头
const publishTableHeader = [
  {
    id: nanoid(),
    label: 'workbench.applicationName',
    props: 'taskName',
    isTip: true
  },
  {
    id: nanoid(),
    label: 'ruleConfigure.createTime',
    props: 'createTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss'
  },
  {
    id: nanoid(),
    label: 'staticCheck.state',
    props: 'status'
  },
  {
    id: nanoid(),
    label: 'cve.type',
    props: 'reviewType'
  },
  {
    id: nanoid(),
    label: 'ruleConfigure.operated',
    props: 'operate',
    buttonName: 'staticCheck.list.detail',
    button: true,
    fnName: linkToPublish,
    width: 100
  }
]

// PR表格
const prTableHeader = [
  {
    id: nanoid(),
    label: 'workbench.title',
    props: 'title',
    width: 500,
    isTip: true
  },
  {
    id: nanoid(),
    label: 'communityPanel.community',
    props: 'projectName'
  },
  {
    id: nanoid(),
    label: 'communityPanel.repo',
    props: 'repoName'
  },
  {
    id: nanoid(),
    label: 'staticCheck.state',
    props: 'state'
  },
  {
    id: nanoid(),
    label: 'ruleConfigure.createTime',
    props: 'createdAt',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss'
  },
  {
    id: nanoid(),
    label: 'ruleConfigure.operated',
    props: 'operate',
    buttonName: 'staticCheck.list.detail',
    button: true,
    fnName: linkToGitee,
    width: 100
  }

]
// issue表格
const issueTableHeader = [
  {
    id: nanoid(),
    label: 'workbench.issueNumber',
    props: 'issueNumber',
    width: 120

  },
  {
    id: nanoid(),
    label: 'issueTrack.issueTitle',
    props: 'title',
    width: 450,
    isTip: true
  },
  {
    id: nanoid(),
    label: 'communityPanel.community',
    props: 'projectName',
    width: 150,
    filters: [],
    filterType: 'radio'
  },
  {
    id: nanoid(),
    label: 'staticCheck.list.taskStatus',
    props: 'issueState',
    width: 130,
    filters: [],
    filterType: 'radio',
    iconList: {
      '待办的': {
        color: '#fff',
        bg: '#E9824A'
      },
      '已完成': {
        color: '#4971FF',
        bg: '#fff'
      },
      '已拒绝': {
        bg: '#DF6A79',
        color: '#fff'
      },
      '进行中': {
        bg: '#4971FF',
        color: '#fff'
      },
      'other': {
        bg: '#B0B0B0',
        color: '#fff'
      }
    }
  },
  {
    id: nanoid(),
    label: 'workbench.priority',
    props: 'priority',
    width: 150,
    defineBg: {
      0: '#B0B0AF',
      1: '#F09437',
      2: '#3E89F7',
      3: '#F09437',
      4: '#DA2F29'
    },
    switchStatus: {
      0: '无优先级',
      1: '不重要',
      2: '次要',
      3: '主要',
      4: '严重'
    },
    filters: [
      { label: '无优先级', value: 0 },
      { label: '不重要', value: 1 },
      { label: '次要', value: 2 },
      { label: '主要', value: 3 },
      { label: '严重', value: 4 }
    ],
    filterType: 'radio'
  },
  {
    id: nanoid(),
    label: 'cve.type',
    props: 'issueType',
    width: 100,
    filters: [],
    filterType: 'radio'
  },
  {
    id: nanoid(),
    label: 'vulnerabilityScanning.creator',
    props: 'author',
    width: 150
  },
  {
    id: nanoid(),
    label: 'CVETable.person',
    props: 'assigne',
    width: 150
  },
  {
    id: nanoid(),
    label: 'CVETable.milestone',
    props: 'milestoneTitle',
    width: 150
  },
  {
    id: nanoid(),
    label: 'workbench.MilestoneStartTime',
    props: 'milestoneCreatedAt',
    width: 160,
    isTime: true
  },
  {
    id: nanoid(),
    label: 'workbench.DeadlineForMilestones',
    props: 'milestoneDueOn',
    width: 160,
    isTime: true
  },
  {
    id: nanoid(),
    label: 'workbench.ScheduledStartTime',
    props: 'planStartTime',
    width: 180,
    isTime: true
  },
  {
    id: nanoid(),
    label: 'workbench.PlannedCompletionTime',
    props: 'planEndTime',
    width: 180,
    isTime: true
  },
  {
    id: nanoid(),
    label: 'workbench.OverdueDays',
    props: 'overdueDays',
    width: 100,
    style: {
      color: '#F06077'
    }
  },
  {
    id: nanoid(),
    label: 'ruleConfigure.operated',
    props: 'operate',
    buttonName: 'staticCheck.list.detail',
    button: true,
    fnName: linkToGiteeIssue,
    width: 100,
    fixed: 'right'
  }
]

export {
  treeNode,
  treeStyleConfig,
  codeTableHeader,
  billTableHeader,
  prTableHeader,
  publishTableHeader,
  issueTableHeader
}
