import type { Router } from 'vue-router';

import { LOGIN_PATH } from '@vben/constants';
import { preferences } from '@vben/preferences';
import { useAccessStore, useUserStore } from '@vben/stores';
import { startProgress, stopProgress } from '@vben/utils';

import { useAppStore } from '@/stores/app';
import { checkScaWithQuery } from '@/utils/common';
import { ElMessageBox } from 'element-plus';

import { accessRoutes, coreRouteNames } from '#/router/routes';
import { useAuthStore } from '#/store';

import { generateAccess } from './access';

/**
 * 通用守卫配置
 * @param router
 */
function setupCommonGuard(router: Router) {
  // 记录已经加载的页面
  const loadedPaths = new Set<string>();

  router.beforeEach((to) => {
    to.meta.loaded = loadedPaths.has(to.path);

    // 页面加载进度条
    if (!to.meta.loaded && preferences.transition.progress) {
      startProgress();
    }
    return true;
  });

  router.afterEach((to) => {
    // 记录页面是否加载,如果已经加载，后续的页面切换动画等效果不在重复执行

    loadedPaths.add(to.path);

    // 关闭页面加载进度条
    if (preferences.transition.progress) {
      stopProgress();
    }
  });
}

/**
 * 权限访问守卫配置
 * @param router
 */
function setupAccessGuard(router: Router) {
  router.beforeEach(async (to, from) => {
    const accessStore = useAccessStore();
    const userStore = useUserStore();
    const authStore = useAuthStore();

    // 基本路由，这些路由不需要进入权限拦截
    if (coreRouteNames.includes(to.name as string)) {
      if (to.path === LOGIN_PATH && accessStore.accessToken) {
        return decodeURIComponent(
          (to.query?.redirect as string) ||
            userStore.userInfo?.homePath ||
            preferences.app.defaultHomePath,
        );
      }
      return true;
    }

    // // accessToken 检查
    // if (!accessStore.accessToken) {
    //   // 明确声明忽略权限访问权限，则可以访问
    //   if (to.meta.ignoreAccess) {
    //     return true;
    //   }
    //
    //   // 没有访问权限，跳转登录页面
    //   if (to.fullPath !== LOGIN_PATH) {
    //     return {
    //       path: LOGIN_PATH,
    //       // 如不需要，直接删除 query
    //       query:
    //         to.fullPath === preferences.app.defaultHomePath
    //           ? {}
    //           : { redirect: encodeURIComponent(to.fullPath) },
    //       // 携带当前跳转的页面，登录后重新跳转该页面
    //       replace: true,
    //     };
    //   }
    //   return to;
    // }

    // 是否已经生成过动态路由
    if (accessStore.isAccessChecked) {
      return true;
    }

    // 生成路由表
    // 当前登录用户拥有的角色标识列表
    const userInfo = userStore.userInfo || {
      id: 0,
      realName: 'Vben',
      roles: ['super'],
      username: 'vben',
    };
    const userRoles = userInfo.roles ?? [];

    // 生成菜单和路由
    const { accessibleMenus, accessibleRoutes } = await generateAccess({
      roles: userRoles,
      router,
      // 则会在菜单中显示，但是访问会被重定向到403
      routes: accessRoutes,
    });

    // 保存菜单信息和路由信息
    accessStore.setAccessMenus(accessibleMenus);
    accessStore.setAccessRoutes(accessibleRoutes);
    accessStore.setIsAccessChecked(true);
    const redirectPath = (from.query.redirect ??
      (to.path === preferences.app.defaultHomePath
        ? userInfo.homePath || preferences.app.defaultHomePath
        : to.fullPath)) as string;

    return {
      ...router.resolve(decodeURIComponent(redirectPath)),
      replace: true,
    };
  });
}

function setOpenlibingRouterGuard(router: Router) {
  const whiteList = new Set([
    '404',
    'about',
    'login',
    'noAppsPermission',
    'noManagementPermission',
    'policy',
  ]); // 白名单

  router.beforeEach(async (to, from, next) => {
    const app = useAppStore();
    const user: any = app.user;
    const permissions = user.permissions || [];
    const projectInfo: any = app.projectInfo;
    const projectName = projectInfo.projectName || '';
    app.setPreRoute(from);

    if (whiteList.has(<string>to.name)) {
      return next();
    }
    // 三大门禁页面依据“是否为接入新页面的projectId”切换到新页面
    // 这三个旧页面路由meta中均没有auth配置，可在此做if短路
    // projectId和Set若没有初始化，则跳过此逻辑防止误跳转，在Apps.vue中有监听它们初始化后的逻辑
    if (projectInfo?.projectId && app.newMenuProjectIdSet) {
      if (app.newMenuProjectIdSet.has(projectInfo?.projectId)) {
        // 切到新的
        if (to.name === 'versionCheck' || to.name === 'entryCheck') {
          return next(`/apps/${to.name}New`);
        }
        if (to.name === 'communityList' && !checkScaWithQuery(to)) {
          return next('/apps/sca');
        }
      } else {
        // 切到旧的
        if (to.meta?.title === '门禁检查' && to.name !== 'entryCheck') {
          return next('/apps/entryCheck');
        }
        if (to.meta?.title === '版本级检查' && to.name !== 'versionCheck') {
          return next('/apps/versionCheck');
        }
        if (to.meta?.title === '开源合规' && to.name !== 'communityList') {
          return next('/apps/communityList');
        }
      }
    }
    if (!to.meta || !to.meta.auth) {
      next();
    } else {
      if (
        to.meta.isPublishPlatform &&
        projectName &&
        projectName === 'openEuler'
      ) {
        next('/apps/openeulerPublishReview');
      } else if (
        to.meta.isOpeneulerPublishPlatform &&
        projectName &&
        projectName !== 'openEuler'
      ) {
        next('/apps/publishReview');
      } else if (
        to.meta &&
        to.meta.auth &&
        (permissions.length === 0 || permissions.includes(to.meta.auth))
      ) {
        next();
      } else {
        next(
          to.path.includes('manageCenter')
            ? '/noPermission'
            : '/apps/noPermission',
        );
      }
    }
  });
}

/** 用于只授权三方，但不是openlibing账号的情况，会提示跳转登录 */
function setGlobalRouterGuard(router: Router) {
  router.beforeEach(async (to, from, next) => {
    const app = useAppStore();

    if (app.simpleAuth && to.name === 'login') {
      try {
        ElMessageBox.close();

        localStorage.removeItem('simpleAuth');
        localStorage.removeItem('openlibing_route_entry_cache');

        await ElMessageBox.confirm('无权限操作，请登录后再试。', '提示', {
          confirmButtonText: '去登录',
          cancelButtonText: '取消',
        });

        app.simpleAuth = false;

        next();
      } catch {
        next(false);
      }
    } else {
      next();
    }
  });
}

/**
 * 项目守卫配置
 * @param router
 */
function createRouterGuard(router: Router) {
  /** 只授权登录的路由控制跳转 */
  setGlobalRouterGuard(router);
  /** 通用 */
  setupCommonGuard(router);
  /** 权限访问 */
  setupAccessGuard(router);

  setOpenlibingRouterGuard(router);
}

export { createRouterGuard };
