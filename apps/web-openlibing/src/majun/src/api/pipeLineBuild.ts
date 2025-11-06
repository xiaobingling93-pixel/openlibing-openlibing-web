import request from './interceptor';
import { type AxiosPromise } from 'axios';
import { cicd } from './apiConfig';

export function getPipeLine(data: any, hide: any): AxiosPromise<any> {
  return request({
    url: `${cicd}/grant/auth/get/pipeline`,
    method: 'post',
    data,
    headers: {
      hide,
    },
  });
}
export function pipeLineUpdate(data: any): AxiosPromise<any> {
  return request({
    url: `${cicd}/grant/auth/update/pipeline`,
    method: 'post',
    data,
  });
}
export function pipeLineInsert(data: any): AxiosPromise<any> {
  return request({
    url: `${cicd}/grant/auth/insert/pipeline`,
    method: 'post',
    data,
  });
}
export function delPipeLine(id: any, data: any): AxiosPromise<any> {
  return request({
    url: `${cicd}/grant/auth/delete/pipeline`,
    method: 'post',
    params: { id },
    data,
  });
}
export function verifyPipeLine(data: any): AxiosPromise<any> {
  return request({
    url: `${cicd}/grant/auth/validate/pipeline`,
    method: 'post',
    params: data,
  });
}

// Jenkins流水线
export function getJenkinsPipeLine(data: any, hide: any): AxiosPromise<any> {
  return request({
    url: `${cicd}/grant/auth/get/jenkins/pipeline`,
    method: 'post',
    data,
    headers: {
      hide,
    },
  });
}
export function updateJenkinsPipeLine(data: any): AxiosPromise<any> {
  return request({
    url: `${cicd}/grant/auth/update/jenkins/pipeline`,
    method: 'post',
    data,
  });
}
export function insertJenkinsPipeLine(data: any): AxiosPromise<any> {
  return request({
    url: `${cicd}/grant/auth/insert/jenkins/pipeline`,
    method: 'post',
    data,
  });
}
export function delJenkinsPipeLine(id: any, data: any): AxiosPromise<any> {
  return request({
    url: `${cicd}/grant/auth/delete/jenkins/pipeline`,
    method: 'post',
    params: { id },
    data,
  });
}

// 开始构建
export function startBuild(params: any, data: any): AxiosPromise<any> {
  return request({
    url: `${cicd}/grant/auth/pipeline/start`,
    method: 'post',
    params,
    data,
    headers: {
      hide: true,
    },
  });
}
// 停止构建
export function stopBuild(params: any, data: any): AxiosPromise<any> {
  return request({
    url: `${cicd}/grant/auth/pipeline/stop`,
    method: 'get',
    params,
    data,
    headers: {
      hide: true,
    },
  });
}
// 手动获取构建结构数据

export function getBuildData(): AxiosPromise<any> {
  return request({
    url: `${cicd}/dailybuild/dailybuilds/refresh`,
    method: 'get',
  });
}

export function buildDownloadTar(params: any, data: any): AxiosPromise<any> {
  return request({
    url: `${cicd}/export/download/tar`,
    method: 'POST',
    params,
    data,
    responseType: 'blob',
  });
}
export function buildDownloadLog(params: any, data: any): AxiosPromise<any> {
  return request({
    url: `${cicd}/export/download/log`,
    method: 'POST',
    params,
    data,
    responseType: 'blob',
  });
}

// 组织、仓库、分支 获取接口
export function getBuildSelect(data: any): AxiosPromise<any> {
  return request({
    url: `${cicd}/select/summary/project/repo`,
    method: 'post',
    data: data,
  });
}
