import ApiClient from '@/api/ApiClient';
import * as urls from './url';
import type { ApiClientSetting } from '@/api/ApiClient';
import type { AxiosPromise, AxiosRequestConfig } from 'axios';

export type RequestFunc = (a?: AxiosRequestConfig, s?: ApiClientSetting) => AxiosPromise<any> | Promise<any>;

const apiClient = new ApiClient();

export const queryAntiPoisonRules: RequestFunc = (a, s) => apiClient.post(urls.QUERY_ANTI_POISON_RULES, a, s);
export const exportAntiPoisonRules: RequestFunc = (a, s) => apiClient.post(urls.EXPORT_ANTI_POISON_RULES, a, s);
export const createAntiPoisonRules: RequestFunc = (a, s) => apiClient.post(urls.CREATE_ANTI_POISON_RULES, a, s);
export const updateAntiPoisonRules: RequestFunc = (a, s) => apiClient.post(urls.UPDATE_ANTI_POISON_RULES, a, s);
export const queryAntiPoisonRulesConfig: RequestFunc = (a, s) => apiClient.get(urls.QUERY_ANTI_POISON_RULES_CONFIG, a, s);
export const addAntiPoisonRuleset: RequestFunc = (a, s) => apiClient.post(urls.ADD_ANTI_POISON_RULESET, a, s);
export const deleteAntiPoisonRuleset: RequestFunc = (a, s) => apiClient.post(urls.DELETE_ANTI_POISON_RULESET, a, s);
export const queryAntiPoisonRuleset: RequestFunc = (a, s) => apiClient.post(urls.QUERY_ANTI_POISON_RULESET, a, s);
export const queryAntiPoisonRulesetDetail: RequestFunc = (a, s) => apiClient.post(urls.QUERY_ANTI_POISON_RULESET_DETAIL, a, s);
