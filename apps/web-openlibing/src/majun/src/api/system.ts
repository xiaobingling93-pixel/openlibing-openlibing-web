/**
 * 系统配置
 */
import { type AxiosPromise } from 'axios';
import request from './interceptor';
import { basicFramework } from './apiConfig';
// 社区管理
export function addDomain(data: any): AxiosPromise<any> {
  const method: any = 'post';
  return request({
    url: `${basicFramework}/project-domain/save`,
    method,
    data,
  });
}

export function getDomain(data: any) {
  return request({
    url: `${basicFramework}/project-domain/query`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}
export function getDomainBackstage(data: any) {
  return request({
    url: `${basicFramework}/project-domain/query-backstage`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}
export function updateDomain(datas: any): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/project-domain/modify`,
    method: 'post',
    data: datas,
  });
}
export function deleteDomain(id: string, data: any): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/project-domain/del/${id}`,
    method: 'POST',
    data,
  });
}

export function getDmnAndCmt(type: string): AxiosPromise<any> {
  return request({
    url: `${basicFramework}/project-domain/get?type=${type}`,
    method: 'get',
  });
}

export function getRepoList(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/repo/approval/get/repo`,
    method: 'post',
    data,
  });
}

// 仓库录入，领域、社区获取
export function communityAndDomain() {
  return request({
    url: `/ci-backend/ci-portal/repo/approval/get/communityAndDomain`,
    method: 'get',
  });
}
export function getBasicSelect(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/select/summary/project/repo`,
    method: 'post',
    data: data,
  });
}
export function updateRepo(data: any) {
  return request({
    url: `/ci-backend/ci-portal/repo/approval/update/repo`,
    method: 'post',
    data,
  });
}
export function deleteRepo(param: any) {
  return request({
    url: `/ci-backend/ci-portal/repo/approval/delete/repo`,
    method: 'post',
    params: { ...param },
  });
}

export function getRepoInfo(params: string) {
  return request({
    url: `/ci-backend/ci-portal/repo/approval/get/repo/editor`,
    method: 'get',
    params,
  });
}
export function getCommunityAndDomain() {
  return request({
    url: `${basicFramework}/repo/approval/get/communityAndDomain`,
    method: 'get',
  });
}
