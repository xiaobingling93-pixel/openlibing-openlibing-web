import request from './interceptor';
import { type AxiosPromise } from 'axios';
// 镜像列表
export function getImageData(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/swr/list/namespaces`,
    method: 'post',
    data,
  });
}
export function deleteImage(params: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/swr/delete/repo`,
    method: 'delete',
    params,
  });
}
// 社区下拉选项
export function getCommunityList(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/swr/list/namespace`,
    method: 'post',
    data,
  });
}
export function getImageDetail(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/swr/show/repository`,
    method: 'post',
    data,
  });
}
// 镜像版本
export function getImageVersion(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/swr/list/repository/tag`,
    method: 'post',
    data,
  });
}
export function deleteImageVersion(params: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/swr/delete/tag`,
    method: 'delete',
    params,
  });
}
// 组织管理
export function deleteOrganization(params: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/swr/delete/namespace`,
    method: 'delete',
    params,
  });
}
export function getOrganization(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/swr/list/namespace`,
    method: 'post',
    data,
  });
}
export function addOrganization(data: any): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/swr/create/namespace`,
    method: 'post',
    data,
  });
}

export function getLoginKey(data: any = {}): AxiosPromise<any> {
  return request({
    url: `/ci-backend/ci-portal/v2/swr/create/secret`,
    method: 'post',
    data,
  });
}
