import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: -1,
      title: '构建',
    },
    name: 'Pipeline',
    path: '/apps',
    children: [
      {
        path: '/apps/pipeline',
        name: 'pipeline',
        component: () => import('@/views/pipeline/pipeline.vue'),
        meta: {
          title: '流水线',
          icon: 'lucide:area-chart',
          auth: 'pipeline',
        },
      },
    ],
  },
];

export default routes;
