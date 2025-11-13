import type { RouteRecordRaw } from 'vue-router';

const JumpIntermediate = () => import('@/views/noticeBlank/index.vue');

const routes: RouteRecordRaw[] = [
  {
    path: '/jumpIntermediate',
    name: 'jumpIntermediate',
    component: JumpIntermediate,
    meta: {
      title: '风险提示',
      noKeepAlive: true,
    },
  },
];

export default routes;
