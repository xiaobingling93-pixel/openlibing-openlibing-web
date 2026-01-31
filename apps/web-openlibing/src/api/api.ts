import type { ApiClientSetting } from '@/api/ApiClient';
import type { AxiosPromise, AxiosRequestConfig } from 'axios';

import ApiClient from '@/api/ApiClient';

import * as urls from './url';

export type RequestFunc = (
  a?: AxiosRequestConfig,
  s?: ApiClientSetting,
) => AxiosPromise<any> | Promise<any>;

const apiClient = new ApiClient();
export const apiClientInstant = apiClient;

export const getAppVersion: RequestFunc = (a, s) =>
  apiClient.get(urls.VERSION, a, s);
export const getOperationModule: RequestFunc = (a, s) =>
  apiClient.get(urls.OPERATION_MODULE, a, s);
export const getOperationAll: RequestFunc = (a, s) =>
  apiClient.post(urls.OPERATION_ALL, a, s);
export const getAllLogAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_ALL_LOGGING, a, s);
export const getRepoList: RequestFunc = (a, s) =>
  apiClient.get(urls.REPO_LIST, a, s);
export const getUserRole: RequestFunc = (a, s) =>
  apiClient.post(urls.USER_ROLE, a, s);
export const getUserRoleSelectAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_USER_ROLE_SELECT, a, s);
export const getUv: RequestFunc = (a, s) => apiClient.get(urls.UV, a, s);
export const getPv: RequestFunc = (a, s) => apiClient.get(urls.PV, a, s);
export const searchProject: RequestFunc = (a, s) =>
  apiClient.get(urls.SEARCH_PROJECT, a, s);
export const searchProjectByName: RequestFunc = (a, s) =>
  apiClient.get(urls.SEARCH_PROJECT_BY_NAME, a, s);
export const searchProjectById: RequestFunc = (a, s) =>
  apiClient.get(urls.SEARCH_PROJECT_BY_ID, a, s);
export const sendUemRecord: RequestFunc = (a, s) =>
  apiClient.post(urls.UEM_RECORD, a, s);
export const unbindAccountPlatform: RequestFunc = (a, s) =>
  apiClient.get(urls.UNBIND_ACCOUNT, a, s);
export const checkGiteeToken: RequestFunc = (a, s) =>
  apiClient.get(urls.CHECK_GITEE_TOKEN, a, s);
export const checkGitcodeToken: RequestFunc = (a, s) =>
  apiClient.get(urls.CHECK_GITCODE_TOKEN, a, s);
export const getUserEmail: RequestFunc = (a, s) =>
  apiClient.get(urls.USER_EMAIL, a, s);
export const getEmailCode: RequestFunc = (a, s) =>
  apiClient.post(urls.EMAIL_CODE, a, s);
export const updateEmail: RequestFunc = (a, s) =>
  apiClient.get(urls.UPDATE_EMAIL, a, s);
export const unbindEmail: RequestFunc = (a, s) =>
  apiClient.get(urls.UNBIND_EMAIL, a, s);
export const sendDeleteAccountCodeAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.SEND_DELETE_ACCOUNT_CODE, a, s);
export const deleteAccountAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.DELETE_ACCOUNT, a, s);
export const getAccountBindList: RequestFunc = (a, s) =>
  apiClient.get(urls.BIND_ACCOUNT, a, s);
export const getPrTask: RequestFunc = (a, s) =>
  apiClient.post(urls.PR_TASK, a, s);
export const sendEmailCode: RequestFunc = (a, s) =>
  apiClient.post(urls.SEND_EMAIL_CODE, a, s);
export const checkEmailCode: RequestFunc = (a, s) =>
  apiClient.get(urls.CHECK_EMAIL_CODE, a, s);
export const checkAppStatus: RequestFunc = (a, s) =>
  apiClient.get(urls.CHECK_APP_STATUS, a, s);
export const setCheckPlatform: RequestFunc = (a, s) =>
  apiClient.post(urls.SET_CHECK_PLATFORM, a, s);
export const getUserInfor: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_USER_INFOR, a, s);
export const getUserRootMenu: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_USER_ROOT_MENU, a, s);
export const getUserRootMenuManage: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_USER_ROOT_MENU_MANAGE, a, s);
export const judgeAccountIsVisitor: RequestFunc = (a, s) =>
  apiClient.post(urls.JUDGE_ACCOUNT_IS_VISITOR, a, s);
export const goLogout: RequestFunc = (a, s) =>
  apiClient.post(urls.LOGOUT, a, s);
export const addProductLine: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_PRODUCT_LINE, a, s);
export const invalidProductLine: RequestFunc = (a, s) =>
  apiClient.post(urls.INVALID_PRODUCT_LINE, a, s);
export const getProductLineSelect: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PRODUCT_LINE_SELECT, a, s);
export const getProduct: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PRODUCT, a, s);
export const addProduct: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_PRODUCT, a, s);
export const invalidProduct: RequestFunc = (a, s) =>
  apiClient.post(urls.INVALID_PRODUCT, a, s);
export const queryProject: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_PROJECT, a, s);
export const addProject: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_PROJECT, a, s);
export const updateProject: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_PROJECT, a, s);
export const invalidProject: RequestFunc = (a, s) =>
  apiClient.post(urls.INVALID_PROJECT, a, s);
export const queryRepo: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_REPO, a, s);
export const getRepoLanguageAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_REPO_LANGUAGE_SELECT, a, s);
export const addRepo: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_REPO, a, s);
export const updateRepo: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_REPO, a, s);
export const batchUpdateRepo: RequestFunc = (a, s) =>
  apiClient.post(urls.BATCH_UPDATE_REPO, a, s);
export const invalidRepo: RequestFunc = (a, s) =>
  apiClient.post(urls.INVALID_REPO, a, s);
export const queryRepoBranch: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_REPO_BRANCH, a, s);
export const addRepoBranch: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_REPO_BRANCH, a, s);
export const invalidRepoBranch: RequestFunc = (a, s) =>
  apiClient.post(urls.INVALID_REPO_BRANCH, a, s);
export const deleteRepoBranch: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_REPO_BRANCH, a, s);
export const deletePlatfromRepoBranchAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_PLATFORM_REPO_BRANCH, a, s);
export const getProjectSelectMemory: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PROJECT_SELECT_MEMORY, a, s);
export const getProjectSelect: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PROJECT_SELECT, a, s);
export const getProjectSelectByUser: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PROJECT_SELECT_BY_USER, a, s);
export const addProjectSelectMemory: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_PROJECT_SELECT_MEMORY, a, s);
export const getProductSelect: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PRODUCT_SELECT, a, s);
export const getProductSelectManage: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PRODUCT_SELECT_MANAGE, a, s);
export const getSystemUser: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_SYSTEM_USER, a, s);
export const getSystemUserAll: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_SYSTEM_USER_ALL, a, s);
export const addSystemUser: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_SYSTEM_USER, a, s);
export const addProductUser: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_PRODUCT_USER, a, s);
export const deleteSystemUser: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_SYSTEM_USER, a, s);
export const deleteProductUser: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_PRODUCT_USER, a, s);
export const getProjectName: RequestFunc = (a, s) =>
  apiClient.get(urls.PROJECT_NAME, a, s);
export const queryRepoBranchReviewerAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.QUERY_REPO_BRANCH_REVIEWER, a, s);
export const checkBranchNameAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.CHECK_BRANCH_NAME, a, s);
export const addRepoNewBranchAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_REPO_NEWBRANCH, a, s);
export const addRepoNewTag: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_REPO_NEW_TAG, a, s);
export const getApplyBranchListAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_APPLY_BRANCH_LIST, a, s);
export const getReviewBranchListAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REVIEW_BRANCH_LIST, a, s);
export const repoBranchReviewAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.REPO_BRANCH_REVIEW, a, s);
export const repoBranchRetryApplyAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.REPO_BRANCH_RETRY_APPLY, a, s);
export const queryRepoBranchListAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.QUERY_REPO_BRANCHLIST, a, s);
export const getPrRepoMembers: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PR_REPO_MEMBERS, a, s);
export const getGitcodeRepoMembers: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_GITCODE_PR_REPO_MEMBERS, a, s);
export const getGiteePrCommit: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_GITEE_PR_COMMIT, a, s);
export const getGitcodePrCommit: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_GITCODE_PR_COMMIT, a, s);
export const getPipelineOperationLogList: RequestFunc = (a, s) =>
  apiClient.post(urls.PIPELINE_OPERATION_LOG_LIST, a, s);
export const getPipelineOperationLogUsers: RequestFunc = (a, s) =>
  apiClient.get(urls.PIPELINE_OPERATION_LOG_USERS, a, s);
export const getPipelineOperationLogTargets: RequestFunc = (a, s) =>
  apiClient.get(urls.PIPELINE_OPERATION_LOG_TARGETS, a, s);

export const queryProductAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.PERMISSION_QUERY_PRODUCT, a, s);
export const getProjectSelectAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PERMISSION_GET_PROJECT_SELECT, a, s);
export const getRepoSelectAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PERMISSION_GET_REPO_SELECT, a, s);
export const getRoleAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.PERMISSION_GET_ROLE, a, s);
export const getReviewerAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PERMISSION_GET_REVIEWER, a, s);
export const applyPermissionAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PERMISSION_APPLY_PERMISSION, a, s);
export const reviewPermissionAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PERMISSION_REVIEW_PERMISSION, a, s);
export const refreshPermissionAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.PERMISSION_REFRESH_PERMISSION, a, s);
export const applyListAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PERMISSION_APPLY_LIST, a, s);
export const reviewListAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PERMISSION_REVIEW_LIST, a, s);
export const cancelApplyAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PERMISSION_CANCEL_APPLY, a, s);
export const cancelReviewAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PERMISSION_CANCEL_REVIEW, a, s);
export const getReviewCountAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.PERMISSION_REVIEW_COUNT, a, s);

export const updateSystemUser: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_SYSTEM_USER, a, s);
export const updateProductUser: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_PRODUCT_USER, a, s);
export const deleteProductLine: RequestFunc = (a, s) =>
  apiClient.get(urls.DELETE_PRODUCT_LINE_CHECK, a, s);
export const deleteProductLineAll: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_PRODUCT_LINE, a, s);
export const deleteProduct: RequestFunc = (a, s) =>
  apiClient.get(urls.DELETE_PRODUCT_CHECK, a, s);
export const deleteProductAll: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_PRODUCT, a, s);
export const deleteProject: RequestFunc = (a, s) =>
  apiClient.get(urls.DELETE_PROJECT_CHECK, a, s);
export const deleteProjectAll: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_PROJECT, a, s);
export const getSpaceByProjectAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_SPACE_BY_PROJECT, a, s);
export const getSystemUserRoleList: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_SYSTEM_USER_ROLE_LIST, a, s);
export const getProductUserRoleList: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PRODUCT_USER_ROLE_LIST, a, s);
export const getHumanMachineImageAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_HUMAN_MACHINE_IMAGE, a, s);
export const verifyHumanMachineAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.VERIFY_HUMAN_MACHINE, a, s);

export const getBusinessProjectInfo: RequestFunc = (a, s) =>
  apiClient.post(urls.BUSINESS_PROJECT_INFO, a, s);
export const getCommunityUser: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_CUMMUNITY_USER, a, s);
export const addCommunityUser: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_CUMMUNITY_USER, a, s);
export const deleteCommunityUser: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_CUMMUNITY_USER, a, s);
export const updateCommunityUser: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_CUMMUNITY_USER, a, s);
export const syncProjectUserAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.SYNC_PROJECT_USER, a, s);
export const getCommunityRoleList: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_CUMMUNITY_USER_ROLE_LIST, a, s);
export const getCommunityRoleListAll: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_CUMMUNITY_USER_ROLE_LIST_ALL, a, s);

export const getBlackUser: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_BLACK_USER, a, s);
export const addBlackUser: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_BLACK_USER, a, s);
export const deleteBlackUser: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_BLACK_USER, a, s);
export const getRoles: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_ROLES, a, s);
export const updateUserGroup: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_USER_GROUP, a, s);
export const addUserGroup: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_USER_GROUP, a, s);
export const getOpretionPermissionType: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_OPRETION_PERMISSION_TYPE, a, s);
export const getOpretionPermission: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_OPRETION_PERMISSION, a, s);
export const deleteUserGroup: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_USER_GROUP, a, s);
export const addOpretionPermission: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_OPRETION_PERMISSION, a, s);
export const updateOpretionPermission: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_OPRETION_PERMISSION, a, s);
export const deleteOpretionPermission: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_OPRETION_PERMISSION, a, s);
export const getFullTaskResult: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_FULL_TASK_RESULT, a, s);
export const getFullTaskResultHistory: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_FULL_TASK_RESULT_HISTORY, a, s);
export const getSpaceSelectApi: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_SPACE_SELECT, a, s);
export const getCheckOpenUBMC: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_CHECK_OPENUBMC, a, s);
export const getOpenUBMCResources: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_OPENUBMC_RESOURCES, a, s);
export const syncRepoUserAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.SYNC_REPO_USER, a, s);
export const getGitcodeRoleMappingAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_GITCODE_ROLE_MAPPING, a, s);
export const updateGitcodeRoleMappingAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_GITCODE_ROLE_MAPPING, a, s);
export const getRepoSelectApi: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REPO_SELECT, a, s);
export const getRepoUser: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REPO_USER, a, s);
export const addRepoUser: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_REPO_USER, a, s);
export const updateRepoUser: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_REPO_USER, a, s);
export const deleteRepoUser: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_REPO_USER, a, s);
export const updateRepoBranch: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_REPO_BRANCH, a, s);
export const deleteProjectRepo: RequestFunc = (a, s) =>
  apiClient.post(urls.PROJECT_REPO_DELETE_REPO, a, s);
export const queryRepoReviewerAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.QUERY_REPO_REVIEWER, a, s);
export const deletePlatformRepoAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_PLATFORM_REPO, a, s);
export const createNewRepoAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.CREATE_NEW_REPO, a, s);
export const getApplyRepoListAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_APPLY_REPO_LIST, a, s);
export const getReviewRepoListAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REVIEW_REPO_LIST, a, s);
export const reviewRepoAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.REVIEW_REPO, a, s);
export const addMachineInterface: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_MACHINE_INTERFACE, a, s);
export const queryMachineInterfaceList: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_MACHINE_INTERFACE_LIST, a, s);
export const updateMachineInterface: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_MACHINE_INTERFACE, a, s);
export const batchDeleteMachineInterface: RequestFunc = (a, s) =>
  apiClient.post(urls.BATCH_DELETE_MACHINE_INTERFACE, a, s);
export const addMachineInterfaceAccount: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_MACHINE_INTERFACE_ACCOUNT, a, s);
export const queryMachineInterfaceAccountList: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_MACHINE_INTERFACE_ACCOUNT_LIST, a, s);
export const queryInterfaceListByAccount: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_INTERFACE_LIST_BY_ACCOUNT, a, s);
export const updateMachineInterfaceAccount: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_MACHINE_INTERFACE_ACCOUNT, a, s);
export const batchDeleteMachineInterfaceAccount: RequestFunc = (a, s) =>
  apiClient.post(urls.BATCH_DELETE_MACHINE_INTERFACE_ACCOUNT, a, s);
export const updateAccountSecretKey: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_ACCOUNT_SECRET_KEY, a, s);
export const updateInterfacePermission: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_INTERFACE_PERMISSION, a, s);
export const queryMachineInterfaceLog: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_MACHINE_INTERFACE_LOG, a, s);
export const getLoggingFindLogging: RequestFunc = (a, s) =>
  apiClient.post(urls.LOGGING_FIND_LOGGING, a, s);
export const getProjectForUser: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PROJECTID_FOR_USER, a, s);
export const postPipelineRun: RequestFunc = (a, s) =>
  apiClient.post(urls.PIPELINE_RUN, a, s);
export const pipelineRetry: RequestFunc = (a, s) =>
  apiClient.post(urls.PIPELINE_RETRY, a, s);
export const postPipelineStop: RequestFunc = (a, s) =>
  apiClient.post(urls.PIPELINE_STOP, a, s);
export const getPipelineRunDetail: RequestFunc = (a, s) =>
  apiClient.get(urls.PIPELINE_RUN_DETAIL, a, s);
export const getPipelineDetailAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.PIPELINE_DETAIL, a, s);
export const updatePipelineDetailAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_PIPELINE_DETAIL, a, s);
export const syncPipelineInfoAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.SYNC_PIPELINE_INFO, a, s);
export const syncAllPipelineInfoAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.SYNC_ALL_PIPELINE_INFO, a, s);
export const getPipelineList: RequestFunc = (a, s) =>
  apiClient.post(urls.PIPELINE_LIST, a, s);
export const getPinelineJobTypesAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.PIPELINE_JOB_TYPES, a, s);
export const updatePinelineConfigAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_PIPELINE_CONFIG, a, s);
export const getPinelineFlowAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.PIPELINE_FLOW, a, s);
export const getPinelineBuildLogAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.PIPELINE_BUILD_LOG, a, s);
export const exportPinelineBuildLogAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PIPELINE_BUILD_LOG_DOWNLOAD, a, s);
export const getPinelineObsProductAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.PIPELINE_OBS_PRODUCT, a, s);
export const getPipelineQueueAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PIPELINE_QUEUE, a, s);
export const cancelPipelineQueueAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.CANCEL_PIPELINE_QUEUE, a, s);
export const getPipelineTestReportAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.PIPELINE_TEST_REPORT, a, s);
export const getPipelineRunListAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PIPELINE_RUN_LIST, a, s);
export const getPipelineLogsAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PIPELINE_LOGS, a, s);
export const exportPipelineExecLogsAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PIPELINE_EXEC_LOGS_DOWNLOAD, a, s);
export const exportPipelineLogsAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PIPELINE_LOGS_DOWNLOAD, a, s);
export const exportPipelineLogList: RequestFunc = (a, s) =>
  apiClient.get(urls.PIPELINE_LOG_LIST, a, s);
export const exportPipelineLogListById: RequestFunc = (a, s) =>
  apiClient.get(urls.PIPELINE_LOG_LIST_BY_ID, a, s);
export const getPipelineExecLogsAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PIPELINE_EXEC_LOGS, a, s);
export const getRegion: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_REGION, a, s);
export const getPipelineRunSummaryAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PIPELINE_RUN_SUMMARY, a, s);
export const getPipelineGroupTreeAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.PIPELINE_GROUP_TREE, a, s);
export const getPipelineVars: RequestFunc = (a, s) =>
  apiClient.get(urls.PIPELINE_QUERY_VARS, a, s);
export const checkPrivacyPolicy: RequestFunc = (a, s) =>
  apiClient.post(urls.CHECK_PRIVACY_POLICY, a, s);
export const deleteUserInfo: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_USER_INFO, a, s);
export const cancelSigningUserInfo: RequestFunc = (a, s) =>
  apiClient.post(urls.CANCEL_SIGNING_USER_INFO, a, s);
export const getUserInfoAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_USER_INFO, a, s);
export const privacyCookieConsent: RequestFunc = (a, s) =>
  apiClient.post(urls.PRIVACY_COOKIE_CONSENT, a, s);
export const queryHelpCenterFile: RequestFunc = (a, s) =>
  apiClient.get(urls.HELPCENTER_QUERY_FILE, a, s);
export const addHelpCenterFile: RequestFunc = (a, s) =>
  apiClient.post(urls.HELPCENTER_ADD_FILE, a, s);
export const deleteHelpCenterFile: RequestFunc = (a, s) =>
  apiClient.post(urls.HELPCENTER_DELETE_FILE, a, s);
export const updateHelpCenterFile: RequestFunc = (a, s) =>
  apiClient.post(urls.HELPCENTER_UPDATE_FILE, a, s);
export const sortHelpCenterFile: RequestFunc = (a, s) =>
  apiClient.post(urls.HEFPCNETER_SORT_FILE, a, s);
export const uploadHelpCenterImage: RequestFunc = (a, s) =>
  apiClient.post(urls.HEFPCNETER_UPLOAD_IMAGE, a, s);
export const updateHelpCenterParentId: RequestFunc = (a, s) =>
  apiClient.post(urls.HEFPCNETER_UPDATE_PARENTID, a, s);
export const browseHelpCenterHistory: RequestFunc = (a, s) =>
  apiClient.get(urls.HEFPCNETER_BROWSE_HISTORY, a, s);
export const queryHelpCenterHistory: RequestFunc = (a, s) =>
  apiClient.post(urls.HEFPCNETER_QUERY_HISTORY, a, s);
export const queryRecycleBinCreated: RequestFunc = (a, s) =>
  apiClient.post(urls.HEFPCNETER_QUERY_RECYCLEBIN_CRAETED, a, s);
export const queryWikiDetail: RequestFunc = (a, s) =>
  apiClient.get(urls.HEFPCNETER_QUERY_WIKI_DETAIL, a, s);
export const deleteComplete: RequestFunc = (a, s) =>
  apiClient.post(urls.HEFPCNETER_DELETE_COMPLETE, a, s);
export const restoreHelpCenterFile: RequestFunc = (a, s) =>
  apiClient.post(urls.HEFPCNETER_RESTORE_FILE, a, s);
export const getPipelineWhitelistAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PIPELINE_WHITELIST, a, s);
export const postPipelineWhitelistStatusAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.PIPELINE_WHITELIST_STATUS, a, s);
export const getFeedBackById: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_FEEDBACK_BY_ID, a, s);
export const getFeedBackByIdManage: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_FEEDBACK_BY_ID_MANAGE, a, s);
export const getFeedBackForManager: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_FEEDBACK_FOR_MANAGER, a, s);
export const getFeedBackForHandler: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_FEEDBACK_FOR_HANDLER, a, s);
export const getFeedBackForCreator: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_FEEDBACK_FOR_CREATOR, a, s);
export const getFeedBack: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_FEEDBACK, a, s);
export const addFeedBack: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_FEEDBACK, a, s);
export const updateFeedBack: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_FEEDBACK, a, s);
export const getFeedBackManager: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_FEEDBACK_MANAGER, a, s);
export const getFeedBackManagerManage: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_FEEDBACK_MANAGER_MANAGE, a, s);
export const getFeedBackMaintainer: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_FEEDBACK_MAINTAINER, a, s);
export const getFeedBackMaintainerManage: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_FEEDBACK_MAINTAINER_MANAGE, a, s);
export const cancelFeedBack: RequestFunc = (a, s) =>
  apiClient.post(urls.CANCEL_FEEDBACK, a, s);
export const closeFeedBack: RequestFunc = (a, s) =>
  apiClient.post(urls.CLOSE_FEEDBACK, a, s);
export const assignFeedBack: RequestFunc = (a, s) =>
  apiClient.post(urls.ASSIGN_FEEDBACK, a, s);
export const updateFeedBackProgress: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_FEEDBACK_PROGRESS, a, s);
export const getFeedBackCountForManager: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_FEEDBACK_COUNT_FOR_MANAGER, a, s);
export const getFeedBackCountForHandler: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_FEEDBACK_COUNT_FOR_HANDLER, a, s);
export const checkManager: RequestFunc = (a, s) =>
  apiClient.get(urls.CHECK_MANAGER, a, s);
export const checkMaintainer: RequestFunc = (a, s) =>
  apiClient.get(urls.CHECK_MAINTAINER, a, s);
export const addEvaluation: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_EVALUATION, a, s);
export const queryEvaluation: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_EVALUATION, a, s);
export const getPrOrg: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PR_ORG, a, s);
export const getPrDetail: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PR_DETAIL, a, s);
export const analysePrDetail: RequestFunc = (a, s) =>
  apiClient.post(urls.ANALYSE_PR_DETAIL, a, s);
export const getPrDuration: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PR_DURATION, a, s);
export const getHwProjectAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_HW_PROJECT, a, s);
export const queryPlatformOwner: RequestFunc = (a, s) =>
  apiClient.get(urls.QUERY_PLATFORM_OWNER, a, s);
export const queryRepoMember: RequestFunc = (a, s) =>
  apiClient.get(urls.QUERY_REPO_MEMBER, a, s);
export const queryGiteePr: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_GITEE_PR, a, s);
export const queryPrDetail: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_PR_DETAIL, a, s);
export const updateCrossRegion: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_CROSS_REGION, a, s);
export const queryCrossInfo: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_CROSS_INFO, a, s);
export const updatePr: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_PR, a, s);
export const mergePr: RequestFunc = (a, s) =>
  apiClient.post(urls.MERGE_PR, a, s);
export const updatePrTestStatus: RequestFunc = (a, s) =>
  apiClient.post(urls.PR_TEST_UPDATE, a, s);
export const exportUserInfo: RequestFunc = (a, s) =>
  apiClient.get(urls.EXPORT_USER_INFO, a, s);
export const getPullComments: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PULL_COMMENT, a, s);
export const addPullComment: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_PULL_COMMENT, a, s);
export const editPullComment: RequestFunc = (a, s) =>
  apiClient.post(urls.EDIT_PULL_COMMENT, a, s);
export const deletePullComment: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_PULL_COMMENT, a, s);
export const uploadCommentImage: RequestFunc = (a, s) =>
  apiClient.post(urls.UPLOAD_COMMENT_IMAGE, a, s);
export const getRepoAllLabel: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_REPO_ALL_LABEL, a, s);
export const updatePrLabel: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_PR_LABEL, a, s);
export const queryGitCodePr: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_GITCODE_PR, a, s);
export const queryGitCodePrDetail: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_FITCODE_PR_DETAIL, a, s);
export const updateGitCodePr: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_GITCODE_PR, a, s);
export const mergeGitCodePr: RequestFunc = (a, s) =>
  apiClient.post(urls.MERGE_GITCODE_PR, a, s);
export const updateGitCodePrTestStatus: RequestFunc = (a, s) =>
  apiClient.post(urls.GITCODE_PR_TEST_UPDATE, a, s);
export const getGitCodePullComments: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_GIECODE_PULL_COMMENT, a, s);
export const addGitCodePullComment: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_GIECODE_PULL_COMMENT, a, s);
export const editGitCodePullComment: RequestFunc = (a, s) =>
  apiClient.post(urls.EDIT_GIECODE_PULL_COMMENT, a, s);
export const deleteGitCodePullComment: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_GIECODE_PULL_COMMENT, a, s);
export const getGitCodeRepoAllLabel: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_GITCODE_REPO_ALL_LABEL, a, s);
export const updateGitCodePrLabel: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_GITCODE_PR_LABEL, a, s);

export const multiRepoBuildAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.MULTI_REPO_BUILD, a, s);
export const multiRepoInfoAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.MULTI_REPO_INFO, a, s);
export const multiRepoParamAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.MULTI_REPO_PARAM, a, s);
export const getPublishReviewTreeData: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PUBLISH_REVIEW_TREE_DATA, a, s);
export const getPublishReviewTemplateData: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PUBLISH_REVIEW_TEMPLATE_DATA, a, s);
export const getPublishReviewHistoryById: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PUBLISH_REVIEW_HISTORY_BY_ID, a, s);
export const getPublishReviewDetailById: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PUBLISH_REVIEW_DETAIL_BY_ID, a, s);
export const getPublishReviewRepoList: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PUBLISH_REVIEW_REPO_LIST, a, s);
export const getPublishReview: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PUBLISH_REVIEW, a, s);
export const addPublishReview: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_PUBLISH_REVIEW, a, s);
export const updatePublishReview: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_PUBLISH_REVIEW, a, s);
export const deletePublishReview: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_PUBLISH_REVIEW, a, s);
export const submitPublishReview: RequestFunc = (a, s) =>
  apiClient.post(urls.SUBMIT_PUBLISH_REVIEW, a, s);
export const updateConfigTemplate: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_CONFIG_TEMPLATE, a, s);
export const addConfigTemplate: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_CONFIG_TEMPLATE, a, s);
export const deleteConfigTemplate: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_CONFIG_TEMPLATE, a, s);
export const getPublishReviewConfigRepoList: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PUBLISH_REVIEW_CONFIG_REPO_LIST, a, s);
export const getPublishReviewConfigUserList: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PUBLISH_REVIEW_CONFIG_USER_LIST, a, s);
export const getPublishReviewConfigRoleList: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PUBLISH_REVIEW_CONFIG_ROLE_LIST, a, s);
export const triggerPublishVirusScan: RequestFunc = (a, s) =>
  apiClient.post(urls.TRIGGER_PUBLISH_VIRUS_SCAN, a, s);
export const triggerReleaseDecision: RequestFunc = (a, s) =>
  apiClient.post(urls.TRIGGER_RELEASE_DECISION, a, s);
export const addPublishTreeNode: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_PUBLISH_TREE_NODE, a, s);
export const updatePublishTreeNode: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_PUBLISH_TREE_NODE, a, s);
export const deletePublishTreeNode: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_PUBLISH_TREE_NODE, a, s);
export const sortPublishTreeNode: RequestFunc = (a, s) =>
  apiClient.post(urls.SORT_PUBLISH_TREE_NODE, a, s);
export const getPublishReviewField: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PUBLISH_REVIEW_FIELD, a, s);
export const addPublishReviewField: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_PUBLISH_REVIEW_FIELD, a, s);
export const updatePublishReviewField: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_PUBLISH_REVIEW_FIELD, a, s);
export const deletePublishReviewField: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_PUBLISH_REVIEW_FIELD, a, s);
export const getPublishReviewItem: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PUBLISH_REVIEW_ITEM, a, s);
export const addPublishReviewItem: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_PUBLISH_REVIEW_ITEM, a, s);
export const updatePublishReviewItem: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_PUBLISH_REVIEW_ITEM, a, s);
export const deletePublishReviewItem: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_PUBLISH_REVIEW_ITEM, a, s);
export const getPublishReviewFieldList: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PUBLISH_REVIEW_FIELD_LIST, a, s);
export const savePublishFieldItemComment: RequestFunc = (a, s) =>
  apiClient.post(urls.SAVE_PUBLISH_FIELD_ITEM_COMMENT, a, s);
export const addCmc: RequestFunc = (a, s) =>
  apiClient.post(urls.COMMITTER_ADD_CMC, a, s);
export const updateCmc: RequestFunc = (a, s) =>
  apiClient.post(urls.COMMITTER_UPDATE_CMC, a, s);
export const addReviewerAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_REVIEWER, a, s);
export const queryReviewerAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_REVIEWER, a, s);
export const updateReviewerAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_REVIEWER, a, s);
export const deleteReviewerAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_REVIEWER, a, s);
export const addBranchKeeperAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_BRANCH_KEEPER, a, s);
export const queryBranchKeeperAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_BRANCH_KEEPER, a, s);
export const updateBranchKeeperAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_BRANCH_KEEPER, a, s);
export const deleteBranchKeeperAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_BRANCH_KEEPER, a, s);
export const fieldAssociateReviewerAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.FIELD_ASSOCIATE_REVIEWER, a, s);
export const fieldAssociateBranchKeeperAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.FIELD_ASSOCIATE_BRANCH_KEEPER, a, s);
export const queryCmcAllReviewerAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_CMC_ALL_REVIEWER, a, s);
export const queryCmcAllBranchKeeperAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_CMC_ALL_BRANCH_KEEPER, a, s);
export const addCommitter: RequestFunc = (a, s) =>
  apiClient.post(urls.COMMITTER_ADD, a, s);
export const updateCommitter: RequestFunc = (a, s) =>
  apiClient.post(urls.COMMITTER_UPDATE, a, s);
export const deleteCommitter: RequestFunc = (a, s) =>
  apiClient.post(urls.COMMITTER_DELETE, a, s);
export const queryCommitter: RequestFunc = (a, s) =>
  apiClient.post(urls.COMMITTER_QUERY, a, s);
export const getCmcByName: RequestFunc = (a, s) =>
  apiClient.get(urls.COMMITTER_QUERY_CMC, a, s);
export const getDepartment: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_DEPARTMENT, a, s);
export const getCmcPermission: RequestFunc = (a, s) =>
  apiClient.get(urls.COMMITTER_QUERY_PERMISSION, a, s);
export const queryCommitterInfo: RequestFunc = (a, s) =>
  apiClient.post(urls.COMMITTER_QUERY_COMMITTER_USER_INFO, a, s);
export const addField: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_FIELD, a, s);
export const queryField: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_FIELD, a, s);
export const updateField: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_FIELD, a, s);
export const deleteField: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_FIELD, a, s);
export const fieldAssociateCommitter: RequestFunc = (a, s) =>
  apiClient.post(urls.ASSOCIATE_COMMITTER, a, s);
export const queryCmcAllCommitter: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_CMC_ALL_COMMITTER, a, s);
export const queryCmcAllRepo: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_CMC_ALL_REPO, a, s);
export const queryFieldCommitter: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_FIELD_COMMITTER, a, s);
export const queryInstructionAll: RequestFunc = (a, s) =>
  apiClient.get(urls.INSTRUCTION_ALL, a, s);
export const addInstruction: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_INSTRUCTION, a, s);
export const editInstruction: RequestFunc = (a, s) =>
  apiClient.post(urls.EDIT_INSTRUCTION, a, s);
export const deleteInstruction: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_INSTRUCTION, a, s);
export const queryProductByProject: RequestFunc = (a, s) =>
  apiClient.get(urls.QUERY_PRODUCT_BY_PROJECT, a, s);
export const obsInfoQueryBucketAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.OBSINFO_QUERY_BUCKET, a, s);
export const obsInfoEditAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.OBSINFO_EDIT, a, s);
export const queryBucketFileInfoAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_BUCKET_FILE_INFO, a, s);
export const obsInfoDownloadFileAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.OBSINFO_DOWNLOAD_FILE, a, s);
export const updateUserMenuTags: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_USER_MENU_TAGS, a, s);
export const getUserMenuTags: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_USER_MENU_TAGS, a, s);
export const queryAccessLabels: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_ACCESS_LABELS, a, s);
export const updateAccessLabels: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_ACCESS_LABELS, a, s);
export const getGiteeBranchAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PROJECT_GITEE_BRANCH, a, s);
export const getGitCodeBranchAxios: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PROJECT_GITCODE_BRANCH, a, s);
export const scheduleGiteeFiled: RequestFunc = (a, s) =>
  apiClient.post(urls.SCHEDULE_GITEE_FILED, a, s);
export const scheduleGitcodeFiled: RequestFunc = (a, s) =>
  apiClient.post(urls.SCHEDULE_GITCODE_FILED, a, s);
export const queryScheduleGiteeHistory: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_SCHEDULE_GITEE_HISTORY, a, s);
export const setRepoWebhook: RequestFunc = (a, s) =>
  apiClient.get(urls.SET_REPO_WEBHOOK, a, s);
export const queryCmcYaml: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_CMC_YAML, a, s);
export const getBulletinBoard: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_BULLETIN_BOARD, a, s);
export const addBulletinBoard: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_BULLETIN_BOARD, a, s);
export const updateBulletinBoard: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_BULLETIN_BOARD, a, s);
export const deleteBulletinBoard: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_BULLETIN_BOARD, a, s);
export const deleteBulletinBoards: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_BULLETIN_BOARDS, a, s);
export const getBulletinBoardInformation: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_BULLETIN_BOARD_INFORMATION, a, s);
export const getUserDashboard: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_USER_DASHBOARD, a, s);
export const downloadUserDashboard: RequestFunc = (a, s) =>
  apiClient.post(urls.DOWNLOAD_USER_DASHBOARD, a, s);
export const addMaintainer: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_MAINTAINER, a, s);
export const queryMaintainer: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_MAINTAINER, a, s);
export const deleteMaintainer: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_MAINTAINER, a, s);
export const getAccountData: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_ACCOUNT_DATA, a, s);
export const addAccountData: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_ACCOUNT_DATA, a, s);
export const updateAccountData: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_ACCOUNT_DATA, a, s);
export const deleteAccountData: RequestFunc = (a, s) =>
  apiClient.get(urls.DELETE_ACCOUNT_DATA, a, s);
export const getAccountAuthorizeData: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_ACCOUNT_AUTHORIZE_DATA, a, s);
export const addAccountAuthorizeData: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_ACCOUNT_AUTHORIZE_DATA, a, s);
export const updateAccountAuthorizeData: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_ACCOUNT_AUTHORIZE_DATA, a, s);
export const deleteAccountAuthorizeData: RequestFunc = (a, s) =>
  apiClient.get(urls.DELETE_ACCOUNT_AUTHORIZE_DATA, a, s);
export const handleHuaweiCloudLogin: RequestFunc = (a, s) =>
  apiClient.post(urls.HANDLE_HUAWEI_CLOUD_LOGIN, a, s);
export const querySigAllInfo: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_SIG_ALL_INFO, a, s);
export const queryCmcRoleList: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_CMC_ROLE_LIST, a, s);
export const checkSigRepo: RequestFunc = (a, s) =>
  apiClient.post(urls.SIG_CHECK_REPO, a, s);
export const saveSigAllInfo: RequestFunc = (a, s) =>
  apiClient.post(urls.SAVE_SIG_ALL_INFO, a, s);
export const checkSigVersionSha: RequestFunc = (a, s) =>
  apiClient.post(urls.CHECK_SIG_SHA, a, s);
export const initializeSig: RequestFunc = (a, s) =>
  apiClient.post(urls.INITIALIZE_SIG, a, s);
export const getGitCodePrBuildCheck: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_GITCODE_PR_BUILD_CHECK, a, s);
export const getPrBuildCheck: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PR_BUILD_CHECK, a, s);
export const getProjectCodeCheckRuleset: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PROJECT_CODE_CHECK_RULESET, a, s);
export const getProjectAntiRuleset: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PROJECT_ANTI_RULESET, a, s);
export const getRepoRulesetAxios: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_REPO_RULESET, a, s);
export const getPrIssues: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PR_ISSUES, a, s);
export const getGitcodePrIssues: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_GITCODE_PR_ISSUES, a, s);
export const associateGitcodePrIssues: RequestFunc = (a, s) =>
  apiClient.post(urls.ASSOCIATE_GITCODE_PR_ISSUES, a, s);
export const deleteGitcodePrIssues: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_GITCODE_PR_ISSUES, a, s);
export const getGitcodeRepoIssues: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_GITCODE_REPO_ISSUES, a, s);
export const saveTrustDomains: RequestFunc = (a, s) =>
  apiClient.post(urls.SAVE_TRUST_DOMAINS, a, s);
export const getTrustDomains: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_TRUST_DOMAINS, a, s);
export const selectGetCommitter: RequestFunc = (a, s) =>
  apiClient.get(urls.SELECT_GET_COMMITTER, a, s);
export const postInterfaceBaseline: RequestFunc = (a, s) =>
  apiClient.post(`${urls.POST_INTERFACE_BASELINE}/${a?.params?.status}`, a, s);
export const getInterfaceScanResult: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_INTERFACE_SCAN_RESULT, a, s);
export const postInterfaceScanList: RequestFunc = (a, s) =>
  apiClient.post(urls.POST_INTERFACE_SCAN_LIST, a, s);
export const postInterfaceOpinion: RequestFunc = (a, s) =>
  apiClient.post(`${urls.POST_INTERFACE_OPINION}/${a?.params?.status}`, a, s);
export const getMaintainers: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_MAINTAINERS, a, s);
export const ignoredExtend: RequestFunc = (a, s) =>
  apiClient.post(urls.IGNORED_EXTEND, a, s);
