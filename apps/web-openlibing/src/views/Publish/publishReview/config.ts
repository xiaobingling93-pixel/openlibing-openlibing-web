import { ref } from 'vue';

// 发布评审列表
const publishReviewColumns = ref([
  {
    label: '产品名称',
    prop: 'productName',
    fnName: 'goDetail',
    operationModule: '查看发布评审详情',
  },
  {
    label: '版本号',
    prop: 'productVersion',
  },
  {
    label: '评审状态',
    prop: 'status',
    type: 'txtColored',
    className: 'statusColor',
  },
  { label: '创建时间', prop: 'createTime', type: 'date' },
  {
    label: '操作',
    prop: 'operation',
    width: '100',
    icons: [
      // {
      //   label: '修改',
      //   icon: 'iconfont icon-shezhi',
      //   fnName: 'handleUpdate',
      //   auth: 'platform_release_base',
      //   type: 'icon',
      //   operationModule: '修改发布评审',
      // },
      {
        label: '评审历史',
        icon: 'iconfont icon-shijianchuo',
        fnName: 'openHistoryDialog',
        auth: 'platform_release_base',
        type: 'icon',
        show: 'hasHistory',
        operationModule: '查看发布评审历史',
      },
      {
        label: '删除',
        icon: 'iconfont icon-shanchu',
        fnName: 'handleDelete',
        auth: 'platform_release_base',
        type: 'icon',
        show: 'canDelete',
        operationModule: '删除发布评审',
      },
    ],
  },
]);
// 发布评审列表-状态中文映射
const publishReviewStatusZh = ref({
  '-1': '新建',
  '0': '评审中',
  '1': '发布中',
  '2': '失败',
  '3': '成功',
});
// 发布评审列表-状态颜色配置
const publishReviewStatusColors = ref({
  新建: 'lightBlue',
  评审中: 'darkBlue',
  发布中: 'yellow',
  失败: 'red',
  成功: 'lightGreen',
});

// 发布模板列表
const publishTemplatecolumns = ref([
  {
    label: '发布模版名称',
    prop: 'templateName',
  },
  { label: '创建人', prop: 'creatorName' },
  { label: '创建时间', prop: 'createTime', type: 'date' },
  {
    label: '操作',
    prop: 'operation',
    width: '200',
    icons: [
      {
        label: '编辑',
        icon: 'iconfont icon-bianji1-copy',
        fnName: 'handleConfig',
        auth: 'platform_release_config',
        type: 'icon',
        operationModule: '编辑发布模版',
      },
      {
        label: '删除',
        icon: 'iconfont icon-shanchu',
        fnName: 'handleDelete',
        auth: 'platform_release_config',
        type: 'icon',
        operationModule: '删除发布模版',
      },
    ],
  },
]);

// 基本信息
const baseInfoConfig = ref([
  { label: '仓库', prop: 'repoName' },
  { label: '分支', prop: 'targetBranch' },
  { label: '创建人', prop: 'creatorName' },
  { label: '创建时间', prop: 'createTime' },
]);

// 病毒扫描表格
const virusScanColumns = ref([
  { label: '文件路径', prop: 'filePath', showToolTip: true },
  {
    label: '扫描结果',
    prop: 'scanResult',
    type: 'txtColored',
    className: 'virusScanResultColor',
    width: 120,
  },
  { label: '扫描详情', prop: 'scanDetails' },
  { label: '扫描时间', prop: 'createTime', width: 200 },
]);

// 病毒扫描结果颜色配置
const virusScanResultColors = ref({
  fail: 'red',
  success: 'lightGreen',
});

// 发布仓地址表格
const publishWarehouseColumns = ref([
  {
    label: '发布路径类型',
    prop: 'releaseMethod',
  },
  {
    label: '发布结果',
    prop: 'releaseStatusName',
  },
  {
    label: '发布地址',
    prop: 'softwareReleaseUrl',
    fnName: 'goPath',
    operationModule: '查看发布结果',
  },
  {
    label: '失败原因',
    prop: 'releaseFailedMessage',
  },
]);

// 状态配置-病毒扫描
const virusScanStatusConfig = ref({
  0: 'can_execute', // 待执行
  1: 'executing', // 执行中
  2: 'execute_success', // 执行成功
  3: 'execute_failed', // 执行失败
});

// 状态配置-发布软件包
const reviewStatusConfig = ref({
  0: 'can_execute', // 评审中
  1: 'executing', // 发布中
  2: 'execute_failed', // 发布失败
  3: 'execute_success', // 发布成功
});

// 状态配置-发布评审
const releaseReviewStatusConfig = ref({
  0: 'can_execute', // 待执行
  1: 'executing', // 执行中（评审中）
  2: 'execute_success', // 执行成功（评审通过）
  3: 'execute_failed', // 执行失败
});

// 评审历史
const publishHistoryColumns = ref([
  {
    label: '评审项',
    prop: 'itemContent',
    showToolTip: true,
  },
  {
    label: '评审内容',
    prop: 'itemComment',
    minWidth: '200',
    showToolTip: true,
  },
  {
    label: '评审结果',
    prop: 'status',
    type: 'txtColored',
    className: 'statusColor',
  },
  {
    label: '操作时间',
    prop: 'updateTime'
  },
  {
    label: '操作人',
    prop: 'reviewerName',
  },
])

export {
  baseInfoConfig,
  publishReviewColumns,
  publishReviewStatusColors,
  publishReviewStatusZh,
  publishTemplatecolumns,
  publishWarehouseColumns,
  releaseReviewStatusConfig,
  reviewStatusConfig,
  virusScanColumns,
  virusScanResultColors,
  virusScanStatusConfig,
  publishHistoryColumns,
};
