import request from './interceptor';
import { board } from './apiConfig';
export function getMrIncTime(data: any) {
  return request({
    url: `${board}/inspection/efficiency/countCodeCheckTime`,
    method: 'post',
    data,
  });
}
export function getMrCount(data: any) {
  return request({
    url: `${board}/inspection/efficiency/countCodeLine`,
    method: 'post',
    data,
  });
}
export function getMrCommitterCount(data: any) {
  return request({
    url: `${board}/inspection/efficiency/countComment`,
    method: 'post',
    data,
  });
}
export function getMrTime(data: any) {
  return request({
    url: `${board}/inspection/efficiency/countPrTime`,
    method: 'post',
    data,
  });
}
export function getMrIssueCount(data: any) {
  return request({
    url: `${board}/inspection/efficiency/countPrIssue`,
    method: 'post',
    data,
  });
}
export function getReviewerFirstTime(data: any) {
  return request({
    url: `${board}/inspection/efficiency/countReviewerTime`,
    method: 'post',
    data,
  });
}
export function getIssueFirstTime(data: any) {
  return request({
    url: `${board}/inspection/efficiency/issue/review/time`,
    method: 'post',
    data,
  });
}

export function getNotClosedTime(data: any) {
  return request({
    url: `${board}/inspection/efficiency/countIssueTime`,
    method: 'post',
    data,
  });
}

export function getDetail(data: any) {
  return request({
    url: `${board}/inspection/efficiency/findDetail`,
    method: 'post',
    data,
  });
}
export function getNotClosedDetail(data: any) {
  return request({
    url: `${board}/inspection/efficiency/getIssueTime`,
    method: 'post',
    data,
  });
}

// 导出
export function exportMrIncTime(data: any, params: any) {
  return request({
    url: `${board}/code/exportCodeCheckTimeDetail`,
    method: 'post',
    responseType: 'blob',
    headers: {
      hide: true,
    },
    params,
    data,
  });
}
export function exportMrCount(data: any, params: any) {
  return request({
    url: `${board}/code/exportCodeLineDetail`,
    method: 'post',
    responseType: 'blob',
    headers: {
      hide: true,
    },
    params,
    data,
  });
}
export function exportMrCommitterCount(data: any, params: any) {
  return request({
    url: `${board}/code/exportCommentCountDetail`,
    method: 'post',
    responseType: 'blob',
    headers: {
      hide: true,
    },
    params,
    data,
  });
}
export function exportMrTime(data: any, params: any) {
  return request({
    url: `${board}/code/exportPrTimeDetail`,
    method: 'post',
    responseType: 'blob',
    headers: {
      hide: true,
    },
    params,
    data,
  });
}
export function exportMrIssueCount(data: any, params: any) {
  return request({
    url: `${board}/code/exportIssueCountDetail`,
    method: 'post',
    responseType: 'blob',
    headers: {
      hide: true,
    },
    params,
    data,
  });
}
export function exportReviewerFirstTime(data: any, params: any) {
  return request({
    url: `${board}/code/exportReviewerTimeDetail`,
    method: 'post',
    responseType: 'blob',
    headers: {
      hide: true,
    },
    params,
    data,
  });
}
export function exportNotClosedTime(data: any, params: any) {
  return request({
    url: `${board}/code/exportIssueTimeDetail`,
    method: 'post',
    responseType: 'blob',
    headers: {
      hide: true,
    },
    params,
    data,
  });
}

export function getCommitterBoard(data: any) {
  return request({
    url: `${board}/inspection/efficiency/queryTopBoard`,
    method: 'post',
    data,
  });
}

export function getComiitterTableData(data: any) {
  return request({
    url: `${board}/inspection/efficiency/queryCommitterTable`,
    method: 'post',
    data,
  });
}
export function getComiitterTableDetailData(data: any) {
  return request({
    url: `${board}/inspection/efficiency/queryCommittersDetail`,
    method: 'post',
    data,
  });
}

export function getDeveloperTableData(data: any) {
  return request({
    url: `${board}/inspection/efficiency/queryDeveloperTable`,
    method: 'post',
    data,
  });
}

export function getPrTableData(data: any) {
  return request({
    url: `${board}/inspection/efficiency/queryPrBoard`,
    method: 'post',
    data,
  });
}

export function getCommitterCount(data: any) {
  return request({
    url: `${board}/inspection/efficiency/queryCommitterDistribution`,
    method: 'post',
    data,
  });
}

export function getIssueCount(data: any) {
  return request({
    url: `${board}/inspection/efficiency/queryCommitterNotesCount`,
    method: 'post',
    data,
  });
}

export function getPrFrequency(data: any) {
  return request({
    url: `${board}/inspection/efficiency/queryCommitterPassedPrCount`,
    method: 'post',
    data,
  });
}
export function getActivity(data: any) {
  return request({
    url: `${board}/inspection/efficiency/queryActiveDegree`,
    method: 'post',
    data,
  });
}
export function getPrDuration(data: any) {
  return request({
    url: `${board}/inspection/efficiency/queryAvgPassedPrTime`,
    method: 'post',
    data,
  });
}

export function getPrCountDetail(data: any) {
  return request({
    url: `${board}/inspection/efficiency/querySelectedPrs`,
    method: 'post',
    data,
  });
}

export function getSelect(params: any) {
  return request({
    url: `${board}/project/domain/community`,
    method: 'get',
    params,
  });
}

export function getRepoBranch(params: any) {
  return request({
    url: `${board}/project/getAllBranch`,
    method: 'get',
    params,
  });
}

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
