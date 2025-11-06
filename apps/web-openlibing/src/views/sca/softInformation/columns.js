const sourceTip = [
  'license：来源',
  'file_header：文件头',
  'scancode：scancode扫描',
  'license_file：项目license文件',
  'component_declared：组件声明',
];

const drawerTableColumns = {
  // 组件漏洞
  vulnerLists: [
    { label: '风险等级', prop: 'severity' },
    { label: '漏洞ID', prop: 'cve' },
    { label: '官方发布时间', prop: 'reported' },
    { label: '描述', prop: 'summary' },
    { label: '漏洞来源', prop: 'source' },
  ],
  // 开源软件的Copyright | 本地文件的Copyright
  copyrights: [
    { label: 'name', prop: 'name', minWidth: '200' },
    { label: 'source', prop: 'source', tip: sourceTip },
  ],
  // 开源软件的License
  opensourceLicenses: [
    { label: 'name', prop: 'name', minWidth: '200' },
    {
      label: 'copyleft',
      prop: 'copyleft',
      tip: ['开源传染性'],
      hasColor: true,
    },
    {
      label: 'patentHints',
      prop: 'patentHints',
      tip: ['是否需要专利授权'],
      hasColor: true,
    },
    { label: 'source', prop: 'source', tip: sourceTip },
  ],
  // 本地文件的License（版本扫描）
  localLicenses: [
    { label: 'name', prop: 'name', minWidth: '200' },
    { label: 'source', prop: 'source', tip: sourceTip },
    {
      label: 'approve_status',
      prop: 'approveStatus',
      tip: ['License是否在许可证表中'],
    },
  ],
  // 本地文件的License（PR扫描）
  localLicensesPro: [
    { label: 'name', prop: 'name', minWidth: '200' },
    { label: 'repoLicense', prop: 'repoLicense' },
    { label: 'compatibility', prop: 'compatibility' },
    { label: 'source', prop: 'source' },
  ],
};

export { drawerTableColumns };
