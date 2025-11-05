import request from './interceptor';
export function getCommunity() {
  return request({
    url: `/ci-backend/ci-portal/community-engineering/capability/improvement/status/queryInfo`,
    method: 'get',
  });
}
export function updateCommunity(data: any) {
  return request({
    url: `/ci-backend/ci-portal/community-engineering/capability/improvement/status/saveInfo`,
    method: 'post',
    data,
  });
}
