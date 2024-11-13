import Ascend from '../assets/images/ascend-logo.png'
import Kunpeng from '../assets/images/kunpeng-logo.svg'

/**
 * name：栏目名字
 * icon：一级栏目未激活时的图标
 * activeIcon：一级栏目激活图标
 * isExtend：当前栏目是否展开
 * children：子栏目列表
 *    auth:栏目权限设置
 */
const menu = [
  {
    name: 'controlCenter.Code',
    icon: '../assets/images/menu/代码默认.png',
    activeIcon: '../assets/images/menu/代码选中.png',
    isExtend: false,
    auth: 'code',
    children: [
      {
        path: '/code/incrementchecks',
        name: 'controlCenter.Incrementcheck',
        auth: 'code_access_control:query'
      },
      {
        path: '/code/dailychecks',
        name: 'controlCenter.Dailycheck',
        auth: 'daily_check:query'
      },
      {
        path: '/code/prReview',
        name: 'controlCenter.PR_review',
        auth: 'code_pr_review'
      }
      // {
      //   path: '/antipoisoning/poisoningdetail',
      //   name: 'AntiPoison'
      // }
    ]
  },
  {
    name: 'controlCenter.Measurement',
    icon: '../assets/images/menu/测试默认.png',
    activeIcon: '../assets/images/menu/测试选中.png',
    isExtend: false,
    auth: 'radis_test',
    children: [
      {
        path: '/measurement/measuremanage',
        name: 'controlCenter.measuremanage',
        auth: 'test_manage'
      }
    ]
  },
  {
    name: 'controlCenter.ultrasca',
    icon: '../assets/images/menu/制品默认.png',
    activeIcon: '../assets/images/menu/制品选中.png',
    isExtend: false,
    auth: 'products',
    children: [
      {
        path: '/personalScandTaskInfor',
        name: 'controlCenter.ultsource',
        auth: 'ultra_sca'
      },
      {
        path: '/licenseboard',
        name: 'controlCenter.scaboard',
        auth: 'sca_board'
      },
      {
        path: '/license',
        name: 'controlCenter.metadata',
        auth: 'meta_data_platform'
      }
    ]
  },
  {
    name: 'controlCenter.publish',
    icon: '../assets/images/menu/发布部署默认.png',
    activeIcon: '../assets/images/menu/发布部署选中.png',
    isExtend: false,
    auth: 'publish',
    children: [
      {
        path: '/develop/platformRelease',
        name: 'controlCenter.platformRelease',
        auth: 'publish'
      },
      {
        path: '/develop/public',
        name: 'controlCenter.line',
        auth: 'publish_assembly_line'
      }
    ]
  },
  {
    name: 'controlCenter.vulnerability',
    icon: '../assets/images/menu/漏洞默认.png',
    activeIcon: '../assets/images/menu/漏洞选中.png',
    isExtend: false,
    auth: 'cve',
    children: [
      {
        path: '/cloud/cve',
        name: 'controlCenter.loophole',
        auth: 'loophole_view:query'
      }
    ]
  },

  {
    name: 'common.warehouseManagement',
    icon: '../assets/images/menu/社区度量默认.png',
    activeIcon: '../assets/images/menu/社区度量选中.png',
    isExtend: false,
    auth: 'code_manager',
    children: [
      {
        name: 'common.repoConfig',
        path: '/protectiveNet/warehouseManagement',
        auth: 'repo_manage:query'
      },
      {
        name: 'ruleConfigure.ruleSetEntry',
        path: '/protectiveNet/ruleconfigure',
        auth: 'rule_set_config:query'
      },
      {
        name: 'common.poisoningRule',
        path: '/protectiveNet/poisoningRuleconfigure',
        auth: 'poisoning_rule_set:query'
      },
      {
        name: 'ruleConfigure.SensitiveWordSet',
        path: '/protectiveNet/sensitiveConfigure',
        auth: 'sensitive_rule_set'
      }
    ]
  },

  {
    name: 'common.issueTrackManagement',
    icon: '../assets/images/menu/运营运维默认.png',
    activeIcon: '../assets/images/menu/运营运维选中.png',
    isExtend: false,
    auth: 'feedback_manager:query',
    children: [
      {
        name: 'common.issueTrackManagement',
        path: '/protectiveNet/issueTrack',
        auth: 'feedback_manager:query'
      },
      {
        name: 'common.issueDeleteManagement',
        path: '/protectiveNet/issueDelete',
        auth: 'feedback_manager:query'
      }
    ]
  }
]

const asideMenu = [
  {
    name: 'common.code',
    icon: '../assets/images/management/code.png',
    auth: 'code',
    children: [
      {
        name: 'common.poisoningRuleConfigure',
        path: '/management/poisoningRuleconfigure',
        auth: 'poisoning_rule:query'
      },
      {
        name: 'common.SensitiveConfig',
        path: '/management/sensitiveConfigure',
        auth: 'sensitive_rule:query'
      }
    ]
  },

  {
    name: 'common.promise',
    icon: '../assets/images/management/permission.png',
    description: '',
    children: [
      {
        name: 'common.userManage',
        path: '/management/user',
        description: '',
        auth: 'user:query'
      },
      {
        name: 'common.userGroupManage',
        path: '/management/usergroup',
        description: '',
        auth: 'group:query'
      },
      {
        name: 'common.menu',
        path: '/management/authority',
        description: '',
        auth: 'menu:query'
      }
    ]
  },

  {
    name: 'controlCenter.operating',
    icon: '../assets/images/management/competencyCenter.png',
    auth: 'measure',
    children: [
      {
        name: 'controlCenter.incrementView',
        path: '/management/incrementView',
        auth: 'codecheck_board'
      },
      {
        name: 'controlCenter.quality',
        path: '/management/quality/committerver',
        auth: 'committer_board:query'
      },
      {
        name: 'controlCenter.shieldAsalysis',
        path: '/management/shieldanalysis',
        auth: 'shieldanalysis:query'
      },
      {
        path: '/management/dashboard',
        name: 'controlCenter.Dashboard',
        auth: 'measurement_of_statistical:query'
      }
    ]
  },

  {
    name: 'controlCenter.runOperations',
    icon: '../assets/images/management/operation.png',
    auth: 'operating',
    children: [
      {
        path: '/management/mothlyreport',
        name: 'controlCenter.monthReport',
        auth: 'operating_monthly_report'
      },
      {
        path: '/management/opsoverview',
        name: 'controlCenter.operateBoard',
        auth: 'operations_board'
      },
      {
        path: '/management/kpiBoard',
        name: 'controlCenter.kpiBoard',
        auth: 'kpi_dashboard'
      },
      {
        name: 'common.feedbacks',
        path: '/management/feedback/issue',
        auth: 'feedback:query'
      },
      {
        name: 'common.alarmMonitoring',
        path: '/management/alarmMonitoring',
        auth: 'alarm'
      },
      {
        name: 'common.CheckFailureDashboard',
        path: '/management/checkFailedBoard',
        auth: 'check_failed_board'
      }
    ]
  },

  {
    name: 'common.systemSet',
    icon: '../assets/images/management/system.png',
    children: [
      {
        name: 'common.syscommunity',
        path: '/management/syscommunity',
        auth: 'community_manage:query'
      }
    ]
  },
  {
    name: 'common.log',
    icon: '../assets/images/management/log.png',
    auth: 'log:query',
    children: [
      {
        name: 'common.securityLog',
        path: '/management/loginlog'
      },
      {
        name: 'common.businessLog',
        path: '/management/operationlog'
      }
    ]
  }
]

const feedbackModuleList = [
  { value: 'code', name: '代码' },
  { value: 'cicd', name: 'CICD' },
  { value: 'test', name: '测试' },
  { value: 'product', name: '制品' },
  { value: 'releaseDeploy', name: '发布部署' },
  { value: 'communityMetrics', name: '社区度量' },
  { value: 'runOperate', name: '运维运营' },
  { value: 'compotenceCenter', name: '能力中心' },
  { value: 'config', name: '后台配置' },
  { value: 'other', name: '其他' }
]

// 服务单类型，不要更改name值，特别是咨询类！！！！。
const feedbackTypeList = [
  { value: 'newDemand', label: 'workbench.NewDemand', name: '新需求' },
  { value: 'problemRepair', label: 'workbench.ProblemFixing', name: '问题修复' },
  { value: 'counsel', label: 'workbench.Consulting', name: '咨询类' }
]

export { menu, asideMenu, feedbackModuleList, feedbackTypeList }
