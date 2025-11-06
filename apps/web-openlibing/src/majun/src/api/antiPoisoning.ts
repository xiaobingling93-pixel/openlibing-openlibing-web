import request from './interceptor';
import { serviceForwarding } from './apiConfig';
export function getPoisonSelect(data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/project/repo`,
    method: 'post',
    data: data,
  });
}
export function getPoisoning(data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/getScanResult`,
    method: 'post',
    data,
  });
}
export function getPoisoningResultById(params: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/getScanResultByScanId`,
    method: 'get',
    params,
  });
}
export function getPrPoisoningResultById(params: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/getPRScanResultByScanId`,
    method: 'get',
    params,
  });
}
export function getPoisoningResult(params: any, data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/getResultDetail`,
    method: 'post',
    params,
    data,
  });
}

export function excuteIntiPoisoning(data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/poison/poisonScan`,
    method: 'post',
    data,
  });
}

// 屏蔽审核

// 屏蔽申请
export function applyShield(params: any, data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/shieldApply`,
    method: 'post',
    data,
    params,
  });
}

// 撤销申请
export function cancelShield(data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/problemRevoke`,
    method: 'post',
    data,
  });
}

// 转审
export function switchShield(data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/problemReferral`,
    method: 'post',
    data,
  });
}
// 审核
export function examineProblem(data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/problemAudit`,
    method: 'post',
    data,
  });
}

// 撤销历史数据
export function revokeShield(data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/auditRevoke`,
    method: 'post',
    data,
  });
}

// 获取审核数量
export function getShieldCount(params: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/applyAndAuditNumber`,
    method: 'get',
    params,
  });
}

export function getPoisoningLog(data: any) {
  return request({
    url: `/releasepoison/selectLog`,
    method: 'post',
    data,
  });
}
// 获取规则
export function getSelect(data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/getScanReport`,
    method: 'post',
    data,
  });
}
// 获取单个仓库
export function getRepoDetal(data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/poison/queryRuleById`,
    method: 'post',
    data,
  });
}

// 版本级扫描
export function getIncPoisoning(data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/get-scan-pr-result-group`,
    method: 'post',
    data,
  });
}
export function getIncPrPoisoning(data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/get-scan-pr-result`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}

export function getIncPoisoningResult(params: any, data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/get-pr-result-details`,
    method: 'post',
    params,
    data,
  });
}

// 屏蔽审核
// 获取规则
export function getIncSelect(data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/get-scan-pr-report`,
    method: 'post',
    data,
  });
}

// 屏蔽申请
export function applyIncShield(params: any, data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/shield-pr-apply`,
    method: 'post',
    data,
    params,
  });
}

// 撤销申请
export function cancelIncShield(data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/problem-pr-revoke`,
    method: 'post',
    data,
  });
}

// 转审
export function switchIncShield(data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/problem-pr-referral`,
    method: 'post',
    data,
  });
}
// 审核
export function examineIncProblem(data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/problem-pr-audit`,
    method: 'post',
    data,
  });
}

// 撤销历史数据
export function revokeIncShield(data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/audit-pr-revoke`,
    method: 'post',
    data,
  });
}

// 获取审核数量
export function getIncShieldCount(params: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/apply-audit-pr-number`,
    method: 'get',
    params,
  });
}

// 执行日志
export function getPoisonLog(data: any) {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/poison/query/taskLog`,
    method: 'post',
    data,
  });
}
