import { type AxiosPromise } from 'axios';
import request from './interceptor';
import { serviceForwarding } from './apiConfig';
// 查询任务
export function getFullTask(data: any, hide: boolean): AxiosPromise {
  return request({
    url: `/ci-backend/ci-portal/v1/full/get/task`,
    method: 'post',
    data,
    headers: { hide },
  });
}

// 执行任务
export function performTask(
  repoUrl: string,
  branch: string,
  projectName: any,
  repoName: string,
): AxiosPromise {
  return request({
    url: '/ci-backend/ci-portal/v1/full/perform/task',
    method: 'get',
    params: { repoUrl, branch, projectName, repoName },
  });
}

// 终止任务
export function terminationTask(
  taskId: string,
  projectName: string,
  repoName: string,
  branchName: string,
): AxiosPromise {
  return request({
    url: '/ci-backend/ci-portal/v1/full/termination/task',
    method: 'get',
    params: { taskId, projectName, repoName, branchName },
  });
}

// 获取任务状态
export function getExecutionStatus(params: any): AxiosPromise {
  return request({
    url: `/ci-backend/ci-portal/v1/full/execution/status`,
    method: 'get',
    params,
    headers: {
      hide: true,
    },
  });
}
// 删除任务
export function deletTask(param: any): AxiosPromise {
  return request({
    url: `/ci-backend/ci-portal/v1/full/del/task`,
    method: 'delete',
    params: {
      ...param,
    },
  });
}

// 获取检测中心的社区
export function getInspectionORM(): AxiosPromise {
  return request({
    url: `/ci-backend/ci-portal/v1/full/acquisition/conditions`,
    method: 'get',
  });
}

// 任务下载日志
export function downloadLog(
  projectName: string,
  taskId: string,
  fileName: string,
): AxiosPromise {
  return request({
    url: `/ci-backend/ci-portal/excel/v1/download/${projectName}/${taskId}/log?fileName=${fileName}`,
    method: 'get',
    responseType: 'blob',
  });
}
// AntiPoison
// 获取检测中心的社区
export function getPoisonFullTask(data: any): AxiosPromise {
  return request({
    url: `${serviceForwarding}/ci-portal/poison/poison/query/task`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}

// 自定义镜像
export function setCustomImage(params: any): AxiosPromise {
  return request({
    url: '/ci-backend/ci-portal/v1/full/update/compile/setting',
    method: 'get',
    params,
  });
}

export function getCustomImageList(params: any): AxiosPromise {
  return request({
    url: '/ci-backend/ci-portal/v1/full/show/compile/setting',
    method: 'get',
    params,
  });
}

export function getCustomImage(params: any): AxiosPromise {
  return request({
    url: '/ci-backend/ci-portal/v1/full/show/compile/setting',
    method: 'get',
    params,
  });
}

// 是否编译检查
export function isCompileTask(params: any): AxiosPromise {
  return request({
    url: '/ci-backend/ci-portal/v1/full/compile/progress',
    method: 'get',
    params,
    headers: {
      hide: true,
    },
  });
}

// 获取忽略文件树
export function getIgnoreFiles(params: any): AxiosPromise {
  return request({
    url: '/ci-backend/ci-portal/ignore/tree/get/pathTree',
    method: 'get',
    params,
  });
}
// 修改忽略文件树
export function updateIgnoreFiles(data: any, taskId: any): AxiosPromise {
  return request({
    url: `/ci-backend/ci-portal/ignore/tree/${taskId}/ignore`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}
