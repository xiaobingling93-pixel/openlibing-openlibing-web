import { ref } from 'vue';

// 基本信息
const baseInfoConfig = ref([
  { label: '仓库', prop: 'repoName' },
  { label: '分支', prop: 'targetBranch' },
  { label: '创建人', prop: 'creatorName' },
  { label: '创建时间', prop: 'createTime' },
]);

//病毒扫描表格
const virusScanColumns = ref([
  {
    label: '总数',
    prop: 'total',
    fnName: 'openVirusScanDialog',
    operationModule: '查看病毒扫描详情',
  },
  { label: '成功', prop: 'success' },
  { label: '失败', prop: 'fail' },
]);

//病毒扫描结果弹窗表格
const virusScanDialogColumns = ref([
  { label: '文件名称', prop: 'fileName', showToolTip: true },
  {
    label: '扫描结果',
    prop: 'scanResult',
    type: 'txtColored',
    className: 'virusScanResultColor',
  },
  { label: '扫描详情', prop: 'scanDetails' },
]);

//病毒扫描结果颜色配置
const virusScanResultColors = ref({
  fail: 'red',
  success: 'lightGreen',
});

//发布仓地址表格
const publishWarehouseColumns = ref([
  {
    label: 'URL',
    prop: 'url',
    fnName: 'goPath',
    operationModule: '查看发布仓详情',
  },
]);

// 状态配置-病毒扫描
const virusScanStatusConfig = ref({
  0: 'can_execute', //待执行
  1: 'executing', //执行中
  2: 'execute_success', //执行成功
  3: 'execute_failed', //执行失败
});

// 状态配置-发布软件包
const reviewStatusConfig = ref({
  0: 'can_execute', //评审中
  1: 'executing', //发布中
  2: 'execute_failed', //发布失败
  3: 'execute_success', //发布成功
});

// 状态配置-发布评审
const releaseReviewStatusConfig = ref({
  0: 'can_execute', //待执行
  1: 'executing', //执行中
  2: 'execute_success', //执行成功
  3: 'execute_failed', //执行失败
});

export {
  baseInfoConfig,
  virusScanColumns,
  virusScanDialogColumns,
  publishWarehouseColumns,
  virusScanResultColors,
  virusScanStatusConfig,
  reviewStatusConfig,
  releaseReviewStatusConfig,
};
