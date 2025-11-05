import request from './interceptor';
import { basicFramework } from './apiConfig';
// 用户指南
// 上传图片
export function uploadImg(data: FormData) {
  return request({
    url: `${basicFramework}/excel/summary/upload/images`,
    method: 'post',
    transformRequest: [
      (data) => {
        return data;
      },
    ],
    data,
  });
}

// 创建文件
export function addFile(data: any) {
  return request({
    url: `${basicFramework}/releaseNotes/add/guide/file`,
    method: 'post',
    data,
  });
}

// 删除文件
export function deleteFile(data: any) {
  return request({
    url: `${basicFramework}/releaseNotes/del/file`,
    method: 'post',
    data,
  });
}

// 修改文件
export function updateFile(data: any) {
  return request({
    url: `${basicFramework}/releaseNotes/update/guide/file`,
    method: 'post',
    data,
  });
}

// 查询文件
export function getFile(data: any) {
  return request({
    url: `${basicFramework}/releaseNotes/query/recycling/file`,
    method: 'post',
    data,
  });
}

// 查询文件树
export function getFileTree(data: any) {
  return request({
    url: `${basicFramework}/releaseNotes/query/guide/file`,
    method: 'post',
    data,
  });
}
// 添加浏览记录
export function addFileHistory(data: any) {
  return request({
    url: `${basicFramework}/releaseNotes/browsing/history`,
    method: 'post',
    data,
  });
}
// 最近浏览
export function getRecent(data: any) {
  return request({
    url: `${basicFramework}/releaseNotes/query/browsing/history`,
    method: 'get',
    params: data,
  });
}
// 恢复文件
export function recoverFile(data: any) {
  return request({
    url: `${basicFramework}/releaseNotes/restore/file`,
    method: 'post',
    data,
  });
}

// 排序
export function setNumber(data: any) {
  return request({
    url: `${basicFramework}/releaseNotes/serial/number`,
    method: 'post',
    data,
  });
}
