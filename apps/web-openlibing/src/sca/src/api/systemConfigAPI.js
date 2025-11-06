import config from '@/sca/src/api/api.config';
import request from '@/sca/src/utils/request';

const systemAPI = {
  /** *
   *
   */
  queryHelpTree: (params) => {
    return request({
      url: config('analysis') + 'open/wiki/tree',
      method: 'get',
      params,
    });
  },

  /**
   * @description 创建或者更新wiki
   */
  updateHelpTreeWiki: (params) => {
    return request({
      url: config('analysis') + 'open/wiki/update',
      method: 'post',
      data: params,
    });
  },
  queryWikiDetailInformation: ({ wikiId }) => {
    return request({
      url: config('analysis') + 'open/wiki/getInfo/',
      method: 'get',
      params: {
        wikiId,
      },
    });
  },
  getCsrfToken: () => {
    return request({
      url: config('analysis') + 'open/scan/setCsrfToken',
      method: 'get',
    });
  },

  /**
   * 获取我的申请列表信息
   * @param  type:confirm(我的申请);review(我的审核) // 不传默认我的申请历史记录
   * pageNo
   * pageSize
   */
  queryNotificateInfor: (params) => {
    return request({
      url: config('dm') + 'review/list',
      method: 'post',
      data: params,
    });
  },

  /**
   * 统计审核记录信息
   *
   */
  queryNotificateStatics: (params) => {
    return request({
      url: config('dm') + 'review/count',
      method: 'post',
      data: params,
    });
  },

  /**
   * 批量更改
   * @param ids[];reviewType:String '通过pass拒绝refuse';reviewComments:String '审核意见'
   */
  updateBatchExamine: (params) => {
    return request({
      url: config('dm') + 'review/patch/review',
      method: 'post',
      data: params,
    });
  },

  /**
   * 获取是否路经确认需要审核
   */
  queryConfirmPathEXaminSts: () => {
    return request({
      url:
        config('analysis') + 'open/scan/find/category?code=confirm_path_flag',
      method: 'get',
    });
  },

  /**
   * @descript 单条或者多条撤销申请列表
   * @params ids[]
   */
  cancelExmaineList: (params) => {
    return request({
      url: config('dm') + 'review/patch/revoke',
      method: 'post',
      data: params,
    });
  },

  // 登录
  getEulerLoginUrl: () => {
    return request({
      url: config('analysis') + 'open/scan/login/openeuler',
      method: 'get',
    });
  },
  getGiteeLoginUrl: () => {
    return request({
      url: config('analysis') + 'open/scan/login/gitee',
      method: 'get',
    });
  },
};

export default systemAPI;
