import ApiClient from '@/api/ApiClient';
import * as urls from './url';
import type { ApiClientSetting } from '@/api/ApiClient';
import type { AxiosPromise, AxiosRequestConfig } from 'axios';

export type RequestFunc = (
  a?: AxiosRequestConfig,
  s?: ApiClientSetting,
) => AxiosPromise<any> | Promise<any>;

const apiClient = new ApiClient();
export const apiClientInstant = apiClient;

export const imageJobList: RequestFunc = (a, s) =>
  apiClient.post(urls.IMAGE_JOB_LIST, a, s);
export const imageBuildTaskStart: RequestFunc = (a, s) =>
  apiClient.post(urls.IMAGE_BUILD_TASK_START, a, s);
export const imageBuildTaskStop: RequestFunc = (a, s) =>
  apiClient.post(urls.IMAGE_BUILD_TASK_STOP, a, s);
// 创建镜像
export const imageCreate: RequestFunc = (a, s) =>
  apiClient.post(urls.IMAGE_CREATE, a, s);
// 删除镜像
export const imageDelete: RequestFunc = (a, s) =>
  apiClient.post(urls.IMAGE_DELETE, a, s);
// 构建任务详情
export const jobDetail: RequestFunc = (a, s) =>
  apiClient.post(urls.JOB_DETAIL, a, s);
// 配置详情
export const configDetail: RequestFunc = (a, s) =>
  apiClient.post(urls.CONFIG_DETAIL, a, s);
// 镜像列表
export const imageList: RequestFunc = (a, s) =>
  apiClient.post(urls.IMAGE_LIST, a, s);
// 镜像版本列表
export const imageTagList: RequestFunc = (a, s) =>
  apiClient.post(urls.IMAGE_TAG_LIST, a, s);
// 更新配置
export const imageConfigUpdate: RequestFunc = (a, s) =>
  apiClient.post(urls.IMAGE_CONFIG_UPDATE, a, s);
export const imageSyncSwr: RequestFunc = (a, s) =>
  apiClient.post(urls.IMAGE_SYNC_SWR, a, s);
