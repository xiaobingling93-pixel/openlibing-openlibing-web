import config from '@/sca/src/api/api.config';
import request from '@/sca/src/utils/request';
const systemConfiguration = {
  /**
   * 搜索代码仓
   * @params { community repository }
   */
  searchCommunity: (params) => {
    return request({
      url: config('analysis') + 'open/scan/find/sys/community',
      method: 'get',
      params,
    });
  },

  /**
   * 删除废弃代码仓
   * @params { community repository }
   */
  handleCommunity: (params) => {
    return request({
      url: config('dm') + 'scan/delete',
      method: 'post',
      data: params,
    });
  },

  /**
   * 配置社区管理员
   * @params { community repository identifier userName email type}
   * identifier  社区管理员 CommunityManager  代码仓管理员 RepositoryManager  代码仓开发者 RepositoryDeveloper
   * type  add delete
   */
  handleAdmin: (params) => {
    return request({
      url: config('dm') + 'user/config/community/admin',
      method: 'post',
      data: params,
    });
  },

  /**
   * 查询用户信息和模糊查询
   * @params { community repository userName}
   */
  findAdmin: (params) => {
    return request({
      url: config('analysis') + 'open/scan/find/admin',
      method: 'get',
      params,
    });
  },

  /**
   * 同步码云代码仓用户
   * @params { community repository }
   */
  setContributors: (params) => {
    return request({
      url: config('dm') + 'user/simultaneous/users',
      method: 'get',
      params,
    });
  },

  /**
   * 添加屏蔽规则
   * @params { communityName repository vendor shieldRole}
   */
  shieldAdd: (params) => {
    return request({
      url: config('analysis') + 'shield/role/add',
      method: 'post',
      data: params,
    });
  },

  /** *
   * @description 添加代码片段的规则
   */
  addSnippetsRoles: (params) => {
    return request({
      url: config('analysis') + 'snippets/update',
      method: 'post',
      data: params,
    });
  },

  /**
   * 删除屏蔽规则
   * @params { ids }
   */
  shieldDelete: (params) => {
    return request({
      url: config('analysis') + 'shield/role/delete',
      method: 'post',
      data: params,
    });
  },

  /**
   * 屏蔽规则列表
   * @params { communityName repository pageNo pageSize}
   */
  shieldList: (params) => {
    return request({
      url: config('analysis') + 'shield/role/list',
      method: 'get',
      params,
    });
  },

  /**
   * 日志记录
   * @params { pageNo pageSize}
   */
  getLogList: (params) => {
    return request({
      url: config('analysis') + 'open/scan/logging/list',
      method: 'get',
      params,
    });
  },

  /**
   * 大仓查询
   * @params { pageNo pageSize}
   */
  getlargeRepoList: (params) => {
    return request({
      url: config('dm') + 'super/repository/list',
      method: 'get',
      params,
    });
  },

  /**
   * 立即生效
   * @params { communityName repository vendor shieldRole}
   */
  effective: (params) => {
    return request({
      url: config('dm') + 'scan/person/shield/role/effective',
      method: 'post',
      data: params,
    });
  },

  /**
   * @description 获取代码仓的代码片段列表
   */
  getsnippetsList: (params) => {
    return request({
      url: config('analysis') + 'snippets/list',
      method: 'get',
      params,
    });
  },

  /**
   * @description 获取sbom屏蔽列表
   */
  sbomShieldList(params) {
    return request({
      url: config('dm') + 'sbom/shield/list',
      method: 'get',
      params,
    });
  },

  /**
   *
   * @param {name,publisher,reposId}
   * @description 添加sbom屏蔽规则
   */
  addSbomShieldRule(params) {
    return request({
      url: config('dm') + 'sbom/shield/add',
      method: 'post',
      data: params,
    });
  },

  /**
   *
   * @param {ids:Array}
   * @description 删除sbom屏蔽，支持批量
   */
  deletedSbomShield(params) {
    return request({
      url: config('dm') + 'sbom/shield/delete',
      method: 'post',
      data: params,
    });
  },

  /**
   *
   * @param {scanId}
   * @description 获取供应商列表
   */
  getVendors(params) {
    return request({
      url: config('analysis') + 'shield/role/find/version',
      method: 'get',
      params: params,
    });
  },

  /**
   *
   * @param {scanId, vendor, component}
   * @description 获取一条规则能屏蔽的问题个数
   */
  getHitNumber(params) {
    return request({
      url: config('analysis') + 'shield/role/get/shield/hit/number',
      method: 'get',
      params: params,
    });
  },
  getCycleList: (params) => {
    return request({
      url: config('analysis') + 'cycle/list',
      method: 'get',
      params,
    });
  },
  updateCycle: (data) => {
    return request({
      url: config('analysis') + 'cycle/update',
      method: 'post',
      data,
    });
  },

  // 自动分析
  autoAnalyse: (data) => {
    return request({
      url: config('dm') + 'super/repository/autoSubmitReview',
      method: 'post',
      data,
    });
  },

  // 大仓操作
  editLargeRepo: (data) => {
    return request({
      url: config('dm') + 'super/repository/save',
      method: 'post',
      data,
    });
  },

  // 权限管理
  getUsers(data) {
    return request({
      url: config('analysis') + 'RBAC/queryUser',
      method: 'post',
      data,
    });
  },
  deleteUser(data) {
    return request({
      url: config('analysis') + 'RBAC/deleteUser',
      method: 'post',
      data,
    });
  },
  addUser(data) {
    return request({
      url: config('analysis') + 'RBAC/addUser',
      method: 'post',
      data,
    });
  },
  updateUser(data) {
    return request({
      url: config('analysis') + 'RBAC/updateUser',
      method: 'post',
      data,
    });
  },

  getRole(params) {
    return request({
      url: config('analysis') + 'RBAC/queryRoles',
      method: 'get',
      params,
    });
  },
  exportUsers(data) {
    return request({
      url: config('analysis') + '/excel/repo/download',
      method: 'post',
      responseType: 'blob',
      data,
    });
  },

  addRole(data) {
    return request({
      url: config('analysis') + 'RBAC/addRole',
      method: 'post',
      data,
    });
  },

  updateRole(data) {
    return request({
      url: config('analysis') + 'RBAC/updateRole',
      method: 'post',
      data,
    });
  },

  deleteRole(data) {
    return request({
      url: config('analysis') + 'RBAC/deleteRole',
      method: 'post',
      data,
    });
  },

  // 菜单权限
  getMenu() {
    return request({
      url: config('analysis') + 'RBAC/queryMenuWithTree',
      method: 'post',
    });
  },

  addMenu(data) {
    return request({
      url: config('analysis') + 'RBAC/addMenu',
      method: 'post',
      data,
    });
  },

  updateMenu(data) {
    return request({
      url: config('analysis') + 'RBAC/updateMenu',
      method: 'post',
      data,
    });
  },

  deleteMenu(data) {
    return request({
      url: config('analysis') + 'RBAC/deleteMenu',
      method: 'post',
      data,
    });
  },

  // 获取用户权限
  getPermission(data) {
    return request({
      url: config('analysis') + 'RBAC/userPermission',
      method: 'post',
      data,
    });
  },
};
export default systemConfiguration;
