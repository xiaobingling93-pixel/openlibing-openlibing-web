import config from '@/sca/src/api/api.config';
import request from '@/sca/src/utils/request';

export function gettoken() {
  return request({
    url: 'v1/italm/centerservice/token',
    method: 'get',
  });
}

export function getUser() {
  return request({
    url: 'v3/v1/italm/gatewayservice/sso/user',
    method: 'get',
  });
}

export function logcheck() {
  return request({
    url: config('analysis') + 'open/scan/login',
    method: 'get',
  });
}
