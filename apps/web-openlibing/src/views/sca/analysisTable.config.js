export const column = [
  {
    label: '文件名',
    id: 'fileName',
    width: 140,
    show: true,
    disabled: true,
  },
  { label: '类型', id: 'type', show: true, width: 150, disabled: true },
  { label: '代码行', id: 'lines', show: true, disabled: true },
  { label: '开源软件代码行', id: 'ossLines', width: 150, show: true },
  { label: '匹配度', id: 'matched', width: 85, show: true },
  { label: '供应商', id: 'vendor', show: true },
  { label: '组件名称', id: 'component', width: 110, show: true },
  { label: '组件版本', id: 'version', width: 110, show: true },
  { label: '开源软件文件名', id: 'file', width: 170, show: true },
  { label: '许可证', id: 'licenses', show: false },
  { label: '确认类型', id: 'clarifyConfirmType', show: false },
  { label: '分析结果', id: 'clarifyType', width: 120, show: true },
  { label: '分析状态', id: 'reviewStatus', width: 120, show: true },
  { label: '风险等级', id: 'riskLevel', width: 120, show: true },
  { label: '确认方式', id: 'committerType', width: 120, show: true },
  { label: '漏洞', id: 'vulnerLeveList', width: 150, show: false },
  { label: '分析人', id: 'clarifyAuthor', width: 120, show: false },
  { label: '分析时间', id: 'applyTime', width: 160, show: false },
  { label: '审核人', id: 'reviewUserName', show: true },
  { label: '审核时间', id: 'reviewTime', width: 160, show: false },
];
export const combinationCondition = [
  {
    label: '文件名',
    key: 'fileName',
    type: 'input', // 文本条件
  },
  {
    label: '类型',
    key: 'type',
    type: 'checkbox', // 多选条件
    valueList: [
      {
        label: 'License',
        value: 'license',
      },
      {
        label: 'Copyright',
        value: 'copyright',
      },
    ],
  },
  {
    label: '供应商',
    key: 'vendor',
    type: 'input', // 文本条件
  },
  {
    label: '组件名称',
    key: 'component',
    type: 'input', // 文本条件
  },
  {
    label: '分析结果',
    key: 'clarifyType',
    type: 'checkbox', // 多选条件
    valueList: ['有风险', '无风险', '未确认', '非片段引用'].map((item) => {
      return { label: item, value: item };
    }),
  },
  {
    label: '审核人',
    key: 'reviewUserLogin',
    type: 'radio', // 单选条件
    valueList: [],
  },
  {
    label: '分析状态',
    key: 'reviewStatus',
    type: 'checkbox', // 单选条件
    valueList: [
      {
        label: '未分析',
        value: '未分析',
      },
      {
        label: '待审核',
        value: '待审核',
      },
      {
        label: '审核拒绝',
        value: '审核拒绝',
      },
      {
        label: '审核通过',
        value: '审核通过',
      },
    ],
  },
  {
    label: '风险等级',
    key: 'riskLevel',
    type: 'checkbox', // 单选条件
    valueList: [
      {
        label: '高风险',
        value: 'high',
      },
      {
        label: '低风险',
        value: 'low',
      },
    ],
  },
  {
    label: '确认方式',
    key: 'committerType',
    type: 'checkbox', // 单选条件
    valueList: [
      {
        label: '人工确认',
        value: 'manual',
      },
      {
        label: '自动确认',
        value: 'auto',
      },
    ],
  },
  {
    label: '审核时间',
    key: 'reviewTime',
    type: 'daterange', // 时间
  },
  {
    label: '申请时间',
    key: 'applyTime',
    type: 'daterange', // 时间
  },
];

export const combinationCondition2 = [
  {
    label: '文件名',
    key: 'fileName',
    type: 'input', // 文本条件
  },
  {
    label: '兼容性',
    key: 'compatible',
    type: 'checkbox', // 多选条件
    valueList: [
      {
        label: '兼容',
        value: 'Yes',
      },
      {
        label: '不兼容',
        value: 'No',
      },
      {
        label: '未识别',
        value: 'Unrecognized',
      },
    ],
  },
];

export const reviewStatusMap = {
  // 分析状态映射
  '-10': '未分析',
  '00': '未分析',
  10: '待审核',
  20: '转审',
  30: '审核拒绝',
  40: '审核通过',
};
export const headerDefaultFilter = {
  // 表头筛选项
  type: {
    filters: [],
    multiple: false,
    filteredValue: [],
  },
  clarifyType: {
    filters: [],
    multiple: false,
    filteredValue: [],
  },
  reviewStatus: {
    filters: [],
    multiple: false,
    filteredValue: [],
  },
};
export const clarifyTypeOpts = [
  {
    label: '有风险',
    value: '有风险',
  },
  {
    label: '无风险',
    value: '无风险',
  },
  {
    label: '未确认',
    value: '未确认',
  },
  {
    label: '非片段引用',
    value: '非片段引用',
  },
];

export const openSourceColumns = [
  { label: '代码仓', prop: 'repository', link: true, fnName: 'goPath' },
  { label: '代码平台', prop: 'platform', notNumber: true },
  { label: 'PR总数', prop: 'prNum', link: true, fnName: 'getDetail' },
  { label: 'PR通过数', prop: 'prPassNum', link: true, fnName: 'getDetail' },
  { label: 'PR未通过数', prop: 'prNoPassNum', link: true, fnName: 'getDetail' },
];

export const projectComplianceColumns = [
  { label: '代码仓', prop: 'repo', link: true, fnName: 'goPath' },
  { label: 'PR总数', prop: 'specLicenseNum', fnName: '' },
  {
    label: 'License规范合规数',
    prop: 'prPassCount1',
    children: [
      {
        label: '合规数',
        prop: 'invalidSuccLicenseNum',
        link: true,
        fnName: 'getDetail',
        param: {
          prop: 'invalidLicense',
          value: 1,
        },
      },
      {
        label: '未合规数',
        prop: 'invalidFailLicenseNum',
        link: true,
        fnName: 'getDetail',
        param: {
          prop: 'invalidLicense',
          value: 0,
        },
      },
    ],
  },
  {
    label: 'License准入数',
    prop: 'prFailCount4',
    children: [
      {
        label: '准入数',
        prop: 'isApproveSuccLicenseNum',
        link: true,
        fnName: 'getDetail',
        param: {
          prop: 'invalidApproveLicense',
          value: 1,
        },
      },
      {
        label: '未准入数',
        prop: 'isApproveFailLicenseNum',
        link: true,
        fnName: 'getDetail',
        param: {
          prop: 'invalidApproveLicense',
          value: 0,
        },
      },
    ],
  },
  {
    label: 'spec文件合规数',
    prop: 'prPassCount7',
    children: [
      {
        label: '合规数',
        prop: 'specSuccLicenseNum',
        link: true,
        fnName: 'getDetail',
        param: {
          prop: 'invalidSpecLicense',
          value: 1,
        },
      },
      {
        label: '未合规数',
        prop: 'specFailLicenseNum',
        link: true,
        fnName: 'getDetail',
        param: {
          prop: 'invalidSpecLicense',
          value: 0,
        },
      },
      {
        label: '无spec文件数',
        prop: 'specNoneLicenseNum',
        link: true,
        fnName: 'getDetail',
        param: {
          prop: 'invalidSpecLicense',
          value: 2,
        },
      },
    ],
  },
  {
    label: 'Copyright合规数',
    prop: 'prPassCount10',
    children: [
      {
        label: '合规数',
        prop: 'isCopyrightSuccNum',
        link: true,
        fnName: 'getDetail',
        param: {
          prop: 'invalidCopyright',
          value: 1,
        },
      },
      {
        label: '未合规数',
        prop: 'isCopyrightFailNum',
        link: true,
        fnName: 'getDetail',
        param: {
          prop: 'invalidCopyright',
          value: 0,
        },
      },
      {
        label: '无Copyright数',
        prop: 'isCopyrightNoneNum',
        link: true,
        fnName: 'getDetail',
        param: {
          prop: 'invalidCopyright',
          value: 2,
        },
      },
    ],
  },
];

export const projectComplianceDetailColumns = [
  { label: 'PR号', id: 'prnum', width: 250, disabled: true, show: true },
  { label: 'PR合规', id: 'ispass', show: true },
  { label: 'License规范合规', id: 'invalidLicense', show: true },
  { label: 'License准入', id: 'invalidApproveLicense', show: true },
  { label: 'spec文件合规', id: 'invalidSpecLicense', show: true },
  { label: 'Copyright合规', id: 'invalidCopyright', show: true },
];
