import ApiClient from '@/api/ApiClient';

const apiClient = new ApiClient();

const systemAPI = {
  /** *
   *
   */
  queryHelpTree: (a, s) => {
    return apiClient.get('/gateway/openlibing-sca/' + 'open/wiki/tree', a, s);
  },

  /**
   * @description 创建或者更新wiki
   */
  updateHelpTreeWiki: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'open/wiki/update',
      a,
      s,
    );
  },

  getCsrfToken: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/setCsrfToken',
      a,
      s,
    );
  },

  /**
   * 获取我的申请列表信息
   * @param  type:confirm(我的申请);review(我的审核) // 不传默认我的申请历史记录
   * pageNo
   * pageSize
   */
  queryNotificateInfor: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'review/list', a, s);
  },

  /**
   * 统计审核记录信息
   *
   */
  queryNotificateStatics: (a, s) => {
    return apiClient.post('/gateway/openlibing-sca/' + 'review/count', a, s);
  },

  /**
   * 批量更改
   * @param ids[];reviewType:String '通过pass拒绝refuse';reviewComments:String '审核意见'
   */
  updateBatchExamine: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'review/patch/review',
      a,
      s,
    );
  },

  /**
   * 获取是否路经确认需要审核
   */
  queryConfirmPathEXaminSts: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' +
        'open/scan/find/category?code=confirm_path_flag',
      a,
      s,
    );
  },

  /**
   * @descript 单条或者多条撤销申请列表
   * @params ids[]
   */
  cancelExmaineList: (a, s) => {
    return apiClient.post(
      '/gateway/openlibing-sca/' + 'review/patch/revoke',
      a,
      s,
    );
  },

  // 登录
  getEulerLoginUrl: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/login/openeuler',
      a,
      s,
    );
  },

  getGiteeLoginUrl: (a, s) => {
    return apiClient.get(
      '/gateway/openlibing-sca/' + 'open/scan/login/gitee',
      a,
      s,
    );
  },
};

export default systemAPI;
