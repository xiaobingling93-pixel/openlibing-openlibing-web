import request from './interceptor';
import { board } from './apiConfig';
export default {
  getTableList(data: any) {
    return request({
      url: `${board}/v1/change/board`,
      method: 'post',
      data,
    });
  },
  /**
     *
     * @param params {
     *  "userId":"",
        "userName":"",
        "point":"",-------------指示值
        "pointType":,------------指示灯状态（以数字0123依次表示）
        "boardType":""------------------表格属性
     * }
     */
  confirmData(params: any) {
    return request({
      url: `${board}/v1/change/modify`,
      method: 'post',
      data: params,
    });
  },
  // getInstructionsInfor (boardType: string, projectName: string) {
  //   return request({
  //     url: `${board}/v1/change/point/get`,
  //     method: 'get',
  //     params: {
  //       boardType,
  //       projectName
  //     }
  //   })
  // },
  getCodeCheckDetail(data: any) {
    return request({
      url: `${board}/v1/change/inc/board/query`,
      method: 'post',
      data,
    });
  },
  getPoisonDetail(data: any) {
    return request({
      url: `${board}/v1/change/board/poisonPrquery`,
      method: 'post',
      data,
    });
  },
};
