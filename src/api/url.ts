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
export const CHECK_GITEE_TOKEN = GATEWAY + '/oauth2/authorization/callback/checkGiteeAccessToken';
export const PROJECT_NAME = GATEWAY + '/adapt/majun/query/majun/projectName';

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

export const USER_ROLE = FRAME_WORK + '/user/get-user-role';
export const OPERATION_ALL = FRAME_WORK + '/logging/find/moudle/operation/{logType}';
export const OPERATION_MODULE = FRAME_WORK + '/logging/get/log/operationModule/{logType}';
export const GET_ALL_LOGGING = FRAME_WORK + '/logging/find/all/logging/{logType}';
export const SEARCH_PROJECT = FRAME_WORK + '/select/get-project-by-name';
export const SEARCH_PROJECT_BY_NAME = FRAME_WORK + '/select/only-one/get-project-by-name';
export const GET_USER_INFOR = FRAME_WORK + '/user/get-user-permission';
export const JUDGE_ACCOUNT_IS_VISITOR = FRAME_WORK + '/user/judge-account-visitor';
export const GET_PRODUCT_LINE = FRAME_WORK + '/manage/product/query-product-line';
export const ADD_PRODUCT_LINE = FRAME_WORK + '/manage/product/add-product-line';
export const INVALID_PRODUCT_LINE = FRAME_WORK + '/manage/product/invalid-product-line';
export const GET_PRODUCT_LINE_SELECT = FRAME_WORK + '/manage/product/get-product-line-select';
export const GET_PRODUCT = FRAME_WORK + '/manage/product/query-product';
export const ADD_PRODUCT = FRAME_WORK + '/manage/product/add-product';
export const INVALID_PRODUCT = FRAME_WORK + '/manage/product/invalid-product';
export const QUERY_PROJECT = FRAME_WORK + '/project/query-project';
export const ADD_PROJECT = FRAME_WORK + '/project/add-project';
export const UPDATE_PROJECT = FRAME_WORK + '/project/update-project';
export const INVALID_PROJECT = FRAME_WORK + '/project/invalid-project';
export const QUERY_REPO = FRAME_WORK + '/project-repo/query-repo';
export const ADD_REPO = FRAME_WORK + '/project-repo/add-repo';
export const UPDATE_REPO = FRAME_WORK + '/project-repo/update-repo';
export const UPDATE_REPO_BRANCH = FRAME_WORK + '/project-repo/update-repo-branch';
export const PROJECT_REPO_DELETE_REPO = FRAME_WORK + '/project-repo/delete-repo';
export const INVALID_REPO = FRAME_WORK + '/project-repo/invalid-repo';
export const QUERY_REPO_BRANCH = FRAME_WORK + '/project-repo/query-repo-branch';
export const ADD_REPO_BRANCH = FRAME_WORK + '/project-repo/add-repo-branch';
export const INVALID_REPO_BRANCH = FRAME_WORK + '/project-repo/invalid-repo-branch';
export const DELETE_REPO_BRANCH = FRAME_WORK + '/project-repo/delete-repo-branch';
export const GET_PROJECT_SELECT_MEMORY = FRAME_WORK + '/select/get-project-select-memory';
export const GET_PROJECT_SELECT = FRAME_WORK + '/select/get-project-select';
export const ADD_PROJECT_SELECT_MEMORY = FRAME_WORK + '/select/add-project-select-memory';
export const GET_SYSTEM_USER = FRAME_WORK + '/manage/system/user/query-system-user';
export const GET_SYSTEM_USER_ALL = FRAME_WORK + '/manage/product/user/query-product-user';
export const ADD_SYSTEM_USER = FRAME_WORK + '/manage/system/user/add-system-user';
export const ADD_PRODUCT_USER = FRAME_WORK + '/manage/product/user/add-product-user';
export const DELETE_SYSTEM_USER = FRAME_WORK + '/manage/system/user/delete-system-user';
export const DELETE_PRODUCT_USER = FRAME_WORK + '/manage/product/user/delete-product-user';

export const GET_SYSTEM_USER_ROLE_LIST = FRAME_WORK + '/manage/system/user/query-system-user-role';
export const GET_PRODUCT_USER_ROLE_LIST =
  FRAME_WORK + '/manage/product/user/query-product-user-role';
export const GET_PROJECT_USER_ROLE_LIST = FRAME_WORK + '/project/user/query-project-user-role';
export const GET_REPO_USER_ROLE_LIST = FRAME_WORK + '/repo/user/query-repo-user-role';

export const UPDATE_SYSTEM_USER = FRAME_WORK + '/manage/system/user/update-system-user';
export const UPDATE_PRODUCT_USER = FRAME_WORK + '/manage/product/user/update-product-user';
export const DELETE_PRODUCT_LINE_CHECK = FRAME_WORK + '/manage/product/check-delete-product-line';
export const DELETE_PRODUCT_LINE = FRAME_WORK + '/manage/product/delete-product-line';
export const DELETE_PRODUCT_CHECK = FRAME_WORK + '/manage/product/check-delete-product';
export const DELETE_PRODUCT = FRAME_WORK + '/manage/product/delete-product';
export const DELETE_PROJECT_CHECK = FRAME_WORK + '/project/check-delete-project';
export const DELETE_PROJECT = FRAME_WORK + '/project/delete-project';

export const GET_BLACK_USER = FRAME_WORK + '/manage/system/user/query-blacklist-user';
export const ADD_BLACK_USER = FRAME_WORK + '/manage/system/user/add-blacklist-user';
export const DELETE_BLACK_USER = FRAME_WORK + '/manage/system/user/delete-blacklist-user';
export const GET_PRODUCT_SELECT = FRAME_WORK + '/manage/product/get-product-select';
export const GET_CUMMUNITY_USER = FRAME_WORK + '/project/user/query-project-user';
export const ADD_CUMMUNITY_USER = FRAME_WORK + '/project/user/add-project-user';
export const DELETE_CUMMUNITY_USER = FRAME_WORK + '/project/user/delete-project-user';
export const UPDATE_CUMMUNITY_USER = FRAME_WORK + '/project/user/update-project-user';
export const GET_CUMMUNITY_USER_ROLE_LIST = FRAME_WORK + '/repo/user/query-repo-user-role';
export const GET_CUMMUNITY_USER_ROLE_LIST_ALL =
  FRAME_WORK + '/project/user/query-project-user-role';
export const GET_ROLES = FRAME_WORK + '/manage/role/query-role';
export const UPDATE_USER_GROUP = FRAME_WORK + '/manage/role/update-role';
export const ADD_USER_GROUP = FRAME_WORK + '/manage/role/add-role';
export const GET_OPRETION_PERMISSION = FRAME_WORK + '/manage/menu/query-menu';
export const GET_OPRETION_PERMISSION_TYPE = FRAME_WORK + '/manage/menu/query-menu-by-role-type';
export const DELETE_USER_GROUP = FRAME_WORK + '/manage/role/delete-role';
export const ADD_OPRETION_PERMISSION = FRAME_WORK + '/manage/menu/add-menu';
export const UPDATE_OPRETION_PERMISSION = FRAME_WORK + '/manage/menu/update-menu';
export const DELETE_OPRETION_PERMISSION = FRAME_WORK + '/manage/menu/delete-menu';
export const GET_SPACE_SELECT = FRAME_WORK + '/select/get-space-select';
export const GET_REPO_SELECT = FRAME_WORK + '/project-repo/get-repo-select';
export const GET_OPENUBMC_RESOURCES = FRAME_WORK + '/project-repo/get-openubmc-resources';
export const GET_CHECK_OPENUBMC = FRAME_WORK + '/project/check-openubmc-project';
export const SYNC_OPENUBMC_USER = FRAME_WORK + '/repo/user/sync-openubmc-user';
export const GET_REPO_USER = FRAME_WORK + '/repo/user/query-repo-user';
export const ADD_REPO_USER = FRAME_WORK + '/repo/user/add-repo-user';
export const UPDATE_REPO_USER = FRAME_WORK + '/repo/user/update-repo-user';
export const DELETE_REPO_USER = FRAME_WORK + '/repo/user/delete-repo-user';
export const ADD_MACHINE_INTERFACE = FRAME_WORK + '/manage/machine-interface/addMachineInterface';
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
export const LOGGING_FIND_LOGGING = FRAME_WORK + `/logging/find/logging/{logType}`;
export const GET_REGION = FRAME_WORK + '/project/get-region';
export const DELETE_USER_INFO = FRAME_WORK + '/manage/user/delete-user';
export const CHECK_PRIVACY_POLICY = FRAME_WORK + '/privacy/profile/agree';
export const CANCEL_SIGNING_USER_INFO = FRAME_WORK + '/privacy/profile/cancel';

export const PR_TASK = CODE_CHECK + '/PrTask/getPrTaskResult';
export const GET_FULL_TASK_RESULT = CODE_CHECK + '/FullTask/getFullTaskResult';
export const GET_FULL_TASK_RESULT_HISTORY = CODE_CHECK + '/FullTask/getFullTaskResultHistory';

export const PIPELINE_RUN = CICD + `/project/{projectId}/pipeline/run`;
export const PIPELINE_STOP = CICD + `/project/{projectId}/pipeline/stop`;
export const PIPELINE_RUN_DETAIL = CICD + `/project/{projectId}/pipeline/detail`;
export const PIPELINE_DETAIL = CICD + `/project/{projectId}/pipeline/{pipelineId}`;
export const PIPELINE_LIST = CICD + `/project/{projectId}/pipeline/list`;
export const PIPELINE_RUN_LIST = CICD + `/project/{projectId}/pipeline/pipeline-run/list`;
export const PIPELINE_LOGS = CICD + `/project/{projectId}/pipeline/logs`;
export const PIPELINE_EXEC_LOGS = CICD + `/project/{projectId}/pipeline/exec-log`;
export const PIPELINE_RUN_SUMMARY = CICD + `/project/{projectId}/pipeline/pipeline-run/summary`;
export const PIPELINE_GROUP_TREE = CICD + `/project/{projectId}/pipeline/pipeline-group/tree`;
export const PIPELINE_QUERY_VARS = CICD + `/project/{projectId}/pipeline/list-runtime-vars`;
export const PIPELINE_RETRY = CICD + `/project/{projectId}/pipeline/retry`;
export const REPO_LIST = CICD + `/project/{projectId}/ubmc/getRepoUrls`;
export const GET_PR_ORG = CICD + `/pr/get-org`;
export const GET_PR_DETAIL = CICD + `/project/{projectId}/pr/detail`;
export const ANALYSE_PR_DETAIL = CICD + `/project/{projectId}/pr/analyse-pr-detail`;
export const GET_PR_DURATION = CICD + `/project/{projectId}/pr/duration-summary`;
export const PIPELINE_WHITELIST = CICD + `/project/{projectId}/pipeline/whitelist`;
export const PIPELINE_WHITELIST_STATUS = CICD + `/project/{projectId}/pipeline/whitelist/status`;
export const QUERY_GITEE_PR = CICD + '/project/{projectId}/pr/pulls';
export const QUERY_PR_DETAIL = CICD + '/project/{projectId}/pr/pulls/{number}';
export const UPDATE_CROSS_REGION = CICD + '/cross-region/update';
export const QUERY_CROSS_INFO = CICD + '/cross-region/info';
export const UPDATE_PR = CICD + '/project/{projectId}/pr/pulls/{number}/update';
export const MERGE_PR = CICD + '/project/{projectId}/pr/pulls/{number}/merge';
export const PR_TEST_UPDATE = CICD + '/project/{projectId}/pr/pulls/{number}/test';
export const GET_PULL_COMMENT = CICD + '/project/{projectId}/pr/comments/all';
export const ADD_PULL_COMMENT = CICD + '/project/{projectId}/pr/comments/add';
export const EDIT_PULL_COMMENT = CICD + '/project/{projectId}/pr/comments/edit';
export const DELETE_PULL_COMMENT = CICD + '/project/{projectId}/pr/comments/delete';
export const UPLOAD_COMMENT_IMAGE = CICD + '/project/{projectId}/pr/comments/upload/images';
export const MULTI_REPO_BUILD = CICD + '/cross-region/multi-repo-build';

export const HELPCENTER_QUERY_FILE = FRAME_WORK + '/manage/wiki/query/all/wiki';
export const HELPCENTER_ADD_FILE = FRAME_WORK + '/manage/wiki/add/file';
export const HELPCENTER_UPDATE_FILE = FRAME_WORK + '/manage/wiki/update/file';
export const HELPCENTER_DELETE_FILE = FRAME_WORK + '/manage/wiki/delete/file';
export const HEFPCNETER_SORT_FILE = FRAME_WORK + '/manage/wiki/serial/number';
export const HEFPCNETER_UPLOAD_IMAGE = FRAME_WORK + '/manage/wiki/summary/upload/images';
export const HEFPCNETER_UPDATE_PARENTID = FRAME_WORK + '/manage/wiki/update/parent';
export const HEFPCNETER_BROWSE_HISTORY = FRAME_WORK + '/manage/wiki/browsing/history/{wikiId}';
export const HEFPCNETER_QUERY_HISTORY = FRAME_WORK + '/manage/wiki/query/browsing/history';
export const HEFPCNETER_QUERY_RECYCLEBIN_CRAETED = FRAME_WORK + '/manage/wiki/query/wiki';
export const HEFPCNETER_DELETE_COMPLETE = FRAME_WORK + '/manage/wiki/delete/file/complete';
export const HEFPCNETER_RESTORE_FILE = FRAME_WORK + '/manage/wiki/restore/file';
export const GET_FEEDBACK_BY_ID = FRAME_WORK + '/feedback/getfeedbackbyid';
export const GET_FEEDBACK_FOR_MANAGER = FRAME_WORK + '/feedback/getfeedbackformanager';
export const GET_FEEDBACK_FOR_HANDLER = FRAME_WORK + '/feedback/getfeedbackforhandler';
export const GET_FEEDBACK_FOR_CREATOR = FRAME_WORK + '/feedback/getfeedbackforcreator';
export const ADD_FEEDBACK = FRAME_WORK + '/feedback/addfeedback';
export const UPDATE_FEEDBACK = FRAME_WORK + '/feedback/updatefeedback';
export const GET_FEEDBACK_MANAGER = FRAME_WORK + '/feedback/getfeedbackmanager';
export const GET_FEEDBACK_MAINTAINER = FRAME_WORK + '/feedback/getfeedbackmaintainer';
export const CANCEL_FEEDBACK = FRAME_WORK + '/feedback/cancel';
export const CLOSE_FEEDBACK = FRAME_WORK + '/feedback/close';
export const ASSIGN_FEEDBACK = FRAME_WORK + '/feedback/assign';
export const UPDATE_FEEDBACK_PROGRESS = FRAME_WORK + '/feedback/updateprogress';
export const GET_FEEDBACK_COUNT_FOR_MANAGER = FRAME_WORK + '/feedback/getfeedbackcountformanager';
export const GET_FEEDBACK_COUNT_FOR_HANDLER = FRAME_WORK + '/feedback/getfeedbackcountforhandler';
export const CHECK_MANAGER = FRAME_WORK + '/feedback/checkmanager';
export const CHECK_MAINTAINER = FRAME_WORK + '/feedback/checkhandler';
export const GET_HW_PROJECT = FRAME_WORK + '/project/get-hw-project';
export const ADD_EVALUATION = FRAME_WORK + '/evaluation/addevaluation';
export const QUERY_PLATFORM_OWNER = FRAME_WORK + '/project-repo/query-platform-owner';
export const QUERY_REPO_MEMBER = FRAME_WORK + '/project-repo/query-member';
export const EXPORT_USER_INFO = FRAME_WORK + '/privacy/profile/export';
export const GET_PUBLISH_REVIEW_TREE_DATA = PLATFORM_RELEASE + '/base/queryReleaseGroupTree';
export const GET_PUBLISH_REVIEW_TABLE_DATA = PLATFORM_RELEASE + '/base/queryReleaseTemplatePage';
export const GET_PUBLISH_REVIEW_HISTORY_BY_ID = PLATFORM_RELEASE + '/base/queryReleaseReviewPage';
export const GET_PUBLISH_REVIEW_DETAIL_BY_ID = PLATFORM_RELEASE + '/base/queryReleaseReviewDetail';
export const GET_PUBLISH_REVIEW_REPO_LIST = PLATFORM_RELEASE + '/base/queryTemplateRepoList';
export const ADD_PUBLISH_REVIEW = PLATFORM_RELEASE + '/base/addReleaseReview';
export const UPDATE_CONFIG_TEMPLATE = PLATFORM_RELEASE + '/config/configTemplate';
export const ADD_CONFIG_TEMPLATE = PLATFORM_RELEASE + '/config/addTemplate';
export const DELETE_CONFIG_TEMPLATE = PLATFORM_RELEASE + '/config/batchDeleteTemplate';
export const GET_PUBLISH_REVIEW_CONFIG_REPO_LIST = PLATFORM_RELEASE + '/config/queryRepoList';
export const GET_PUBLISH_REVIEW_CONFIG_USER_LIST = PLATFORM_RELEASE + '/config/queryUserList';
export const TRIGGER_PUBLISH_VIRUS_SCAN = PLATFORM_RELEASE + '/safeScan/virusScan';
export const TRIGGER_RELEASE_DECISION = PLATFORM_RELEASE + '/decision/releaseDecision';
export const RE_TRIGGER_RELEASE_PIPELINE = PLATFORM_RELEASE + '/decision/reRunRelsesePipeline';
export const ADD_PUBLISH_TREE_NODE = PLATFORM_RELEASE + '/config/addReleaseGroup';
export const UPDATE_PUBLISH_TREE_NODE = PLATFORM_RELEASE + '/config/updateReleaseGroup';
export const DELETE_PUBLISH_TREE_NODE = PLATFORM_RELEASE + '/config/deleteReleaseGroup';
export const SORT_PUBLISH_TREE_NODE = PLATFORM_RELEASE + '/config/updateReleaseGroupSort';
