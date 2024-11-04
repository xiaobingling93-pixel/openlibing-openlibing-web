import i18n from '@/majun/src/i18n'
const officialReleaseColumns = [
  {
    label: 'platformRelease.reviewFormName',
    prop: 'reviewName',
    minWidth: '150',
    showToolTip: true,
    showImg: true,
    defaultImg: 'file',
    fnName: 'openReviewDetail'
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
    auth: 'publish:delete;publish:update',
    width: '150px',
    icons: [
      {
        label: 'platformRelease.edit',
        icon: 'iconfont icon-bianji1-copy',
        fnName: 'handleEdit',
        type: 'icon',
        auth: 'publish:update'
      },
      {
        label: 'platformRelease.delete',
        icon: 'iconfont icon-shanchu',
        fnName: 'handleDelete',
        type: 'icon',
        auth: 'publish:delete'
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
    auth: 'publish:delete;publish:update',
    width: '150px',
    icons: [
      {
        label: 'platformRelease.edit',
        icon: 'iconfont icon-bianji1-copy',
        fnName: 'handleEdit',
        type: 'icon',
        auth: 'publish:update'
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
    minWidth: 100
  },
  {
    label: 'platformRelease.taskTitle',
    prop: 'title',
    minWidth: 350,
    showToolTip: true
  },
  {
    label: 'platformRelease.associatedRepo',
    prop: 'repo',
    minWidth: 180,
    showToolTip: true
  },
  {
    label: 'vulnerabilityScanning.status',
    prop: 'issue_state',
    type: 'txtColored',
    className: 'statusColor',
    minWidth: 100
  },
  {
    label: 'workbench.priority',
    prop: 'priority',
    type: 'txtColored',
    className: 'priorityColor',
    minWidth: 120
  },
  {
    label: 'platformRelease.taskLeader',
    prop: 'assignee',
    minWidth: 120
  },
  {
    label: 'ruleConfigure.tag',
    prop: 'labels',
    showToolTip: true,
    minWidth: 120
  },
  {
    label: 'platformRelease.taskType',
    prop: 'issue_type',
    minWidth: 100
  },
  {
    label: 'home.sig',
    prop: 'sig',
    minWidth: 100
  },
  {
    label: 'CVETable.milestone',
    prop: 'milestone',
    minWidth: 150,
    showToolTip: true
  },
  {
    label: 'issueTrack.createTime',
    prop: 'created_at',
    minWidth: 120,
    showToolTip: true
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

export {
  officialReleaseColumns,
  securityScanTypeList,
  defaultScanColumns,
  scanStatusConfig,
  sigTableColumns,
  fieldTableColumns,
  versionIssueColumn,
  healthIndicatorsColumn,
  atPassRateColumn
}
