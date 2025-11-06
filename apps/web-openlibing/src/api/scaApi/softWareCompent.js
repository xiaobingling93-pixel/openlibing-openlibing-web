import ApiClient from '@/api/ApiClient';

const apiClient = new ApiClient();

const softWareCompent = {
  /**
   * 获取社区代码仓
   */
  getCommunityTreeData: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/community',
      a,
      s,
    );
  },

  // 社区
  getRepos: (a, s) => {
    return apiClient.get('/gateway/openlibing-sca/' + 'open/scan/repos', a, s);
  },

  getCommunityRepoBranch: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/community/branch',
      a,
      s,
    );
  },

  // 项目合规
  getProjectRepos: (a, s) => {
    return apiClient.get('/gateway/openlibing-sca/' + 'license/repos', a, s);
  },

  // 问题
  getScanIssue: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'open/scan/scanIssue/query',
      a,
      s,
    );
  },
  getScanProjectIssue: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'license/licenseIssue/query',
      a,
      s,
    );
  },
  getScanInfo: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/find/id',
      a,
      s,
    );
  },

  // 批量确认
  confirm: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'scan/confirm/V2', a, s);
  },

  /** *
   * @descrpition 根据路径批量更新
   */
  batchUpdateResultByPath: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'scan/confirm/path/V2',
      a,
      s,
    );
  },

  /**
   * @description 批量更新确认结果通过路径需要重新刷新一下统计信息
   * @param {scanId} params
   * @returns
   */
  refreshConfirmNum: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'scan/refresh/confirmNum',
      a,
      s,
    );
  },

  /**
   * @descroption 查找记录信息
   * @param {issueId,pageNo,pageSize}
   */
  queryOperateRecords: (a, s) => {
    return apiClient.get('/gateway/openlibing-sca/' + 'open/scan/log', a, s);
  },

  /**
   * @descrpition 查询树形数据
   * @params { scanId }
   */
  queryTreeData: (a, s) => {
    return apiClient.get('/gateway/openlibing-sca/' + 'open/scan/tree', a, s);
  },

  queryTreeProjectData: (a, s) => {
    return apiClient.get('/gateway/openlibing-sca/' + 'license/tree', a, s);
  },

  // 开源文件在线查看
  showFileHash: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/showFileHash',
      a,
      s,
    );
  },

  /** *
   * 获取单点登录的用户信息
   */
  queryCurrentUser: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/getUser',
      a,
      s,
    );
  },

  /**
   *
   * @param {获取用户权限集合}arams
   * @returns
   */
  userAuthority: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'scan/find/category',
      a,
      s,
    );
  },

  /**
   * 导出的文件列表查询
   * @param {*pageNo,pageSize} params
   * @returns
   */
  queryExportList: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/queryByExport',
      a,
      s,
    );
  },

  /**
   * 导出的状态
   * @param {} params
   * @returns
   */
  exportDataStatus: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/putExportXLS',
      a,
      s,
    );
  },

  /**
   * 导出文件
   * @param {id}
   */
  exportFileList: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/getExportXLS',
      a,
      s,
    );
  },

  /** *
   * @description 获取代码仓下某一文件的具体内容
   * @params {scanId:'',file:''}
   */
  queryReposContent: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/getReposContents',
      a,
      s,
    );
  },

  /** *
   * 获取静态token
   */
  queryStaticToken: (a, s) => {
    return apiClient.get('/gateway/openlibing-sca/' + 'scan/getCoke', a, s);
  },

  /**
   * 用户退出登录
   */
  logout: (a, s) => {
    return apiClient.get('/gateway/openlibing-sca/' + 'open/scan/logOut', a, s);
  },

  /**
   * 获取扫描任务信息
   * private String reposId; 必传
   * private String mergeName; //文件名
   * private String creator; //路径
   * private Date startTime; 时间戳
   * private Date endTime;
   */
  queryScandInforList: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'open/person/scan/query',
      a,
      s,
    );
  },

  /**
   * 个人扫描的详情
   * scanId
   */
  queryPersonalScandInfor: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/person/scan/id',
      a,
      s,
    );
  },

  /** *
   * @description 查询PR问题确认个数
   */
  queryPersonFileCount: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/scanIssue/countPR',
      a,
      s,
    );
  },

  /** *
   * @description 查询版本级问题确认个数 scanId
   */
  countVersion: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/scanIssue/countVersion',
      a,
      s,
    );
  },

  /**
   * @description 查询版本的代码仓信息
   * @params scanId
   */
  queryVersionBranch: (a, s) => {
    return apiClient.get('/gateway/openlibing-sca/' + 'open/scan/id', a, s);
  },

  /**
   * @description 通过社区名称获取代码仓信息
   * @params community,type : person 个人 ；version : 版本
   */
  queryBranchInforByCommity: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/find/community',
      a,
      s,
    );
  },

  /**
   * @description json报告下载
   * @params fileName
   */
  downloadFile: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/download/file',
      a,
      s,
    );
  },

  /**
   * 获取当前代码仓下的commmiter人员信息
   * @params { community;repository}
   */
  queryCommiterList: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/find/repoCommitter',
      a,
      s,
    );
  },

  /**
   * 同步获取审核操作记录
   * @params {reposId,scanFile,pageNo,pageSize }
   */
  checkExamineRecordList: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'review/file/review/history',
      a,
      s,
    );
  },

  /**
   * 转审操作
   * @params { ids，transferUserId，transMsg }
   */
  confirmReferralOperate: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'review/review/referral',
      a,
      s,
    );
  },

  /**
   * 确认审核后同步更新
   * @params
   */
  synchronExaminStatus: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'scan/refresh/confirmNum/V2',
      a,
      s,
    );
  },

  /**
   * 导出风险数据报表
   * @params
   */
  exportCommunityData: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/export/community/count',
      a,
      s,
    );
  },

  /**
   * 导出License兼容性
   * @params
   */
  exportLicenseData: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'license/export/community',
      a,
      s,
    );
  },

  querySearch: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'review/data/soft_name',
      a,
      s,
    );
  },

  // 获取所有权限
  getAllPermission: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/getPermission',
      a,
      s,
    );
  },

  // 获取开源片段引用合规列表数据
  getOpenSourceComplianceData: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/person/repos',
      a,
      s,
    );
  },

  // 获取项目合规列表数据
  getProjectComplianceData: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'tblScancodeInfo/getScanCodeCountInfo',
      a,
      s,
    );
  },

  // 获取项目合规详情数据
  getProjectComplianceDetailData: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'tblScancodeInfo/getScanCodeRepoInfo',
      a,
      s,
    );
  },

  // 获取合规度量社区数据
  getMeasureCommunity: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'measure/community/query',
      a,
      s,
    );
  },

  // 获取合规度量代码仓数据
  getMeasureRepo: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'measure/repo/query',
      a,
      s,
    );
  },

  // 获取二进制包级兼容性
  getBinaryRepo: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'binary/repo', a, s);
  },

  // 获取二进制包级兼容性版本
  getBinaryVersion: (a, s) => {
    return apiClient.get('/gateway/openlibing-sca/' + 'binary/version', a, s);
  },

  // 获取二进制包级兼容性详情
  getBinaryDeptInfo: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'binary/dept/info',
      a,
      s,
    );
  },

  getBinaryCount: (a, s) => {
    return apiClient.get('/gateway/openlibing-sca/' + 'binary/count', a, s);
  },

  getBinaryDeptCount: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'binary/dept/count',
      a,
      s,
    );
  },

  getBinaryDeptLicenseAxios: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'binary/dept/license',
      a,
      s,
    );
  },

  getBinaryLicenseComplianceInfoAxios: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'binary/license/info',
      a,
      s,
    );
  },

  exportBinaryLicenseComplianceData: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'binary/export/license/check',
      a,
      s,
    );
  },

  /**
   * 二进制包级兼容性 导出notice文件
   * @params
   */
  exportBinaryNoticeData: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'binary/export/notice',
      a,
      s,
    );
  },

  // 查看错误日志
  getScanErrorLog: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/open/scan/scanErrorLog',
      a,
      s,
    );
  },

  // 下载原始报告
  downloadFile: (a, s) => {
    return apiClient.get('/gateway/openlibing-sca/open/download/file', a, s);
  },
};

export default softWareCompent;
