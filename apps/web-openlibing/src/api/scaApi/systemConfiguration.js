import ApiClient from '@/api/ApiClient';

const apiClient = new ApiClient();

const systemConfiguration = {
  /**
   * 搜索代码仓
   * @params { community repository }
   */
  searchCommunity: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/find/sys/community',
      a,
      s,
    );
  },

  /**
   * 删除废弃代码仓
   * @params { community repository }
   */
  handleCommunity: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'scan/delete', a, s);
  },

  /**
   * 配置社区管理员
   * @params { community repository identifier userName email type}
   * identifier  社区管理员 CommunityManager  代码仓管理员 RepositoryManager  代码仓开发者 RepositoryDeveloper
   * type  add delete
   */
  handleAdmin: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'user/config/community/admin',
      a,
      s,
    );
  },

  /**
   * 查询用户信息和模糊查询
   * @params { community repository userName}
   */
  findAdmin: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/find/admin',
      a,
      s,
    );
  },

  /**
   * 同步社区成员
   * @params { community repository }
   */
  getOpenlibingUserAxios: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'user/openlibing/users',
      a,
      s,
    );
  },

  /**
   * 同步码云代码仓用户
   * @params { community repository }
   */
  setContributors: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'user/simultaneous/users',
      a,
      s,
    );
  },

  /**
   * 添加屏蔽规则
   * @params { communityName repository vendor shieldRole}
   */
  shieldAdd: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'shield/role/add', a, s);
  },

  /** *
   * @description 添加代码片段的规则
   */
  addSnippetsRoles: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'snippets/update', a, s);
  },

  /**
   * 删除屏蔽规则
   * @params { ids }
   */
  shieldDelete: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'shield/role/delete',
      a,
      s,
    );
  },

  /**
   * 屏蔽规则列表
   * @params { communityName repository pageNo pageSize}
   */
  shieldList: (a, s) => {
    return apiClient.get('/gateway/openlibing-sca/' + 'shield/role/list', a, s);
  },

  /**
   * 日志记录
   * @params { pageNo pageSize}
   */
  getLogList: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/logging/list',
      a,
      s,
    );
  },

  /**
   * 大仓查询
   * @params { pageNo pageSize}
   */
  getlargeRepoList: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'super/repository/list',
      a,
      s,
    );
  },

  /**
   * 立即生效
   * @params { communityName repository vendor shieldRole}
   */
  effective: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'shield/role/effective',
      a,
      s,
    );
  },

  /**
   * @description 获取代码仓的代码片段列表
   */
  getsnippetsList: (a, s) => {
    return apiClient.get('/gateway/openlibing-sca/' + 'snippets/list', a, s);
  },

  /**
   * @description 获取sbom屏蔽列表
   */
  sbomShieldList: (a, s) => {
    return apiClient.get('/gateway/openlibing-sca/' + 'sbom/shield/list', a, s);
  },

  /**
   *
   * @param {name,publisher,reposId}
   * @description 添加sbom屏蔽规则
   */
  addSbomShieldRule: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'sbom/shield/add', a, s);
  },

  /**
   *
   * @param {ids:Array}
   * @description 删除sbom屏蔽，支持批量
   */
  deletedSbomShield: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'sbom/shield/delete',
      a,
      s,
    );
  },

  /**
   *
   * @param {scanId}
   * @description 获取供应商列表
   */
  getVendors: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'shield/role/find/version',
      a,
      s,
    );
  },

  /**
   *
   * @param {scanId, vendor, component}
   * @description 获取一条规则能屏蔽的问题个数
   */
  getHitNumber: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'shield/role/get/shield/hit/number',
      a,
      s,
    );
  },

  getCycleList: (a, s) => {
    return apiClient.get('/gateway/openlibing-sca/' + 'cycle/list', a, s);
  },

  updateCycle: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'cycle/update', a, s);
  },

  // 自动分析
  autoAnalyse: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'super/repository/autoSubmitReview',
      a,
      s,
    );
  },

  // 大仓操作
  editLargeRepo: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'super/repository/save',
      a,
      s,
    );
  },

  // 权限管理
  getUsers: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'RBAC/queryUser', a, s);
  },

  deleteUser: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'RBAC/deleteUser', a, s);
  },

  addUser: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'RBAC/addUser', a, s);
  },

  updateUser: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'RBAC/updateUser', a, s);
  },

  getRole: (a, s) => {
    return apiClient.get('/gateway/openlibing-sca/' + 'RBAC/queryRoles', a, s);
  },

  addRole: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'RBAC/addRole', a, s);
  },

  updateRole: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'RBAC/updateRole', a, s);
  },

  deleteRole: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'RBAC/deleteRole', a, s);
  },

  // 菜单权限
  getMenu: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'RBAC/queryMenuWithTree',
      a,
      s,
    );
  },

  addMenu: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'RBAC/addMenu', a, s);
  },

  updateMenu: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'RBAC/updateMenu', a, s);
  },

  deleteMenu: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'RBAC/deleteMenu', a, s);
  },

  // 获取用户权限
  getPermission: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'RBAC/userPermission',
      a,
      s,
    );
  },
};

export default systemConfiguration;
