const CAN_EXECUTE = 'can_execute';
const EXECUTING = 'executing';
const EXECUTE_FAILED = 'execute_failed';
const EXECUTE_SUCCESS = 'execute_success';

const publishStatusProp = {
  START_MODULE: 'saveCveAndBugfixStatus', // 收集cve&bugfix
  CREATE_OR_UPDATE_REPO: 'createOrUpdateRepo', // 导入测试repo
  RELEASE_TOOLS_SOFTWARE_RESULT: 'releaseSoftwareResult', // 发布软件包
  SIGN_AND_ISSUE_RESULT: 'releaseDecisionStatus', // 发布决策
  RELEASE_SAFE_NOTICE_RESULT: 'releaseSafeNoticeResult', // 发布公告
};

// publishStatusProp: 节点执行状态字段
// relatedNodeProp: 相关联节点
const horizontalTaskSteps = [
  {
    name: 'platformRelease.collectCveAndBugfix',
    publishStatusProp: publishStatusProp.START_MODULE,
    fnName: 'openCVETaskDialog',
  },
  {
    name: 'platformRelease.ImportTestRepo',
    publishStatusProp: publishStatusProp.CREATE_OR_UPDATE_REPO,
    relatedNodeProp: publishStatusProp.START_MODULE,
    fnName: 'startRepoTask',
  },
];

const verticalTaskSteps = [
  {
    name: 'platformRelease.decisionMake',
    publishStatusProp: publishStatusProp.SIGN_AND_ISSUE_RESULT,
    relatedNodeProp: publishStatusProp.CREATE_OR_UPDATE_REPO,
    hasLoginName: true,
  },
  {
    name: 'platformRelease.PublishingSoftwarePackages',
    publishStatusProp: publishStatusProp.RELEASE_TOOLS_SOFTWARE_RESULT,
    relatedNodeProp: publishStatusProp.SIGN_AND_ISSUE_RESULT,
    hasExecuteBtn: true,
    fnName: 'handleReleaseToolsSoftware',
    taskResultTableConfig: {
      dataProp: 'warehouseAddress',
      title: 'platformRelease.publishResult',
      columnsProp: 'publishWarehouseAddressColumns',
      handleTableFnName: 'goPath',
    },
  },
  {
    name: 'platformRelease.Announcement',
    publishStatusProp: publishStatusProp.RELEASE_SAFE_NOTICE_RESULT,
    relatedNodeProp: publishStatusProp.RELEASE_TOOLS_SOFTWARE_RESULT,
    hasExecuteBtn: true,
    fnName: 'handlePublishAnnouncement',
    taskResultTableConfig: {
      dataProp: 'releaseSafeNoticeResultDetails',
      title: 'platformRelease.publishResult',
      columnsProp: 'publishAnnouncementColumns',
      handleTableFnName: 'goPath',
    },
  },
];

const statusColor = {
  失败: 'red',
  已完成: 'lightGreen',
  发布中: 'yellow',
  待验证: 'lightBlue',
  待办的: 'lightBlue',
};

const noticeStatusColors = {
  未发布: 'red',
  已发布: 'lightGreen',
};

const operationColor = {
  refuse: 'red',
  accept: 'lightGreen',
};

const cveBugfixHeaderType = {
  issueTitle: '1',
  issueId: '2',
  type: '3',
  score: '4',
  software: '5',
  sourceType: '6',
  failMsg: '7',
  operation: '8',
  noticeStatus: '9',
  sourceCodeTestName: '10',
};

export {
  horizontalTaskSteps,
  verticalTaskSteps,
  statusColor,
  noticeStatusColors,
  operationColor,
  cveBugfixHeaderType,
};

export {
  CAN_EXECUTE,
  EXECUTE_FAILED,
  EXECUTING,
  EXECUTE_SUCCESS,
  publishStatusProp,
};
