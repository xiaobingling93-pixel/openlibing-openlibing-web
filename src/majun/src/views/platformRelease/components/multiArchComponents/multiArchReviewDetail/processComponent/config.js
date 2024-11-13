const CAN_EXECUTE = 'can_execute';
const EXECUTING = 'executing';
const EXECUTE_FAILED = 'execute_failed';
const EXECUTE_SUCCESS = 'execute_success';

const publishStatusProp = {
  START_MODULE: "startModule" // 收集cve&bugfix
};

const horizontalTaskSteps = [
  {
    name: "platformRelease.collectCveAndBugfix",
    publishStatusProp: publishStatusProp.START_MODULE,
    fnName: "openCVETaskDialog"
  },
];

const statusColor = {
  失败: "red",
  已完成: "lightGreen",
  发布中: "yellow",
  待验证: 'lightBlue',
  待办的: 'lightBlue',
};

const operationColor = {
  refuse: "red",
  accept: "lightGreen",
};

const cveBugfixHeaderType = {
  issueTitle: '1',
  issueId: '2',
  type: '3',
  score: '4',
  software: '5',
  sourceType: '6',
  failMsg: '7',
  operation: '8'
}

export {
  horizontalTaskSteps,
  statusColor,
  operationColor,
  cveBugfixHeaderType
}

export {
  CAN_EXECUTE,
  EXECUTE_FAILED,
  EXECUTING,
  EXECUTE_SUCCESS,
  publishStatusProp
}