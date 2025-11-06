import type { RouteLocationNormalized } from 'vue-router';

// 非ubmc的role列表过滤掉“项目审批人员”
export function getRoleListApproverRemoved(
  roleList: Record<string, unknown>[],
) {
  return roleList?.filter((item) => item.role !== 'project_approver');
}

// 路由path sca新旧切换相关判断
export function checkScaWithQuery(resolvedRoute: RouteLocationNormalized) {
  if (resolvedRoute.name !== 'communityList') {
    return false;
  }
  const resQuery = resolvedRoute.query || {};
  return !!(resQuery.scanId && !resQuery.projectId && !resQuery.projectName);
}
