import request from './interceptor';
import { board } from './apiConfig';
interface Time {
  startTime: string;
  endTime: string;
}

//获取用户需求与问题
export function getUserQuestion(data: Time) {
  return request({
    url: `${board}/run-status/user/question`,
    method: 'get',
    params: data,
  });
}
//社区接入的仓库数
export function getRepoStatistical(data: Time) {
  return request({
    url: `${board}/run-status/repo/statistical`,
    method: 'get',
    params: data,
    headers: {
      hide: true,
    },
  });
}
//版本级代码扫描
export function getFullScanning(data: Time) {
  return request({
    url: `${board}/run-status/full/scanning`,
    method: 'get',
    params: data,
    headers: {
      hide: true,
    },
  });
}
//pr提交个数的统计（get）
export function getPrCommitStatistics(data: Time) {
  return request({
    url: `${board}/run-status/inc/scanning`,
    method: 'get',
    params: data,
    headers: {
      hide: true,
    },
  });
}

//特性
export function saveRelease(data: any) {
  return request({
    url: `${board}/releaseNotes/save/release`,
    method: 'post',
    data,
  });
}
export function modifyRelease(data: any) {
  return request({
    url: `${board}/releaseNotes/modify`,
    method: 'post',
    data,
  });
}
export function queryRelease(data: any) {
  return request({
    url: `${board}/releaseNotes/find/release`,
    method: 'get',
    params: data,
    headers: {
      hide: true,
    },
  });
}
//用户统计
export function getUserAccess(data: any) {
  return request({
    url: `${board}/run-status/user/access`,
    method: 'get',
    params: data,
  });
}

//运营概览

//代码规模与检查时间分布
export function getcodeCheckTime(data: any) {
  return request({
    url: `${board}/run-status/countCodeCheckTime`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}
//运营运维表格
export function getRunstatusData(data: any) {
  return request({
    url: `${board}/run-status/runstatusData`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}
//平均检查时间---仓库维度方面
export function getRepoInspection(data: any) {
  return request({
    url: `${board}/run-status/time/inspection`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}
//平均检查时间----时间维度方面
export function getMonthinspection(data: any) {
  return request({
    url: `${board}/run-status/month/inspection`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}
//代码检查覆盖率
export function getRepoCover(data: any) {
  return request({
    url: `${board}/run-status/repo/cover`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}

//代码量和检查时间导出（post）
export function exportCountCodeScale(data: any) {
  return request({
    url: `${board}/excel/v1/exportCountCodeScale`,
    method: 'post',
    data,
    responseType: 'blob',
    headers: {
      hide: true,
    },
  });
}

//统计当前的规则情况（get）

//生成规则快照
export function getRuleScanning(type: string) {
  return request({
    url: `${board}/run-status/rule/scanning`,
    method: 'get',
    params: {
      type,
    },
  });
}
//规则情况表格展示统计数据（get）
export function getRuleScanningQuery(
  pageSize: string | number,
  pageNum: string | number,
  type: string,
) {
  return request({
    url: `${board}/run-status/rule/scanning/query`,
    method: 'get',
    params: { pageSize, pageNum, type },
    headers: {
      hide: true,
    },
  });
}

//规则情况折线图统计
export function getRuleScanningLine(type: string) {
  return request({
    url: `${board}/run-status/rule/scanning/line`,
    method: 'get',
    params: { type },
    headers: {
      hide: true,
    },
  });
}
/**
 * 规则变化导出
 * @param {*} data:{
 *  "startTime":"2022-05-25 14:18:52",--------导出的时间
 * "endTime":"2022-05-25 10:54:02",------与之对比的时间
 *  "language":["csharp","TypeScript"]---------有变化的语言
 * }
 */
export function exportChangeRule(data: any) {
  return request({
    url: `${board}/excel/v1/rule/scanning/change`,
    method: 'post',
    data,
    responseType: 'blob',
    headers: {
      hide: true,
    },
  });
}
//删除规则便化
export function deleteChangeRule(createDate: string) {
  return request({
    url: `${board}/run-status/rule/scanning/dele`,
    method: 'delete',
    params: {
      createDate,
    },
  });
}

// 门禁监控

export function incMonitor(data: any) {
  return request({
    url: `${board}/run-status/inc/back/monitoring`,
    method: 'post',
    data,
  });
}

export function getCodeCheckConcurrency(data: any) {
  return request({
    url: `${board}/run-status/codecheck/dimension`,
    method: 'post',
    data,
  });
}

export function getScaStatistics(data: any) {
  return request({
    url: `${board}/run-status/countSCATime`,
    method: 'post',
    data,
  });
}

export function getCommunityInfor() {
  return request({
    url: `${board}/project/domain/community`,
    method: 'get',
  });
}
