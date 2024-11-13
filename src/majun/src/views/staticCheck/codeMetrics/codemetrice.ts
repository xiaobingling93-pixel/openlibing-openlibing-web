const typeItemList = [
  { type: '不安全函数', count: '0', typeEnName: 'unsafe_function' },
  { type: '超大函数', count: '0', typeEnName: 'huge_method' },
  { type: '超大深度', count: '0', typeEnName: 'huge_depth' },
  { type: '超大目录', count: '0', typeEnName: 'huge_folder' },
  { type: '超大源文件', count: '0', typeEnName: 'huge_non' },
  { type: '超大文件头', count: '0', typeEnName: 'huge_headerfile' },
  { type: '冗余代码', count: '0', typeEnName: 'redundant_code' },
  { type: '抑制告警数', count: '0', typeEnName: 'warning_suppression' },
  { type: '超大圈复杂度', count: '0', typeEnName: 'huge_c' }
]

// 不安全函数
const unsafeFunction = [
  { type: 'selection', width: '80' },
  { label: 'codeMetrics.filePath', prop: 'filepath', minWidth: 180 },
  { label: 'codeMetrics.FnName', prop: 'methodName', minWidth: 100 },
  { label: 'codeMetrics.whichLine', prop: 'metricValue', minWidth: 100 },
  {
    label: 'common.operated',
    prop: 'operated',
    minWidth: 70,
    button: [
      {
        type: '',
        size: 'mini',
        text: '屏蔽',
        fnName: 'putCodeStatus',
        unShow: 'aplication'
      }
    ]
  }
]

// 超大圈复杂度
const circleComplexity = [
  { type: 'selection', width: '80' },
  { label: 'codeMetrics.filePath', prop: 'filepath', minWidth: 180 },
  { label: 'codeMetrics.FnName', prop: 'methodName', minWidth: 100 },
  { label: 'codeMetrics.circleComplexity', prop: 'metricValue', minWidth: 100 },
  {
    label: 'common.operated',
    prop: 'operated',
    minWidth: 70,
    button: [
      {
        type: '',
        size: 'mini',
        text: '屏蔽',
        fnName: 'putCodeStatus',
        unShow: 'aplication'
      }
    ]
  }
]
// 超大函数
const superFunction = [
  { type: 'selection', width: '80' },
  { label: 'codeMetrics.filePath', prop: 'filepath', minWidth: 180 },
  { label: 'codeMetrics.FnName', prop: 'methodName', minWidth: 100 },
  { label: 'codeMetrics.nbnc', prop: 'metricValue', minWidth: 100 },
  { label: 'codeMetrics.physicalLine', prop: 'fileSizePhy', minWidth: 100 },
  {
    label: 'common.operated',
    prop: 'operated',
    minWidth: 70,
    button: [
      {
        type: '',
        size: 'mini',
        text: '屏蔽',
        fnName: 'putCodeStatus',
        unShow: 'aplication'
      }
    ]
  }
]
// 超大深度
const superDepth = [
  { type: 'selection', width: '80' },
  { label: 'codeMetrics.filePath', prop: 'filepath', minWidth: 180 },
  { label: 'codeMetrics.fnDepth', prop: 'metricValue', minWidth: 100 },
  { label: 'codeMetrics.FnName', prop: 'methodName', minWidth: 100 },
  {
    label: 'common.operated',
    prop: 'operated',
    minWidth: 70,
    button: [
      {
        type: '',
        size: 'mini',
        text: '屏蔽',
        fnName: 'putCodeStatus',
        unShow: 'aplication'
      }
    ]
  }
]
// 超大目录
const superDir = [
  { type: 'selection', width: '80' },
  { label: 'codeMetrics.filePath', prop: 'filepath', minWidth: 200 },
  { label: 'codeMetrics.fileCount', prop: 'metricTimes', minWidth: 100 },
  {
    label: 'common.operated',
    prop: 'operated',
    minWidth: 70,
    button: [
      {
        type: '',
        size: 'mini',
        text: '屏蔽',
        fnName: 'putCodeStatus',
        unShow: 'aplication'
      }
    ]
  }
]
// 超大源文件、超大头文件
const superOriginFile = [
  { type: 'selection', width: '80' },
  { label: 'codeMetrics.filePath', prop: 'filepath', minWidth: 180 },
  { label: 'codeMetrics.nbnc', prop: 'metricValue', minWidth: 100 },
  { label: 'codeMetrics.codeLine', prop: 'fileSizePhy', minWidth: 100 },
  {
    label: 'common.operated',
    prop: 'operated',
    minWidth: 70,
    button: [
      {
        type: '',
        size: 'mini',
        text: '屏蔽',
        fnName: 'putCodeStatus',
        unShow: 'aplication'
      }
    ]
  }
]
// 冗余代码
const redundantCode = [
  { type: 'selection', width: '80' },
  { label: 'codeMetrics.filePath', prop: 'filepath', minWidth: 180 },
  { label: 'codeMetrics.redundantCount', prop: 'metricTimes', minWidth: 100 },
  { label: 'codeMetrics.whichLine', prop: 'metricValue', minWidth: 100 },
  {
    label: 'common.operated',
    prop: 'operated',
    minWidth: 70,
    button: [
      {
        type: '',
        size: 'mini',
        text: '屏蔽',
        fnName: 'putCodeStatus',
        unShow: 'aplication'
      }
    ]
  }
]
// 抑制警告数
const Inhibition = [
  { type: 'selection', width: '80' },
  { label: 'codeMetrics.filePath', prop: 'filepath', minWidth: 200 },
  { label: 'codeMetrics.physicalLine', prop: 'fileSizePhy', minWidth: 100 },
  {
    label: 'common.operated',
    prop: 'operated',
    minWidth: 70,
    button: [
      {
        type: '',
        size: 'mini',
        text: '屏蔽',
        fnName: 'putCodeStatus',
        unShow: 'aplication'
      }
    ]
  }
]

const tableConfig = {
  unsafe_function: unsafeFunction,
  huge_method: superFunction,
  huge_depth: superDepth,
  huge_folder: superDir,
  huge_non: superOriginFile,
  huge_headerfile: superOriginFile,
  redundant_code: redundantCode,
  warning_suppression: Inhibition,
  huge_c: circleComplexity
}
export { typeItemList, tableConfig }
