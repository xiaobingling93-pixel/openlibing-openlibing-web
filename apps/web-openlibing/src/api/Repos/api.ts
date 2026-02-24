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

export const syncRepos: RequestFunc = (a, s) =>
  apiClient.post(urls.SYNC_REPO, a, s);
export const syncRepoBranch: RequestFunc = (a, s) =>
  apiClient.post(urls.SYNC_REPO_BRANCH, a, s);
