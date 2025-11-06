import { Delete, Edit } from '@element-plus/icons-vue';

export const filterNodes = [
  {
    label: 'ruleConfigure.languages',
    type: 'languagesReport',
    id: 'languages',
    showIcon: false,
    isHasInput: false,
    children: [],
  },

  {
    label: 'ruleConfigure.severity',
    type: 'severityReport',
    id: 'severity',
    showIcon: true,
    isHasInput: false,
    children: [
      {
        pType: 'severity',
        type: 'critical',
        label: 'staticCheck.detail.question.terminal',
        value: '0',
        count: 0,
        disabled: false,
      },
      {
        pType: 'severity',
        type: 'major',
        label: 'staticCheck.detail.question.serious',
        value: '1',
        count: 0,
        disabled: false,
      },
      {
        pType: 'severity',
        type: 'minor',
        label: 'staticCheck.detail.question.normal',
        value: '2',
        count: 0,
        disabled: false,
      },
      {
        pType: 'severity',
        type: 'suggestion',
        label: 'staticCheck.detail.question.hint',
        value: '3',
        count: 0,
        disabled: false,
      },
    ],
  },
  {
    label: 'staticCheck.RuleType',
    type: 'isCompileReport',
    id: 'ruleType',
    showIcon: false,
    children: [
      {
        pType: 'ruleType',
        label: 'staticCheck.detail.question.CompilationClass',
        type: 'compile',
        value: 'compile',
        count: 0,
        disabled: false,
      },
      {
        pType: 'ruleType',
        label: 'staticCheck.detail.question.NonCompiled',
        type: 'non_compile',
        value: 'non_compile',
        count: 0,
        disabled: false,
      },
    ],
  },
  {
    label: 'ruleConfigure.tag',
    type: 'tagReport',
    id: 'tag',
    showIcon: false,
    isHasInput: true,
    mode: 2,
    children: [],
  },
];

export const RuleNodes = [
  {
    label: 'ruleConfigure.severity',
    type: 'severityReport',
    id: 'severity',
    showIcon: true,
    children: [
      {
        pType: 'severity',
        type: 'critical',
        label: 'staticCheck.detail.question.terminal',
        value: '0',
        count: 0,
        disabled: false,
      },
      {
        pType: 'severity',
        type: 'major',
        label: 'staticCheck.detail.question.serious',
        value: '1',
        count: 0,
        disabled: false,
      },
      {
        pType: 'severity',
        type: 'minor',
        label: 'staticCheck.detail.question.normal',
        value: '2',
        count: 0,
        disabled: false,
      },
      {
        pType: 'severity',
        type: 'suggestion',
        label: 'staticCheck.detail.question.hint',
        value: '3',
        count: 0,
        disabled: false,
      },
    ],
  },
  {
    label: 'staticCheck.RuleType',
    type: 'isCompileReport',
    id: 'ruleType',
    showIcon: false,
    children: [
      {
        pType: 'ruleType',
        label: 'staticCheck.detail.question.CompilationClass',
        type: 'compile',
        count: 0,
        disabled: false,
      },
      {
        pType: 'ruleType',
        label: 'staticCheck.detail.question.NonCompiled',
        type: 'non_compile',
        count: 0,
        disabled: false,
      },
    ],
  },
  {
    label: 'ruleConfigure.userStatus',
    type: 'userStatusReport',
    id: 'userStatus',
    showIcon: false,
    children: [
      {
        pType: 'enable',
        type: 'enable',
        label: 'ruleConfigure.enable',
        count: 0,
        disabled: false,
      },
      {
        pType: 'disenable',
        type: 'disenable',
        label: 'ruleConfigure.disEnable',
        count: 0,
        disabled: false,
      },
    ],
  },
  {
    label: 'ruleConfigure.tag',
    type: 'tagReport',
    id: 'tag',
    showIcon: false,
    isHasInput: true,
    mode: 2,
    children: [
      {
        pType: 'tagReport',
        type: 'search',
        label: 'search',
        mode: 1,
      },
    ],
  },
];

// codecheck能修改的metrics
export const thresholdList = [
  {
    codeName: 'huge_c',
    nameEn: 'hugeCyclomaticComplexityTotal',
    nameZH: 'ruleConfigure.largeComplexity',
    unit: '',
    optionValue: 0,
    initOptionValue: 0,
  },
  {
    codeName: 'huge_method',
    nameEn: 'hugeMethodTotal',
    nameZH: 'ruleConfigure.largeFunction',
    unit: 'staticCheck.monaco.line',
    optionValue: 0,
    initOptionValue: 0,
  },
  {
    codeName: 'huge_depth',
    nameEn: 'hugeDepthTotal',
    nameZH: 'ruleConfigure.extraDeep',
    unit: 'ruleConfigure.tier',
    optionValue: 0,
    initOptionValue: 0,
  },
  {
    codeName: 'huge_folder',
    nameEn: 'hugeFolderTotal',
    nameZH: 'staticCheck.list.hugeFolder',
    unit: 'cve.num',
    optionValue: 0,
    initOptionValue: 0,
  },
  {
    codeName: 'huge_non',
    nameEn: 'hugeNonHeaderFileTotal',
    nameZH: 'ruleConfigure.largeSourceFiles',
    unit: 'staticCheck.monaco.line',
    optionValue: 0,
    initOptionValue: 0,
  },
  {
    codeName: 'huge_headerfile',
    nameEn: 'hugeHeaderFileTotal',
    nameZH: 'ruleConfigure.largeFileHeader',
    unit: 'staticCheck.monaco.line',
    optionValue: 0,
    initOptionValue: 0,
  },
];

// 本地保存的metrics
export const localThreshold = [
  {
    nameEn: 'linesPerFile',
    nameZH: 'ruleConfigure.AverageCodeLines',
    unit: 'staticCheck.monaco.line',
    optionValue: 300,
    initOptionValue: 300,
  },
  {
    nameEn: 'linesPerMethod',
    nameZH: 'staticCheck.list.linesPerMethod',
    unit: 'staticCheck.monaco.line',
    optionValue: 30,
    initOptionValue: 30,
  },
  {
    nameEn: 'cyclomaticComplexityPerMethod',
    nameZH: 'ruleConfigure.AverageCycleComplexity',
    unit: '',
    optionValue: 5,
    initOptionValue: 0,
  },
  {
    nameEn: 'redundantCodeKloc',
    nameZH: 'ruleConfigure.RedundantCodeDensity',
    unit: '',
    optionValue: 0,
    initOptionValue: 0,
  },
  {
    nameEn: 'unsafeFunctionsKloc',
    nameZH: 'ruleConfigure.UnsafeFunctionDensity',
    unit: '',
    optionValue: 0,
    initOptionValue: 0,
  },
  {
    nameEn: 'hugeFolderRatio',
    nameZH: 'ruleConfigure.ExtraLargeDirectoryRatio',
    unit: '%',
    optionValue: 0,
    initOptionValue: 0,
  },
  {
    nameEn: 'hugeNonHeaderFileRatio',
    nameZH: 'ruleConfigure.ExtraLargeSourceFilesRatio',
    unit: '%',
    optionValue: 5,
    initOptionValue: 5,
  },
  {
    nameEn: 'warningSuppressionKloc',
    nameZH: 'ruleConfigure.SuppressAlarmDensity',
    unit: '%',
    optionValue: 5,
    initOptionValue: 5,
  },
  {
    nameEn: 'unsafeFunctionsTotal',
    nameZH: 'staticCheck.list.unsafeFunctions',
    unit: 'cve.num',
    optionValue: 0,
    initOptionValue: 0,
  },
  {
    nameEn: 'redundantCodeTotal',
    nameZH: 'staticCheck.list.redundantCode',
    unit: 'cve.num',
    optionValue: 0,
    initOptionValue: 0,
  },
  {
    nameEn: 'codeDuplicationTotal',
    nameZH: 'ruleConfigure.DuplicatedCode',
    unit: 'staticCheck.monaco.line',
    optionValue: 10,
    initOptionValue: 10,
  },
  {
    nameEn: 'warningSuppressionTotal',
    nameZH: 'ruleConfigure.SuppressAlarmsNumber',
    unit: 'cve.num',
    optionValue: 0,
    initOptionValue: 0,
  },
  {
    nameEn: 'codeDuplicationRatio',
    nameZH: 'ruleConfigure.TotalCodeDuplicationRate',
    unit: '%',
    optionValue: 5,
    initOptionValue: 5,
  },
  {
    nameEn: 'fileDuplicationRatio',
    nameZH: 'ruleConfigure.TotalFileDuplicationRate',
    unit: '%',
    optionValue: 10,
    initOptionValue: 10,
  },
];

// 规则集权限集合
export const ruleSetPermissionColumns = [
  { label: '规则集集合名称', prop: 'ruleSetListName' },
  { label: '可删除规则集人员', prop: 'deleteRuleSetPersonStr' },
  { label: '可编辑规则集人员', prop: 'editRuleSetPersonStr' },
  {
    label: 'CVETable.operate',
    prop: 'operate',
    width: '150',
    button: [
      {
        text: 'platformRelease.edit',
        type: 'elIcon',
        size: 'mini',
        plain: true,
        fnName: 'handleUpdate',
        disabled: false,
        icon: Edit,
        auth: 'person_liable_data:update',
      },
      {
        text: 'platformRelease.delete',
        type: 'elIcon',
        size: 'mini',
        plain: true,
        fnName: 'handleDelete',
        disabled: false,
        icon: Delete,
        auth: 'person_liable_data:delete',
      },
    ],
  },
];

// 配置规则集权限弹窗
export const rulePermissionDialogColumns = [
  {
    label: 'daily.rule',
    prop: 'templateName',
    showToolTip: true,
    minWidth: '200',
  },
  {
    label: 'ruleConfigure.language',
    prop: 'language',
  },
  {
    label: 'ruleConfigure.tenant',
    prop: 'creatorName',
  },
];
