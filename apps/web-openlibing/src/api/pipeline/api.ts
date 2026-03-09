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

export const retryObsProduct: RequestFunc = (a, s) =>
  apiClient.post(urls.RETRY_OBS_PRODUCT, a, s);
export const utResultList: RequestFunc = (a, s) =>
  apiClient.post(urls.UT_RESULT_LIST, a, s);
