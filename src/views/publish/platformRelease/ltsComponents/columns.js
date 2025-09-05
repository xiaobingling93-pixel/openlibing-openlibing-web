import i18n from '@/i18n.js'
const { t } = i18n.global
const officialReleaseColumns = [
  {
    label: 'platformRelease.reviewFormName',
    prop: 'reviewName',
    minWidth: '150',
    showToolTip: true,
    showImg: true,
    defaultImg: 'file',
    fnName: 'openReviewDetail',
    clickAuth: 'publish:lts:base'
  },
  { label: 'platformRelease.creatorName', prop: 'creatorName', showImg: true, defaultImg: 'avatar' },
  { label: 'platformRelease.createTime', prop: 'createTime' },
  {
    label: 'platformRelease.status',
    prop: 'status',
    type: 'txtColored',
    className: 'statusColor',
    filterAble: true,
    filterType: 'radio',
    filters: [
      { label: t('platformRelease.underReview'), value: '评审中' },
      { label: t('platformRelease.complete'), value: '完成' },
    ]
  },
  { label: 'platformRelease.operation',
    prop: 'operation',
    width: '200',
    auth: 'publish:lts:base',
    icons: [
      {
        label: 'platformRelease.edit',
        icon: 'iconfont icon-bianji1-copy',
        fnName: 'handleEdit',
        type: 'icon',
      },
      {
        label: 'platformRelease.delete',
        icon: 'iconfont icon-shanchu',
        fnName: 'handleDelete',
        type: 'icon',
      }
    ]}
]

// 安全扫描--扫描项
const securityScanTypeList = [
  // 病毒
  { 
    label: 'platformRelease.VirusScanning',
    prop: 'haveVirusScan',
    children: [
      { label: 'CVETable.total', prop: 'virusScanSummary_total' },
      { label: 'home.success', prop: 'virusScanSummary_success' },
      { label: 'home.failed', prop: 'virusScanSummary_fail' },
    ]
  },
  // 验签
  { 
    label: 'platformRelease.VerifySignatureResult',
    prop: 'haveVerifySignature',
    children: [
      { label: 'CVETable.total', prop: 'verifySignatureSummary_total' },
      { label: 'home.success', prop: 'verifySignatureSummary_success' },
      { label: 'home.failed', prop: 'verifySignatureSummary_fail' },
    ]
  },
  // Sbom
  { 
    label: 'common.sbomTaskInfor',
    prop: 'haveSbomStatus',
    children: []
  },
   // 漏洞
  {
    label: 'vulnerabilityScanning.vulnerabilityScanning',
    prop: 'haveBinaryVulnerabilityScan',
    children: [
      { label: 'platformRelease.componentsNumber', prop: 'binaryVulnerabilitySummary_component' },
      { label: 'platformRelease.vulnerabilitiesNumber', prop: 'binaryVulnerabilitySummary_vuln' },
      {
        label: 'platformRelease.operation',
        prop: 'operation',
        icons: [
          {
            label: 'platformRelease.viewReport',
            type: 'icon',
            fnName: 'viewVulnReport',
            icon: 'iconfont icon-chakan',
          }
        ]
      }
    ]
  }
]

// 安全扫描--table
const defaultScanColumns = [
  {
    label: 'vulnerabilityScanning.task',
    prop: 'taskName', showImg: true,
    defaultImg: 'file',
    showToolTip: true,
    minWidth: '120'
  },
  {
    label: 'vulnerabilityScanning.status',
    prop: 'scanStatusZh',
    type: 'txtColored',
    className: 'statusColor'
  },
]
// 安全扫描-- 任务状态(not_execut、executing、execute_success、execute_failed)
const scanStatusConfig = [
  { value : 'not_execut', color: 'lightBlue', label: 'platformRelease.executed' },
  { value : 'executing', color: 'orange', label: 'home.running' },
  { value : 'execute_success', color: 'lightGreen', label: 'home.success' },
  { value : 'execute_failed', color: 'red', label: 'home.failed' }
]

// 发布设置--sig组
const sigTableColumns = [
  { label: 'common.userGroupManage', prop: 'sigMemberRole' },
  { label: 'platformRelease.personnel', prop: 'sigMemberName' },
  {
    label: 'platformRelease.operation',
    prop: 'operation',
    auth: 'publish:lts:config',
    width: '150px',
    icons: [
      {
        label: 'platformRelease.edit',
        icon: 'iconfont icon-bianji1-copy',
        fnName: 'handleEdit',
        type: 'icon',
        auth: 'publish:lts:config'
      },
      {
        label: 'platformRelease.delete',
        icon: 'iconfont icon-shanchu',
        fnName: 'handleDelete',
        type: 'icon',
        auth: 'publish:lts:config'
      }
    ]
  }
]

// 发布设置--评审领域
const fieldTableColumns = [
  { label: 'platformRelease.reviewItem', prop: 'itemName' },
  { label: 'CVETable.responsibleTeam', prop: 'responsibleTeam' },
  { label: 'platformRelease.reviewSig', prop: 'sigName' },
  {
    label: 'platformRelease.operation',
    prop: 'operation',
    auth: 'publish:lts:config',
    width: '150px',
    icons: [
      {
        label: 'platformRelease.edit',
        icon: 'iconfont icon-bianji1-copy',
        fnName: 'handleEdit',
        type: 'icon',
        auth: 'publish:lts:config'
      }
    ]
  }
]

// 发布设置--版本号管理
const versionNumTableColumns = [
  { label: 'platformRelease.number', prop: 'index', width: '250' },
  { label: 'platformRelease.versionNum', prop: 'versionName' },
  {
    label: 'platformRelease.operation',
    prop: 'operation',
    width: '150px',
    auth: 'publish:lts:config',
    icons: [
      {
        label: 'platformRelease.edit',
        icon: 'iconfont icon-bianji1-copy',
        fnName: 'handleEdit',
        type: 'icon',
        auth: 'publish:lts:config'
      },
      {
        label: 'platformRelease.delete',
        icon: 'iconfont icon-shanchu',
        fnName: 'handleDelete',
        type: 'icon',
        show: 'canDelete',
        auth: 'publish:lts:config'
      }
    ]
  }
]

// 发布设置--issue责任人管理
const issuePersonTableColumns = [
  { label: 'platformRelease.number', prop: 'index', width: '100' },
  { label: 'ruleConfigure.uniqueIdentification', prop: 'ownerLogin' },
  { label: 'platformRelease.userName', prop: 'ownerName' },
  { label: 'staticCheck.scanning.remark', prop: 'ownerRemark' },
  { label: 'platformRelease.boundary', prop: 'domain' },
  { label: 'platformRelease.field', prop: 'department' },
  {
    label: 'platformRelease.operation',
    prop: 'operation',
    width: '150px',
    auth: 'publish:lts:config:issueOwner',
    icons: [
      {
        label: 'platformRelease.edit',
        icon: 'iconfont icon-bianji1-copy',
        fnName: 'handleEdit',
        type: 'icon',
        auth: 'publish:lts:config:issueOwner',
      },
      {
        label: 'platformRelease.delete',
        icon: 'iconfont icon-shanchu',
        fnName: 'handleDelete',
        type: 'icon',
        auth: 'publish:lts:config:issueOwner',
      }
    ]
  }
]

//版本问题解决率
const versionIssueColumn = [
  {
    label: 'platformRelease.taskNumber',
    prop: 'number',
    fnName: 'goPath',
    minWidth: 100,
    filterAble: true,
  },
  {
    label: 'platformRelease.taskTitle',
    prop: 'title',
    minWidth: 350,
    showToolTip: true,
    filterAble: true,
  },
  {
    label: 'platformRelease.associatedRepo',
    prop: 'repo',
    minWidth: 180,
    showToolTip: true,
    filterAble: true,
  },
  {
    label: 'vulnerabilityScanning.status',
    prop: 'issue_state',
    type: 'txtColored',
    className: 'statusColor',
    minWidth: 100,
    filterAble: true,
  },
  {
    label: 'workbench.priority',
    prop: 'priority',
    type: 'txtColored',
    className: 'priorityColor',
    minWidth: 120,
    filterAble: true,
  },
  {
    label: 'platformRelease.taskLeader',
    children: [
      {
        label: 'ruleConfigure.uniqueIdentification',
        prop: 'assignee',
        minWidth: 100,
        showToolTip: true,
        filterAble: true,
      },
      {
        label: 'platformRelease.userName',
        prop: 'ownerName',
        minWidth: 100,
        showToolTip: true,
        filterAble: true,
      },
      {
        label: 'staticCheck.scanning.remark',
        prop: 'ownerRemark',
        minWidth: 100,
        showToolTip: true,
        filterAble: true,
      },
      {
        label: 'platformRelease.boundary',
        prop: 'domain',
        minWidth: 100,
        showToolTip: true,
        filterAble: true,
      },
      {
        label: 'platformRelease.field',
        prop: 'department',
        minWidth: 100,
        showToolTip: true,
        filterAble: true,
      },
    ]
  },
  {
    label: 'platformRelease.testProposer',
    prop: 'author',
    minWidth: 120,
    showToolTip: true,
    filterAble: true,
  },
  {
    label: 'ruleConfigure.tag',
    prop: 'labels',
    showToolTip: true,
    minWidth: 120,
    filterAble: true,
  },
  {
    label: 'platformRelease.taskType',
    prop: 'issue_type',
    minWidth: 100,
    filterAble: true,
  },
  {
    label: 'home.sig',
    prop: 'sig',
    minWidth: 100,
    showToolTip: true,
    filterAble: true,
  },
  {
    label: 'CVETable.milestone',
    prop: 'milestone',
    minWidth: 150,
    showToolTip: true,
    filterAble: true,
  },
  {
    label: 'issueTrack.createTime',
    prop: 'created_at',
    minWidth: 120,
    showToolTip: true,
    filterAble: true,
  },
  {
    label: 'platformRelease.stayTime',
    prop: 'stayTime',
    minWidth: 120,
    showToolTip: true,
    filterAble: true,
  },
]

//构建健康度
const healthIndicatorsColumn = [
  { label: 'platformRelease.name', prop: 'firstName', center: true },
  { label: '', prop: 'secondName', center: true },
  { 
    label: 'platformRelease.versionDeliverables',
    prop: 'deliverableName',
    minWidth: 200
  },
  { label: 'platformRelease.volume', prop: 'deliverableSize' },
  { label: 'platformRelease.buildStatus', prop: 'buildingResult' }
]

//AT通过率
const atPassRateColumn = [
  { label: 'Test', prop: 'testSuiteName' },
  { label: 'aarch64', prop: 'arrch64Status', flagProp: 'arrch64Switch' },
  { label: 'x86_64', prop: 'x8664Status', flagProp: 'x8664Switch' },
]

//新增需求清单
const requirementListColumn = [
  { label: 'platformRelease.issue', prop: 'issue', fnName: 'goPath' },
  { label: 'platformRelease.feature', prop: 'feature' },
  { label: 'platformRelease.requirementStatus', prop: 'status' },
  { label: 'platformRelease.sig', prop: 'sig' },
  { label: 'platformRelease.owner', prop: 'owner', fnName: 'goPath' },
]

//开源合规满足度
const openSourceComplianceColumns = [
  { label: 'platformRelease.codeRepository', prop: 'repository', fnName: 'goPath' },
  { label: 'platformRelease.latestScanningTime', prop: 'scanTime' },
  {
    label: 'vulnerabilityScanning.status',
    prop: 'scanResult',
    type: 'txtColored',
    className: 'statusColor'
  },
  { label: 'common.branch', prop: 'branch' },
  { label: 'platformRelease.commitId', prop: 'commitId' },
  { label: 'platformRelease.alarmTotalNum', prop: 'riskFileNum', fnName: 'goSca' },
  {
    label: 'platformRelease.pendingAlarmsNum',
    children: [
      { label: 'CVETable.total', prop: 'highRiskUnconfirmedFileNum', fnName: 'goSca' },
      { label: 'platformRelease.licenseReferenceRisk', prop: 'licenseunConfirmedFileNum', fnName: 'goSca' },
      { label: 'platformRelease.copyrightRisk', prop: 'copyrightunConfirmedFileNum', fnName: 'goSca' },
      { label: 'platformRelease.licenseCopyrightRisk', prop: 'copyrightAndLicenseunConfirmedFileNum', fnName: 'goSca' },
    ]
  },
  {
    label: 'platformRelease.processedAlarmsNum',
    children: [
      { label: 'CVETable.total', prop: 'confirmedFileNum', fnName: 'goSca' },
      { label: 'platformRelease.manualQuantity', prop: 'confirmedByManual', fnName: 'goSca' },
      { label: 'platformRelease.automaticallyQuantity', prop: 'confirmedByRobotNum', fnName: 'goSca' },
    ]
  },
]

// 转测领域评审列表
const reviewAndDecisionColumns = [
  { label: 'platformRelease.reviewItem', prop: 'itemName' },
  { label: 'home.sig', prop: 'sigName', minWidth: '150', showToolTip: true },
  { label: 'issueTrack.manager', prop: 'approvalUserName' },
  { label: 'platformRelease.reviewComments', prop: 'approvalContent', minWidth: '150' },
  {
    label: 'platformRelease.assessmentResults',
    prop: 'approvalStatus',
    type: 'matchValue',
    className: 'statusColor',
    width: '150',
    options: [
      { label: 'platformRelease.pendingApproval', value: '0', color: 'darkBlue' },
      { label: 'platformRelease.passed', value: '1', color: 'lightGreen' },
      { label: 'platformRelease.rejected', value: '2', color: 'red' },
    ]
  }
]

export {
  officialReleaseColumns,
  securityScanTypeList,
  defaultScanColumns,
  scanStatusConfig,
  sigTableColumns,
  fieldTableColumns,
  versionNumTableColumns,
  versionIssueColumn,
  healthIndicatorsColumn,
  atPassRateColumn,
  requirementListColumn,
  openSourceComplianceColumns,
  reviewAndDecisionColumns,
  issuePersonTableColumns,
}
