import config from '@/sca/src/api/api.config'
import request from '@/sca/src/utils/request'
import { SCAN_ISSUE, SCAN_QUERY } from '../../../api/url.ts';
const softWareCompent = {

  /**
     * 获取社区代码仓
     */
  getCommunityTreeData: (params) => {
    return request({
      url: config('analysis') + 'open/scan/community',
      method: 'get',
      params
    })
  },

  // 社区
  getRepos: (params) => {
    return request({
      url: config('analysis') + 'open/scan/repos',
      method: 'get',
      params
    })
  },

  // 项目合规
  getProjectRepos: params => {
    return request({
      url: config('analysis') + 'license/repos',
      method: 'get',
      params
    })
  },

  // 问题
  getScanIssue: (params) => {
    return request({
      url: SCAN_ISSUE,
      method: 'get',
      data: params
    })
  },
  getScanProjectIssue: (params) => {
    return request({
      url: config('analysis') + 'license/licenseIssue/query',
      method: 'post',
      data: params
    })
  },
  getScanInfo: (params) => {
    return request({
      url: config('analysis') + 'open/scan/find/id',
      method: 'get',
      params
    })
  },

  // 批量确认
  confirm: (params) => {
    return request({
      url: config('dm') + 'scan/confirm/V2',
      method: 'post',
      data: params
    })
  },

  /** *
   * @descrpition 根据路径批量更新
   */
  batchUpdateResultByPath: (params, status, paths) => {
    const url = status ? 'scan/confirm/path/V2' : 'scan/confirm/path'
    if (status) {
      params = {
        ...params,
        paths
      }
    }
    return request({
      url: config('dm') + url,
      method: 'post',
      data: params
    })
  },

  /**
    * @description 批量更新确认结果通过路径需要重新刷新一下统计信息
    * @param {scanId} params
    * @returns
    */
  refreshConfirmNum: (params) => {
    return request({
      url: config('dm') + 'scan/refresh/confirmNum',
      method: 'get',
      params
    })
  },

  /**
     * @descroption 查找记录信息
     * @param {issueId,pageNo,pageSize}
     */
  queryOperateRecords: (params) => {
    return request({
      url: config('analysis') + 'open/scan/log',
      method: 'get',
      params
    })
  },

  /**
     * @descrpition 查询树形数据
     * @params { scanId }
     */
  queryTreeData: (params) => {
    return request({
      url: config('analysis') + 'open/scan/tree',
      method: 'get',
      params
    })
  },

  queryTreeProjectData: (params) => {
    return request({
      url: config('analysis') + 'license/tree',
      method: 'get',
      params
    })
  },

  // 开源文件在线查看
  showFileHash: (params) => {
    return request({
      url: config('analysis') + 'open/scan/showFileHash',
      method: 'get',
      params
    })
  },

  /** *
     * 获取单点登录的用户信息
     */
  queryCurrentUser: () => {
    return request({
      url: config('analysis') + 'open/scan/getUser',
      method: 'get'
    })
  },

  /**
   *
   * @param {获取用户权限集合}arams
   * @returns
   */
  userAuthority: () => {
    return request({
      url: config('dm') + 'scan/find/category',
      method: 'get'
    })
  },

  /**
     * 导出的文件列表查询
     * @param {*pageNo,pageSize} params
     * @returns
     */
  queryExportList: (params) => {
    return request({
      url: config('analysis') + 'open/scan/queryByExport',
      method: 'get',
      params
    })
  },

  /**
     * 导出的状态
     * @param {} params
     * @returns
     */
  exportDataStatus: (params) => {
    return request({
      url: config('analysis') + 'open/scan/putExportXLS',
      method: 'get',
      params
    })
  },

  /**
     * 导出文件
     * @param {id}
     */
  exportFileList: (params) => {
    return request({
      url: config('analysis') + 'open/scan/getExportXLS',
      method: 'get',
      params
    })
  },

  /** *
     * @description 获取代码仓下某一文件的具体内容
     * @params {scanId:'',file:''}
     */
  queryReposContent: (params) => {
    return request({
      url: config('analysis') + 'open/scan/getReposContents',
      method: 'get',
      params
    })
  },

  /** *
     * 获取静态token
     */
  queryStaticToken: () => {
    return request({
      url: config('dm') + 'scan/getCoke',
      method: 'get'
    })
  },

  /**
     * 用户退出登录
     */
  logout: () => {
    return request({
      url: config('analysis') + 'open/scan/logOut',
      method: 'get'
    })
  },

  /**
     * 获取扫描任务信息
     * private String reposId; 必传
     * private String mergeName; //文件名
     * private String creator; //路径
     * private Date startTime; 时间戳
     * private Date endTime;
     */
  queryScandInforList: (params) => {
    return request({
      url: SCAN_QUERY,
      method: 'post',
      data: params
    })
  },

  /**
     * 个人扫描的详情
     * scanId
     */
  queryPersonalScandInfor: (params) => {
    return request({
      url: config('analysis') + 'open/person/scan/id',
      method: 'get',
      params
    })
  },

  /** *
     * @description 查询PR问题确认个数
     */
  queryPersonFileCount: (params) => {
    return request({
      url: config('analysis') + 'open/scan/scanIssue/countPR',
      method: 'get',
      params
    })
  },

  /** *
     * @description 查询版本级问题确认个数 scanId
     */
  countVersion: (params) => {
    return request({
      url: config('analysis') + 'open/scan/scanIssue/countVersion',
      method: 'get',
      params
    })
  },

  /**
     * @description 查询版本的代码仓信息
     * @params scanId
     */
  queryVersionBranch: (params) => {
    return request({
      url: config('analysis') + 'open/scan/id',
      method: 'get',
      params
    })
  },

  /**
      * @description 通过社区名称获取代码仓信息
      * @params community,type : person 个人 ；version : 版本
      */
  queryBranchInforByCommity: (params) => {
    return request({
      url: config('analysis') + 'open/scan/find/community',
      method: 'get',
      params
    })
  },

  /**
      * @description json报告下载
      * @params fileName
      */
  downloadFile: (params) => {
    return request({
      url: config('analysis') + 'open/download/file',
      method: 'get',
      params
    })
  },

  /**
   * 获取当前代码仓下的commmiter人员信息
   * @params { community;repository}
   */
  queryCommiterList: (params) => {
    return request({
      url: config('analysis') + 'open/scan/find/committer',
      method: 'get',
      params
    })
  },

  /**
   * 同步获取审核操作记录
   * @params {reposId,scanFile,pageNo,pageSize }
   */
  checkExamineRecordList: (params) => {
    return request({
      url: config('dm') + 'review/file/review/history',
      method: 'post',
      data: params
    })
  },

  /**
   * 转审操作
   * @params { ids，transferUserId，transMsg }
   */
  confirmReferralOperate: (params) => {
    return request({
      url: config('dm') + 'review/review/referral',
      method: 'post',
      data: params
    })
  },

  /**
   * 确认审核后同步更新
   * @params
   */
  synchronExaminStatus: (params) => {
    return request({
      url: config('dm') + 'scan/refresh/confirmNum/V2',
      method: 'post',
      data: params
    })
  },

  /**
   * 导出风险数据报表
   * @params
   */
  exportCommunityData: (params) => {
    return request({
      url: config('analysis') + 'open/scan/export/community/count',
      method: 'get',
      params
    })
  },

   /**
   * 导出License兼容性
   * @params
   */
   exportLicenseData: (params) => {
    return request({
      url: config('analysis') + 'license/export/community',
      method: 'get',
      params
    })
  },

  querySearch: (params) => {
    return request({
      url: config('dm') + 'review/data/soft_name',
      method: 'get',
      params
    })
  },

  // 获取所有权限
  getAllPermission: (params) => {
    return request({
      url: config('analysis') + 'open/scan/getPermission',
      method: 'get',
      params
    })
  },

  // 获取开源片段引用合规列表数据
  getOpenSourceComplianceData: (params) => {
    return request({
      url: config('analysis') + 'open/person/repos',
      method: 'get',
      params
    })
  },

  // 获取项目合规列表数据
  getProjectComplianceData: (data) => {
    return request({
      url: config('analysis') + 'tblScancodeInfo/getScanCodeCountInfo',
      method: 'post',
      data
    })
  },

  // 获取项目合规详情数据
  getProjectComplianceDetailData: (data) => {
    return request({
      url: config('analysis') + 'tblScancodeInfo/getScanCodeRepoInfo',
      method: 'post',
      data
    })
  },

  // 获取合规度量社区数据
  getMeasureCommunity: (data) => {
    return request({
      url: config('analysis') + 'measure/community/query',
      method: 'post',
      data
    })
  },

  // 获取合规度量代码仓数据
  getMeasureRepo: (data) => {
    return request({
      url: config('analysis') + 'measure/repo/query',
      method: 'post',
      data
    })
  },

  // 获取二进制包级兼容性
  getBinaryRepo: (data) => {
    return request({
      url: config('analysis') + 'binary/repo',
      method: 'post',
      data
    })
  },

  // 获取二进制包级兼容性版本
  getBinaryVersion: (params) => {
    return request({
      url: config('analysis') + 'binary/version',
      method: 'get',
      params
    })
  },

  // 获取二进制包级兼容性详情
  getBinaryDeptInfo: (data) => {
    return request({
      url: config('analysis') + 'binary/dept/info',
      method: 'post',
      data
    })
  },

  getBinaryCount: (params) => {
    return request({
      url: config('analysis') + 'binary/count',
      method: 'get',
      params
    })
  },

  getBinaryDeptCount: (params) => {
    return request({
      url: config('analysis') + 'binary/dept/count',
      method: 'get',
      params
    })
  },

  getBinaryDeptLicenseAxios: (params) => {
    return request({
      url: config('analysis') + 'binary/dept/license',
      method: 'get',
      params
    })
  },
}

export default softWareCompent
