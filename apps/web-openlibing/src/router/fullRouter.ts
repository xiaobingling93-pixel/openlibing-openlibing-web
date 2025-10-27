const LoginPermission = () => import('../views/LoginPermission/LoginPermission.vue');

const router = [
  {
    path: '/guest',
    name: 'guest',
    component: LoginPermission,
    meta: {
      hideInTab: true
    }
  },
];

export default router;
