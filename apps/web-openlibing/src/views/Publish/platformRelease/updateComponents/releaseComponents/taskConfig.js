const EXECUTE_TAG = 'tagStatus'; // 执行Tag
const START_MODULE = 'startModule'; // 收集cve
const COLLECT_BUGFIX_RESULT = 'collectBugfixResult'; // 收集Bugfix
const BASELINE = 'checkBaseline'; // 需求基线
const VERSION = 'checkVersion'; // 启动版本检查
const RADIATEST_AT_TEST = 'queryRadiaAtResult'; // AT测试结果
const REPO = 'createOrUpdateRepo'; // 导入测试repo
const GET_AT_TEST_ISO_URL = 'getAtTestIsoUrl'; // 构建ISO镜像
const RADIA_AT_TEST = 'radiaAtTest'; // radiaTest上的AT测试结果
const CVE_MANAGER = 'generateSecurityAnnouncement'; // 生成安全公告
const RADIA_VERSION_TEST = 'radiaVersionTest'; // radiaTest—版本测试结果
const REVIEW = 'reviewResult'; // 评审
const REVIEW_COMMENT_RESULT = 'reviewCommentResult'; // 评审总状态
const CVRF_AND_UPDATE_INFO = 'cvrfAndUpdateInfo'; // cvrf及updateinfo同步
const PUSH_PUBLISH_BULLETIN = 'pushPublishBulletin'; // 发布归档
const VIRUS_SCANNING = 'virusScan'; // 病毒扫描
const PUBLICITY_ISSUE_ADDRESS_RESULT = 'publicityIssueAddressResult'; // 同步到公示链接
const VULNERABILITY_SCANNING = 'binaryVulnerabilityScan'; // 漏洞扫描
const VERIFY_SIGNATURE_RESULT = 'verifySignatureResult'; // 验签
const PUBLISH_CVRF_DATA = 'publishCvrfData'; // unaffected CVE及SA同步
const RELEASE_TOOLS_SOFTWARE_RESULT = 'releaseToolsSoftwareResult'; // 发布软件包
const ARBITRATE_RESULT = 'arbitrateResult'; // 仲裁人意见填写
const SIGN_AND_ISSUE_RESULT = 'signAndIssueResult'; // 签发
const RELEASE_SAFE_NOTICE_RESULT = 'releaseSafeNoticeResult'; // 发布公告
const GENERATE_SAFE_NOTICE_RESULT = 'generateSafeNoticeResult'; // 生成CVE公告
const GENERATE_BUGFIX_SAFE_NOTICE_RESULT = 'generateBugfixSafeNoticeResult'; // 生成缺陷公告
const CONFIRM_CVE_NOTICE_STATUS = 'confirmCveNoticeStatus'; // 确认CVE公告
const EXECUTE_SBOM_RESULT = 'executeSbomResult'; // Sbom扫描,
const CVRF_TO_CSAF = 'fileArchiveStatus'; // CVRF转化CSAF
const FILE_ARCHIVING = 'executeFileArchiveStatus'; // 文件归档

const taskSteps = [
  {
    name: 'platformRelease.CollectCVE',
    prop: 'startModule',
    orient: 'horizontal',
    publishStatusProp: START_MODULE,
    fnName: 'startCollectCVETask',
  },
  {
    name: 'platformRelease.CollectBugfix',
    prop: 'collectBugfixResult',
    orient: 'horizontal',
    publishStatusProp: COLLECT_BUGFIX_RESULT,
    fnName: 'startCollectBugfixTask',
  },
  {
    name: 'platformRelease.requirementBaseline',
    prop: 'baseline',
    orient: 'horizontal',
    publishStatusProp: BASELINE,
    fnName: 'startBaselineTask',
  },
  {
    name: 'platformRelease.StartVersionCheck',
    prop: 'version',
    orient: 'horizontal',
    publishStatusProp: VERSION,
    fnName: 'startVersionTask',
  },
  {
    name: 'platformRelease.ImportTestRepo',
    prop: 'repo',
    orient: 'horizontal',
    publishStatusProp: REPO,
    fnName: 'startRepoTask',
  },
  // { name: 'platformRelease.ATTestResults', prop: 'queryRadiaAtResult', orient: 'horizontal', publishStatusProp: RADIATEST_AT_TEST, fnName: 'startAtTestTask' },
  // { name: '构建ISO镜像', prop: 'getAtTestIsoUrl', orient: 'vertical', publishStatusProp: GET_AT_TEST_ISO_URL, refresh: true },
  // { name: 'radiaTest上的AT测试结果：',
  //   prop: 'radiaTestInfo',
  //   orient: 'vertical',
  //   hasResult: true,
  //   urlProp: 'AT',
  //   publishStatusProp: RADIA_AT_TEST,
  //   refresh: true },
  // { name: '生成转测邮件', prop: 'email', orient: 'vertical', publishStatusProp: 'sendEmail' },

  {
    name: 'platformRelease.SynchronizeLink',
    prop: 'publicityIssueAddressResult',
    orient: 'vertical',
    hasExecuteBtn: true,
    publishStatusProp: PUBLICITY_ISSUE_ADDRESS_RESULT,
    fnName: 'startPublicityIssueAddressTask',
  },
  {
    name: 'platformRelease.VirusScanning',
    prop: 'virusScanning',
    orient: 'vertical',
    publishStatusProp: VIRUS_SCANNING,
    fnName: 'startVirusScanTask',
    hasExecuteBtn: true,
    taskResultTable: {
      dataProp: 'virusScanResultData',
      title: 'platformRelease.VirusScanResults',
      toggleProp: 'virusScan',
      columnsProp: 'virusColumns',
      openDialogFnName: 'openVirusScanDialog',
    },
  },
  {
    name: 'platformRelease.VulnerabilityBinaryScanning',
    prop: 'vulnerabilityScanning',
    orient: 'vertical',
    hasExecuteBtn: true,
    publishStatusProp: VULNERABILITY_SCANNING,
    fnName: 'startVulnScanTask',
    taskResultTable: {
      dataProp: 'binaryVulnerabilityScanResult',
      title: 'platformRelease.VulnerabilityBinaryScanResults',
      toggleProp: 'binaryVuln',
      columnsProp: 'binaryVulnerabilityScanColumns',
      openDialogFnName: 'openVulnerabilityDialog',
    },
  },
  // {
  //   name: '生成安全公告',
  //   prop: 'cvemanger',
  //   orient: 'vertical',
  //   publishStatusProp: CVE_MANAGER,
  //   refresh: true
  // },
  // {
  //   name: 'platformRelease.RadiaTestResults',
  //   prop: 'radiaTest',
  //   orient: 'vertical',
  //   hasResult: true,
  //   urlProp: 'version',
  //   publishStatusProp: RADIA_VERSION_TEST,
  //   refresh: true
  // },
  // 验签
  {
    name: 'platformRelease.VerifySignatureResult',
    prop: 'verifySignatureResult',
    orient: 'vertical',
    publishStatusProp: VERIFY_SIGNATURE_RESULT,
    hasExecuteBtn: true,
    fnName: 'startVerifySignatureTask',
    taskResultTable: {
      dataProp: 'verifySignatureResultData',
      title: 'platformRelease.VerifySignatureTableRes',
      toggleProp: 'verifySignatureResult',
      columnsProp: 'verifySignatureColumns',
      openDialogFnName: 'openVerifySignatureDialog',
    },
  },
  // {
  //   name: "platformRelease.executeSbomResult",
  //   prop: "executeSbomResult",
  //   orient: "vertical",
  //   publishStatusProp: EXECUTE_SBOM_RESULT,
  //   hasExecuteBtn: true,
  //   fnName: "startExecuteSbomResultTask",
  //   taskResultTable: {
  //     dataProp: 'executeSbomResultData',
  //     title: 'platformRelease.executeSbomResultTableTitle',
  //     toggleProp: 'executeSbomResult',
  //     columnsProp: 'executeSbomResultColumns',
  //     openDialogFnName: 'openSbomScan'
  //   }
  // },
  {
    name: 'platformRelease.review',
    prop: 'review',
    orient: 'vertical',
    publishStatusProp: REVIEW_COMMENT_RESULT,
  },
];

const taskStepsVertival = [
  // { name: 'unaffected CVE及SA同步', publishStatusProp: PUBLISH_CVRF_DATA, fnName: 'oneClickRelease', hasLine: false },
  // { name: 'cvrf及updateinfo同步', publishStatusProp: CVRF_AND_UPDATE_INFO, fnName: 'getCvrfAndUpdateInfo', hasLine: true },
  {
    name: 'platformRelease.PublishingSoftwarePackages',
    publishStatusProp: RELEASE_TOOLS_SOFTWARE_RESULT,
    fnName: 'releaseToolsSoftware',
    hasLine: true,
  },
  {
    name: 'platformRelease.executeTag',
    publishStatusProp: EXECUTE_TAG,
    fnName: 'releaseTagEverything',
    hasLine: true,
  },
  {
    name: 'platformRelease.GenerateAnnouncements',
    publishStatusProp: GENERATE_SAFE_NOTICE_RESULT,
    hasLine: true,
    notHasRestart: true,
  },
  {
    name: 'platformRelease.GenerateDefectAnnouncements',
    publishStatusProp: GENERATE_BUGFIX_SAFE_NOTICE_RESULT,
    hasLine: true,
    notHasRestart: true,
  },
  {
    name: 'platformRelease.confirmCVEAnnouncement',
    publishStatusProp: CONFIRM_CVE_NOTICE_STATUS,
    hasLine: true,
    notHasRestart: true,
  },
  {
    name: 'platformRelease.Announcement',
    publishStatusProp: RELEASE_SAFE_NOTICE_RESULT,
    hasLine: true,
    notHasRestart: true,
  },
  {
    name: 'platformRelease.cvrfToCsaf',
    publishStatusProp: CVRF_TO_CSAF,
    hasLine: true,
    notHasRestart: true,
  },
  {
    name: 'platformRelease.fileArchiving',
    publishStatusProp: FILE_ARCHIVING,
    hasLine: true,
    notHasRestart: true,
  },
  {
    name: 'platformRelease.PublishArchive',
    publishStatusProp: PUSH_PUBLISH_BULLETIN,
    fnName: 'getPushPublishBulletinInfo',
    hasLine: false,
  },
];

const taskUrl = {
  baseline: '/publish/jenkins/checkBaseline',
  version: '/publish/jenkins/checkVersions',
  repo: '/publish/jenkins/operateTestingRepo',
  email: '/publish/jenkins/sendDataAndEmail',
  cveManager: '/publish/jenkins/generateSecurityAnnouncement',
  queryRadiaAtResult: '/publish/jenkins/triggerQueryAtTestResult',
  virusScanning: '/publish/jenkins/executeVirusScanning',
  publicityIssueAddressResult: '/publish/platformRelease/publicityIssueAddress',
  verifySignatureResult: '/publish/platformRelease/verifySignature',
  executeSbomResult: '/publish/platformRelease/executeSbom',
};

const reStartTaskUrls = {
  radiaAtTest: '/publish/jenkins/triggerAtTest',
  radiaVersionTest: '/publish/jenkins/triggerGetMilestoneName',
  getAtTestIsoUrl: '/publish/jenkins/triggerGetIsoUrl',
};

const jobNames = {
  version: 'check-versions',
  repo: 'operate-repo',
  email: 'send-email',
};

const isTableHidden = {
  baseline: false,
  atTest: false,
  testingRepo: false,
  virusScan: false,
  verifySignatureResult: false,
  binaryVuln: false,
  executeSbomResult: false,
};

export {
  EXECUTE_TAG,
  START_MODULE,
  COLLECT_BUGFIX_RESULT,
  BASELINE,
  VERSION,
  RADIATEST_AT_TEST,
  REPO,
  GET_AT_TEST_ISO_URL,
  RADIA_AT_TEST,
  CVE_MANAGER,
  RADIA_VERSION_TEST,
  REVIEW,
  REVIEW_COMMENT_RESULT,
  CVRF_AND_UPDATE_INFO,
  PUSH_PUBLISH_BULLETIN,
  VIRUS_SCANNING,
  PUBLICITY_ISSUE_ADDRESS_RESULT,
  VULNERABILITY_SCANNING,
  VERIFY_SIGNATURE_RESULT,
  PUBLISH_CVRF_DATA,
  RELEASE_TOOLS_SOFTWARE_RESULT,
  ARBITRATE_RESULT,
  SIGN_AND_ISSUE_RESULT,
  RELEASE_SAFE_NOTICE_RESULT,
  GENERATE_SAFE_NOTICE_RESULT,
  FILE_ARCHIVING,
  EXECUTE_SBOM_RESULT,
  taskSteps,
  taskStepsVertival,
  taskUrl,
  reStartTaskUrls,
  jobNames,
  isTableHidden,
};
