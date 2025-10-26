import type { RouteRecordRaw } from 'vue-router';

import { preferences } from '@vben/preferences';

import { $t } from '#/locales';
import { LOGIN_PATH } from "@vben/constants";

/** 无权限路由 policy login */
// TODO

const Policy = () => import('@/views/Policy/index.vue');
const Login = () => import('@/views/Login.vue');
const BaseApp = () => import('@/views/BaseApp.vue');
const BasicLayout = () => import('#/layouts/basic.vue');
const AuthPageLayout = () => import('#/layouts/auth.vue');
/** 全局404页面 */
const fallbackNotFoundRoute: RouteRecordRaw = {
  component: () => import('#/views/_core/fallback/not-found.vue'),
  meta: {
    hideInBreadcrumb: true,
    hideInMenu: true,
    hideInTab: true,
    title: '404',
  },
  name: 'FallbackNotFound',
  path: '/:path(.*)*',
};

/** 基本路由，这些路由是必须存在的 */
const coreRoutes: RouteRecordRaw[] = [
  /**
   * 根路由
   * 使用基础布局，作为所有页面的父级容器，子级就不必配置BasicLayout。
   * 此路由必须存在，且不应修改
   */
  {
    component: BasicLayout,
    meta: {
      hideInBreadcrumb: true,
      title: 'login',
      noBasicLayout: true,
    },
    name: 'login',
    path: '/',
    // redirect: preferences.app.defaultHomePath,
    // redirect: '/apps/project',
    children: [],
  },
  {
    component: Policy,
    meta: {
      hideInBreadcrumb: true,
      title: 'policy',
    },
    name: 'Policy',
    path: '/policy',
    children: [],
  },
  {
    component: AuthPageLayout,
    meta: {
      hideInTab: true,
      title: 'Authentication',
    },
    name: 'Authentication',
    path: '/auth',
    redirect: LOGIN_PATH,
    children: [
      {
        name: 'LoginBack',
        path: 'login',
        redirect: '/',
        component: Login,
        children: [],
        meta: {
          title: $t('page.auth.login'),
        },
      },
    ],
  },
  // {
  //   component: AuthPageLayout,
  //   meta: {
  //     hideInTab: true,
  //     title: 'Authentication',
  //   },
  //   name: 'AuthenticationOpen',
  //   path: '/login',
  //   children: [
  //     {
  //       name: 'login',
  //       path: '',
  //       component: Login,
  //       meta: {
  //         title: $t('page.auth.login'),
  //       },
  //     },
  //   ],
  // },
];

export { coreRoutes, fallbackNotFoundRoute };
