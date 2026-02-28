import { $t } from '#/locales';

import { getPlatformReleaseReviewExperts } from '@/api/PlatformRelease/api';
const reviewColumns = [
  {
    label: 'platformRelease.ReviewContent',
    prop: 'content',
    minWidth: '300',
    showToolTip: true,
  },
  { label: 'platformRelease.version', prop: 'versionTypeStr' },
  {
    label: 'platformRelease.operation',
    prop: 'operation',
    icons: [
      {
        label: 'platformRelease.edit',
        type: 'icon',
        fnName: 'handleEdit',
        icon: 'iconfont icon-bianji1-copy',
      },
      {
        label: 'platformRelease.delete',
        type: 'icon',
        icon: 'iconfont icon-shanchu',
        fnName: 'handleDelete',
      },
    ],
  },
];

const releaseColumns = [
  {
    label: 'platformRelease.versionNum',
    prop: 'versionNum',
    minWidth: '250',
    showToolTip: true,
    showImg: true,
    defaultImg: 'file',
    fnName: 'handlePublish',
  },
  { label: 'platformRelease.version', prop: 'versionType' },
  {
    label: 'platformRelease.creatorName',
    prop: 'creatorName',
    showImg: true,
    defaultImg: 'avatar',
  },
  { label: 'platformRelease.createTime', prop: 'createTime', width: '200' },
  {
    label: 'platformRelease.status',
    prop: 'status',
    type: 'txtColored',
    width: '100',
    className: 'statusColor',
    filterAble: true,
    filterType: 'radio',
    filters: [
      { label: $t('platformRelease.underReview'), value: '评审中' },
      { label: $t('platformRelease.pass'), value: '通过' },
      { label: $t('platformRelease.complete'), value: '完成' },
    ],
  },
  {
    label: 'platformRelease.operation',
    prop: 'operation',
    width: '180',
    icons: [
      {
        label: 'platformRelease.edit',
        icon: 'iconfont icon-bianji1-copy',
        fnName: 'handleEdit',
        type: 'icon',
        show: 'canEditAndDelete',
      },
      {
        label: 'platformRelease.delete',
        icon: 'iconfont icon-shanchu',
        fnName: 'handleDelete',
        type: 'icon',
        show: 'canEditAndDelete',
      },
      {
        label: 'platformRelease.history',
        icon: 'iconfont icon-shijianchuo',
        fnName: 'openHistoryDialog',
        type: 'icon',
      },
      {
        label: 'staticCheck.scanning.export',
        icon: 'iconfont icon-download1641806197857',
        fnName: 'downloadFile',
        type: 'icon',
        show: 'canDownload',
      },
    ],
  },
];

const publishHistoryColumns = [
  {
    label: 'platformRelease.operationRecords',
    prop: 'content',
    minWidth: '200',
    showToolTip: true,
  },
  {
    label: 'platformRelease.operationResult',
    prop: 'statusZh',
    type: 'txtColored',
    className: 'statusColor',
  },
  {
    label: 'platformRelease.OperationTime',
    prop: 'operateTime'
  },
  {
    label: 'platformRelease.operator',
    prop: 'operateZh',
    showToolTip: true,
  },
];

const softwarePackageColumns = [
  { label: 'platformRelease.number', type: '', prop: 'index', width: '100' },
  {
    label: 'platformRelease.packageName',
    prop: 'fullPath',
    minWidth: '300',
    showToolTip: true,
    showImg: true,
    defaultImg: 'txt',
  },
  {
    label: 'platformRelease.operation',
    prop: 'operation',
    width: '200',
    icons: [
      {
        label: 'platformRelease.delete',
        icon: '',
        fnName: 'handleDelete',
        type: 'txt',
      },
    ],
  },
];

const toPublishFilesColumns = [
  { label: 'platformRelease.number', prop: 'index', width: '100' },
  {
    label: 'platformRelease.fileName',
    prop: 'name',
    minWidth: '200',
    showToolTip: true,
    showImg: true,
    defaultImg: 'txt',
  },
  {
    label: 'platformRelease.sourcePath',
    prop: 'parentDir',
    showToolTip: true,
    minWidth: '300',
  },
  {
    label: 'platformRelease.releasePath',
    prop: 'targetPath',
    showToolTip: true,
    minWidth: '300',
  },
];

const publishIssuesColumns = [
  { label: 'platformRelease.number', prop: 'index', width: '100' },
  {
    label: 'platformRelease.issue',
    prop: 'issueNumber',
    minWidth: '100',
    showToolTip: true,
    showImg: true,
    defaultImg: 'txt',
    fnName: 'handleIssueClick',
  },
  {
    label: 'platformRelease.name',
    prop: 'title',
    showToolTip: true,
    minWidth: '300',
  },
  {
    label: 'platformRelease.status',
    prop: 'state',
    showToolTip: true,
    minWidth: '100',
    type: 'txtColored',
    className: 'issueStateColor',
  },
];

const softwarePackageColumnsDialog = [
  { label: 'platformRelease.number', type: '', prop: 'index', width: '100' },
  {
    label: 'platformRelease.packageName',
    prop: 'fullPath',
    minWidth: '400',
    showToolTip: true,
    showImg: true,
    defaultImg: 'txt',
  },
];

const fieldColumns = [
  { label: 'platformRelease.number', prop: 'index', width: '100' },
  { label: 'platformRelease.reviewItem', prop: 'content' },
];

// 发布评审页面
const fieldColumnsReview = [
  { label: 'platformRelease.number', prop: 'index', width: '100' },
  {
    label: 'platformRelease.reviewItem',
    prop: 'content',
    showToolTip: true,
    minWith: '250',
  },
  {
    label: 'platformRelease.reviewComments',
    prop: 'comment',
    // width: '200',
    icons: [
      {
        label: 'platformRelease.fillIn',
        type: 'txt',
        icon: 'iconfont icon-bianji1-copy',
        fnName: 'handleEditItem',
        hasPopover: true,
        popoverDisabledProp: 'isDisabled',
        toggleProp: 'isEdit',
      },
      {
        label: 'platformRelease.detail',
        type: 'txt',
        fnName: 'handleShowDetail',
        hasPopover: true,
        popoverDisabledProp: 'isDisabled',
        toggleProp: 'isDisabled',
      },
    ],
  },
  {
    label: 'platformRelease.assessmentResults',
    prop: 'status',
    width: '200',
    type: 'matchValue',
    className: 'statusColor',
    options: [
      { label: 'platformRelease.underReview', value: '00', color: 'lightBlue' },
      { label: 'platformRelease.pass', value: '01', color: 'lightGreen' },
      { label: 'platformRelease.fail', value: '02', color: 'red' },
      {
        label: 'platformRelease.notInvolving',
        value: '03',
        color: 'lightGray',
      },
      { label: 'platformRelease.mostPassed', value: '04', color: 'darkBlue' },
    ],
  },
];

const publishResultColumns = [
  { label: 'platformRelease.number', prop: 'index', width: '100' },
  {
    label: 'platformRelease.fileName',
    prop: 'name',
    minWidth: '200',
    showToolTip: true,
    showImg: true,
    defaultImg: 'txt',
  },
  {
    label: 'platformRelease.size',
    prop: 'size',
    minWidth: '100',
    showToolTip: true,
  },
  {
    label: 'platformRelease.releasePath',
    prop: 'targetPath',
    showToolTip: true,
    minWidth: '300',
  },
  {
    label: 'platformRelease.publishResult',
    prop: 'publishResult',
    minWidth: '100',
    type: 'txtColored',
    showToolTip: true,
    className: 'publishResultInsideColor',
  },
  {
    label: 'platformRelease.verifyResult',
    prop: 'verifyResult',
    minWidth: '100',
    type: 'txtColored',
    showToolTip: true,
    className: 'verifyResultColor',
  },
  // {
  //   label: '发布件归档',
  //   prop: 'sbomRef',
  //   minWidth: '100',
  //   link: true,
  //   showToolTip: true,
  //   fnName: 'handleSbomRefClick'
  // }
];

const verifySignatureDetailColumns = [
  { label: 'platformRelease.number', prop: 'index', width: '100' },
  {
    label: 'platformRelease.fileName',
    prop: 'name',
    minWidth: '200',
    showToolTip: true,
    showImg: true,
    defaultImg: 'txt',
  },
  {
    label: 'platformRelease.size',
    prop: 'size',
    minWidth: '100',
    showToolTip: true,
  },
  {
    label: 'platformRelease.releasePath',
    prop: 'targetPath',
    showToolTip: true,
    minWidth: '300',
  },
  {
    label: 'platformRelease.verifyResult',
    prop: 'verifyResult',
    minWidth: '100',
    type: 'txtColored',
    showToolTip: true,
    className: 'verifyResultColor',
  },
];

// 发布流程部分-需求基线
const pubishProcessColumns = [
  {
    label: 'platformRelease.name',
    prop: 'issueTitle',
    showToolTip: true,
    minWidth: '150',
    filterAble: true,
    filters: [],
  },
  {
    label: 'CVETable.IssueID',
    prop: 'issueId',
    link: true,
    fnName: 'goIssueUrl',
    minWidth: '100',
    filterAble: true,
    filters: [],
  },
  {
    label: 'cve.type',
    prop: 'type',
    filterAble: true,
    minWidth: '100',
    filters: [],
  },
  {
    label: 'platformRelease.score',
    prop: 'score',
    filterAble: true,
    minWidth: '100',
    filters: [],
  },
  {
    label: 'CVETable.softwarePackage',
    prop: 'software',
    showToolTip: true,
    filterAble: true,
    minWidth: '100',
    filters: [],
  },
  {
    label: 'platformRelease.AbiChange',
    prop: 'abiChange',
    minWidth: '100',
  },
  {
    label: 'platformRelease.source',
    prop: 'sourceType',
    minWidth: '120',
    filterAble: true,
    filters: [],
    showToolTip: true,
  },
  {
    label: 'platformRelease.errorMessage',
    prop: 'failMsg',
    minWidth: '150',
    filterAble: true,
    filters: [],
    showToolTip: true,
  },
  {
    label: 'platformRelease.transferTestSourceCode',
    prop: 'sourceCodeTestName',
    minWidth: '150',
    showToolTip: true,
    filterAble: true,
  },
  {
    label: 'platformRelease.status',
    prop: 'status',
    minWidth: '100',
    type: 'txtColored',
    className: 'statusColor',
  },
  {
    label: 'platformRelease.versionStatus',
    prop: 'versionStatus',
    minWidth: '100',
    fnName: 'handleVersionStatus',
    filterAble: true,
  },
  {
    label: 'platformRelease.operation',
    prop: 'operation',
    name: 'operations',
    type: 'txtColored',
    className: 'operationColor',
    filterAble: true,
    minWidth: '100',
    filters: [
      { label: $t('platformRelease.Accepted'), value: 'accept' },
      { label: $t('cve.rejected'), value: 'refuse' },
      { label: $t('feedBack.PendingProcessing'), value: 'unresolved' },
    ],
  },
  {
    label: 'platformRelease.announcementStatus',
    prop: 'noticeStatus',
    name: 'noticeStatus',
    type: 'txtColored',
    className: 'announcementStatusColor',
    filterAble: true,
    minWidth: '120',
    filters: [
      { label: $t('platformRelease.published'), value: '已发布' },
      { label: $t('platformRelease.unpublished'), value: '未发布' },
    ],
  },
];

const pubishProcessAtColumns = [
  {
    label: 'platformRelease.url',
    prop: 'testResultUrl',
    link: true,
    fnName: 'goPath',
  },
];

const pubishProcessRepoColumns = [
  { label: 'platformRelease.repoType', prop: 'repoType' },
  {
    label: 'platformRelease.url',
    prop: 'repoUrl',
    link: true,
    fnName: 'goPath',
  },
];

const versionNumManagementColumns = [
  { label: 'platformRelease.number', prop: 'index', width: '250' },
  { label: 'platformRelease.versionNum', prop: 'versionNumber' },
  { label: 'platformRelease.executeTag', prop: 'executeTag' },
  {
    label: 'platformRelease.multiArchitectureRelease',
    prop: 'multiArchitectureRelease',
  },
  {
    label: 'platformRelease.version',
    prop: 'versionTypeZh',
  },
  {
    label: 'platformRelease.operation',
    prop: 'operation',
    width: '150px',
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
      },
    ],
  },
];

// 软件包名称管理
const softwareRelationColumns = [
  { label: 'warehouse.WarehouseName', prop: 'software' },
  { label: 'platformRelease.sourcePackageName', prop: 'sourceCode' },
  { label: 'platformRelease.specName', prop: 'specName' },
  {
    label: 'platformRelease.operation',
    prop: 'operation',
    width: '150px',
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
      },
    ],
  },
];

// repo源配置
const repoSourceColumns = [
  { label: 'platformRelease.number', prop: 'index', width: '250' },
  { label: 'platformRelease.versionNum', prop: 'versionNumSub' },
  { label: 'platformRelease.softwarePackageName', prop: 'software' },
  { label: 'platformRelease.testRepoType', prop: 'repoType' },
  {
    label: 'platformRelease.operation',
    prop: 'operation',
    width: '150px',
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
      },
    ],
  },
];

// 验签结果
const verifySignatureCol = [
  {
    label: 'CVETable.total',
    prop: 'total',
    fnName: 'openResutTableDialog',
  },
  {
    label: 'home.success',
    prop: 'success',
    fnName: 'openResutTableDialog',
  },
  {
    label: 'home.failed',
    prop: 'fail',
    fnName: 'openResutTableDialog',
  },
];

// 病毒扫描结果
const virusScanColumns = [
  {
    label: 'CVETable.total',
    prop: 'total',
    fnName: 'openResutTableDialog',
  },
  {
    label: 'home.success',
    prop: 'pass',
    fnName: 'openResutTableDialog',
  },
  {
    label: 'home.failed',
    prop: 'fail',
    fnName: 'openResutTableDialog',
  },
];

// 病毒扫描结果
const virusScanDetailColumns = [
  {
    label: 'platformRelease.fileName',
    prop: 'fileName',
    showToolTip: true,
    minWidth: '150',
  },
  {
    label: 'platformRelease.scanResult',
    prop: 'virusScanResult',
    minWidth: '100',
    type: 'txtColored',
    className: 'virusScanResultColor',
  },
  {
    label: 'platformRelease.scanDetail',
    prop: 'details',
    showToolTip: true,
    minWidth: '150',
  },
];

// 漏洞二进制扫描结果
const binaryVulnerabilityScanColumns = [
  {
    label: 'vulnerabilityScanning.fileName',
    prop: 'name',
    minWidth: '150',
  },
  {
    label: 'platformRelease.componentsNumber',
    prop: 'component',
  },
  {
    label: 'platformRelease.vulnerabilitiesNumber',
    prop: 'vuln',
  },
  {
    label: 'platformRelease.operation',
    prop: 'operation',
    fnName: 'openResutTableDialog',
  },
];

// 发布归档
const publishAddressColumns = [
  {
    label: 'platformRelease.publishArchiveAddress',
    prop: 'archiveAddress',
    showToolTip: true,
    fnName: 'goPath',
  },
  // {
  //   label: 'platformRelease.publishWarehouseAddress',
  //   prop: 'warehouseAddress',
  //   showToolTip: true,
  //   fnName: 'goPath'
  // }
];

const publishWarehouseAddressColumns = [
  { label: 'platformRelease.repoType', prop: 'repoType' },
  { label: 'platformRelease.url', prop: 'repoUrl', fnName: 'goPath' },
];

const releaseSafeNoticeResultColumns = [
  { label: 'platformRelease.GenerateAnnouncementsType', prop: 'label' },
  { label: 'platformRelease.url', prop: 'url', fnName: 'goPath' },
];

const fileArchivingResultColumns = [
  { label: 'platformRelease.fileType', prop: 'label' },
  { label: 'platformRelease.url', prop: 'url', fnName: 'goPath' },
];

const executeSbomResultCol = [
  { label: 'platformRelease.name', prop: 'label' },
  { label: 'platformRelease.url', prop: 'url', fnName: 'openResutTableDialog' },
];

const reviewMaterialsColumns = [
  { label: 'platformRelease.materialName', prop: 'materialName', width: '200' },
  {
    label: 'platformRelease.materialUrl',
    prop: 'materialUrl',
    link: true,
    fnName: 'handleIssueClick',
  },
];

// tag执行结果
const tagStatusResultColumns = [
  { label: 'platformRelease.tagType', prop: 'label' },
  { label: 'platformRelease.tagName', prop: 'url' },
];

function exportFile(file, fileName) {
  const url = window.URL.createObjectURL(new Blob([file]));
  const aLink = document.createElement('a');
  aLink.style.display = 'none';
  aLink.href = url;
  aLink.setAttribute('download', fileName);
  document.body.appendChild(aLink);
  aLink.click();
  document.body.removeChild(aLink);
  window.URL.revokeObjectURL(url);
}

// 状态列表
const reviewStatusList = {
  '00': 'platformRelease.underReview', // 评审中
  '01': 'platformRelease.pass', // 通过
  '02': 'platformRelease.fail', // 不通过
  '03': 'platformRelease.notInvolving', // 不涉及
  execute_success: 'home.success', // 执行成功
  execute_failed: 'home.failed', // 执行失败
  executing: 'home.running', // 执行中
};

const OPERATE_TYPE = 'release-bot';

const CAN_EXECUTE = 'can_execute';
const EXECUTING = 'executing';
const EXECUTE_FAILED = 'execute_failed';
const EXECUTE_SUCCESS = 'execute_success';

// 平台发布--获取专家列表
export async function getPlatformExpertList(projectId) {
  const res = await getPlatformReleaseReviewExperts({
    params: {
      projectName: projectId,
    },
  });
  if (res.code === 200 && res.result.length) {
    return res.result;
  } else {
    return [];
  }
}

export {
  reviewColumns,
  releaseColumns,
  publishHistoryColumns,
  softwarePackageColumns,
  toPublishFilesColumns,
  publishIssuesColumns,
  softwarePackageColumnsDialog,
  fieldColumns,
  fieldColumnsReview,
  publishResultColumns,
  pubishProcessColumns,
  pubishProcessAtColumns,
  pubishProcessRepoColumns,
  reviewMaterialsColumns,
  virusScanColumns,
  virusScanDetailColumns,
  publishAddressColumns,
  binaryVulnerabilityScanColumns,
  reviewStatusList,
  OPERATE_TYPE,
  exportFile,
  CAN_EXECUTE,
  EXECUTE_FAILED,
  EXECUTING,
  EXECUTE_SUCCESS,
  publishWarehouseAddressColumns,
  releaseSafeNoticeResultColumns,
  fileArchivingResultColumns,
  verifySignatureCol,
  executeSbomResultCol,
  verifySignatureDetailColumns,
  versionNumManagementColumns,
  softwareRelationColumns,
  tagStatusResultColumns,
  repoSourceColumns,
};
