import type { RouteRecordRaw } from 'vue-router';

import { h } from 'vue';

import accountBind from '@/assets/images/management/accountBind.png';
import userManagement from '@/assets/images/management/userManagement.png';

const AccountSetting = () => import('@/views/UserInfo/AccountSetting.vue');

const getIcon = (imgSrc: string) => {
  return h('img', { src: imgSrc });
};

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: getIcon(userManagement),
      title: '个人中心',
      hideInMenu: true,
    },
    name: 'userInfo',
    path: '/apps/userInfo',
    children: [
      {
        name: 'accountSetting',
        path: '/apps/userInfo/accountSetting',
        component: AccountSetting,
        meta: {
          icon: getIcon(accountBind),
          title: '账号设置',
        },
      },
    ],
  },
  {
    path: '/userInfo/:pathMatch(.*)*',
    redirect: (to) => {
      const suffix = to.params.pathMatch ? to.params.pathMatch : '';
      return `/apps/userInfo/${suffix}`;
    },
  },
];

export default routes;
