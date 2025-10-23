import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: -1,
      title: '项目',
    },
    name: 'Dashboard',
    path: '/dashboard',
    children: [
      {
        name: 'project',
        path: '/apps/project',
        component: () => import('@/views/Project/index.vue'),
        meta: {
          affixTab: true,
          icon: 'lucide:area-chart',
          title: '项目管理',
        },
      },
      {
        name: 'accountManage',
        path: '/apps/accountManage',
        component: () => import('@/views/AccountManage/index.vue'),
        meta: {
          icon: 'carbon:workspace',
          title: '账号纳管',
        },
      },
    ],
  },
];

export default routes;
