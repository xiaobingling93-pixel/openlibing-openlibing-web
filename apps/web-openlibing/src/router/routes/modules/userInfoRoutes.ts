import type { RouteRecordRaw } from 'vue-router';

const AccountBind = () => import('@/views/UserInfo/AccountBind.vue');
const AccountSecurity = () => import('@/views/UserInfo/AccountSecurity.vue');
const PersonalInfo = () => import('@/views/UserInfo/PersonalInfo.vue');
const EmailControl = () => import('@/views/UserInfo/EmailControl.vue');

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: -1,
      title: '个人中心',
    },
    name: 'userInfo',
    path: '/userInfo',
    children: [
      {
        name: 'accountBind',
        path: '/userInfo/accountBind',
        component: AccountBind,
        meta: {
          icon: 'lucide:area-chart',
          title: '账号绑定',
        },
      },
      {
        name: 'accountSecurity',
        path: '/userInfo/accountSecurity',
        component: AccountSecurity,
        meta: {
          icon: 'lucide:area-chart',
          title: '账号安全',
        },
      },
      {
        name: 'personalInfo',
        path: '/userInfo/personalInfo',
        component: PersonalInfo,
        meta: {
          icon: 'lucide:area-chart',
          title: '账号角色',
        },
      },
      {
        name: 'email',
        path: '/userInfo/email',
        component: EmailControl,
        meta: {
          icon: 'lucide:area-chart',
          title: '账号信息',
        },
      },
    ],
  },
];

export default routes;
