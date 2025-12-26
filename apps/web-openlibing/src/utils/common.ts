import { v4 } from 'uuid';
import type { RouteLocationNormalized } from 'vue-router';
import { h } from 'vue';

export const MEMBER_TYPE_OPTIONS: Readonly<Array<{label: string, prop: string}>> = [
  { label: '绑定的邮箱', prop: 'email' },
  { label: 'uniport账号', prop: 'uniportal' },
  { label: '码云账号标识', prop: 'gitee' },
  { label: 'gitCode账号标识', prop: 'gitcode' },
  { label: 'openUBMC账号标识', prop: 'openUBMC' },
];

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

// 门禁/版本检查详情申请屏蔽+转审弹窗中获取审核人列表的处理
export function mapCommitterList(committerList: Record<string, unknown>[]) {
  const resList = committerList.map((v) => {
    let displayName: string;
    let disableTooltip: string;
    switch (v.unboundPlatform) {
      case 'openLiBing': {
        displayName = v.giteeName || v.gitcodeName;
        disableTooltip = '该用户未在openLiBing注册';
        break;
      }
      case 'gitee': {
        displayName = v.userName;
        disableTooltip = '该用户未绑定gitee账号';
        break;
      }
      case 'gitcode': {
        displayName = v.userName;
        disableTooltip = '该用户未绑定gitcode账号';
        break;
      }
      default: {
        displayName = v.userName;
        disableTooltip = '';
        break;
      }
    }

    return {
      ...v,
      displayName,
      disableTooltip,
      key: v.userId || `unbound_${v4()}`
    }
  });
  resList.sort((a, b) => !b.unboundPlatform ? 1 : -1);
  return resList;
}

export function getIcon(imgSrc: string){
  return h('img', { src: imgSrc });
}
