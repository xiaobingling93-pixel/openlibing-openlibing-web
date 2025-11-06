import ApiClient from '@/api/ApiClient';
import * as urls from './url';
import type { ApiClientSetting } from '@/api/ApiClient';
import type { AxiosPromise, AxiosRequestConfig } from 'axios';

export type RequestFunc = (
  a?: AxiosRequestConfig,
  s?: ApiClientSetting,
) => AxiosPromise<any> | Promise<any>;

const apiClient = new ApiClient();

export const getPoisonSelect: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_POISON_SELECT, a, s);
export const getPoisoning: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_POISONING, a, s);
export const getIncPoisoning: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_INC_POISONING, a, s);
export const getIncPrPoisoning: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_INC_PR_POISONING, a, s);
export const getPoisoningResult: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_POISONING_RESULT, a, s);
export const applyShield: RequestFunc = (a, s) =>
  apiClient.post(urls.APPLY_SHIELD, a, s);
export const cancelShield: RequestFunc = (a, s) =>
  apiClient.post(urls.CANCEL_SHIELD, a, s);
export const switchShield: RequestFunc = (a, s) =>
  apiClient.post(urls.SWITCH_SHIELD, a, s);
export const revokeShield: RequestFunc = (a, s) =>
  apiClient.post(urls.REVOKE_SHIELD, a, s);
export const examineProblem: RequestFunc = (a, s) =>
  apiClient.post(urls.EXAMINE_PROBLEM, a, s);
export const getSelect: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_SELECT, a, s);
export const getShieldCount: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_SHIELD_COUNT, a, s);
export const getReferralReviewer: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REFERRAL_REVIEWER, a, s);

export const getIncPoisoningResult: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_INC_POISONING_RESULT, a, s);
export const applyIncShield: RequestFunc = (a, s) =>
  apiClient.post(urls.APPLY_INC_SHIELD, a, s);
export const cancelIncShield: RequestFunc = (a, s) =>
  apiClient.post(urls.CANCEL_INC_SHIELD, a, s);
export const switchIncShield: RequestFunc = (a, s) =>
  apiClient.post(urls.SWITCH_INC_SHIELD, a, s);
export const revokeIncShield: RequestFunc = (a, s) =>
  apiClient.post(urls.REVOKE_INC_SHIELD, a, s);
export const examineIncProblem: RequestFunc = (a, s) =>
  apiClient.post(urls.EXAMINE_INC_SHIELD, a, s);
export const getIncSelect: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_INC_SELECT, a, s);
export const getIncShieldCount: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_INC_SHIELD_COUNT, a, s);
export const getPoisoningResultById: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_POISONING_RESULT_BY_ID, a, s);
export const getPrPoisoningResultById: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PR_POISONING_RESULT_BY_ID, a, s);
export const getReviewer: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_REVIEWER, a, s);
export const getIncReferralReviewer: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_INC_REFERRAL_REVIEWER, a, s);
