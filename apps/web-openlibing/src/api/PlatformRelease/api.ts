import type { ApiClientSetting } from '@/api/ApiClient';
import type { AxiosPromise, AxiosRequestConfig } from 'axios';

import ApiClient from '@/api/ApiClient';

import * as urls from './url';

export type RequestFunc = (
  a?: AxiosRequestConfig,
  s?: ApiClientSetting,
) => AxiosPromise<any> | Promise<any>;

const apiClient = new ApiClient();

// 平台发布

export const getPlatformReleaseRoleInformation: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PLATFORM_RELEASE_ROLE_INFORMATION, a, s);
export const getPlatformReleaseReviewExperts: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PLATFORM_RELEASE_REVIEW_EXPERTS, a, s);
export const getPlatformReleaseReviews: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PLATFORM_RELEASE_REVIEWS, a, s);
export const deleteReviewByReviewId: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_REVIEW_BY_REVIEWID, a, s);
export const getPlatformReleaseReviewHistory: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PLATFORM_RELEASE_REVIEW_HISTORY, a, s);
export const getPlatformReleaseGenerateNotice: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PLATFORM_RELEASE_REVIEW_GENERATE_NOTICE, a, s);
export const getPlatformReleaseGenerateBugfixNotice: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PLATFORM_RELEASE_REVIEW_GENERATE_BUGFIX_NOTICE, a, s);
export const getPlatformReleaseConfirmCveNotice: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PLATFORM_RELEASE_REVIEW_CONFIRM_CVE_NOTICE, a, s);
export const getPlatformReleaseReleaseNotice: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PLATFORM_RELEASE_REVIEW_RELEASE_NOTICE, a, s);
export const getPlatformReleaseFileArchive: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PLATFORM_RELEASE_REVIEW_FILE_ARCHIVE, a, s);
export const getPlatformReleaseExecuteFileArchive: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PLATFORM_RELEASE_REVIEW_EXECUTE_FILE_ARCHIVE, a, s);
export const getPlatformReleaseDetailDownload: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PLATFORM_RELEASE_REVIEW_DETAIL_DOWNLOAD, a, s);
export const platformReleaseGetTransferTestEmail: RequestFunc = (a, s) =>
  apiClient.get(urls.PLATFORM_RELEASE_GET_TRANSFER_TEST_EMAIL, a, s);
export const platformReleaseGetReleaseEmail: RequestFunc = (a, s) =>
  apiClient.get(urls.PLATFORM_RELEASE_GET_RELEASE_EMAIL, a, s);
export const platformReleaseSendTransferTestEmail: RequestFunc = (a, s) =>
  apiClient.post(urls.PLATFORM_RELEASE_SEND_TRANSFER_TEST_EMAIL, a, s);
export const platformReleaseSendReleaseEmail: RequestFunc = (a, s) =>
  apiClient.post(urls.PLATFORM_RELEASE_SEND_RELEASE_EMAIL, a, s);
export const platformReleaseExportAllCveAndBugfix: RequestFunc = (a, s) =>
  apiClient.post(urls.PLATFORM_RELEASE_EXPORT_ALL_CVE_BUGFIX, a, s);
export const platformReleaseUpdateReviewComment: RequestFunc = (a, s) =>
  apiClient.post(urls.PLATFORM_RELEASE_UPDATE_REVIEW_COMMENT, a, s);
export const getReviewDetailByReviewId: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REVIEW_DETAIL_BY_REVIEW_ID, a, s);
export const getReviewfieldItem: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REVIEW_FIELD_ITEM, a, s);
export const getReviewfields: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REVIEW_FIELDS, a, s);
export const checkReviewPackageUrl: RequestFunc = (a, s) =>
  apiClient.post(urls.CHECK_REVIEW_PACKAGE_URL, a, s);
export const getToPublishFiles: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_TO_PUBLISH_FILES, a, s);
export const getPublishIssues: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PUBLISH_ISSUES, a, s);
export const platformReleaseUpdateReview: RequestFunc = (a, s) =>
  apiClient.post(urls.PLATFORM_RELEASE_UPDATE_REVIEW, a, s);
export const platformReleaseaAddReview: RequestFunc = (a, s) =>
  apiClient.post(urls.PLATFORM_RELEASE_ADD_REVIEW, a, s);
export const updateReviewFieldInReview: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_REVIEW_FIELD_IN_REVIEW, a, s);
export const getJenkinsSynchronizeInfo: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REVIEW_JENKINS_SYNCHRONIZE_INFO, a, s);
export const getJenkinspublishCvrfData: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REVIEW_JENKINS_PUBLISH_CVRF_DATA, a, s);
export const getArbitrateReview: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REVIEW_ARBITRATE_REVIEW, a, s);
export const getIssuanceReview: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REVIEW_ISSUEANCE_REVIEW, a, s);
export const getReleaseToolsSoftware: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REVIEW_RELEASE_TOOLS_SOFTWARE, a, s);
export const getReleaseExecuteTag: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REVIEW_EXECUTE_TAG, a, s);
export const getReleasePublishArchive: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REVIEW_PUBLISH_ARCHIVE, a, s);
export const getReleaseGenerateSecurityAnnouncement: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REVIEW_JENKINS_GENERATE_SECURITY, a, s);
export const releaseaJenkinsAddCveOrBugfix: RequestFunc = (a, s) =>
  apiClient.post(urls.RELEASE_JENKINS_ADD_CVE_OR_BUGFIX, a, s);
export const releaseaJenkinsUpdateVersionStatus: RequestFunc = (a, s) =>
  apiClient.post(urls.RELEASE_JENKINS_UPDATE_VERSION_STATUS, a, s);
export const releaseaJenkinsModifyCveOrBugfix: RequestFunc = (a, s) =>
  apiClient.post(urls.RELEASE_JENKINS_MODIFY_CVE_OR_BUGFIX, a, s);
export const releaseaJenkinsStartModule: RequestFunc = (a, s) =>
  apiClient.post(urls.RELEASE_JENKINS_START_MODULE, a, s);
export const releaseaJenkinsCollectBugfix: RequestFunc = (a, s) =>
  apiClient.post(urls.RELEASE_JENKINS_COLLECT_BUGFIX, a, s);
export const releaseaJenkinsVerifySignatureResult: RequestFunc = (a, s) =>
  apiClient.post(urls.RELEASE_JENKINS_VERTIFY_SIGNATURE_RESULT, a, s);
export const releaseaJenkinsQueryVirusScanDetails: RequestFunc = (a, s) =>
  apiClient.post(urls.RELEASE_JENKINS_QUERY_VIRUS_SCAN_DETAILS, a, s);
export const getReviewSettingField: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_REVIEW_SETTING_FIELD, a, s);
export const getReviewSettingFieldItems: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REVIEW_SETTING_FIELD_ITEMS, a, s);
export const getVersionList: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_VERSION_LIST, a, s);
export const getRepoSourceList: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REPO_SOURCE_LIST, a, s);
export const addRepoSource: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_REPO_SOURCE, a, s);
export const updateRepoSource: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_REPO_SOURCE, a, s);
export const deleteRepoSource: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_REPO_SOURCE, a, s);
export const getSoftwareRelationModule: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_SOFTWARE_RELATION_MODULE, a, s);
export const addSoftwareRelationModule: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_SOFTWARE_RELATION_MODULE, a, s);
export const updateSoftwareRelationModule: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_SOFTWARE_RELATION_MODULE, a, s);
export const deleteSoftwareRelationModule: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_SOFTWARE_RELATION_MODULE, a, s);
export const getReleaseVersion: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_RELEASE_VERSION, a, s);
export const addReleaseVersion: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_RELEASE_VERSION, a, s);
export const updateReleaseVersion: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_RELEASE_VERSION, a, s);
export const deleteReleaseVersion: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_RELEASE_VERSION, a, s);
export const batchDeleteReleaseVersion: RequestFunc = (a, s) =>
  apiClient.post(urls.BATCH_DELETE_RELEASE_VERSION, a, s);
export const getRoundMilestoneList: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_ROUND_MILESTONE_LIST, a, s);
export const getMultiArchReviewList: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_MULTIARCH_REVIEW_LIST, a, s);
export const addMultiArchReview: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_MULTIARCH_REVIEW, a, s);
export const updateMultiArchReview: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_MULTIARCH_REVIEW, a, s);
export const getMultiArchReviewByReviewId: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_MULTIARCH_REVIEW_DETAIL, a, s);
export const deleteMultiArchReview: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_MULTIARCH_REVIEW, a, s);
export const handlePublishSoftwarePackage: RequestFunc = (a, s) =>
  apiClient.post(urls.HANDLE_PUBLISH_SOFTWARE_PACKAGE, a, s);
export const handlePublishSafeNotice: RequestFunc = (a, s) =>
  apiClient.post(urls.HANDLE_PUBLISH_SAFE_NOTICE, a, s);
export const handlePublishDecision: RequestFunc = (a, s) =>
  apiClient.post(urls.HANDLE_PUBLISH_DECISION, a, s);
export const getMultiArchCveAndBugfixOptions: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_MULTIARCH_CVE_BUGFIX_OPTIONS, a, s);
export const getMultiArchCveAndBugfixData: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_MULTIARCH_CVE_BUGFIX_DATA, a, s);
export const updateTransferTestingSourceCode: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_TRANSFER_TESTING_SOURCE_CODE, a, s);
export const operateMultiArchTestingRepo: RequestFunc = (a, s) =>
  apiClient.post(urls.OPERATE_MULTIARCH_TESTING_REPO, a, s);
export const exportMultiArchCveBugfixList: RequestFunc = (a, s) =>
  apiClient.post(urls.EXPORT_MULTIARCH_CVE_BUGFIX_LIST, a, s);
export const getCveAndBugfixDatas: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_CVE_BUGFIX_DATAS, a, s);
export const saveCveAndBugfixDatas: RequestFunc = (a, s) =>
  apiClient.post(urls.SAVE_CVE_BUGFIX_DATAS, a, s);
export const getCveAndBugfixOptions: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_CVE_BUGFIX_OPTIONS, a, s);
export const getCveAndBugfixReleasesStatistics: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_CVE_BUGFIX_RELEASE_STATISTICS, a, s);
export const exportCveAndBugfixReleasesStatistics: RequestFunc = (a, s) =>
  apiClient.post(urls.EXPORT_CVE_BUGFIX_RELEASE_STATISTICS, a, s);
export const getSigOverview: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_SIG_OVERVIEW, a, s);
export const exportSigOverview: RequestFunc = (a, s) =>
  apiClient.post(urls.EXPORT_SIG_OVERVIEW, a, s);
export const getHighRiskOverview: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_HIGH_RISK_OVERVIEW, a, s);
export const exportHighRiskOverview: RequestFunc = (a, s) =>
  apiClient.post(urls.EXPORT_HIGH_RISK_OVERVIEW, a, s);
export const getLtsReviewList: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_LTS_REVIEW_LIST, a, s);
export const deleteLtsReview: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_LTS_REVIEW_LIST, a, s);
export const addLtsReview: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_LTS_REVIEW_LIST, a, s);
export const updateLtsReview: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_LTS_REVIEW_LIST, a, s);
export const getLtsReviewByReviewId: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_LTS_REVIEW_DETAIL, a, s);
export const getAllLtsReviewVersions: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_ALL_LTS_REVIEW_VERSIONS, a, s);
export const getRoundList: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_ROUND_LIST, a, s);
export const getRoundDetailByRoundId: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_ROUND_DETAIL_BY_ROUND_ID, a, s);
export const deleteRoundByRoundId: RequestFunc = (a, s) =>
  apiClient.post(urls.DEELTE_ROUND_DETAIL_BY_ROUND_ID, a, s);
export const addRound: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_ROUND_LIST, a, s);
export const updateRound: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_ROUND_LIST, a, s);
export const getRoundName: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_ROUND_NAME, a, s);
export const getRoundField: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_ROUND_FIELD, a, s);
export const getLtsReviewLogDetail: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_LTS_REVIEW_LOG_DETAIL, a, s);
export const getLtsTransferTestEmailInfo: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_LTS_TRANSFER_TEST_EMAIL, a, s);
export const sendLtsTransferTestEmailInfo: RequestFunc = (a, s) =>
  apiClient.post(urls.SEND_LTS_TRANSFER_TEST_EMAIL, a, s);
export const saveFiledDecision: RequestFunc = (a, s) =>
  apiClient.post(urls.SAVE_FILED_DECISION, a, s);
export const saveFiledReviewComment: RequestFunc = (a, s) =>
  apiClient.post(urls.SAVE_FILED_REVIEW_COMMENT, a, s);
export const getComplianceSum: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_COMPLIANCE_SUM, a, s);
export const getOpenSourceComplianceData: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_OPEN_SOURCE_COMPLIANCE_DATA, a, s);
export const getRequirementList: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REQUIREMENT_LIST, a, s);
export const getHealthIndicators: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_HEALTH_INDICATORS, a, s);
export const saveHealthIndicators: RequestFunc = (a, s) =>
  apiClient.post(urls.SAVE_HEALTH_INDICATORS, a, s);
export const getAtPassRate: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_AT_PASS_RATE, a, s);
export const saveAtPassRate: RequestFunc = (a, s) =>
  apiClient.post(urls.SAVE_AT_PASS_RATE, a, s);
export const getProblemSolveSum: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PROBLEM_SOLVE_SUM, a, s);
export const getProblemSolveList: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PROBLEM_SOLVE_LIST, a, s);
export const exportProblemSolveList: RequestFunc = (a, s) =>
  apiClient.post(urls.EXPORT_PROBLEM_SOLVE_LIST, a, s);
export const getProblemSolveListHeaderOptions: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_PROBLEM_SOLVE_LIST_HEADER_OPTIONS, a, s);
export const getRoundScanDetails: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_ROUND_SCAN_DETAILS, a, s);
export const addRoundScan: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_ROUND_SCAN, a, s);
export const deleteRoundScanByRoundId: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_ROUND_SCAN, a, s);
export const getReviewSigs: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REVIEW_SIGS, a, s);
export const addReviewSigs: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_REVIEW_SIGS, a, s);
export const updateReviewSigs: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_REVIEW_SIGS, a, s);
export const deleteSig: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_REVIEW_SIG, a, s);
export const getReviewFileds: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REVIEW_FILEDS, a, s);
export const getIssuePersonList: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_ISSUE_PERSON_LIST, a, s);
export const addIssuePerson: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_ISSUE_PERSON, a, s);
export const updateIssuePerson: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_ISSUE_PERSON, a, s);
export const deleteIssuePerson: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_ISSUE_PERSON, a, s);
export const getLtsVersionList: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_LTS_VERSION_LIST, a, s);
export const addLtsVersion: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_LTS_VERSION, a, s);
export const updateLtsVersion: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_LTS_VERSION, a, s);
export const deleteLtsVersion: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_LTS_VERSION, a, s);
export const getReviewFieldItems: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_REVIEW_FIELD_ITEMS, a, s);
export const updateReviewFieldItem: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_REVIEW_FIELD_ITEMS, a, s);
export const getSigMembers: RequestFunc = (a, s) =>
  apiClient.post(urls.GET_SIG_MEMBERS, a, s);
export const addSigMembers: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_SIG_MEMBERS, a, s);
export const updateSigMembers: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_SIG_MEMBERS, a, s);
export const deleteSigMembers: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_SIG_MEMBERS, a, s);
export const getOpensourceById: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_OPENSOURCE_BY_ID, a, s);
export const getInfoleakById: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_INFOLEAK_BY_ID, a, s);
export const getSecconfigChartById: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_SEC_CONFIG_CHART_BY_ID, a, s);
export const getOpenlicenseById: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_OPENLICENSE_BY_ID, a, s);
export const getSeccompileById: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_SEC_COMPILE_BY_ID, a, s);
export const getTakScanStatusById: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_TASK_SCAN_STATUS_BY_ID, a, s);
export const getSecconfigById: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_SEC_CONFIG_BY_ID, a, s);
export const hanlderDownloadTaskById: RequestFunc = (a, s) =>
  apiClient.get(urls.HANDLE_DOWNLOAD_TASK_BY_ID, a, s);
export const isDownloadTaskTimeout: RequestFunc = (a, s) =>
  apiClient.get(urls.IS_DOWNLOAD_TASK_TIMEOUT, a, s);
export const getOpenSourceVulnDataById: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_OPENSOURCE_VULN_DATA_BY_ID, a, s);
export const getPublishHistory: RequestFunc = (a, s) =>
  apiClient.get(urls.GET_PUBLISH_HISTORY, a, s);
export const exportIssueOwnerManagerList: RequestFunc = (a, s) =>
  apiClient.post(urls.EXPORT_ISSUE_OWNER_MANAGER_LIST, a, s);
export const queryCentralRepoInfoList: RequestFunc = (a, s) =>
  apiClient.post(urls.QUERY_CENTRAL_REPO_INFO_LIST, a, s);
export const addCentralRepoInfo: RequestFunc = (a, s) =>
  apiClient.post(urls.ADD_CENTRAL_REPO_INFO, a, s);
export const deleteCentralRepoInfo: RequestFunc = (a, s) =>
  apiClient.post(urls.DELETE_CENTRAL_REPO_INFO, a, s);
export const updateCentralRepoInfo: RequestFunc = (a, s) =>
  apiClient.post(urls.UPDATE_CENTRAL_REPO_INFO, a, s);
