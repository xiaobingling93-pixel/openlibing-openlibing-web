const codequality = [
  { label: 'communityPanel.domain', prop: 'domain', minWidth: '100' },
  { label: 'common.project', prop: 'projectName', minWidth: '130' },
  { label: 'communityPanel.repo', prop: 'repoNameEn', minWidth: '130' },
  { label: 'common.branch', prop: 'gitBranch', minWidth: '130' },
  { label: 'staticCheck.detail.question.unhandled', prop: 'issueCount', minWidth: '130' },
  { label: 'staticCheck.list.codeLine', prop: 'codeLine', minWidth: '130' },
  {
    label: 'controlCenter.Dashboard',
    children: [
      { label: 'ruleConfigure.AverageCodeLines', prop: 'lines_per_file', minWidth: '130' },
      {
        label: 'ruleConfigure.TotalFileDuplicationRate',
        prop: 'file_duplication_ratio',
        minWidth: '130'
      },
      { label: 'staticCheck.list.linesPerMethod', prop: 'lines_per_method', minWidth: '130' },
      {
        label: 'ruleConfigure.TotalCodeDuplicationRate',
        prop: 'code_duplication_ratio',
        minWidth: '130'
      },
      {
        label: 'ruleConfigure.AverageCycleComplexity',
        prop: 'cyclomatic_complexity_per_method',
        minWidth: '130'
      },
      { label: 'ruleConfigure.RedundantCodeDensity', prop: 'redundant_code_kloc', minWidth: '130' },
      { label: 'staticCheck.list.unsafeFunctions', prop: 'unsafe_functions_total', minWidth: '130' },
      { label: 'ruleConfigure.ExtraLargeDirectoryRatio', prop: 'huge_folder_ratio', minWidth: '130' },
      {
        label: 'ruleConfigure.ExtraLargeSourceFilesRatio',
        prop: 'huge_non_headerfile_ratio',
        minWidth: '130'
      },
      {
        label: 'ruleConfigure.SuppressWarningDensity',
        prop: 'warning_suppression_kloc',
        minWidth: '130'
      }
    ]
  }
]
const codeQualityDetail = [
  { label: 'communityPanel.repo', prop: 'repoNameEn', minWidth: '150' },
  { label: 'staticCheck.list.codeLine', prop: 'codeLine', minWidth: '100' },
  { label: 'ruleConfigure.MeasurementIssuesNumber', prop: 'codeCmCount', minWidth: '130' },
  {
    label: 'board.NewProgrammingStandards',
    children: [
      { label: 'board.Fatal', prop: 'deadly', minWidth: '100' },
      { label: 'board.Serious', prop: 'serious', minWidth: '100' },
      { label: 'board.General', prop: 'general', minWidth: '100' },
      { label: 'board.Prompt', prop: 'prompt', minWidth: '100' }
    ]
  },
  {
    label: 'controlCenter.Dashboard',
    children: [
      {
        label: 'ruleConfigure.TotalFileDuplicationRate',
        prop: 'file_duplication_ratio',
        minWidth: '130'
      },
      {
        label: 'ruleConfigure.TotalCodeDuplicationRate',
        prop: 'code_duplication_ratio',
        minWidth: '130'
      },
      {
        label: 'ruleConfigure.AverageCycleComplexity',
        prop: 'cca_cyclomatic_complexity_per_method',
        minWidth: '130'
      },
      { label: 'ruleConfigure.AverageCodeLines', prop: 'lines_per_file', minWidth: '130' },
      { label: 'staticCheck.list.redundantCode', prop: 'redundant_code', minWidth: '130' },
      { label: 'staticCheck.list.linesPerMethod', prop: 'lines_per_method', minWidth: '180' },
      { label: 'staticCheck.list.unsafeFunctions', prop: 'unsafe_functions_total', minWidth: '130' },
      {
        label: 'ruleConfigure.SuppressWarningNumber',
        prop: 'warning_suppression_total',
        minWidth: '130'
      }
    ]
  }
]

const totalTrendQuery = [
  { label: 'board.CodeIssuesVolume', value: 'cmetrics' },
  { label: 'board.FatalDefects', value: '0' },
  { label: 'board.SeriousDefects', value: '1' },
  { label: 'board.GeneralDefects', value: '2' },
  { label: 'board.IndicativeDefects', value: '3' },
  { label: 'staticCheck.list.redundantCode', value: 'redundant_code_total' },
  { label: 'staticCheck.list.unsafeFunctions', value: 'unsafe_functions_total' },
  { label: 'ruleConfigure.TotalFileDuplicationRate', value: 'file_duplication_ratio' },
  { label: 'ruleConfigure.TotalCodeDuplicationRate', value: 'code_duplication_ratio' },
  { label: 'staticCheck.list.hugeFolder', value: 'huge_folder_total' },
  { label: 'ruleConfigure.largeFileHeader', value: 'huge_headerfile_total' },
  { label: 'ruleConfigure.largeSourceFiles', value: 'huge_non_headerfile_total' },
  { label: 'ruleConfigure.largeFunction', value: 'huge_method_total' },
  { label: 'ruleConfigure.largeComplexity', value: 'huge_cyclomatic_complexity_total' },
  { label: 'ruleConfigure.AverageCycleComplexity', value: 'cyclomatic_complexity_per_method' },
  { label: 'staticCheck.list.linesPerMethod', value: 'lines_per_method' },
  { label: 'ruleConfigure.AverageCodeLines', value: 'lines_per_file' },
  { label: 'ruleConfigure.extraDeep', value: 'huge_depth_total' },
  { label: 'ruleConfigure.SuppressWarningNumber', value: 'warning_suppression_total' }
]
export { codequality, codeQualityDetail, totalTrendQuery }
