import request from './interceptor';
import { basicFramework, board, platformRelease } from './apiConfig';
const headers: { hide: boolean } = {
  hide: true,
};

// 获取待办总数（get）
export function getWaiteDealCount() {
  return request({
    url: `/ci-backend/ci-portal/v3/workbench/query/backlog/count`,
    method: 'get',
    headers,
  });
}
// 获取平台发布待办总数
export function getplatFormWaiteDealCount() {
  return request({
    url: `${platformRelease}/publish/review/queryPublishReviewCount`,
    method: 'post',
    headers,
  });
}
// 获取问题单总数
export function getFeedbackWaiteDealCount() {
  return request({
    url: `${basicFramework}/workbench/query/backlog/count`,
    method: 'get',
    headers,
  });
}
export function getIssueWaiteDealCount() {
  return request({
    url: `${board}/v3/workbench/query/issueCount`,
    method: 'get',
    headers,
  });
}
// 获取待办、申请、历史表格详情（post--代码检查部分）
export function getCodeDetail(data: any) {
  return request({
    url: `${board}/v3/workbench/query/backlog`,
    method: 'post',
    data,
    headers,
  });
}
// 获取服务单详情（post）
export function getFeedBackDetail(data: any) {
  return request({
    url: `${basicFramework}/workbench/query/feedback`,
    method: 'post',
    data,
    headers,
  });
}

// 获取平台发布表格详情（post）
export function getPlatformPublishDetail(data: any) {
  return request({
    url: `${platformRelease}/publish/review/synchronous/reviewTask/toWorkingPlatform`,
    method: 'post',
    data,
    headers,
  });
}

export function getPrCodeDetail(data: any) {
  return request({
    url: `${board}/v3/workbench/query/backlog`,
    method: 'post',
    data,
    headers,
  });
}
// 获取issue信息
export function getIssueDetail(data: any) {
  return request({
    url: `${board}/v3/workbench/query/issue`,
    method: 'post',
    data,
    headers,
  });
}
// 获取issue 企业信息信息
export function getIssueTabList(model: string) {
  return request({
    url: `${board}/v3/workbench/issue/table?model=${model}`,
    method: 'get',
    headers,
  });
}
