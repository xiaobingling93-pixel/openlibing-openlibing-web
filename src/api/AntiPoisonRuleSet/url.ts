const GATEWAY = '/gateway';

const ANTI_POISON = GATEWAY + '/openlibing-anti-poison';
const LOCAL = '/local';

export const QUERY_ANTI_POISON_RULES = ANTI_POISON + '/checkRule/query/rules';
export const EXPORT_ANTI_POISON_RULES = ANTI_POISON + '/checkRule/query/export/rules';
export const CREATE_ANTI_POISON_RULES = ANTI_POISON + '/checkRule/create/rule';
export const UPDATE_ANTI_POISON_RULES = ANTI_POISON + '/checkRule/update/rule';
export const QUERY_ANTI_POISON_RULES_CONFIG = ANTI_POISON + '/checkRule/query/rules/config';
export const ADD_ANTI_POISON_RULESET = ANTI_POISON + '/checkRule/add/rule/set';
export const DELETE_ANTI_POISON_RULESET = ANTI_POISON + '/checkRule/del/rule/set';
export const QUERY_ANTI_POISON_RULESET = ANTI_POISON + '/checkRule/query/rule/set';
export const QUERY_ANTI_POISON_RULESET_DETAIL = ANTI_POISON + '/checkRule/query/rule/set/config';
