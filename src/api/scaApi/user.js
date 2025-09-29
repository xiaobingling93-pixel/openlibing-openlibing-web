import ApiClient from '@/api/ApiClient';

const apiClient = new ApiClient();

export function gettoken(a, s) {
  return apiClient.get('v1/italm/centerservice/token', a, s);
}

export function getUser(a, s) {
  return apiClient.get('v3/v1/italm/gatewayservice/sso/user', a, s);
}
