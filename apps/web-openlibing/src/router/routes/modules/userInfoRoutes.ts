import type { RouteRecordRaw } from 'vue-router';

import { h } from 'vue';

import accountBind from '@/assets/images/management/accountBind.png';
import accountSecurity from '@/assets/images/management/accountSecurity.png';
import roleManagement from '@/assets/images/management/roleManagement.png';
import userInfo from '@/assets/images/management/userInfo.png';
import userManagement from '@/assets/images/management/userManagement.png';

const AccountBind = () => import('@/views/UserInfo/AccountBind.vue');
const AccountSecurity = () => import('@/views/UserInfo/AccountSecurity.vue');
const PersonalInfo = () => import('@/views/UserInfo/PersonalInfo.vue');
const EmailControl = () => import('@/views/UserInfo/EmailControl.vue');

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
        name: 'accountBind',
        path: '/apps/userInfo/accountBind',
        component: AccountBind,
        meta: {
          icon: getIcon(accountBind),
          title: '账号绑定',
        },
      },
      {
        name: 'accountSecurity',
        path: '/apps/userInfo/accountSecurity',
        component: AccountSecurity,
        meta: {
          icon: getIcon(accountSecurity),
          title: '账号安全',
        },
      },
      {
        name: 'personalInfo',
        path: '/apps/userInfo/personalInfo',
        component: PersonalInfo,
        meta: {
          icon: getIcon(roleManagement),
          title: '账号角色',
        },
      },
      {
        name: 'email',
        path: '/apps/userInfo/email',
        component: EmailControl,
        meta: {
          icon: getIcon(userInfo),
          title: '账号信息',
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
