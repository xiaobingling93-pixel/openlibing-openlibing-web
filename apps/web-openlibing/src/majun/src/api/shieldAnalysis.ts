import request from './interceptor';
import { board } from './apiConfig';
// 组织、仓库、分支 获取接口
export function getSelect(data: any) {
  return request({
    url: `${board}/select/summary/project/repo`,
    method: 'post',
    data: data,
  });
}
// 屏蔽统计
export function getRuleCount(data: any) {
  return request({
    url: `${board}/shield/getTopFifteen`,
    method: 'post',
    data,
  });
}

export function getShieldTypeCount(data: any) {
  return request({
    url: `${board}/shield/shieldTypeMap`,
    method: 'post',
    data,
  });
}

export function getShieldDetail(data: any) {
  return request({
    url: `${board}/shield/shieldDetail`,
    method: 'post',
    data,
  });
}

export function getPoisonSelect(data: any) {
  return request({
    url: `${board}/select/poison/project/repo`,
    method: 'post',
    data: data,
  });
}
// 屏蔽统计
export function getPoisonRuleCount(data: any) {
  return request({
    url: `${board}/shield/getPoisonTopFifteen`,
    method: 'post',
    data,
  });
}

export function getPoisonShieldTypeCount(data: any) {
  return request({
    url: `${board}/shield/poisonShieldTypeMap`,
    method: 'post',
    data,
  });
}

export function getPoisonShieldDetail(data: any) {
  return request({
    url: `${board}/shield/poisonShieldDetail`,
    method: 'post',
    data,
  });
}
