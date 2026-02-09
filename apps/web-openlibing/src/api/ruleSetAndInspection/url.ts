const GATEWAY = '/gateway';

const ANTI_POISON = GATEWAY + '/openlibing-anti-poison';
const CODE_CHECK = GATEWAY + '/openlibing-codecheck';
const LOCAL = '/local';

export const QUERY_ANTI_POISON_RULES = ANTI_POISON + '/checkRule/query/rules';
export const EXPORT_ANTI_POISON_RULES =
  ANTI_POISON + '/checkRule/query/export/rules';
export const CREATE_ANTI_POISON_RULES = ANTI_POISON + '/checkRule/create/rule';
export const UPDATE_ANTI_POISON_RULES = ANTI_POISON + '/checkRule/update/rule';
export const QUERY_ANTI_POISON_RULES_CONFIG =
  ANTI_POISON + '/checkRule/query/rules/config';
export const ADD_ANTI_POISON_RULESET = ANTI_POISON + '/checkRule/add/rule/set';
export const DELETE_ANTI_POISON_RULESET =
  ANTI_POISON + '/checkRule/del/rule/set';
export const QUERY_ANTI_POISON_RULESET =
  ANTI_POISON + '/checkRule/query/rule/set';
export const QUERY_ANTI_POISON_RULESET_DETAIL =
  ANTI_POISON + '/checkRule/query/rule/set/config';
export const QUERY_ANTI_TASK = ANTI_POISON + '/checkCenter/query/task';
export const POISON_SCAN = ANTI_POISON + '/releasepoison/poisonScan';
export const QUERY_ANTI_RULE_BY_ID =
  ANTI_POISON + '/checkRule/poison/queryRuleById';
export const UPDATE_ANTI_TASK = ANTI_POISON + '/checkRule/update/taskRule';

export const QUERY_CODE_CHECK_RULESET =
  CODE_CHECK + '/ci-portal/v2/grant/auth/project/ruleSet';
export const DELETE_CODE_CHECK_RULESET =
  CODE_CHECK + '/ci-portal/v2/grant/auth/project/ruleSet/del';
export const CHANGE_RULESET_CREATOR =
  CODE_CHECK + '/ci-portal/v2/grant/auth/modify/createUser';
export const EXPORT_CODE_CHECK_RULESET =
  CODE_CHECK + '/ci-portal/excel/v1/rule/set/export';
export const EXPORT_MR_RULESET =
  CODE_CHECK + '/ci-portal/excel/v1/mrRules/set/export';
export const SET_DEFAULT_RULESET =
  CODE_CHECK + '/ci-portal/v2/grant/auth/default/template';
export const HANDLE_RULE_SYNCHRONIZATION =
  CODE_CHECK + '/ci-portal/v2/grant/auth/sync/ruleAndSet';
export const GET_PERSONAL_RULESET =
  CODE_CHECK + '/codecheck/operate/personal/ruleSetList';
export const GET_SINGLE_RULESET =
  CODE_CHECK + '/codecheck/operate/project/single/ruleSetList';
export const ADD_CODE_CHECK_RULESET =
  CODE_CHECK + '/ci-portal/v2/grant/auth/project/ruleSet/custom';
export const GET_CODE_CHECK_RULE_GROUP =
  CODE_CHECK + '/ci-portal/v2/grant/auth/rules/group-account';
export const GET_CODE_CHECK_RULESET_LIST =
  CODE_CHECK + '/ci-portal/v2/grant/auth/project/ruleSet';
export const GET_CODE_CHECK_RULE_CONFIG =
  CODE_CHECK + '/ci-portal/v2/grant/auth/rules/setting/account';
export const THRESHOLD_CONFIG =
  CODE_CHECK + '/ci-portal/v2/grant/auth/attributes/ruleSet/config';
export const SENSITIVE_CONFIG =
  CODE_CHECK + '/ci-portal/ci-sensitive/sensitive/query/rules/config';
export const SET_SENSITIVE_CONFIG =
  CODE_CHECK + '/ci-portal/ci-sensitive/sensitive/config/ruleSet';
export const QUERY_CODE_CHECK_SENSITIVE_BY_PROJECT =
  CODE_CHECK + '/ci-portal/ci-sensitive/sensitive/query/ruleSetByProjectName';
export const GET_ACTIVE_SENSITIVE =
  CODE_CHECK + '/ci-portal/ci-sensitive/sensitive/selected/ruleSetId';
export const CHECK_AUTH_COMMUNITY = CODE_CHECK + '/codecheck/authCommunity';
export const GET_CODE_CHECK_RULE_BY_PROJECT =
  CODE_CHECK + '/ci-portal/v2/grant/auth/rules-account';
export const GET_CODE_CHECK_RULES =
  CODE_CHECK + '/ci-portal/v2/grant/auth/rules';
export const GET_CODE_CHECK_RULES_BY_GROUP =
  CODE_CHECK + '/ci-portal/v2/grant/auth/rules/group';
export const EXPORT_RULES_BY_TABLE = CODE_CHECK + '/ci-portal/excel/v1/rule';
export const GET_OPERATE_RULESET_LIST =
  CODE_CHECK + '/codecheck/operate/project/ruleSetList';
export const GET_COMMUNITY_MANAGER =
  CODE_CHECK + '/codecheck/ruleSetList/getCommunityManager';
export const GET_THRESHOLD =
  CODE_CHECK + '/ci-portal/v2/grant/auth/query/template/threshold';
export const QUERY_TASK_RULESET =
  CODE_CHECK + '/ci-portal/v1/full/task/rule/sets';
export const GET_CODE_CHECK_TASK = CODE_CHECK + '/ci-portal/v1/full/get/task';
export const GET_REPO_BRANCH_LIST =
  CODE_CHECK + '/ci-portal/v1/full/repo/branch-list';
export const GET_COMPILE_PROGRESS =
  CODE_CHECK + '/ci-portal/v1/full/compile/progress';
export const GET_EXECUTION_STATUS =
  CODE_CHECK + '/ci-portal/v1/full/execution/status';
export const PERFORM_TASK = CODE_CHECK + '/ci-portal/v1/full/perform/task';
export const TERMINATION_TASK =
  CODE_CHECK + '/ci-portal/v1/full/termination/task';
export const DELETE_INSPECTION_TASK =
  CODE_CHECK + '/ci-portal/v1/full/del/task';
export const GET_IGNORE_FILES =
  CODE_CHECK + '/ci-portal/ignore/tree/get/pathTree';
export const UPDATE_IGNORE_FILES =
  CODE_CHECK + '/ci-portal/ignore/tree/{taskId}/ignore';
export const DOWNLOAD_CODE_CHECK_LOG =
  CODE_CHECK + '/ci-portal/excel/v1/download/log';
export const UPDATE_CODE_CHECK_RULE_TASK =
  CODE_CHECK + '/ci-portal/v2/grant/auth/rule/update';
