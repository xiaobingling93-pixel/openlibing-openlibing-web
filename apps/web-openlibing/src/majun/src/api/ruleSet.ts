/**
 * 规则集配置
 */
import { type AxiosPromise } from 'axios';
import { serviceForwarding, backend } from './apiConfig';
import request from './interceptor';

// 规则集录入

export function setRules(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/insert/ruleSet`,
    method: 'post',
    data,
  });
}
export function queryRules(taskId: string): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v1/full/task/${taskId}/rule/sets`,
    method: 'get',
    headers: {
      hide: true,
    },
  });
}
export function deletedRules(id: string): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/delete/ruleSet`,
    method: 'post',
    params: { id },
  });
}
export function updatedRules(
  data: any,
  hide: boolean = false,
): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/rule/update`,
    method: 'post',
    data,
    headers: {
      hide,
    },
  });
}

// 规则集
export function getRuleSetList(data: any, hide = false): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/project/ruleSet`,
    method: 'post',
    data,
    headers: {
      hide,
    },
  });
}
export function addRuleSet(
  data: any,
  projectName: string,
  userLogin: string,
  userName: string,
): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/project/ruleSet/${projectName}/${userLogin}/${userName}/custom`,
    method: 'post',
    data,
  });
}
export function deleteRuleSet(
  templateId: string,
  projectName: string,
  templateName: string,
  language: string,
  remark: string,
): AxiosPromise<any> {
  return request({
    url: '/ci-backend/ci-portal/v2/grant/auth/project/ruleSet/del',
    method: 'delete',
    data: {
      templateId,
      projectName,
      templateName,
      language,
      remark,
    },
  });
}

export function getRuleConfig(
  data: any,
  projectName: string,
): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/rules/setting/account/${projectName}`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}

export function changeCreator(data: any) {
  let { projectName, templateId, userLogin } = data;
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/modify/${projectName}/${templateId}/createUser?userLogin=${userLogin}`,
    method: 'get',
  });
}

export function exportRuleSet(
  templateId: string,
  projectName: string,
  templateName: string,
  language: string,
) {
  return request({
    url: `/ci-backend/ci-portal/excel/v1/rule/set/${projectName}`,
    method: 'get',
    params: {
      templateId,
      templateName,
      language,
    },
    responseType: 'blob',
  });
}
export function setDefaultRuleSet(data: any, projectName: string) {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/default/template/${projectName}`,
    method: 'get',
    params: data,
  });
}

// 规则页面
export function getCodecheckRuleList(
  data: any,
  projectName: string,
  hide: boolean = false,
): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/rules-account/${projectName}`,
    method: 'post',
    data,
    headers: {
      hide,
    },
  });
}

export function getRuleList(
  data: any,
  hide: boolean = false,
): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/rules`,
    method: 'post',
    data,
    headers: {
      hide,
    },
  });
}
export function getAllPoisoningRule(data: any): AxiosPromise<any> {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/checkRule/query/rule/set`,
    method: 'post',
    data,
  });
}

// 规则页面
export function getCodecheckRuleGroup(
  data: any,
  projectName: string,
): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/rules/group-account/${projectName}`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}

export function getRuleGroup(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/rules/group`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}

export function exportRule(tableName: string) {
  return request({
    url: `/ci-backend/ci-portal/excel/v1/rule/${tableName}`,
    method: 'get',
    responseType: 'blob',
    headers: {
      hide: true,
    },
  });
}

// 规则阈值
export function getThreshold(
  projectName: string,
  templateId: string,
  languages: string,
) {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/query/template/${projectName}/${templateId}/threshold`,
    params: {
      languages,
    },
    method: 'get',
  });
}
export function thresholdConfig(data: any, projectName: any) {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/attributes/ruleSet/${projectName}/config`,
    method: 'post',
    data,
  });
}

// 检查参数
export function codeCheckParams(data: any, projectName: string) {
  return request({
    url: `/ci-backend/ci-portal/v1/full/task/${projectName}/check/parameters`,
    method: 'get',
    params: data,
    headers: {
      hide: true,
    },
  });
}
export function setCodeCheckParams(
  data: any,
  projectName: string,
  taskId: any,
) {
  return request({
    url: `/ci-backend/ci-portal/v1/full/config/${projectName}/${taskId}/check/parameters`,
    method: 'post',
    data,
  });
}

// 防投毒规则集
export function getPoisoningRuleGroup(): AxiosPromise<any> {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/checkRule/query/rules/config`,
    method: 'get',
    headers: {
      hide: true,
    },
  });
}

export function getPoisoningRuleList(
  data: any,
  hide: boolean = false,
): AxiosPromise<any> {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/checkRule/query/rules`,
    method: 'post',
    data,
    headers: {
      hide,
    },
  });
}

export function addPoisoningRuleSet(data: any): AxiosPromise<any> {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/checkRule/add/rule/set`,
    method: 'post',
    data,
  });
}

export function getPoisoningRuleSetList(
  data: any,
  hide = false,
): AxiosPromise<any> {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/checkRule/query/rule/set`,
    method: 'post',
    data,
    headers: {
      hide,
    },
  });
}

export function getPoisoningRuleConfig(
  data: any,
  projectName: string,
): AxiosPromise<any> {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/checkRule/query/rule/set/config`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}

export function deletePoisoningRuleSet(
  id: string,
  remark: string,
): AxiosPromise<any> {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/checkRule/del/rule/set`,
    method: 'post',
    data: {
      id,
      remark,
    },
  });
}

export function updatePoisonRule(data: any): AxiosPromise<any> {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/poison/update/taskRule`,
    method: 'post',
    data,
  });
}
// AntiPoison 新增或修改规则
export function addOrUpdatePoisonCheckRule(
  url: string,
  data: any,
): AxiosPromise<any> {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/${url}`,
    method: 'post',
    data,
  });
}

// 防投毒规则导出
export function exportPoisoningRule(data: any) {
  return request({
    url: `${serviceForwarding}/sourceclean/export/export/rule`,
    method: 'post',
    responseType: 'blob',
    data,
    headers: {
      hide: true,
    },
  });
}

// 敏感词

export function getSensitiveType() {
  return request({
    url: `${backend}/ci-portal/ci-sensitive/sensitive/query/rules/type`,
    method: 'get',
  });
}

export function getSensitiveConfig() {
  return request({
    url: `${backend}/ci-portal/ci-sensitive/sensitive/query/rules/config`,
    method: 'get',
  });
}

export function getSensitives(data: any) {
  return request({
    url: `${backend}/ci-portal/ci-sensitive/sensitive/query/rules`,
    method: 'post',
    data,
  });
}

export function addOrUpdateSensitive(url: string, data: any) {
  return request({
    url: `${backend}/ci-portal/ci-sensitive/sensitive/${url}/rule`,
    method: 'post',
    data,
  });
}

export function getSensitiveSets(data: any) {
  return request({
    url: `${backend}/ci-portal/ci-sensitive/sensitive/query/rule/set`,
    method: 'get',
    params: data,
  });
}

export function deleteSensitiveRuleSet(id: string, projectName: string) {
  return request({
    url: `${backend}/ci-portal/ci-sensitive/sensitive/del/rule/set`,
    method: 'post',
    data: {
      id,
      projectName,
    },
  });
}

export function getSensitiveConfigById(params: any) {
  return request({
    url: `${backend}/ci-portal/ci-sensitive/sensitive/query/settings/ruleSetById`,
    method: 'post',
    data: params,
  });
}

export function getSensitiveSetByProjectName(params: any) {
  return request({
    url: `${backend}/ci-portal/ci-sensitive/sensitive/query/ruleSetByProjectName`,
    method: 'post',
    params,
  });
}

export function getActiveSensitive(params: any) {
  return request({
    url: `${backend}/ci-portal/ci-sensitive/sensitive/selected/ruleSetId`,
    method: 'post',
    params,
  });
}

export function addOrUpdateSensitiveRuleSet(data: any, option: string) {
  const url = option === 'edit' ? 'update' : 'add';
  return request({
    url: `${backend}/ci-portal/ci-sensitive/sensitive/${url}/rule/set`,
    method: 'post',
    data,
  });
}

export function getSensitiveSetsById(data: any) {
  return request({
    url: `${backend}/ci-portal/ci-sensitive/sensitive/query/ruleSetById`,
    method: 'post',
    data,
  });
}

export function sensitiveConfig(
  data: any,
  projectName: string,
  ruleName: string,
) {
  return request({
    url: `${backend}/ci-portal/ci-sensitive/sensitive/config/ruleSet`,
    method: 'post',
    params: { projectName, ruleName },
    data,
  });
}
