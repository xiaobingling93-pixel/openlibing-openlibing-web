const GATEWAY = '/gateway';
const USER = GATEWAY + '/user';
const FRAME_WORK = GATEWAY + '/openlibing-framework';
const SCA = GATEWAY + '/openlibing-sca';
const CODE_CHECK = GATEWAY + '/openlibing-codecheck';
const CICD = GATEWAY + '/openlibing-cicd';
const PLATFORM_RELEASE = GATEWAY + '/openlibing-platform-release';
const LOCAL = '/local';

export const VERSION = '/version.json';
export const PV = GATEWAY + '/openlibing-framework/pv-uv/get-pv-statistics';
export const UV = GATEWAY + '/openlibing-framework/pv-uv/get-uv-statistics';
export const OPENLIBING_TOKEN = GATEWAY + '/query/valid/token';
export const LOGOUT = GATEWAY + '/logout';
export const BIND_ACCOUNT = GATEWAY + '/platform/query/already/bind/accounts';
export const UEM_RECORD = GATEWAY + '/pv-record/record';
export const CHECK_GITEE_TOKEN =
  GATEWAY + '/authorization/callback/checkGiteeAccessToken';
export const CHECK_GITCODE_TOKEN =
  GATEWAY + '/authorization/callback/checkGitcodeAccessToken';
export const PROJECT_NAME = GATEWAY + '/adapt/majun/query/majun/projectName';
export const SET_CHECK_PLATFORM = GATEWAY + '/user/set-check-platform';

export const SCAN_QUERY = SCA + '/open/person/scan/query';
export const SCAN_ISSUE = SCA + '/open/person/scanonlytry/query';

export const CHECK_APP_STATUS = USER + '/check-account-bind';
export const SEND_EMAIL_CODE = USER + '/enter-identity';
export const CHECK_EMAIL_CODE = USER + '/check-verification-code';
export const UNBIND_ACCOUNT = USER + '/unbind-identity';
export const USER_EMAIL = USER + '/query-email-info';
export const EMAIL_CODE = USER + '/send-update-email-code';
export const UPDATE_EMAIL = USER + '/modify-email';
export const UNBIND_EMAIL = USER + '/unbind-email';
export const SEND_DELETE_ACCOUNT_CODE = USER + '/send-delete-account-code';
export const DELETE_ACCOUNT = USER + '/delete-account';

export const GET_USER_INFO = FRAME_WORK + '/user/get-user-info';
export const USER_ROLE = FRAME_WORK + '/user/get-user-role';
export const GET_USER_ROLE_SELECT = FRAME_WORK + '/user/get-user-role-select';
export const OPERATION_ALL =
  FRAME_WORK + '/logging/find/moudle/operation/{logType}';
export const OPERATION_MODULE =
  FRAME_WORK + '/logging/get/log/operationModule/{logType}';
export const GET_ALL_LOGGING =
  FRAME_WORK + '/logging/find/all/logging/{logType}';
export const SEARCH_PROJECT = FRAME_WORK + '/select/get-project-by-name';
export const SEARCH_PROJECT_BY_NAME =
  FRAME_WORK + '/select/only-one/get-project-by-name';
export const SEARCH_PROJECT_BY_ID = FRAME_WORK + '/project/get-project-by-id';
export const GET_USER_INFOR = FRAME_WORK + '/user/get-user-permission';
export const GET_USER_ROOT_MENU = FRAME_WORK + '/user/get-user-root-permission';
export const JUDGE_ACCOUNT_IS_VISITOR =
  FRAME_WORK + '/user/judge-account-visitor';
export const ADD_PRODUCT_LINE = FRAME_WORK + '/manage/product/add-product-line';
export const INVALID_PRODUCT_LINE =
  FRAME_WORK + '/manage/product/invalid-product-line';
export const GET_PRODUCT_LINE_SELECT =
  FRAME_WORK + '/manage/product/get-product-line-select';
export const GET_PRODUCT = FRAME_WORK + '/manage/product/query-product';
export const ADD_PRODUCT = FRAME_WORK + '/manage/product/add-product';
export const INVALID_PRODUCT = FRAME_WORK + '/manage/product/invalid-product';
export const QUERY_PROJECT = FRAME_WORK + '/project/query-project';
export const ADD_PROJECT = FRAME_WORK + '/project/add-project';
export const UPDATE_PROJECT = FRAME_WORK + '/project/update-project';
export const INVALID_PROJECT = FRAME_WORK + '/project/invalid-project';
export const QUERY_REPO = FRAME_WORK + '/project-repo/query-repo';
export const GET_REPO_LANGUAGE_SELECT =
  FRAME_WORK + '/project-repo/get-repo-language-select';
export const ADD_REPO = FRAME_WORK + '/project-repo/add-repo';
export const UPDATE_REPO = FRAME_WORK + '/project-repo/update-repo';
export const UPDATE_REPO_BRANCH =
  FRAME_WORK + '/project-repo/update-repo-branch';
export const PROJECT_REPO_DELETE_REPO =
  FRAME_WORK + '/project-repo/delete-repo';
export const QUERY_REPO_REVIEWER =
  FRAME_WORK + '/project-repo/query-repo-reviewer';
export const DELETE_PLATFORM_REPO =
  FRAME_WORK + '/project-repo/delete-platform-repo';
export const CREATE_NEW_REPO = FRAME_WORK + '/project-repo/add-newRepo';
export const GET_APPLY_REPO_LIST = FRAME_WORK + '/applyRepo/get/apply-list';
export const GET_REVIEW_REPO_LIST = FRAME_WORK + '/applyRepo/get/review-list';
export const REVIEW_REPO = FRAME_WORK + '/applyRepo/review-repo';
export const INVALID_REPO = FRAME_WORK + '/project-repo/invalid-repo';
export const QUERY_REPO_BRANCH = FRAME_WORK + '/project-repo/query-repo-branch';
export const ADD_REPO_BRANCH = FRAME_WORK + '/project-repo/add-repo-branch';
export const INVALID_REPO_BRANCH =
  FRAME_WORK + '/project-repo/invalid-repo-branch';
export const DELETE_REPO_BRANCH =
  FRAME_WORK + '/project-repo/delete-repo-branch';
export const DELETE_PLATFORM_REPO_BRANCH =
  FRAME_WORK + '/project-repo/delete-branch';
export const GET_PROJECT_SELECT_MEMORY =
  FRAME_WORK + '/select/get-project-select-memory';
export const GET_PROJECT_SELECT = FRAME_WORK + '/select/get-project-select';
export const GET_PROJECT_SELECT_BY_USER =
  FRAME_WORK + '/select/get-space-select-by-user';
export const ADD_PROJECT_SELECT_MEMORY =
  FRAME_WORK + '/select/add-project-select-memory';
export const GET_SYSTEM_USER =
  FRAME_WORK + '/manage/system/user/query-system-user';
export const GET_SYSTEM_USER_ALL =
  FRAME_WORK + '/manage/product/user/query-product-user';
export const ADD_SYSTEM_USER =
  FRAME_WORK + '/manage/system/user/add-system-user';
export const ADD_PRODUCT_USER =
  FRAME_WORK + '/manage/product/user/add-product-user';
export const DELETE_SYSTEM_USER =
  FRAME_WORK + '/manage/system/user/delete-system-user';
export const DELETE_PRODUCT_USER =
  FRAME_WORK + '/manage/product/user/delete-product-user';
export const NEW_MENU_PROJECT_ID_LIST =
  FRAME_WORK + '/select/get-new-menu-project';

export const PERMISSION_QUERY_PRODUCT =
  FRAME_WORK + '/apply-permission/query-product';
export const PERMISSION_GET_PROJECT_SELECT =
  FRAME_WORK + '/apply-permission/get-project-select';
export const PERMISSION_GET_REPO_SELECT =
  FRAME_WORK + '/apply-permission/get-repo-select';
export const PERMISSION_GET_ROLE = FRAME_WORK + '/apply-permission/get-role';
export const PERMISSION_GET_REVIEWER =
  FRAME_WORK + '/apply-permission/get-reviewer';
export const PERMISSION_APPLY_PERMISSION =
  FRAME_WORK + '/apply-permission/apply-permission';
export const PERMISSION_REVIEW_PERMISSION =
  FRAME_WORK + '/apply-permission/review-permission';
export const PERMISSION_REFRESH_PERMISSION =
  FRAME_WORK + '/apply-permission/refresh-permission';
export const PERMISSION_APPLY_LIST =
  FRAME_WORK + '/apply-permission/get/apply-list';
export const PERMISSION_REVIEW_LIST =
  FRAME_WORK + '/apply-permission/get/review-list';
export const PERMISSION_CANCEL_APPLY =
  FRAME_WORK + '/apply-permission/cancel-apply';
export const PERMISSION_CANCEL_REVIEW =
  FRAME_WORK + '/apply-permission/cancel-review';
export const PERMISSION_REVIEW_COUNT =
  FRAME_WORK + '/to-do-center/get-pending-review-count';

export const GET_SYSTEM_USER_ROLE_LIST =
  FRAME_WORK + '/manage/system/user/query-system-user-role';
export const GET_PRODUCT_USER_ROLE_LIST =
  FRAME_WORK + '/manage/product/user/query-product-user-role';
export const GET_PROJECT_USER_ROLE_LIST =
  FRAME_WORK + '/project/user/query-project-user-role';
export const GET_REPO_USER_ROLE_LIST =
  FRAME_WORK + '/repo/user/query-repo-user-role';
export const GET_HUMAN_MACHINE_IMAGE =
  FRAME_WORK + '/human/machine/captcha/image';
export const VERIFY_HUMAN_MACHINE =
  FRAME_WORK + '/human/machine/captcha/verify';

export const UPDATE_SYSTEM_USER =
  FRAME_WORK + '/manage/system/user/update-system-user';
export const UPDATE_PRODUCT_USER =
  FRAME_WORK + '/manage/product/user/update-product-user';
export const DELETE_PRODUCT_LINE_CHECK =
  FRAME_WORK + '/manage/product/check-delete-product-line';
export const DELETE_PRODUCT_LINE =
  FRAME_WORK + '/manage/product/delete-product-line';
export const DELETE_PRODUCT_CHECK =
  FRAME_WORK + '/manage/product/check-delete-product';
export const DELETE_PRODUCT = FRAME_WORK + '/manage/product/delete-product';
export const DELETE_PROJECT_CHECK =
  FRAME_WORK + '/project/check-delete-project';
export const DELETE_PROJECT = FRAME_WORK + '/project/delete-project';
export const GET_SPACE_BY_PROJECT = FRAME_WORK + '/select/get-space-by-project';
export const GET_BLACK_USER =
  FRAME_WORK + '/manage/system/user/query-blacklist-user';
export const ADD_BLACK_USER =
  FRAME_WORK + '/manage/system/user/add-blacklist-user';
export const DELETE_BLACK_USER =
  FRAME_WORK + '/manage/system/user/delete-blacklist-user';
export const GET_PRODUCT_SELECT =
  FRAME_WORK + '/manage/product/get-product-select';
export const GET_CUMMUNITY_USER =
  FRAME_WORK + '/project/user/query-project-user';
export const ADD_CUMMUNITY_USER = FRAME_WORK + '/project/user/add-project-user';
export const DELETE_CUMMUNITY_USER =
  FRAME_WORK + '/project/user/delete-project-user';
export const UPDATE_CUMMUNITY_USER =
  FRAME_WORK + '/project/user/update-project-user';
export const SYNC_PROJECT_USER = FRAME_WORK + '/sync-user/sync-project-user';
export const GET_CUMMUNITY_USER_ROLE_LIST =
  FRAME_WORK + '/repo/user/query-repo-user-role';
export const GET_CUMMUNITY_USER_ROLE_LIST_ALL =
  FRAME_WORK + '/project/user/query-project-user-role';
export const GET_ROLES = FRAME_WORK + '/manage/role/query-role';
export const UPDATE_USER_GROUP = FRAME_WORK + '/manage/role/update-role';
export const ADD_USER_GROUP = FRAME_WORK + '/manage/role/add-role';
export const GET_OPRETION_PERMISSION = FRAME_WORK + '/manage/menu/query-menu';
export const GET_OPRETION_PERMISSION_TYPE =
  FRAME_WORK + '/manage/menu/query-menu-by-role-type';
export const DELETE_USER_GROUP = FRAME_WORK + '/manage/role/delete-role';
export const ADD_OPRETION_PERMISSION = FRAME_WORK + '/manage/menu/add-menu';
export const UPDATE_OPRETION_PERMISSION =
  FRAME_WORK + '/manage/menu/update-menu';
export const DELETE_OPRETION_PERMISSION =
  FRAME_WORK + '/manage/menu/delete-menu';
export const GET_SPACE_SELECT = FRAME_WORK + '/select/get-space-select';
export const GET_REPO_SELECT = FRAME_WORK + '/project-repo/get-repo-select';
export const GET_OPENUBMC_RESOURCES =
  FRAME_WORK + '/project-repo/get-openubmc-resources';
export const GET_CHECK_OPENUBMC =
  FRAME_WORK + '/project/check-openubmc-project';
export const SYNC_REPO_USER = FRAME_WORK + '/sync-user/sync-repo-user';
export const GET_GITCODE_ROLE_MAPPING =
  FRAME_WORK + '/project-config/get-gitcode-role-mapping';
export const UPDATE_GITCODE_ROLE_MAPPING =
  FRAME_WORK + '/project-config/update-gitcode-role-mapping';
export const GET_REPO_USER = FRAME_WORK + '/repo/user/query-repo-user';
export const ADD_REPO_USER = FRAME_WORK + '/repo/user/add-repo-user';
export const UPDATE_REPO_USER = FRAME_WORK + '/repo/user/update-repo-user';
export const DELETE_REPO_USER = FRAME_WORK + '/repo/user/delete-repo-user';
export const ADD_MACHINE_INTERFACE =
  FRAME_WORK + '/manage/machine-interface/addMachineInterface';
export const QUERY_MACHINE_INTERFACE_LIST =
  FRAME_WORK + '/manage/machine-interface/queryMachineInterfaceList';
export const UPDATE_MACHINE_INTERFACE =
  FRAME_WORK + '/manage/machine-interface/updateMachineInterface';
export const BATCH_DELETE_MACHINE_INTERFACE =
  FRAME_WORK + '/manage/machine-interface/batchDeleteMachineInterface';
export const ADD_MACHINE_INTERFACE_ACCOUNT =
  FRAME_WORK + '/manage/machine-interface/addMachineInterfaceAccount';
export const QUERY_MACHINE_INTERFACE_ACCOUNT_LIST =
  FRAME_WORK + '/manage/machine-interface/queryMachineInterfaceAccountList';
export const QUERY_INTERFACE_LIST_BY_ACCOUNT =
  FRAME_WORK + '/manage/machine-interface/queryInterfaceListByAccount';
export const UPDATE_MACHINE_INTERFACE_ACCOUNT =
  FRAME_WORK + '/manage/machine-interface/updateMachineInterfaceAccount';
export const BATCH_DELETE_MACHINE_INTERFACE_ACCOUNT =
  FRAME_WORK + '/manage/machine-interface/batchDeleteMachineInterfaceAccount';
export const UPDATE_ACCOUNT_SECRET_KEY =
  FRAME_WORK + '/manage/machine-interface/updateAccountSecretKey';
export const UPDATE_INTERFACE_PERMISSION =
  FRAME_WORK + '/manage/machine-interface/updateInterfacePermission';
export const QUERY_MACHINE_INTERFACE_LOG =
  FRAME_WORK + '/manage/machine-interface/queryMachineInterfaceLog';
export const LOGGING_FIND_LOGGING =
  FRAME_WORK + `/logging/find/logging/{logType}`;
export const GET_REGION = FRAME_WORK + '/project/get-region';
export const DELETE_USER_INFO = FRAME_WORK + '/manage/user/delete-user';
export const CHECK_PRIVACY_POLICY = FRAME_WORK + '/privacy/profile/agree';
export const CANCEL_SIGNING_USER_INFO = FRAME_WORK + '/privacy/profile/cancel';
export const SET_REPO_WEBHOOK = FRAME_WORK + '/project-repo/auto-set-webhook';
export const QUERY_REPO_BRANCHLIST =
  FRAME_WORK + '/project-repo/query-repo-branchList';
export const QUERY_REPO_BRANCH_REVIEWER =
  FRAME_WORK + '/project-repo/query-repo-branch-reviewer';
export const ADD_REPO_NEWBRANCH =
  FRAME_WORK + '/project-repo/add-repo-newBranch';
export const GET_APPLY_BRANCH_LIST =
  FRAME_WORK + '/apply-repoBranch/get/apply-list';
export const GET_REVIEW_BRANCH_LIST =
  FRAME_WORK + '/apply-repoBranch/get/review-list';
export const REPO_BRANCH_REVIEW =
  FRAME_WORK + '/apply-repoBranch/review-branch';
export const REPO_BRANCH_RETRY_APPLY =
  FRAME_WORK + '/apply-repoBranch/retry-apply-branch';
export const SAVE_TRUST_DOMAINS = FRAME_WORK + '/user/save/trust-domains';
export const GET_TRUST_DOMAINS = FRAME_WORK + '/user/get/trust-domains';
export const SELECT_GET_COMMITTER = FRAME_WORK + '/select/get-committer';

export const PR_TASK = CODE_CHECK + '/PrTask/getPrTaskResult';
export const GET_FULL_TASK_RESULT = CODE_CHECK + '/FullTask/getFullTaskResult';
export const GET_FULL_TASK_RESULT_HISTORY =
  CODE_CHECK + '/FullTask/getFullTaskResultHistory';
export const CK_SELECT_SUMMARY_PROJECT = `${CODE_CHECK}/ci-portal/select/summary/project/repo`;
export const CK_INC_TASK_RESULT_SUMMARY = `${CODE_CHECK}/ci-portal/v1/codecheck/inc/v1/task/result/summary`;
export const CK_INC_TASK_SUM = `${CODE_CHECK}/ci-portal/v1/codecheck/inc/task/sum`;
export const CK_EXCEL_DOWNLOAD_LOG = `${CODE_CHECK}/ci-portal/excel/v1/download`;
export const CK_SELF_SHIELD_PROJECTS = `${CODE_CHECK}/ci-portal/shield/getSelfShieldPorjectAndRepoName`;
export const CK_SELF_SHIELD_DATA = `${CODE_CHECK}/ci-portal/shield/getSelfShieldData`;
export const CK_EXCEL_PROCESS = (summaryId: string) =>
  `${CODE_CHECK}/ci-portal/excel/v1/summary/${summaryId}/process`;
export const CK_EXCEL_STATUS = (summaryId: string) =>
  `${CODE_CHECK}/ci-portal/excel/v1/summary/${summaryId}/status`;
export const CK_EXCEL_DETAIL = (summaryId: string, tableName: string) =>
  `${CODE_CHECK}/ci-portal/excel/v1/summary/${summaryId}/${tableName}/detail`;
export const CK_SHIELD_COMMITTER = `${CODE_CHECK}/ci-portal/shield/getCommitter`;
export const CK_SHIELD_COMMITTER_REF = `${CODE_CHECK}/ci-portal/shield/getReferralCommitter`;
export const CK_SHIELD_SUBMIT = `${CODE_CHECK}/ci-portal/shield/submit`;
export const CK_SHIELD_REVOKE = `${CODE_CHECK}/ci-portal/shield/revoke`;
export const CK_SHIELD_REFERRAL = `${CODE_CHECK}/ci-portal/shield/referral`;
export const CK_SHIELD_AUDIT = `${CODE_CHECK}/ci-portal/shield/audit`;
export const CK_SHIELD_UPDATE_SOLUTION_TIME = `${CODE_CHECK}/ci-portal/shield/updateSolutionTime`;
export const CK_SHIELD_AUDIT_REVOKE = `${CODE_CHECK}/ci-portal/shield/auditRevoke`;
export const CK_SHIELD_APPLY_AUDIT_NUMBER = `${CODE_CHECK}/ci-portal/shield/applyAuditNumber`;
export const CK_FILE_CONTENTS = `${CODE_CHECK}/ci-portal/v1/codecheck/full/task/file/contents`;
export const CK_RULE_SUGGESTION = `${CODE_CHECK}/ci-portal/v2/grant/auth/problem/modify/example`;
export const CK_ISSUES_REPORT = `${CODE_CHECK}/ci-portal/v1/codecheck/full/task/issues/report`;
export const CK_ISSUES_TREND = `${CODE_CHECK}/ci-portal/v1/codecheck/full/task/issues/trend`;
export const CK_ISSUES_INC_REPORT = `${CODE_CHECK}/ci-portal/v1/codecheck/event/task/issues/report`;
export const CK_DETAIL_NUM = `${CODE_CHECK}/ci-portal/v1/codecheck/getDetailNum`;
export const CK_RESULT_DETAIL = `${CODE_CHECK}/ci-portal/v1/codecheck/inc/task/result/details`;
export const CK_TASK_BY_ID = `${CODE_CHECK}/ci-portal/v1/event/codecheck/task`;
export const CK_VER_TASK_RESULT_SUMMARY = `${CODE_CHECK}/ci-portal/v1/codecheck/full/task/result/summary`;

export const AI_CODEFIX = 'https://majun-ai.test.osinfra.cn';
export const AI_CODEFIX_LIKE = `${AI_CODEFIX}/codefix/like`;
export const AI_CODEFIX_STREAM = `${AI_CODEFIX}/codefix/stream`;

export const SENS_RULES_TYPE = `${CODE_CHECK}/ci-portal/ci-sensitive/sensitive/query/rules/type`;
export const SENS_RULES_CONFIG = `${CODE_CHECK}/ci-portal/ci-sensitive/sensitive/query/rules/config`;
export const SENS_RULES_MOD = (type: string) =>
  `${CODE_CHECK}/ci-portal/ci-sensitive/sensitive/${type}/rule`;
export const SENS_RULES_MOD_SET = (type: string) =>
  `${CODE_CHECK}/ci-portal/ci-sensitive/sensitive/${type}/rule/set`;
export const SENS_SETTINGS_BY_ID = `${CODE_CHECK}/ci-portal/ci-sensitive/sensitive/query/settings/ruleSetById`;
export const SENS_RULES_BY_PROJECT = `${CODE_CHECK}/ci-portal/ci-sensitive/sensitive/query/ruleSetByProjectName`;
export const SENS_RULES_BY_ID = `${CODE_CHECK}/ci-portal/ci-sensitive/sensitive/query/ruleSetById`;
export const SENS_QUERY_RULES = `${CODE_CHECK}/ci-portal/ci-sensitive/sensitive/query/rules`;

export const GET_PROJECTID_FOR_USER = CICD + '/cross-region/getProjectId';
export const PIPELINE_RUN = CICD + `/project/{projectId}/pipeline/run`;
export const PIPELINE_STOP = CICD + `/project/{projectId}/pipeline/stop`;
export const PIPELINE_RUN_DETAIL =
  CICD + `/project/{projectId}/pipeline/detail`;
export const PIPELINE_DETAIL =
  CICD + `/project/{projectId}/pipeline/{pipelineId}`;
export const PIPELINE_LIST = CICD + `/project/{projectId}/pipeline/list`;
export const PIPELINE_RUN_LIST =
  CICD + `/project/{projectId}/pipeline/pipeline-run/list`;
export const PIPELINE_JOB_TYPES = CICD + `/project/getPipelineJobTypes`;
export const UPDATE_PIPELINE_JOB_TYPE =
  CICD + `/project/{projectId}/pipeline/updatePipelineJobType`;
export const PIPELINE_FLOW = CICD + `/project/{projectId}/pipeline/flow`;
export const PIPELINE_BUILD_LOG =
  CICD + `/project/{projectId}/pipeline/build/log`;
export const PIPELINE_BUILD_LOG_DOWNLOAD =
  CICD + `/project/{projectId}/pipeline/build/log/download`;
export const PIPELINE_OBS_PRODUCT =
  CICD + `/project/{projectId}/pipeline/obs-product`;
export const PIPELINE_LOGS_DOWNLOAD =
  CICD + `/project/{projectId}/pipeline/logs/download`;
export const PIPELINE_LOGS = CICD + `/project/{projectId}/pipeline/logs`;
export const PIPELINE_EXEC_LOGS_DOWNLOAD =
  CICD + `/project/{projectId}/pipeline/exec-log/download`;
export const PIPELINE_EXEC_LOGS =
  CICD + `/project/{projectId}/pipeline/exec-log`;
export const PIPELINE_RUN_SUMMARY =
  CICD + `/project/{projectId}/pipeline/pipeline-run/summary`;
export const PIPELINE_GROUP_TREE =
  CICD + `/project/{projectId}/pipeline/pipeline-group/tree`;
export const PIPELINE_QUERY_VARS =
  CICD + `/project/{projectId}/pipeline/list-runtime-vars`;
export const PIPELINE_RETRY = CICD + `/project/{projectId}/pipeline/retry`;
export const REPO_LIST = CICD + `/project/{projectId}/ubmc/getRepoUrls`;
export const GET_PR_ORG = CICD + `/pr/get-org`;
export const GET_PR_DETAIL = CICD + `/project/{projectId}/pr/detail`;
export const ANALYSE_PR_DETAIL =
  CICD + `/project/{projectId}/pr/analyse-pr-detail`;
export const GET_PR_DURATION =
  CICD + `/project/{projectId}/pr/duration-summary`;
export const PIPELINE_WHITELIST =
  CICD + `/project/{projectId}/pipeline/whitelist`;
export const PIPELINE_WHITELIST_STATUS =
  CICD + `/project/{projectId}/pipeline/whitelist/status`;
export const QUERY_GITEE_PR = CICD + '/project/{projectId}/pr/pulls';
export const QUERY_PR_DETAIL = CICD + '/project/{projectId}/pr/pulls/{number}';
export const UPDATE_CROSS_REGION =
  CICD + '/project/{projectId}/pr/cross-region/update';
export const QUERY_CROSS_INFO =
  CICD + '/project/{projectId}/pr/cross-region/info';
export const UPDATE_PR = CICD + '/project/{projectId}/pr/pulls/{number}/update';
export const MERGE_PR = CICD + '/project/{projectId}/pr/pulls/{number}/merge';
export const PR_TEST_UPDATE =
  CICD + '/project/{projectId}/pr/pulls/{number}/test';
export const GET_PULL_COMMENT = CICD + '/project/{projectId}/pr/comments/all';
export const ADD_PULL_COMMENT = CICD + '/project/{projectId}/pr/comments/add';
export const EDIT_PULL_COMMENT = CICD + '/project/{projectId}/pr/comments/edit';
export const DELETE_PULL_COMMENT =
  CICD + '/project/{projectId}/pr/comments/delete';
export const UPLOAD_COMMENT_IMAGE =
  CICD + '/project/{projectId}/pr/comments/upload/images';
export const GET_REPO_ALL_LABEL = CICD + '/project/{projectId}/labels/all';
export const UPDATE_PR_LABEL =
  CICD + '/project/{projectId}/pr/pulls/{number}/labels';
export const QUERY_GITCODE_PR = CICD + '/project/{projectId}/pr/gitcode/pulls';
export const QUERY_FITCODE_PR_DETAIL =
  CICD + '/project/{projectId}/pr/gitcode/pulls/{number}';
export const UPDATE_GITCODE_PR =
  CICD + '/project/{projectId}/pr/gitcode/pulls/{number}/update';
export const MERGE_GITCODE_PR =
  CICD + '/project/{projectId}/pr/gitcode/pulls/{number}/merge';
export const GITCODE_PR_TEST_UPDATE =
  CICD + '/project/{projectId}/pr/gitcode/pulls/{number}/test';
export const GET_GIECODE_PULL_COMMENT =
  CICD + '/project/{projectId}/pr/comments/gitcode/all';
export const ADD_GIECODE_PULL_COMMENT =
  CICD + '/project/{projectId}/pr/comments/gitcode/add';
export const EDIT_GIECODE_PULL_COMMENT =
  CICD + '/project/{projectId}/pr/comments/gitcode/edit';
export const DELETE_GIECODE_PULL_COMMENT =
  CICD + '/project/{projectId}/pr/comments/gitcode/delete';
export const GET_GITCODE_REPO_ALL_LABEL =
  CICD + '/project/{projectId}/labels/gitcode/all';
export const UPDATE_GITCODE_PR_LABEL =
  CICD + '/project/{projectId}/pr/gitcode/pulls/{number}/labels';
export const MULTI_REPO_BUILD =
  CICD + '/project/{projectId}/pr/multi-repo/build';
export const MULTI_REPO_INFO = CICD + '/project/{projectId}/pr/multi-repo/info';
export const MULTI_REPO_PARAM =
  CICD + '/project/{projectId}/pr/multi-repo/param';
export const INSTRUCTION_ALL = CICD + '/project/pr/shortcut/all';
export const ADD_INSTRUCTION = CICD + '/project/pr/shortcut/add';
export const EDIT_INSTRUCTION = CICD + '/project/pr/shortcut/edit';
export const DELETE_INSTRUCTION = CICD + '/project/pr/shortcut/delete';
export const QUERY_PRODUCT_BY_PROJECT =
  CICD + '/project/pr/shortcut/product-name';
export const OBSINFO_QUERY_BUCKET = PLATFORM_RELEASE + '/obsInfo/queryBuket';
export const OBSINFO_EDIT = PLATFORM_RELEASE + '/obsInfo/edit';
export const QUERY_BUCKET_FILE_INFO =
  PLATFORM_RELEASE + '/obsInfo/queryBuketFileInfo';
export const OBSINFO_DOWNLOAD_FILE = PLATFORM_RELEASE + '/obsInfo/downloadFile';
export const QUERY_ACCESS_LABELS =
  CICD + '/project/{projectId}/pr/accessLabels/select';
export const UPDATE_ACCESS_LABELS =
  CICD + '/project/{projectId}/pr/accessLabels/add';
export const GET_PROJECT_GITEE_BRANCH =
  CICD + '/project/{projectId}/branch/branches';
export const GET_PROJECT_GITCODE_BRANCH =
  CICD + '/project/{projectId}/branch/gitcode/branches';
export const GET_PR_REPO_MEMBERS =
  CICD + '/project/{projectId}/pr/collaborators';
export const GET_GITCODE_PR_REPO_MEMBERS =
  CICD + '/project/{projectId}/pr/gitcode/collaborators';
export const GET_GITEE_PR_COMMIT =
  CICD + '/project/{projectId}/pr/pulls/{number}/commits';
export const GET_GITCODE_PR_COMMIT =
  CICD + '/project/{projectId}/pr/gitcode/pulls/{number}/commits';
export const GET_GITCODE_PR_BUILD_CHECK =
  CICD + '/project/{projectId}/pr/gitcode/build-check';
export const GET_PR_BUILD_CHECK = CICD + '/project/{projectId}/pr/build-check';
export const GET_PR_ISSUES = CICD + '/project/{projectId}/pr/issues';
export const GET_GITCODE_PR_ISSUES =
  CICD + '/project/{projectId}/pr/gitcode/issues';
export const ASSOCIATE_GITCODE_PR_ISSUES =
  CICD + '/project/{projectId}/pr/gitcode/issues/associate';
export const DELETE_GITCODE_PR_ISSUES =
  CICD + '/project/{projectId}/pr/gitcode/issues/delete';
export const GET_GITCODE_REPO_ISSUES =
  CICD + '/project/{projectId}/pr/gitcode/issues/all';

export const PRIVACY_COOKIE_CONSENT = FRAME_WORK + '/privacy/cookie/consent';
export const HELPCENTER_QUERY_FILE = FRAME_WORK + '/manage/wiki/query/all/wiki';
export const HELPCENTER_ADD_FILE = FRAME_WORK + '/manage/wiki/add/file';
export const HELPCENTER_UPDATE_FILE = FRAME_WORK + '/manage/wiki/update/file';
export const HELPCENTER_DELETE_FILE = FRAME_WORK + '/manage/wiki/delete/file';
export const HEFPCNETER_SORT_FILE = FRAME_WORK + '/manage/wiki/serial/number';
export const HEFPCNETER_UPLOAD_IMAGE =
  FRAME_WORK + '/manage/wiki/summary/upload/images';
export const HEFPCNETER_UPDATE_PARENTID =
  FRAME_WORK + '/manage/wiki/update/parent';
export const HEFPCNETER_BROWSE_HISTORY =
  FRAME_WORK + '/manage/wiki/browsing/history/{wikiId}';
export const HEFPCNETER_QUERY_HISTORY =
  FRAME_WORK + '/manage/wiki/query/browsing/history';
export const HEFPCNETER_QUERY_RECYCLEBIN_CRAETED =
  FRAME_WORK + '/manage/wiki/query/wiki';
export const HEFPCNETER_QUERY_WIKI_DETAIL =
  FRAME_WORK + '/manage/wiki/query/wiki/details';
export const HEFPCNETER_DELETE_COMPLETE =
  FRAME_WORK + '/manage/wiki/delete/file/complete';
export const HEFPCNETER_RESTORE_FILE = FRAME_WORK + '/manage/wiki/restore/file';
export const GET_FEEDBACK_BY_ID = FRAME_WORK + '/feedback/getfeedbackbyid';
export const GET_FEEDBACK_FOR_MANAGER =
  FRAME_WORK + '/feedback/getfeedbackformanager';
export const GET_FEEDBACK_FOR_HANDLER =
  FRAME_WORK + '/feedback/getfeedbackforhandler';
export const GET_FEEDBACK_FOR_CREATOR =
  FRAME_WORK + '/feedback/getfeedbackforcreator';
export const GET_FEEDBACK = FRAME_WORK + '/feedback/getfeedback';
export const ADD_FEEDBACK = FRAME_WORK + '/feedback/addfeedback';
export const UPDATE_FEEDBACK = FRAME_WORK + '/feedback/updatefeedback';
export const GET_FEEDBACK_MANAGER = FRAME_WORK + '/feedback/getfeedbackmanager';
export const GET_FEEDBACK_MAINTAINER =
  FRAME_WORK + '/feedback/getfeedbackmaintainer';
export const CANCEL_FEEDBACK = FRAME_WORK + '/feedback/cancel';
export const CLOSE_FEEDBACK = FRAME_WORK + '/feedback/close';
export const ASSIGN_FEEDBACK = FRAME_WORK + '/feedback/assign';
export const UPDATE_FEEDBACK_PROGRESS = FRAME_WORK + '/feedback/updateprogress';
export const GET_FEEDBACK_COUNT_FOR_MANAGER =
  FRAME_WORK + '/feedback/getfeedbackcountformanager';
export const GET_FEEDBACK_COUNT_FOR_HANDLER =
  FRAME_WORK + '/feedback/getfeedbackcountforhandler';
export const CHECK_MANAGER = FRAME_WORK + '/feedback/checkmanager';
export const CHECK_MAINTAINER = FRAME_WORK + '/feedback/checkhandler';
export const GET_HW_PROJECT = FRAME_WORK + '/project/get-hw-project';
export const ADD_EVALUATION = FRAME_WORK + '/evaluation/addevaluation';
export const QUERY_EVALUATION = FRAME_WORK + '/evaluation/query/evaluation';
export const QUERY_PLATFORM_OWNER =
  FRAME_WORK + '/project-repo/query-platform-owner';
export const QUERY_REPO_MEMBER = FRAME_WORK + '/project-repo/query-member';
export const EXPORT_USER_INFO = FRAME_WORK + '/privacy/profile/export';
export const GET_PUBLISH_REVIEW_TREE_DATA =
  PLATFORM_RELEASE + '/base/queryReleaseGroupTree';
export const GET_PUBLISH_REVIEW_TABLE_DATA =
  PLATFORM_RELEASE + '/base/queryReleaseTemplatePage';
export const GET_PUBLISH_REVIEW_HISTORY_BY_ID =
  PLATFORM_RELEASE + '/base/queryReleaseReviewPage';
export const GET_PUBLISH_REVIEW_DETAIL_BY_ID =
  PLATFORM_RELEASE + '/base/queryReleaseReviewDetail';
export const GET_PUBLISH_REVIEW_REPO_LIST =
  PLATFORM_RELEASE + '/base/queryTemplateRepoList';
export const ADD_PUBLISH_REVIEW = PLATFORM_RELEASE + '/base/addReleaseReview';
export const UPDATE_CONFIG_TEMPLATE =
  PLATFORM_RELEASE + '/config/configTemplate';
export const ADD_CONFIG_TEMPLATE = PLATFORM_RELEASE + '/config/addTemplate';
export const DELETE_CONFIG_TEMPLATE =
  PLATFORM_RELEASE + '/config/batchDeleteTemplate';
export const GET_PUBLISH_REVIEW_CONFIG_REPO_LIST =
  PLATFORM_RELEASE + '/config/queryRepoList';
export const GET_PUBLISH_REVIEW_CONFIG_USER_LIST =
  PLATFORM_RELEASE + '/config/queryUserList';
export const GET_PUBLISH_REVIEW_CONFIG_ROLE_LIST =
  PLATFORM_RELEASE + '/config/queryRepoUserRole';
export const TRIGGER_PUBLISH_VIRUS_SCAN =
  PLATFORM_RELEASE + '/safeScan/virusScan';
export const TRIGGER_RELEASE_DECISION =
  PLATFORM_RELEASE + '/decision/releaseDecision';
export const SAVE_PUBLISH_REVIEW_DETAIL_TAG =
  PLATFORM_RELEASE + '/base/updateReviewTag';
export const ADD_PUBLISH_TREE_NODE =
  PLATFORM_RELEASE + '/config/addReleaseGroup';
export const UPDATE_PUBLISH_TREE_NODE =
  PLATFORM_RELEASE + '/config/updateReleaseGroup';
export const DELETE_PUBLISH_TREE_NODE =
  PLATFORM_RELEASE + '/config/deleteReleaseGroup';
export const SORT_PUBLISH_TREE_NODE =
  PLATFORM_RELEASE + '/config/updateReleaseGroupSort';
export const GET_PUBLISH_REVIEW_FIELD =
  PLATFORM_RELEASE + '/config/queryReleaseFieldList';
export const ADD_PUBLISH_REVIEW_FIELD =
  PLATFORM_RELEASE + '/config/addReleaseField';
export const UPDATE_PUBLISH_REVIEW_FIELD =
  PLATFORM_RELEASE + '/config/updateReleaseField';
export const DELETE_PUBLISH_REVIEW_FIELD =
  PLATFORM_RELEASE + '/config/deleteReleaseField';
export const GET_PUBLISH_REVIEW_ITEM =
  PLATFORM_RELEASE + '/config/queryReleaseFieldItemsPage';
export const ADD_PUBLISH_REVIEW_ITEM =
  PLATFORM_RELEASE + '/config/addReleaseFieldItems';
export const UPDATE_PUBLISH_REVIEW_ITEM =
  PLATFORM_RELEASE + '/config/updateReleaseFieldItems';
export const DELETE_PUBLISH_REVIEW_ITEM =
  PLATFORM_RELEASE + '/config/deleteReleaseFieldItems';
export const GET_PUBLISH_REVIEW_FIELD_LIST =
  PLATFORM_RELEASE + '/config/queryReleaseFieldItemsList';
export const SAVE_PUBLISH_FIELD_ITEM_COMMENT =
  PLATFORM_RELEASE + '/base/updateFieldItemsReview';
export const COMMITTER_ADD_CMC = FRAME_WORK + '/committer/add-cmc';
export const COMMITTER_UPDATE_CMC = FRAME_WORK + '/committer/update-cmc';
export const ADD_REVIEWER = FRAME_WORK + '/reviewer/add-reviewer';
export const QUERY_REVIEWER = FRAME_WORK + '/reviewer/query-reviewer';
export const UPDATE_REVIEWER = FRAME_WORK + '/reviewer/update-reviewer';
export const DELETE_REVIEWER = FRAME_WORK + '/reviewer/delete-reviewer';
export const ADD_BRANCH_KEEPER =
  FRAME_WORK + '/branch-keeper/add-branch-keeper';
export const QUERY_BRANCH_KEEPER =
  FRAME_WORK + '/branch-keeper/query-branch-keeper';
export const UPDATE_BRANCH_KEEPER =
  FRAME_WORK + '/branch-keeper/update-branch-keeper';
export const DELETE_BRANCH_KEEPER =
  FRAME_WORK + '/branch-keeper/delete-branch-keeper';
export const FIELD_ASSOCIATE_REVIEWER =
  FRAME_WORK + '/field/associate-reviewer';
export const FIELD_ASSOCIATE_BRANCH_KEEPER =
  FRAME_WORK + '/field/associate-branch-keeper';
export const QUERY_CMC_ALL_REVIEWER =
  FRAME_WORK + '/select/query-reviewer-by-cmc';
export const QUERY_CMC_ALL_BRANCH_KEEPER =
  FRAME_WORK + '/select/query-branch-keeper-by-cmc';
export const COMMITTER_ADD = FRAME_WORK + '/committer/add-committer';
export const COMMITTER_UPDATE = FRAME_WORK + '/committer/update-committer';
export const COMMITTER_DELETE = FRAME_WORK + '/committer/delete-committer';
export const COMMITTER_QUERY = FRAME_WORK + '/committer/query-committer';
export const COMMITTER_QUERY_CMC = FRAME_WORK + '/select/get-cmc-by-name';
export const GET_DEPARTMENT = FRAME_WORK + '/select/get-department';
export const COMMITTER_QUERY_PERMISSION =
  FRAME_WORK + '/committer/query-permission';
export const COMMITTER_QUERY_COMMITTER_USER_INFO =
  FRAME_WORK + '/committer/query-committer-user-info';
export const ADD_FIELD = FRAME_WORK + '/field/add-field';
export const QUERY_FIELD = FRAME_WORK + '/field/query-field';
export const UPDATE_FIELD = FRAME_WORK + '/field/update-field';
export const DELETE_FIELD = FRAME_WORK + '/field/delete-field';
export const ASSOCIATE_COMMITTER = FRAME_WORK + '/field/associate-committer';
export const QUERY_CMC_ALL_COMMITTER =
  FRAME_WORK + '/select/query-committer-by-cmc';
export const QUERY_CMC_ALL_REPO = FRAME_WORK + '/select/query-repo-by-cmc';
export const QUERY_FIELD_COMMITTER =
  FRAME_WORK + '/select/query-field-by-committer';
export const UPDATE_USER_MENU_TAGS = FRAME_WORK + '/user/save/tags';
export const GET_USER_MENU_TAGS = FRAME_WORK + '/user/get/tags';
export const SCHEDULE_GITEE_FILED = FRAME_WORK + '/field/schedule-gitee-owner';
export const SCHEDULE_GITCODE_FILED =
  FRAME_WORK + '/sigInfo/schedule-gitcode-sig';
export const QUERY_SCHEDULE_GITEE_HISTORY =
  FRAME_WORK + '/field/query-schedule-gitee';
export const GET_CMC_YAML = FRAME_WORK + '/field/get-gitcode-yaml';
export const GET_BULLETIN_BOARD =
  FRAME_WORK + '/information-bulletin-board/query-information-bulletin-boards';
export const ADD_BULLETIN_BOARD =
  FRAME_WORK + '/information-bulletin-board/add-information';
export const UPDATE_BULLETIN_BOARD =
  FRAME_WORK + '/information-bulletin-board/update-information';
export const DELETE_BULLETIN_BOARD =
  FRAME_WORK + '/information-bulletin-board/delete-information';
export const DELETE_BULLETIN_BOARDS =
  FRAME_WORK + '/information-bulletin-board/delete-infors';
export const GET_BULLETIN_BOARD_INFORMATION =
  FRAME_WORK + '/information-bulletin-board/get-information-bulletin-boards';
export const GET_USER_DASHBOARD =
  FRAME_WORK + '/user-data-dashboard/query-user-data-dashboard';
export const DOWNLOAD_USER_DASHBOARD =
  FRAME_WORK + '/user-data-dashboard/user-data/export';
export const ADD_MAINTAINER = FRAME_WORK + '/committer/add-maintainer';
export const QUERY_MAINTAINER = FRAME_WORK + '/committer/query-maintainer';
export const DELETE_MAINTAINER = FRAME_WORK + '/committer/delete-maintainer';
export const GET_ACCOUNT_DATA = FRAME_WORK + '/iam/account/query';
export const ADD_ACCOUNT_DATA = FRAME_WORK + '/iam/account/create';
export const UPDATE_ACCOUNT_DATA = FRAME_WORK + '/iam/account/update';
export const DELETE_ACCOUNT_DATA = FRAME_WORK + '/iam/account/delete';
export const GET_ACCOUNT_AUTHORIZE_DATA =
  FRAME_WORK + '/iam/account/grants/query';
export const ADD_ACCOUNT_AUTHORIZE_DATA =
  FRAME_WORK + '/iam/account/grants/create';
export const UPDATE_ACCOUNT_AUTHORIZE_DATA =
  FRAME_WORK + '/iam/account/grants/update';
export const DELETE_ACCOUNT_AUTHORIZE_DATA =
  FRAME_WORK + '/iam/account/grants/delete';
export const HANDLE_HUAWEI_CLOUD_LOGIN = FRAME_WORK + '/iam/login';
export const QUERY_SIG_ALL_INFO = FRAME_WORK + '/sigInfo/query-sig-all-info';
export const QUERY_CMC_ROLE_LIST = FRAME_WORK + '/sigInfo/query-role-info';
export const SIG_CHECK_REPO = FRAME_WORK + '/sigInfo/check-repo';
export const SAVE_SIG_ALL_INFO = FRAME_WORK + '/sigInfo/save-sig';
export const CHECK_SIG_SHA = FRAME_WORK + '/sigInfo/check-sig-sha';
export const INITIALIZE_SIG = FRAME_WORK + '/sigInfo/initialize-sig';
export const GET_PROJECT_CODE_CHECK_RULESET =
  FRAME_WORK + '/project-config/get-project-codecheck-rule-set';
export const GET_PROJECT_ANTI_RULESET =
  FRAME_WORK + '/project-config/get-project-anti-rule-set';
export const GET_REPO_RULESET = FRAME_WORK + '/project-repo/get-repo-rule-set';
