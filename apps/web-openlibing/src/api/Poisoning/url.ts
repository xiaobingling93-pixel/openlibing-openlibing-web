const GATEWAY = '/gateway';
const ANTI_POISON = GATEWAY + '/openlibing-anti-poison';
const CODECHECK_SERVICE = GATEWAY + '/openlibing-codecheck';

export const GET_POISON_SELECT =
  ANTI_POISON + '/poison/select/getPoisonSummaryProject';
export const GET_POISONING = ANTI_POISON + '/shield/getScanResult';
export const GET_POISONING_RESULT = ANTI_POISON + '/shield/getResultDetail';
export const APPLY_SHIELD = ANTI_POISON + '/shield/poisonApply';
export const CANCEL_SHIELD = ANTI_POISON + '/shield/problemRevoke';
export const SWITCH_SHIELD = ANTI_POISON + '/shield/problemReferral';
export const REVOKE_SHIELD = ANTI_POISON + '/shield/auditRevoke';
export const EXAMINE_PROBLEM = ANTI_POISON + '/shield/problemAudit';
export const GET_SELECT = ANTI_POISON + '/shield/getScanReport';
export const GET_SHIELD_COUNT = ANTI_POISON + '/shield/applyAndAuditNumber';
export const GET_REFERRAL_REVIEWER = ANTI_POISON + '/shield/shieldReferral';
export const GET_POISONING_RESULT_BY_ID =
  ANTI_POISON + '/shield/getScanResultByScanId';
export const GET_PR_POISONING_RESULT_BY_ID =
  ANTI_POISON + '/shield/getPRScanResultByScanId';

export const GET_INC_POISONING_RESULT =
  ANTI_POISON + '/shield/get-pr-result-details';
export const APPLY_INC_SHIELD = ANTI_POISON + '/shield/poison-pr-apply';
export const CANCEL_INC_SHIELD = ANTI_POISON + '/shield/problem-pr-revoke';
export const SWITCH_INC_SHIELD = ANTI_POISON + '/shield/problem-pr-referral';
export const REVOKE_INC_SHIELD = ANTI_POISON + '/shield/audit-pr-revoke';
export const EXAMINE_INC_SHIELD = ANTI_POISON + '/shield/problem-pr-audit';
export const GET_INC_SELECT = ANTI_POISON + '/shield/get-scan-pr-report';
export const GET_INC_SHIELD_COUNT =
  ANTI_POISON + '/shield/apply-audit-pr-number';
export const GET_INC_POISONING =
  ANTI_POISON + '/shield/get-scan-pr-result-group';
export const GET_INC_PR_POISONING = ANTI_POISON + '/shield/get-scan-pr-result';
export const GET_REVIEWER =
  CODECHECK_SERVICE + '/ci-portal/shield/getCommitter';
export const GET_INC_REFERRAL_REVIEWER =
  ANTI_POISON + '/shield/shield-pr-referral';
