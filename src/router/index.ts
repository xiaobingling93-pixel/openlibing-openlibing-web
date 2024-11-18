import { createRouter, createWebHistory } from 'vue-router';
import { useAppStore } from '@/stores/app';

const Content = () => import('../views/Content.vue');
const Login = () => import('../views/Login.vue');
const About = () => import('../views/AboutView.vue');
const Container = () => import('../views/Container.vue');
const Home = () => import('../views/Home.vue');
const Apps = () => import('../views/Apps/Apps.vue');
const VersionCheck = () => import('../views/VersionCheck/VersionCheck.vue');
// const EntryCheck = () => import('../views/EntryCheck/EntryCheck.vue');
const EntryCheck = () => import('@/majun/src/views/incrementCheck/IncrementCheck.vue');
const Community = () => import('@/sca/src/views/PRComponentAnalysis/components/openSourceCompliance/openSourceDetail.vue');
const CommunityList = () => import('@/sca/src/views/softInformation/compents/binaryList.vue');
const ManageCenter = () => import('../views/manageCenter/index.vue');
const ProductLine = () => import('../views/ProductLine/index.vue');
const Product = () => import('../views/Product/index.vue');
const Repos = () => import('../views/Repos/index.vue');
const Project = () => import('../views/Project/index.vue');
const UserManagement = () => import('../views/authorityManagement/user.vue');
const RoleManagement = () => import('../views/authorityManagement/role.vue');
const MenuManagement = () => import('../views/authorityManagement/menu.vue');
const UserSideManagement = () => import('../views/authorityManagement/userSideManagement.vue');

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            component: Content,
            children: [
                {
                    path: '',
                    name: 'login',
                    component: Login,
                },
                {
                    path: '',
                    name: 'container',
                    component: Container,
                    children: [
                        {
                            path: 'home',
                            name: 'home',
                            component: Home,
                        },
                        {
                            path: 'apps',
                            name: 'apps',
                            component: Apps,
                            children: [
                                {
                                    path: 'versionCheck',
                                    name: 'versionCheck',
                                    component: VersionCheck,
                                },
                                {
                                    path: 'entryCheck',
                                    name: 'entryCheck',
                                    component: EntryCheck,
                                },
                                {
                                    path: 'community',
                                    name: 'community',
                                    component: Community,
                                },
                                {
                                    path: 'communityList',
                                    name: 'communityList',
                                    component: CommunityList,
                                },
                                {
                                    path: 'repos',
                                    name: 'repos',
                                    component: Repos,
                                },
                                {
                                    path: 'project',
                                    name: 'project',
                                    component: Project,
                                    meta: {
                                      auth: 'project_manage'
                                    },
                                },
                            ]
                        },
                        {
                            path: 'manageCenter',
                            name: 'manageCenter',
                            component: ManageCenter,
                            redirect: '/manageCenter/productLine',
                            meta: {
                              auth: 'manage_config',
                            },
                            children: [
                                {
                                    path: 'productLine',
                                    name: 'productLine',
                                    component: ProductLine,
                                    meta: {
                                      auth: 'productLine_manage',
                                    },
                                },
                                {
                                    path: 'product',
                                    name: 'product',
                                    component: Product,
                                    meta: {
                                      auth: 'product_manage',
                                    },
                                },
                                {
                                    path: 'userManagement',
                                    name: 'userManagement',
                                    component: UserManagement,
                                    meta: {
                                      auth: 'user_manage',
                                    },
                                },
                                {
                                    path: 'roleManagement',
                                    name: 'roleManagement',
                                    component: RoleManagement,
                                    meta: {
                                      auth: 'role_manage',
                                    },
                                },
                                {
                                    path: 'menuManagement',
                                    name: 'menuManagement',
                                    component: MenuManagement,
                                    meta: {
                                      auth: 'menu_manage',
                                    },
                                },
                            ]
                        },
                        {
                          path: 'userSideManagement',
                          name: 'userSideManagement',
                          component: UserSideManagement,
                          meta: {
                            auth: 'project_user_manage',
                          },
                      },
                    ],
                },
                {
                    path: '/about',
                    name: 'about',
                    component: About,
                },
            ]
        }
    ],
} as any);

const whiteList = ['login', '404', 'about'] // 白名单
router.beforeEach(async (to, from, next) => {
  const app = useAppStore();
  const user: any = app.user;
  const permissions = user.permissions || [];
  if (whiteList.includes(to.name)) {
    next();
  } else {
    if (!to.meta || !to.meta.auth) {
      next();
    } else {
      if (to.meta && to.meta.auth &&
        permissions.includes(to.meta.auth)
      ) {
        next();
      } else {
        next('/apps/versionCheck');
      }
    }
  }
})

export default router;
