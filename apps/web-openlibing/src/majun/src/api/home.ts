import { type AxiosPromise } from 'axios';
import {
  backend,
  basicFramework,
  board,
  cicd,
  platformRelease,
  serviceForwarding,
  vulnerabilityView,
} from './apiConfig';
import request from './interceptor';
import { PR_TASK } from '@/api/url';

export interface EventParams {
  pageNum: number;
  pageSize: number;
  projectName: string;
  branch: string;
}
export interface DailyBuildsParams {
  pageNum: number;
  pageSize: number;
  deviceLevel: string | number;
  branch: string;
}

interface ThirdParams {
  pluginName: string;
  pageNum: number;
  pageSize: number;
}

export function getGiteeLogin(): AxiosPromise<any> {
  let config: any = {
    url: '/portal-service/login',
    method: 'get',
  };
  return request(config);
}

export function getOpeneulerLogin(): AxiosPromise<any> {
  let config: any = {
    url: '/portal-service/openeulerLogin',
    method: 'get',
  };
  return request(config);
}

export function logout(): AxiosPromise<any> {
  return request({
    url: '/portal-service/logout',
    method: 'get',
  });
}

export function getToken(): AxiosPromise<any> {
  return request('/portal-service/getAccessToken', { method: 'get' });
}

export function getUserInfo(width: Number, height: Number): AxiosPromise<any> {
  const url = `/portal-service/getInfo/${width}/${height}`;
  const method = 'get';
  return request({ url, method });
}

export function getProjects() {
  return request({
    url: `${backend}/ci-portal/v1/get/community`,
    method: 'get',
  });
}

export function getStatisticSelect(data: any): AxiosPromise<any> {
  return request({
    url: `${board}/select/summary/project/repo`,
    method: 'post',
    data: data,
  });
}
export function getDailyBuildsList(
  params: any,
  hide: boolean = false,
): AxiosPromise<any> {
  return request({
    url: `${cicd}/dailybuild/dailybuilds`,
    method: 'post',
    data: params,
    headers: {
      hide,
    },
  });
}

export function getCheckList(data: any): AxiosPromise<any> {
  return request({
    url: '/ci-backend/ci-portal/v1/codecheck/full/task/result/summary',
    method: 'post',
    data,
  });
}

export function getIncCheckList(data: any): AxiosPromise<any> {
  return request({
    url: PR_TASK,
    method: 'post',
    ...data,
  });
}
export function getIncChildCheckList(data: any): AxiosPromise<any> {
  return request({
    url: '/ci-backend/ci-portal/v1/codecheck/inc/task/sum',
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}

export function getBuildResults(data: any): AxiosPromise<any> {
  const config: any = {
    url: `${board}/v1/dailyBuildResults`,
    method: 'post',
    data,
  };
  return request(config);
}

export function getEventBuildResults(data: any): AxiosPromise<any> {
  const url = `${board}/v1/eventMrResults`;
  const method = 'post';
  return request({
    url,
    method,
    data,
  });
}

export function getDetailUnresolvedNum(params: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v1/codecheck/getDetailNum`,
    method: 'get',
    params,
    headers: {
      hide: true,
    },
  });
}

export function getReport(
  id: string,
  data: any,
  hide: boolean = true,
): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v1/codecheck/full/task/${id}/issues/report`,
    method: 'post',
    data,
    headers: {
      hide,
    },
  });
}

export function getINCReport(
  uuid: string,
  taskId: string,
  data: any,
  hide: boolean = true,
): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v1/codecheck/event/${uuid}/task/${taskId}/issues/report`,
    method: 'post',
    data,
    headers: {
      hide,
    },
  });
}

export function getTrend(id: string): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v1/codecheck/full/task/${id}/issues/trend`,
    method: 'get',
  });
}

export function getDefectsDetail(id: string): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/tasks/${id}/defects-detail`,
    method: 'get',
  });
}

export function getEventDetails(
  uuid: string,
  taskId: string,
  data: any,
): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v1/event/${uuid}/codecheck/task/${taskId}`,
    method: 'post',
    data: { ...data, ruleName: data.rule },
  });
}
// 全量
export function getCodeDetails(
  id: string,
  data: any,
  hide: boolean = false,
): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v1/codecheck/inc/task/${id}/result/details`,
    method: 'post',
    data,
    headers: {
      hide,
    },
  });
}

export function putCodeStatus(
  projectId: string,
  eventId: string,
  repoName: string,
  userName: string,
  data: any,
  result: any,
  description: any,
): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v1/project/${projectId}/event/${eventId}/repo/${repoName}/issues/status`,
    method: 'put',
    data,
    params: {
      userName,
      result,
      description,
      type: data.type,
    },
  });
}

export function getFileCode(data: any) {
  return request({
    url: `/ci-backend/ci-portal/v1/codecheck/full/task/file/contents`,
    method: 'post',
    data,
  });
}

export function getRuleSuggestion(ruleName: string, projectName: string) {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/problem/modify/example`,
    method: 'post',
    params: { ruleName, projectName },
  });
}

export function putDailyCheckCodeStatus(
  projectId: string,
  repoName: string,
  userName: string,
  data: any,
  result: any,
  description: any,
): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v1/project/${projectId}/dailycheck/repo/${repoName}/issues/status`,
    method: 'put',
    data,
    params: {
      userName,
      result,
      description,
      type: data.type,
    },
  });
}

export function authUpdate(data: any): AxiosPromise<any> {
  const url = '/ci-backend/ci-portal/v2/grant/auth/update/branch';
  return request({
    url,
    method: 'POST',
    data,
  });
}

export function getPipeLine(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/get/pipeline`,
    method: 'post',
    data,
  });
}
export function pipeLineUpdate(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/update/pipeline`,
    method: 'post',
    data,
  });
}
export function delPipeLine(id: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/delete/pipeline`,
    method: 'post',
    params: { id },
  });
}
export function verifyPipeLine(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/validate/pipeline`,
    method: 'post',
    params: data,
  });
}

export function getSubTask(projectName: string, repoName: string) {
  return request({
    url: `/ci-backend/ci-portal/v1/merge/get/summary`,
    method: 'get',
    params: {
      projectName,
      repoName,
    },
  });
}

export function getCheckProjects(type: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/select/summary/project/${type}`,
    method: 'post',
  });
}

export function getCheckRepos(data: any, type: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/select/summary/repo/${type}`,
    method: 'post',
    params: data,
  });
}

export function getCheckBranchs(data: any, type: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/select/summary/branch/${type}`,
    method: 'post',
    params: data,
  });
}
export function getManageProjects(data: any, type: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/select/summary/project`,
    method: 'post',
    params: data,
  });
}
export function getPermission(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/into/measure`,
    method: 'post',
    params: data,
  });
}

// 请求导出
export function requestDownloadProcess(
  summaryId: string,
  defectStatus: string,
  flag: string,
): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/excel/v1/summary/${summaryId}/process?defectStatus=${defectStatus}&flag=${flag}`,
    method: 'get',
    headers: {
      hide: true,
    },
  });
}

// 查询状态
export function getDownloadStatus(
  summaryId: string,
  defectStatus: string,
  flag: string,
): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/excel/v1/summary/${summaryId}/status?defectStatus=${defectStatus}&flag=${flag}`,
    method: 'get',
    headers: {
      hide: true,
    },
  });
}

// 下载问题详情
export function donwLoadFile(
  summaryId: string,
  tableName: string,
  defectStatus: string,
  flag: string,
): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/excel/v1/summary/${summaryId}/${tableName}/detail?defectStatus=${defectStatus}&flag=${flag}`,
    method: 'get',
    responseType: 'blob',
    timeout: 60 * 1000 * 10,
    headers: {
      hide: true,
    },
  });
}

export function getChangeAdviceByRuleName(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/grant/auth/rules`,
    method: 'post',
    data,
  });
}

export function hasEmail(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/user/judge/user/existence`,
    method: 'post',
    params: data,
  });
}

export function addEmail(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/user/save/info`,
    method: 'post',
    params: data,
  });
}

// 获取社区信息
export function getCommunityInfor(): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/project/domain/community`,
    method: 'get',
  });
}

// 组织、仓库、分支 获取接口
export function getSelect(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/select/summary/project/repo`,
    method: 'post',
    data: data,
  });
}
// 配置管理
// 构建
export function getBuildProject(): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/select/pipeline/config/project/build`,
    method: 'post',
  });
}
export function getBuildRepo(projectName: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/select/pipeline/config/repo/build`,
    method: 'post',
    params: { projectName },
  });
}
export function getBuildBranch(projectName: any, repo: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/select/pipeline/config/branch/build`,
    method: 'post',
    params: { projectName, repo },
  });
}
export function getBuildSelect(): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/select/getBuildProjects`,
    method: 'get',
  });
}

// 日志
export function addLog(logData: any): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/logging/insert`,
    method: 'get',
    params: {
      logData,
    },
  });
}
export function getOperationLog(data: any) {
  return request({
    url: `${basicFramework}/logging/find/logging`,
    method: 'post',
    data,
  });
}
export function getOperationModule(data: any) {
  return request({
    url: `${basicFramework}/logging/get/log/operationModule`,
    method: 'get',
    data,
  });
}
export function getOperationType(data: any) {
  return request({
    url: `${basicFramework}/logging/find/moudle/operation`,
    method: 'post',
    data,
  });
}

export function getLog(data: any) {
  return request({
    url: '/http/majun-vulnerability-view/logging/find/logging',
    method: 'post',
    data,
  });
}

export function getOperation(
  tableName: any = 'incrementCheck_log',
): AxiosPromise<any> {
  const url =
    tableName === 'cve_log' ? `${vulnerabilityView}/code` : basicFramework;
  return request({
    url: `${url}/logging/find/moudle/${tableName}`,
    method: 'get',
  });
}

// 第三方集成
export function addPlugin(datas: any): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/integration/save`,
    method: 'post',
    data: datas,
  });
}

export function getPlugin(data: ThirdParams): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/integration/get`,
    method: 'post',
    data: data,
  });
}

export function getPluginBackstage(data: ThirdParams): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/integration/get-backstage`,
    method: 'post',
    data: data,
  });
}
export function deletePlugin(id: any, remark: string): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/integration/delete/${id}`,
    method: 'post',
    data: { remark },
  });
}

export function updatePlugin(datas: any): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/integration/update`,
    method: 'post',
    data: datas,
  });
}

// 仓库录入模块

export function reposEntry(data: any) {
  return request({
    url: `/ci-backend/ci-portal/repo/approval/submit`,
    method: 'post',
    data,
  });
}

export function reposApplyInfo(data: any) {
  return request({
    url: `/ci-backend/ci-portal/repo/approval/get`,
    method: 'post',
    data,
  });
}
export function deleteReposApply(id: string, branchId: string) {
  return request({
    url: `/ci-backend/ci-portal/repo/approval/delete?id=${id}&branchId=${branchId}`,
    method: 'get',
  });
}

// 用户权限
export function getUsers(data: any): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/gitee/query/user`,
    method: 'post',
    data,
  });
}
export function deleteUser(id: string, data: any): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/gitee/delete/user`,
    method: 'post',
    params: { id },
    data,
  });
}
export function updateUser(data: any): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/gitee/update/user`,
    method: 'post',
    data,
  });
}
// 同步社区内成员
export function getCommunityMembers(projectName: string): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/project-repo/get/project/members`,
    method: 'get',
    params: {
      projectName,
    },
  });
}

export function getPlatformRoles(): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/group/get/system-group-select`,
    method: 'get',
  });
}
export function getUserGroup(data: any): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/group/query/group`,
    method: 'post',
    data,
  });
}
export function exportUsers(data: any): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/excel/repo/download`,
    method: 'post',
    responseType: 'blob',
    data,
  });
}

export function updateUserGroup(data: any): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/group/update/group`,
    method: 'post',
    data,
  });
}

export function getRoles(data: any): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/group/query/portal-group`,
    method: 'post',
    data,
  });
}

export function deleteUserGroup(name: any, remark: string): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/group/delete/group`,
    method: 'post',
    params: { name },
    data: {
      remark,
    },
  });
}
// 菜单权限
export function getOpretionPermission(): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/group/get/permission`,
    method: 'get',
  });
}

export function addOpretionPermission(data: any): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/group/menu/insert`,
    method: 'post',
    data,
  });
}

export function updateOpretionPermission(data: any): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/group/menu/modify`,
    method: 'post',
    data,
  });
}

export function deleteOpretionPermission(
  params: string,
  data: any,
): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/group/menu/del`,
    method: 'POST',
    params,
    data,
  });
}

export function getUserPermission(): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/gitee/get/userPermission`,
    method: 'get',
  });
}

// 版本说明
export function addReleaseNote(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/releaseNotes/save/releasenotes`,
    method: 'post',
    data,
  });
}

export function getReleaseNote(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/releaseNotes/find/releasenotes`,
    method: 'post',
    data,
  });
}

export function deleteReleaseNote(id: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/releaseNotes/del`,
    method: 'get',
    params: { id },
  });
}

export function updateReleaseNote(data: any, id: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/releaseNotes/modify/${id}`,
    method: 'post',
    data,
  });
}

export function getImage(url: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/excel/v1/image/detail?url=${url}`,
    method: 'get',
  });
}

export function getGiteeRepos(): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/gitee/get/catalogue`,
    method: 'get',
  });
}

export function addUser(params: any, data: any): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/gitee/add/user`,
    method: 'post',
    params,
    data,
  });
}
export function saveUserInfo(): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/gitee/judge/user/existence`,
    method: 'post',
  });
}

export function getGiteeUsers(
  projectName: any,
  repoName: any,
): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/project-repo/get/repo/members`,
    method: 'get',
    params: { projectName, repoName },
    headers: {
      hide: true,
    },
  });
}

// 开源扫描
export function getFiles(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/foss/scan/catalogue/list`,
    method: 'post',
    data,
  });
}
export function getFossFiles(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/foss/scan/querylist`,
    method: 'post',
    data,
  });
}

export function getFilesCount(id: any, type: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/foss/scan/count/file`,
    method: 'get',
    params: { id, type },
  });
}
export function getOpenDetail(lineContent: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/foss/scan/get/all`,
    method: 'get',
    params: { lineContent },
  });
}
export function getOpenCode(hash: any, projectName: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/foss/scan/open/code`,
    method: 'get',
    params: { hash, projectName },
  });
}
export function getLocalCode(params: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/foss/scan/gitee/code`,
    method: 'get',
    params,
  });
}
export function exportFiles(
  id: any,
  tableName: any,
  type: any,
): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/excel/v1/foss/scan/detail`,
    method: 'get',
    params: { id, tableName, type },
    responseType: 'blob',
    headers: {
      hide: true,
    },
  });
}

export function getCVERepo(): AxiosPromise<any> {
  return request({
    url: `${vulnerabilityView}/cve-repair/query-repo`,
    method: 'post',
    headers: { hide: true },
  });
}
export function getRadiaRepo(): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/radiaTest/getOrgList`,
    method: 'get',
    headers: { hide: true },
  });
}

export function getRunStatus(data: any) {
  return request({
    url: `${board}/run-status/runstatusData`,
    method: 'post',
    data,
  });
}
export function getRepoRunStatus(data: any) {
  return request({
    url: `${board}/run-status/repo/NewestList`,
    method: 'post',
    params: data,
  });
}

export function exportRunStatusData() {
  return request({
    url: '/ci-backend/ci-portal/excel/v1/runStatus/export',
    method: 'post',
    responseType: 'blob',
  });
}

// 代码度量系列接口

export function getCmetricsReport(data: any) {
  return request({
    url: `/ci-backend/ci-portal/v1/full/metrics/classification`,
    method: 'post',
    data,
  });
}

export function getCmetricsDetail(data: any) {
  return request({
    url: `/ci-backend/ci-portal/v1/full/metrics`,
    method: 'post',
    data,
  });
}
export function getCmetricsIncReport(data: any, taskId: string, uuid: string) {
  return request({
    url: `/ci-backend/ci-portal/v1/inc/${taskId}/${uuid}/metrics/classification`,
    method: 'post',
    data,
  });
}
export function getCmetricsIncDetail(data: any, uuid: string, taskId: string) {
  return request({
    url: `/ci-backend/ci-portal/v1/inc/${taskId}/${uuid}/metrics`,
    method: 'post',
    data,
  });
}
export function getCodeQualityOverview(data: any) {
  return request({
    url: `${board}/v3/quality/board`,
    method: 'post',
    data,
  });
}
// 仓库质量分析
export function getQualityAnalysis(data: any) {
  return request({
    url: `${board}/v3/quality/trend/subduction`,
    method: 'post',
    data,
  });
}
// 质量健康度
export function getQualityMeasure(data: any) {
  return request({
    url: `${board}/v3/quality/measure`,
    method: 'post',
    data,
  });
}
// 质量看板总图表
export function getQualityTrend(data: any) {
  return request({
    url: `${board}/v3/quality/trend`,
    method: 'post',
    data,
  });
}
// 组件问题问题分布
export function getQualityRepoTrend(data: any) {
  return request({
    url: `${board}/v3/quality/trend/common`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}

// 监控报警
export function getAlarmInfo(data: any) {
  return request({
    url: `${board}/system-monitor/getSystemMonitorData`,
    method: 'post',
    data,
  });
}

export function getAlarmType() {
  return request({
    url: `${board}/system-monitor/getAllType`,
    method: 'post',
  });
}

export function updateAlarmStatus(data: any) {
  return request({
    url: `${board}/system-monitor/updateMonitorStatus`,
    method: 'put',
    data,
  });
}

// 检查时间
export function getCheckTime(type: string) {
  return request({
    url: '/ci-backend/ci-portal/v1/time/inspection',
    method: 'get',
    params: { type },
  });
}

export function getCheckTimeTrend(data: any) {
  return request({
    url: '/ci-backend/ci-portal/v1/month/inspection',
    method: 'post',
    data,
  });
}

export function getCheckTimePinCount(data: any) {
  return request({
    url: '/ci-backend/ci-portal/pullRequest/countCodeScale',
    method: 'post',
    data,
  });
}

export function getCheckTimePinTime(data: any) {
  return request({
    url: '/ci-backend/ci-portal/pullRequest/countCodeCheckTime',
    method: 'post',
    data,
  });
}

export function exportCheckTimePinTime(data: any, params: any) {
  return request({
    url: '/ci-backend/ci-portal/code/exportCodeCheckTime',
    method: 'post',
    params,
    data,
    responseType: 'blob',
  });
}
export function exportCheckTimePinCount(data: any, params: any) {
  return request({
    url: '/ci-backend/ci-portal/code/exportCountCodeScale',
    method: 'post',
    data,
    params,
    responseType: 'blob',
  });
}

// 用户反馈
export function applyBill(data: any, flag: string) {
  return request({
    url: `${basicFramework}/feedback/make/feedback/${flag}`,
    method: 'post',
    data: {
      ...data,
    },
  });
}

export function getBill(data: any, type: any) {
  return request({
    url: `${basicFramework}/feedback/getFeedBack/${type}`,
    method: 'post',
    data: {
      ...data,
    },
  });
}

// 用户反馈-编辑
export function updateFeedback(data: any, id: any) {
  return request({
    url: `${basicFramework}/feedback/update-feedback/${id}`,
    method: 'post',
    data: {
      ...data,
    },
  });
}

// 用户反馈-重新提单
export function remakeFeedback(data: any, id: any) {
  return request({
    url: `${basicFramework}/feedback/remake-feedback/${id}`,
    method: 'post',
    data: {
      ...data,
    },
  });
}
// 管理端--用户反馈--项目经理关闭服务单
export function closeFeedbackByManager(data: any, id: any) {
  return request({
    url: `${basicFramework}/feedback/close-feedback-by-manager/${id}`,
    method: 'post',
    data: {
      ...data,
    },
  });
}
// 管理端--用户反馈--项目经理删除服务单
export function updateFeedbackValidflag(data: any, id: any) {
  return request({
    url: `${basicFramework}/feedback/update-feedback-validflag/${id}`,
    method: 'post',
    data: {
      ...data,
    },
  });
}
// 管理端--用户反馈--项目经理将服务单分配给责任人
export function allocationFeedbackByManager(data: any, id: any) {
  return request({
    url: `${basicFramework}/feedback/allocation-feedback-by-manager/${id}`,
    method: 'post',
    data: {
      ...data,
    },
  });
}

// 管理端-用户反馈-服务单管理
export function getFeedBackBackground(data: any) {
  return request({
    url: `${basicFramework}/feedback/getFeedBack-background`,
    method: 'post',
    data: {
      ...data,
    },
  });
}
// 我的服务单
export function getFeedBackHeader(data: any) {
  return request({
    url: `${basicFramework}/feedback/getFeedBack-by-header`,
    method: 'post',
    data: {
      ...data,
    },
  });
}
// 我的服务单--更新进度
export function handleFeedbackByHeader(data: any, id: any) {
  return request({
    url: `${basicFramework}/feedback/handle-feedback-by-header/${id}`,
    method: 'post',
    data: {
      ...data,
    },
  });
}
// 进展-历史服务
export function getFeedBackProgress(data: any) {
  return request({
    url: `${basicFramework}/feedback/getFeedBack`,
    method: 'post',
    data: {
      ...data,
    },
  });
}

// 关闭服务单
export function closeFeedback(data: any, id: any) {
  return request({
    url: `${basicFramework}/feedback/close-feedback/${id}`,
    method: 'post',
    data: {
      ...data,
    },
  });
}

export function addSupport(data: any) {
  return request({
    url: `${basicFramework}/feedback/support/user`,
    method: 'post',
    data,
  });
}
export function getSupportSelect(data: any): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/feedback/get-support-select`,
    method: 'post',
    data,
  });
}
export function getSupportInfo(data: any): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/feedback/get-support-info`,
    method: 'post',
    data: {
      ...data,
    },
  });
}
export function deleteSupport(id: string) {
  return request({
    url: `${basicFramework}/feedback/support/${id}/del`,
    method: 'delete',
  });
}

export function updateBill(data: any, id: any, type: any) {
  return request({
    url: `${basicFramework}/feedback/distribution/${id}/${type}`,
    method: 'post',
    data: {
      ...data,
    },
  });
}

// 用户评价
export function addEvaluete(data: any) {
  return request({
    url: `${basicFramework}/feedback/make/evaluation`,
    method: 'post',
    data,
  });
}

export function getEvaluete(data: any, type: any) {
  return request({
    url: `${basicFramework}/feedback/getEvaluation/${type}`,
    method: 'post',
    data,
  });
}

export function getCommentStatistics() {
  return request({
    url: `${basicFramework}/feedback/getEvaluationStatistics/0`,
    method: 'post',
    data: {},
  });
}

export function getSatisfactionStatistics() {
  return request({
    url: `${basicFramework}/feedback/getEvaluationStatistics/1`,
    method: 'post',
    data: {},
  });
}

export function getFluencyStatistics() {
  return request({
    url: `${basicFramework}/feedback/getEvaluationStatistics/2`,
    method: 'post',
    data: {},
  });
}

export function getModuleStatistics() {
  return request({
    url: `${basicFramework}/feedback/statistics/module`,
    method: 'get',
  });
}

export function getCommentsStatistics() {
  return request({
    url: `${basicFramework}/feedback/getEvaluationStatistics`,
    method: 'post',
    data: {},
  });
}

export function repealBill(id: string, type: string) {
  return request({
    url: `${basicFramework}/feedback/undoFeedBack/${id}/${type}`,
    method: 'post',
  });
}
export function billEvalution(id: string, servierLevel: string) {
  return request({
    url: `${basicFramework}/feedback/make/feedbackEvaluate/${id}/${servierLevel}`,
    method: 'post',
  });
}

// 屏蔽审核

// 获取审核人
export function getReviewer(repoFullName: any) {
  return request({
    url: `/ci-backend/ci-portal/shield/getCommitter`,
    method: 'get',
    params: {
      repoFullName,
    },
  });
}
// 获取转审人
export function getReferralReviewer(data: any) {
  return request({
    url: `/ci-backend/ci-portal/shield/getReferralCommitter`,
    method: 'post',
    data,
  });
}
// 屏蔽申请
export function applyShield(data: any) {
  return request({
    url: `/ci-backend/ci-portal/shield/submit`,
    method: 'post',
    timeout: 30 * 1000,
    data,
  });
}

// 撤销申请
export function cancelShield(data: any) {
  return request({
    url: `/ci-backend/ci-portal/shield/revoke`,
    method: 'post',
    data,
  });
}

// 转审
export function switchShield(data: any) {
  return request({
    url: `/ci-backend/ci-portal/shield/referral`,
    method: 'post',
    data,
  });
}
// 审核
export function examineProblem(data: any) {
  return request({
    url: `/ci-backend/ci-portal/shield/audit`,
    method: 'post',
    timeout: 30 * 1000,
    data,
  });
}

// 撤销历史数据
export function revokeShield(data: any) {
  return request({
    url: `/ci-backend/ci-portal/shield/auditRevoke`,
    method: 'post',
    data,
  });
}

// 获取审核数量
export function getShieldCount(data: any) {
  return request({
    url: `/ci-backend/ci-portal/shield/applyAuditNumber`,
    method: 'get',
    params: data,
  });
}

export function updateShieldDate(data: any) {
  return request({
    url: `/ci-backend/ci-portal/shield/updateSolutionTime`,
    method: 'post',
    data,
  });
}

export function getSelfShieldData(data: any) {
  return request({
    url: `/ci-backend/ci-portal/shield/getSelfShieldData`,
    method: 'post',
    data,
  });
}

// 用户评审详情页面--获取社区仓库
export function getSelfShieldProjects(data: any) {
  return request({
    url: `/ci-backend/ci-portal/shield/getSelfShieldPorjectAndRepoName`,
    method: 'post',
    data,
  });
}

// foss申请屏蔽
export function getFossReferralReviewer(data: any) {
  return request({
    url: `/ci-backend/ci-portal/foss/scan/getReferralCommitter`,
    method: 'post',
    data,
  });
}
export function applyFossShield(data: any) {
  return request({
    url: `/ci-backend/ci-portal/foss/scan/shieldApply`,
    method: 'post',
    data,
  });
}

export function cancelFossShield(data: any) {
  return request({
    url: `/ci-backend/ci-portal/foss/scan/revoke`,
    method: 'post',
    data,
  });
}

export function switchFossShield(data: any) {
  return request({
    url: `/ci-backend/ci-portal/foss/scan/referral`,
    method: 'post',
    data,
  });
}

export function examineFossProblem(data: any) {
  return request({
    url: `/ci-backend/ci-portal/foss/scan/audit`,
    method: 'post',
    data,
  });
}

export function getFossShieldCount(data: any) {
  return request({
    url: `/ci-backend/ci-portal/foss/scan/applyAuditNumber`,
    method: 'get',
    params: data,
  });
}

export function revokeFossShield(data: any) {
  return request({
    url: `/ci-backend/ci-portal/foss/scan/auditRevoke`,
    method: 'post',
    data,
  });
}

export function recommitBill(data: any, id: string, type: string) {
  return request({
    url: `${basicFramework}/feedback/distribution/${id}/${type}`,
    method: 'post',
    data,
  });
}

export function commitBillComment(data: any, id: string) {
  return request({
    url: `${basicFramework}/feedback/make/feedbackComment/${id}`,
    method: 'post',
    data,
  });
}

// 消息通知
export function getMessage() {
  return request({
    url: `${basicFramework}/message-notice/getNotice`,
    method: 'post',
    headers: {
      hide: true,
    },
  });
}
export function getScaMessage() {
  return request({
    url: `/ci-backend/ci-portal/message-notice/getScaNoticeUnapprovedNumber`,
    method: 'get',
    headers: {
      hide: true,
    },
  });
}

export function readMessage(id: any) {
  return request({
    url: `${basicFramework}/message-notice/updateNoticeStatus`,
    method: 'post',
    params: { id },
    headers: {
      hide: true,
    },
  });
}
export function queryAllMessage(data: any) {
  return request({
    url: `${basicFramework}/message-notice/all/getNotice`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}

export function readAllMessage() {
  return request({
    url: `${basicFramework}/message-notice/updateAllNoticeStatus`,
    method: 'post',
    headers: {
      hide: true,
    },
  });
}

export function uploadFile(id: string, attachmentFiles: any) {
  return request({
    url: `${basicFramework}/feedback/attachment/upload/${id}`,
    method: 'post',
    transformRequest: [
      (data: any) => {
        return data;
      },
    ],
    data: attachmentFiles,
  });
}
export function updateUploadFile(id: string, type: string, data: FormData) {
  return request({
    url: `${basicFramework}/feedback/attachment/update/${id}/${type}`,
    method: 'post',
    transformRequest: [
      (data: any) => {
        return data;
      },
    ],
    data,
  });
}
export function downloadFile(id: string, originalFilename: any) {
  return request({
    url: `${basicFramework}/feedback/attachment/download/${id}/${originalFilename}`,
    method: 'get',
    responseType: 'blob',
  });
}

export function getIncrementView(
  url: string,
  method: any,
  data: any,
  params: any,
) {
  return request({
    url: `${board}${url}`,
    method,
    data,
    params,
  });
}

export function getPersonInfo(
  url: string,
  method: any,
  data: any,
  params: any,
) {
  return request({
    url: `${vulnerabilityView}${url}`,
    method,
    data,
    params,
    headers: {
      hide: true,
    },
  });
}
export function getPlatformReleaseInfo(
  url: string,
  method: any,
  data: any,
  params: any,
  hide: boolean,
  headers: any,
) {
  return request({
    url: `${platformRelease}${url}`,
    method,
    data,
    params,
    headers: {
      hide,
      ...headers,
    },
  });
}

export function getRepo(data: any) {
  return request({
    url: `${basicFramework}/project-domain/query`,
    method: 'post',
    data,
  });
}

export function getCveOptions(data: any) {
  return request({
    url: `${vulnerabilityView}/cve-repair/get-cve-screeningData`,
    method: 'post',
    data,
    headers: { hide: true },
  });
}

export function getSourceCleanInfo(
  url: string,
  method: any,
  data: any,
  params: any,
  hide: any,
) {
  return request({
    url: `${serviceForwarding}${url}`,
    method,
    data,
    params,
    headers: { hide },
  });
}

// 获取ip
export function getIp() {
  return request({
    url: `/ci-backend/ci-portal/webhook/codecheck/v1/getIp`,
    method: 'get',
    headers: { hide: true },
  });
}

// 用户反馈--服务单管理
export function getServiceModule() {
  return request({
    url: `${basicFramework}/feedback/get/service-module`,
    method: 'GET',
  });
}
export function addServiceModule(data: any) {
  return request({
    url: `${basicFramework}/feedback/insert/service-module`,
    method: 'POST',
    data,
  });
}
export function updateServiceModule(id: string, serviceModuleName: string) {
  return request({
    url: `${basicFramework}/feedback/update/service-module/${id}/${serviceModuleName}`,
    method: 'POST',
  });
}
export function deleteServiceModule(id: string) {
  return request({
    url: `${basicFramework}/feedback/delete/service-module/${id}`,
    method: 'DELETE',
  });
}
export function getServiceModuleSelect() {
  return request({
    url: `${basicFramework}/feedback/get/service-module-select`,
    method: 'GET',
  });
}
export function getFeedbackById(id: string) {
  return request({
    url: `${basicFramework}/feedback/getFeedBackById/${id}`,
    method: 'POST',
  });
}
export function getUnhandleFeedbackCount() {
  return request({
    url: `${basicFramework}/feedback/get-unhandle-feedback-count`,
    method: 'GET',
    headers: {
      hide: true,
    },
  });
}

// 测试平台
export function getRadiaTestToken(orgId: string) {
  return request({
    url: `${basicFramework}/radiaTest/getToken`,
    method: 'GET',
    params: {
      orgId,
    },
  });
}

// csrf token
export function getCsrfToken() {
  return request({
    url: '/portal-service/getCsrfToken',
    method: 'GET',
  });
}

// 每日/门禁检查失败看板
export function getCheckFailedBoard(data: any) {
  return request({
    url: `${backend}/ci-portal/board/codecheck/errorInfo/fullOrIncErrorInfo`,
    method: 'post',
    data,
  });
}

export function getProjectAndRepo(type: string) {
  return request({
    url: `${backend}/ci-portal/board/codecheck/errorInfo/projectAndRepo/${type}`,
    method: 'post',
  });
}

export function getAllRepos() {
  return request({
    url: `${basicFramework}/select/community/project/all`,
    method: 'get',
  });
}

export function getSoftwareRateKpi(organization: string, data: any) {
  return request({
    url: `${vulnerabilityView}/cve-repair/kpi/software-Rote/${organization}`,
    method: 'get',
    params: data,
  });
}

export function getCveKpiAverageTime(data: any) {
  return request({
    url: `${vulnerabilityView}/cve-repair/query-cve-kpi-average-time`,
    method: 'post',
    data,
  });
}
