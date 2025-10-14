import { ElMessage } from 'element-plus';
import { apiClientInstant } from '@/api/api.ts';
import {
  SENS_RULES_BY_ID,
  SENS_RULES_BY_PROJECT,
  SENS_RULES_CONFIG,
  SENS_RULES_MOD,
  SENS_RULES_MOD_SET,
  SENS_RULES_TYPE,
  SENS_SETTINGS_BY_ID,
} from '@/api/url.ts';

export const BACKEND_PREFIX = '/ci-backend';

// el: HTMLElement,
// callback: Function,
// step: number = 50
export function loadMore(el, callback, step) {
  const stepVal = step || 50;
  // scrollTop就是触发滚轮事件时滚轮的高度
  let scrollTop = el.scrollTop;
  // 变量windowHeight是可视区的高度
  let clientHeight = el.clientHeight;
  // 变量scrollHeight是滚动条的总高度
  let scrollHeight = el.scrollHeight;
  // 判断滚动条是否到底部
  if (scrollTop + clientHeight > scrollHeight - stepVal) {
    // 加载数据
    callback && callback();
  }
}

export async function getSensitiveTypes () {
  const { code, data: result, message } = await apiClientInstant.get(
    SENS_RULES_TYPE,
    {},
    { disabledLoading: true }
  );
  if (code === 200 && result) {
    return result;
  } else {
    ElMessage.error(message);
  }
}

export async function getSensitiveConfigs () {
  const { code, data: result, message } = await apiClientInstant.get(
    SENS_RULES_CONFIG,
    {},
    { disabledLoading: true }
  );
  if (code === 200 && result) {
    return result;
  } else {
    ElMessage.error(message);
  }
}

export function addOrUpdateSensitive (url, data) {
  return apiClientInstant.post(
    SENS_RULES_MOD(url),
    { data },
    {}
  );
}

export function communityAndDomain() {
  return apiClientInstant.get(
    `${BACKEND_PREFIX}/ci-portal/repo/approval/get/communityAndDomain`,
    {},
    { canCancel: true }
  );
}

export function getSensitiveConfigById (data) {
  return apiClientInstant.post(
    SENS_SETTINGS_BY_ID,
    { data },
    {}
  );
}

export function getSensitiveSetByProjectName (data) {
  return apiClientInstant.post(
    SENS_RULES_BY_PROJECT,
    { data, params: data },
    {}
  );
}

export function getSensitiveSetsById (data) {
  return apiClientInstant.post(
    SENS_RULES_BY_ID,
    { data },
    {}
  );
}

export function addOrUpdateSensitiveRuleSet (data, option) {
  const url = option === 'edit' ? 'update' : 'add';
  return apiClientInstant.post(
    SENS_RULES_MOD_SET(url),
    { data },
    {}
  );
}
