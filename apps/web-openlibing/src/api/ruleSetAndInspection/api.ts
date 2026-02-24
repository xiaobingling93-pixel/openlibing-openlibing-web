import ApiClient from '@/api/ApiClient';
import * as urls from './url';
import type { ApiClientSetting } from '@/api/ApiClient';
import type { AxiosPromise, AxiosRequestConfig } from 'axios';

export type RequestFunc = (
  a?: AxiosRequestConfig,
  s?: ApiClientSetting,
) => AxiosPromise<any> | Promise<any>;

const apiClient = new ApiClient();

export const queryAntiPoisonRules: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_ANTI_POISON_RULES, a, s);
export const exportAntiPoisonRules: RequestFunc = (a, s) =>
  apiClient.post(urls.EXPORT_ANTI_POISON_RULES, a, s);
export const createAntiPoisonRules: RequestFunc = (a, s) =>
  apiClient.post(urls.CREATE_ANTI_POISON_RULES, a, s);
export const updateAntiPoisonRules: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_ANTI_POISON_RULES, a, s);
export const queryAntiPoisonRulesConfig: RequestFunc = (a, s) =>
  apiClient.get(urls.QUERY_ANTI_POISON_RULES_CONFIG, a, s);
export const addAntiPoisonRuleset: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_ANTI_POISON_RULESET, a, s);
export const deleteAntiPoisonRuleset: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_ANTI_POISON_RULESET, a, s);
export const queryAntiPoisonRuleset: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_ANTI_POISON_RULESET, a, s);
export const queryAntiPoisonRulesetDetail: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_ANTI_POISON_RULESET_DETAIL, a, s);
export const queryAntiTask: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_ANTI_TASK, a, s);
export const poisonScan: RequestFunc = (a, s) =>
  apiClient.post(urls.POISON_SCAN, a, s);
export const queryAntiRuleById: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_ANTI_RULE_BY_ID, a, s);
export const updateAntiTask: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_ANTI_TASK, a, s);

export const queryCodeCheckRuleset: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_CODE_CHECK_RULESET, a, s);
export const deleteCodeCheckRuleset: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_CODE_CHECK_RULESET, a, s);
export const changeRulesetCreator: RequestFunc = (a, s) =>
  apiClient.post(urls.CHANGE_RULESET_CREATOR, a, s);
export const exportCodeCheckRuleset: RequestFunc = (a, s) =>
  apiClient.post(urls.EXPORT_CODE_CHECK_RULESET, a, s);
export const exportMrRuleSet: RequestFunc = (a, s) =>
  apiClient.post(urls.EXPORT_MR_RULESET, a, s);
export const setDefaultRuleset: RequestFunc = (a, s) =>
  apiClient.get(urls.SET_DEFAULT_RULESET, a, s);
export const handleRuleSynchronization: RequestFunc = (a, s) =>
  apiClient.get(urls.HANDLE_RULE_SYNCHRONIZATION, a, s);
export const getPersonalRuleset: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PERSONAL_RULESET, a, s);
export const getSingleRuleset: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_SINGLE_RULESET, a, s);
export const addCodeCheckRuleset: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_CODE_CHECK_RULESET, a, s);
export const getCodeCheckRuleGroup: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_CODE_CHECK_RULE_GROUP, a, s);
export const getCodeCheckRuleSetList: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_CODE_CHECK_RULESET_LIST, a, s);
export const getCodeCheckRuleSetConfig: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_CODE_CHECK_RULE_CONFIG, a, s);
export const thresholdConfig: RequestFunc = (a, s) =>
  apiClient.post(urls.THRESHOLD_CONFIG, a, s);
export const sensitiveWords: RequestFunc = (a, s) =>
  apiClient.get(urls.SENSITIVE_CONFIG, a, s);
export const setSensitiveConfig: RequestFunc = (a, s) =>
  apiClient.post(urls.SET_SENSITIVE_CONFIG, a, s);
export const queryCodeCheckSensitive: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_CODE_CHECK_SENSITIVE_BY_PROJECT, a, s);
export const getActiveSensitive: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_ACTIVE_SENSITIVE, a, s);
export const checkAuthCommunity: RequestFunc = (a, s) =>
  apiClient.get(urls.CHECK_AUTH_COMMUNITY, a, s);
export const getCodeCheckRule: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_CODE_CHECK_RULE_BY_PROJECT, a, s);
export const getCodeCheckRuleList: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_CODE_CHECK_RULES, a, s);
export const getCodeCheckRuleListByGroup: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_CODE_CHECK_RULES_BY_GROUP, a, s);
export const exportRulesByTable: RequestFunc = (a, s) =>
  apiClient.get(urls.EXPORT_RULES_BY_TABLE, a, s);
export const getOperateRulesetList: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_OPERATE_RULESET_LIST, a, s);
export const setOperateRulesetList: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_OPERATE_RULESET_LIST, a, s);
export const getCommunityManager: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_COMMUNITY_MANAGER, a, s);
export const getThreshold: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_THRESHOLD, a, s);
export const queryTaskRuleset: RequestFunc = (a, s) =>
  apiClient.get(urls.QUERY_TASK_RULESET, a, s);
export const getCodeCheckTask: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_CODE_CHECK_TASK, a, s);
export const getRepoBranchList: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_REPO_BRANCH_LIST, a, s);
export const getCompileProgress: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_COMPILE_PROGRESS, a, s);
export const getExecutionStatus: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_EXECUTION_STATUS, a, s);
export const performTask: RequestFunc = (a, s) =>
  apiClient.get(urls.PERFORM_TASK, a, s);
export const terminationTask: RequestFunc = (a, s) =>
  apiClient.get(urls.TERMINATION_TASK, a, s);
export const deleteInspectionTask: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_INSPECTION_TASK, a, s);
export const getIgnoreFiles: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_IGNORE_FILES, a, s);
export const updateIgnoreFiles: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_IGNORE_FILES, a, s);
export const downloadCodeCheckLog: RequestFunc = (a, s) =>
  apiClient.get(urls.DOWNLOAD_CODE_CHECK_LOG, a, s);
export const updateCodeCheckRuleTask: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_CODE_CHECK_RULE_TASK, a, s);
