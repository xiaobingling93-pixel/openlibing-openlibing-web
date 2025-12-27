const GATEWAY = '/gateway';
export const PLATFORM_RELEASE = GATEWAY + '/openlibing-platform-release';
const PLATFORM_RELEASE_VSS = PLATFORM_RELEASE + '/vss/sbc';
const LOCAL = '/local';

export const GET_PLATFORM_RELEASE_ROLE_INFORMATION =
  PLATFORM_RELEASE + '/publish/review/queryRoleInformation';
export const GET_PLATFORM_RELEASE_REVIEW_EXPERTS =
  PLATFORM_RELEASE + '/publish/review/getReviewExperts';
export const GET_PLATFORM_RELEASE_REVIEWS =
  PLATFORM_RELEASE + '/publish/review/getReviews';
export const DELETE_REVIEW_BY_REVIEWID =
  PLATFORM_RELEASE + '/publish/review/deleteReviewByReviewId';
export const GET_PLATFORM_RELEASE_REVIEW_HISTORY =
  PLATFORM_RELEASE + '/publish/review/queryReviewHistory';
export const GET_PLATFORM_RELEASE_REVIEW_GENERATE_NOTICE =
  PLATFORM_RELEASE + '/publish/platformRelease/generateNotice';
export const GET_PLATFORM_RELEASE_REVIEW_GENERATE_BUGFIX_NOTICE =
  PLATFORM_RELEASE + '/publish/platformRelease/generateBugfixNotice';
export const GET_PLATFORM_RELEASE_REVIEW_CONFIRM_CVE_NOTICE =
  PLATFORM_RELEASE + '/publish/platformRelease/confirmCveNotice';
export const GET_PLATFORM_RELEASE_REVIEW_RELEASE_NOTICE =
  PLATFORM_RELEASE + '/publish/platformRelease/releaseNotice';
export const GET_PLATFORM_RELEASE_REVIEW_FILE_ARCHIVE =
  PLATFORM_RELEASE + '/publish/platformRelease/fileArchive';
export const GET_PLATFORM_RELEASE_REVIEW_EXECUTE_FILE_ARCHIVE =
  PLATFORM_RELEASE + '/publish/platformRelease/executeFileArchive';
export const GET_PLATFORM_RELEASE_REVIEW_DETAIL_DOWNLOAD =
  PLATFORM_RELEASE + '/file/reviewDetail/download';
export const PLATFORM_RELEASE_GET_TRANSFER_TEST_EMAIL =
  PLATFORM_RELEASE + '/publish/platformRelease/getTransferTestEmail';
export const PLATFORM_RELEASE_GET_RELEASE_EMAIL =
  PLATFORM_RELEASE + '/publish/platformRelease/getReleaseEmail';
export const PLATFORM_RELEASE_SEND_TRANSFER_TEST_EMAIL =
  PLATFORM_RELEASE + '/publish/platformRelease/sendTransferTestEmail';
export const PLATFORM_RELEASE_SEND_RELEASE_EMAIL =
  PLATFORM_RELEASE + '/publish/platformRelease/sendReleaseEmail';
export const PLATFORM_RELEASE_EXPORT_ALL_CVE_BUGFIX =
  PLATFORM_RELEASE + '/publish/export/exportAllCveAndBugfix';
export const PLATFORM_RELEASE_UPDATE_REVIEW_COMMENT =
  PLATFORM_RELEASE + '/publish/platformRelease/updateReviewComment';
export const GET_REVIEW_DETAIL_BY_REVIEW_ID =
  PLATFORM_RELEASE + '/publish/review/getReviewByReviewId';
export const GET_REVIEW_FIELD_ITEM =
  PLATFORM_RELEASE + '/publish/review/getFieldItemByVersionTypeAndProjectId';
export const GET_REVIEW_FIELDS =
  PLATFORM_RELEASE + '/publish/review/getPublishFiles/{projectId}';
export const CHECK_REVIEW_PACKAGE_URL =
  PLATFORM_RELEASE + '/publish/review/checkReviewPackageUrl';
export const GET_TO_PUBLISH_FILES =
  PLATFORM_RELEASE + '/publish/review/getToPublishFiles';
export const GET_PUBLISH_ISSUES =
  PLATFORM_RELEASE + '/publish/review/getPublishIssues';
export const PLATFORM_RELEASE_UPDATE_REVIEW =
  PLATFORM_RELEASE + '/publish/review/modifyReview';
export const PLATFORM_RELEASE_ADD_REVIEW =
  PLATFORM_RELEASE + '/publish/review/addReview';
export const UPDATE_REVIEW_FIELD_IN_REVIEW =
  PLATFORM_RELEASE + '/publish/review/updateReviewFieldInReview';
export const GET_REVIEW_JENKINS_SYNCHRONIZE_INFO =
  PLATFORM_RELEASE + '/publish/jenkins/synchronizeInfo';
export const GET_REVIEW_JENKINS_PUBLISH_CVRF_DATA =
  PLATFORM_RELEASE + '/publish/jenkins/publishCvrfData';
export const GET_REVIEW_ARBITRATE_REVIEW =
  PLATFORM_RELEASE + '/publish/review/arbitrateReview';
export const GET_REVIEW_ISSUEANCE_REVIEW =
  PLATFORM_RELEASE + '/publish/review/issuanceReview';
export const GET_REVIEW_RELEASE_TOOLS_SOFTWARE =
  PLATFORM_RELEASE + '/publish/platformRelease/releaseToolsSoftware';
export const GET_REVIEW_EXECUTE_TAG =
  PLATFORM_RELEASE + '/publish/platformRelease/executeTag';
export const GET_REVIEW_PUBLISH_ARCHIVE =
  PLATFORM_RELEASE + '/publish/platformRelease/publishArchive';
export const GET_REVIEW_JENKINS_GENERATE_SECURITY =
  PLATFORM_RELEASE + '/publish/jenkins/generateSecurityAnnouncement';
export const RELEASE_JENKINS_ADD_CVE_OR_BUGFIX =
  PLATFORM_RELEASE + '/publish/jenkins/addCveOrBugfix';
export const RELEASE_JENKINS_UPDATE_VERSION_STATUS =
  PLATFORM_RELEASE + '/publish/jenkins/updateVersionStatus';
export const RELEASE_JENKINS_MODIFY_CVE_OR_BUGFIX =
  PLATFORM_RELEASE + '/publish/jenkins/batchModifyCveOrBugfixOperations';
export const RELEASE_JENKINS_START_MODULE =
  PLATFORM_RELEASE + '/publish/platformRelease/startModule';
export const RELEASE_JENKINS_COLLECT_BUGFIX =
  PLATFORM_RELEASE + '/publish/platformRelease/collectBugfix';
export const RELEASE_JENKINS_VERTIFY_SIGNATURE_RESULT =
  PLATFORM_RELEASE + '/publish/platformRelease/verifySignatureResult';
export const RELEASE_JENKINS_QUERY_VIRUS_SCAN_DETAILS =
  PLATFORM_RELEASE + '/publish/jenkins/queryVirusScanDetails';
export const GET_REVIEW_SETTING_FIELD =
  PLATFORM_RELEASE + '/publish/review/getPublishReviewField/{projectId}';
export const GET_REVIEW_SETTING_FIELD_ITEMS =
  PLATFORM_RELEASE + '/publish/review/getPublishReviewFieldItems';
export const GET_VERSION_LIST =
  PLATFORM_RELEASE + '/publish/review/getPublishFiles/openeuler';
export const GET_REPO_SOURCE_LIST =
  PLATFORM_RELEASE + '/publish/releaseConfiguration/querySoftwareRepoManage';
export const ADD_REPO_SOURCE =
  PLATFORM_RELEASE + '/publish/releaseConfiguration/addSoftwareRepoManage';
export const UPDATE_REPO_SOURCE =
  PLATFORM_RELEASE + '/publish/releaseConfiguration/updateSoftwareRepoManage';
export const DELETE_REPO_SOURCE =
  PLATFORM_RELEASE +
  '/publish/releaseConfiguration/batchDeleteSoftwareRepoManage';
export const GET_SOFTWARE_RELATION_MODULE =
  PLATFORM_RELEASE + '/publish/releaseConfiguration/querySoftwareRelationModel';
export const ADD_SOFTWARE_RELATION_MODULE =
  PLATFORM_RELEASE + '/publish/releaseConfiguration/addSoftwareRelation';
export const UPDATE_SOFTWARE_RELATION_MODULE =
  PLATFORM_RELEASE +
  '/publish/releaseConfiguration/updateSoftwareRelationModel';
export const DELETE_SOFTWARE_RELATION_MODULE =
  PLATFORM_RELEASE +
  '/publish/releaseConfiguration/batchDeleteSoftwareRelationModel';
export const GET_RELEASE_VERSION =
  PLATFORM_RELEASE + '/publish/releaseConfiguration/queryReleaseVersion';
export const ADD_RELEASE_VERSION =
  PLATFORM_RELEASE + '/publish/releaseConfiguration/addReleaseVersion';
export const UPDATE_RELEASE_VERSION =
  PLATFORM_RELEASE + '/publish/releaseConfiguration/modifyReleaseVersion';
export const DELETE_RELEASE_VERSION =
  PLATFORM_RELEASE + '/publish/releaseConfiguration/deleteReleaseVersion';
export const BATCH_DELETE_RELEASE_VERSION =
  PLATFORM_RELEASE + '/publish/releaseConfiguration/batchDeleteReleaseVersion';
export const GET_ROUND_MILESTONE_LIST =
  PLATFORM_RELEASE + '/publish/ltsRound/queryRoundMilestoneList';
export const GET_MULTIARCH_REVIEW_LIST =
  PLATFORM_RELEASE +
  '/publish/manyframeworkrelease/queryManyFrameworkReviewsList';
export const ADD_MULTIARCH_REVIEW =
  PLATFORM_RELEASE + '/publish/manyframeworkrelease/addManyFrameworkReviews';
export const UPDATE_MULTIARCH_REVIEW =
  PLATFORM_RELEASE + '/publish/manyframeworkrelease/updateManyFrameworkReviews';
export const GET_MULTIARCH_REVIEW_DETAIL =
  PLATFORM_RELEASE +
  '/publish/manyframeworkrelease/queryManyFrameworkReviewsDetail';
export const DELETE_MULTIARCH_REVIEW =
  PLATFORM_RELEASE + '/publish/manyframeworkrelease/deleteManyFrameworkReviews';
export const HANDLE_PUBLISH_SOFTWARE_PACKAGE =
  PLATFORM_RELEASE + '/publish/manyframeworkrelease/releaseSoftware';
export const HANDLE_PUBLISH_SAFE_NOTICE =
  PLATFORM_RELEASE + '/publish/manyframeworkrelease/releaseSafeNotice';
export const HANDLE_PUBLISH_DECISION =
  PLATFORM_RELEASE + '/publish/manyframeworkrelease/releaseDecision';
export const GET_MULTIARCH_CVE_BUGFIX_OPTIONS =
  PLATFORM_RELEASE + '/publish/manyframeworkrelease/queryCveAndBugfixHeader';
export const GET_MULTIARCH_CVE_BUGFIX_DATA =
  PLATFORM_RELEASE + '/publish/manyframeworkrelease/queryCveAndBugfix';
export const UPDATE_TRANSFER_TESTING_SOURCE_CODE =
  PLATFORM_RELEASE + '/publish/manyframeworkrelease/updateSourceCode';
export const OPERATE_MULTIARCH_TESTING_REPO =
  PLATFORM_RELEASE + '/publish/manyframeworkrelease/operateTestingRepo';
export const EXPORT_MULTIARCH_CVE_BUGFIX_LIST =
  PLATFORM_RELEASE + '/publish/export/exportManyFrameworkCveAndBugfix';
export const GET_CVE_BUGFIX_DATAS =
  PLATFORM_RELEASE + '/publish/review/queryCveAndBugfix';
export const SAVE_CVE_BUGFIX_DATAS =
  PLATFORM_RELEASE + '/publish/manyframeworkrelease/saveCveAndBugfix';
export const GET_CVE_BUGFIX_OPTIONS =
  PLATFORM_RELEASE + '/publish/review/queryCveAndBugfixHeader';
export const GET_CVE_BUGFIX_RELEASE_STATISTICS =
  PLATFORM_RELEASE + '/publish/platformBoard/queryPlatformCveOrBugfixSumList';
export const EXPORT_CVE_BUGFIX_RELEASE_STATISTICS =
  PLATFORM_RELEASE + '/publish/export/exportPlatformCveOrBugfixSumList';
export const GET_SIG_OVERVIEW =
  PLATFORM_RELEASE + '/publish/platformBoard/querySigProportionList';
export const EXPORT_SIG_OVERVIEW =
  PLATFORM_RELEASE + '/publish/export/exportSigProportionList';
export const GET_HIGH_RISK_OVERVIEW =
  PLATFORM_RELEASE + '/publish/platformBoard/queryBugFixesList';
export const EXPORT_HIGH_RISK_OVERVIEW =
  PLATFORM_RELEASE + '/publish/export/exportBugFixesList';
export const GET_LTS_REVIEW_LIST =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/getLtsReviewList';
export const DELETE_LTS_REVIEW_LIST =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/deleteLtsReviewByReviewId';
export const ADD_LTS_REVIEW_LIST =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/addLtsReview';
export const UPDATE_LTS_REVIEW_LIST =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/modifyLtsReview';
export const GET_LTS_REVIEW_DETAIL =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/getLtsReviewByReviewId';
export const GET_ALL_LTS_REVIEW_VERSIONS =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/getAllLtsReviewVersions';
export const GET_ROUND_LIST =
  PLATFORM_RELEASE + '/publish/ltsRound/queryRoundList';
export const GET_ROUND_DETAIL_BY_ROUND_ID =
  PLATFORM_RELEASE + '/publish/ltsRound/queryRoundDetail';
export const DEELTE_ROUND_DETAIL_BY_ROUND_ID =
  PLATFORM_RELEASE + '/publish/ltsRound/deleteRound';
export const ADD_ROUND_LIST = PLATFORM_RELEASE + '/publish/ltsRound/addRound';
export const UPDATE_ROUND_LIST =
  PLATFORM_RELEASE + '/publish/ltsRound/updateRound';
export const GET_ROUND_NAME =
  PLATFORM_RELEASE + '/publish/ltsRound/queryRoundName';
export const GET_ROUND_FIELD =
  PLATFORM_RELEASE + '/publish/ltsRound/queryRoundField';
export const GET_LTS_REVIEW_LOG_DETAIL =
  PLATFORM_RELEASE + '/publish/ltsConfig/queryLtsReviewItemHistory';
export const GET_LTS_TRANSFER_TEST_EMAIL =
  PLATFORM_RELEASE + '/publish/ltsRound/getLtsTransferTestEmail';
export const SEND_LTS_TRANSFER_TEST_EMAIL =
  PLATFORM_RELEASE + '/publish/ltsRound/sendLtsTransferTestEmail';
export const SAVE_FILED_DECISION =
  PLATFORM_RELEASE + '/publish/ltsRound/approvalReviewRound';
export const SAVE_FILED_REVIEW_COMMENT =
  PLATFORM_RELEASE + '/publish/ltsRound/approvalReviewFieldItem';
export const GET_COMPLIANCE_SUM =
  PLATFORM_RELEASE +
  '/publish/ltsReviewItem/queryOpenSourceComplianceStatisticalData';
export const GET_OPEN_SOURCE_COMPLIANCE_DATA =
  PLATFORM_RELEASE + '/publish/ltsReviewItem/queryOpenSourceComplianceDetails';
export const GET_REQUIREMENT_LIST =
  PLATFORM_RELEASE + '/publish/ltsReviewItem/queryFeatureList';
export const GET_HEALTH_INDICATORS =
  PLATFORM_RELEASE + '/publish/ltsReviewItem/queryBuildingHealthResultList';
export const SAVE_HEALTH_INDICATORS =
  PLATFORM_RELEASE + '/publish/ltsReviewItem/submitBuildingHealthResultList';
export const GET_AT_PASS_RATE =
  PLATFORM_RELEASE + '/publish/ltsReviewItem/queryAtTestResultList';
export const SAVE_AT_PASS_RATE =
  PLATFORM_RELEASE + '/publish/ltsReviewItem/submitAtTestResultList';
export const GET_PROBLEM_SOLVE_SUM =
  PLATFORM_RELEASE + '/publish/ltsRound/queryProblemSolveSum';
export const GET_PROBLEM_SOLVE_LIST =
  PLATFORM_RELEASE + '/publish/ltsRound/queryProblemSolveList';
export const EXPORT_PROBLEM_SOLVE_LIST =
  PLATFORM_RELEASE + '/publish/export/exportProblemSolve';
export const GET_PROBLEM_SOLVE_LIST_HEADER_OPTIONS =
  PLATFORM_RELEASE + '/publish/ltsRound/queryProblemSolveListHeader';
export const GET_ROUND_SCAN_DETAILS =
  PLATFORM_RELEASE + '/publish/ltsSafeScan/queryRoundScanDetails';
export const ADD_ROUND_SCAN =
  PLATFORM_RELEASE + '/publish/ltsSafeScan/addRoundScan';
export const DELETE_ROUND_SCAN =
  PLATFORM_RELEASE + '/publish/ltsSafeScan/deleteRoundScan';
export const GET_REVIEW_SIGS =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/getLtsReviewSigs';
export const ADD_REVIEW_SIGS =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/addLtsReviewSig';
export const UPDATE_REVIEW_SIGS =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/modifyLtsReviewSig';
export const DELETE_REVIEW_SIG =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/deleteLtsReviewSigById';
export const GET_REVIEW_FILEDS =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/getLtsReviewFields';
export const GET_ISSUE_PERSON_LIST =
  PLATFORM_RELEASE + '/publish/ltsConfig/getLtsIssueOwnerList';
export const ADD_ISSUE_PERSON =
  PLATFORM_RELEASE + '/publish/ltsConfig/addLtsIssueOwner';
export const UPDATE_ISSUE_PERSON =
  PLATFORM_RELEASE + '/publish/ltsConfig/modifyLtsIssueOwner';
export const DELETE_ISSUE_PERSON =
  PLATFORM_RELEASE + '/publish/ltsConfig/deleteIssueOwnerInfoById';
export const GET_LTS_VERSION_LIST =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/getLtsReviewVersionList';
export const ADD_LTS_VERSION =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/addLtsReviewVersion';
export const UPDATE_LTS_VERSION =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/modifyLtsReviewVersion';
export const DELETE_LTS_VERSION =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/deleteLtsReviewVersionById';
export const GET_REVIEW_FIELD_ITEMS =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/getLtsReviewFieldItems';
export const UPDATE_REVIEW_FIELD_ITEMS =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/modifyLtsReviewFieldItem';
export const GET_SIG_MEMBERS =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/getLtsReviewSigMembers';
export const ADD_SIG_MEMBERS =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/addLtsReviewSigMember';
export const UPDATE_SIG_MEMBERS =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/modifyLtsReviewSigMember';
export const DELETE_SIG_MEMBERS =
  PLATFORM_RELEASE + '/publish/ltsBaseInfo/deleteLtsReviewSigMemberById';
export const GET_PUBLISH_HISTORY =
  PLATFORM_RELEASE + '/base/queryReviewHistory';
export const EXPORT_ISSUE_OWNER_MANAGER_LIST =
  PLATFORM_RELEASE + '/publish/export/exportIssueOwnerManagerList';
export const QUERY_CENTRAL_REPO_INFO_LIST =
  PLATFORM_RELEASE + '/config/queryCentralRepoInfoList';
export const ADD_CENTRAL_REPO_INFO =
  PLATFORM_RELEASE + '/config/addCentralRepoInfo';
export const DELETE_CENTRAL_REPO_INFO =
  PLATFORM_RELEASE + '/config/deleteCentralRepoInfo';
export const UPDATE_CENTRAL_REPO_INFO =
  PLATFORM_RELEASE + '/config/updateCentralRepoInfo';
export const GET_OPENSOURCE_BY_ID =
  PLATFORM_RELEASE_VSS + '/task/summary/child/opensource';
export const GET_INFOLEAK_BY_ID =
  PLATFORM_RELEASE_VSS + '/task/summary/child/infoLeak';
export const GET_SEC_CONFIG_CHART_BY_ID =
  PLATFORM_RELEASE_VSS + '/task/summary/child/secConfigChart';
export const GET_OPENLICENSE_BY_ID =
  PLATFORM_RELEASE_VSS + '/task/summary/child/openlicense';
export const GET_SEC_COMPILE_BY_ID =
  PLATFORM_RELEASE_VSS + '/task/summary/child/secCompile';
export const GET_TASK_SCAN_STATUS_BY_ID =
  PLATFORM_RELEASE_VSS + '/task/child/status';
export const GET_SEC_CONFIG_BY_ID =
  PLATFORM_RELEASE_VSS + '/task/summary/child/secConfig';
export const HANDLE_DOWNLOAD_TASK_BY_ID =
  PLATFORM_RELEASE_VSS + '/report/excel/ltsChild/download';
export const IS_DOWNLOAD_TASK_TIMEOUT =
  PLATFORM_RELEASE_VSS + '/report/excel/ltsChild/timeout';
export const GET_OPENSOURCE_VULN_DATA_BY_ID =
  PLATFORM_RELEASE_VSS + '/task/summary/child/opensource/detail';
