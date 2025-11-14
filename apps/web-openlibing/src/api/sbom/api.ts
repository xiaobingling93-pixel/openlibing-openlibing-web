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

export const queryProductConfig: RequestFunc = (a, s) =>
  apiClient.get(urls.QUERY_PRODUCT_CONFIG, a, s);
export const queryProductAttr: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_PRODUCT_ATTR, a, s);
export const queryProductStatisticsAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.QUERY_PRODUCT_STATISTICS, a, s);
export const querySbomPackages: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_SBOM_PACKAGES, a, s);
export const queryVulnerability: RequestFunc = (a, s) =>
  apiClient.get(urls.QUERY_VULNERABILITY, a, s);
export const queryPackageVulnerabilityAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.QUERY_PACKAGE_VULNERABILITY, a, s);
export const queryVulImpact: RequestFunc = (a, s) =>
  apiClient.get(urls.QUERY_VUL_IMPACT, a, s);
export const querySbomPackageByPackage: RequestFunc = (a, s) =>
  apiClient.get(urls.QUERY_SBOM_PACKAGE_BY_PACKAGE, a, s);
export const queryPackageStatistics: RequestFunc = (a, s) =>
  apiClient.get(urls.QUERY_PACKAGE_STATISTICS, a, s);
export const queryPackageBinaryManagement: RequestFunc = (a, s) =>
  apiClient.get(urls.QUERY_PACKAGE_BINARY_MANAGEMENT, a, s);
export const queryUpstreamAndPatchInfoAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.QUERY_UPSTREAM_AND_PATCH_INFO, a, s);
export const queryPackageLicenseAndCopyrightAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.QUERY_PACKAGE_LICENSE_AND_COPYRIGHT, a, s);
