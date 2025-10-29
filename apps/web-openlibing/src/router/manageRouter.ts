import type { RouteRecordRaw } from 'vue-router';

const Product = () => import('@/views/Product/index.vue');
const UserManagement = () => import('@/views/authorityManagement/user.vue');
const RoleManagement = () => import('@/views/authorityManagement/role.vue');
const MenuManagement = () => import('@/views/authorityManagement/menu.vue');
const MachineInterface = () => import('@/views/machineManagement/machineInterface.vue')
const MachineAccount = () => import('@/views/machineManagement/account/machineAccount.vue')
const MachineLog = () => import('@/views/machineManagement/machineLog.vue')
const BusinessLog = () => import('@/views/manageCenter/log/operationLog.vue')
const SecurityLog = () => import('@/views/manageCenter/log/operationLog.vue')
const Pv = () => import('@/views/manageCenter/Pv/Pv.vue');
const AllEvaluation = () => import('@/views/Feedback/AllEvaluation.vue');
const AllFeedback = () => import('@/views/Feedback/AllFeedback.vue');
const BulletinBoard = () => import('@/views/manageCenter/BulletinBoard/index.vue');
const ManageCenter = () => import('#/views/manageCenter/index.vue');
const UserDashboard = () => import('#/views/manageCenter/UserDashboard/index.vue');

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: -1,
      title: '管理中心',
      hideInMenu: true,
    },
    component: ManageCenter,
    name: 'manageCenter',
    path: '/manageCenter',
    redirect: '/manageCenter/roleManagement',
    children: [
      {
        meta: {
          title: '产业管理',
        },
        name: 'productManager',
        path: '/productManager',
        children: [
          {
            name: 'product',
            path: '/manageCenter/product',
            component: Product,
            meta: {
              title: '产业管理',
            },
          },
        ],
      },
      {
        meta: {
          title: '产业管理',
        },
        name: 'permissionManager',
        path: '/permissionManager',
        children: [
          {
            name: 'userManagement',
            path: '/manageCenter/userManagement',
            component: UserManagement,
            meta: {
              title: '用户管理',
            },
          },
          {
            name: 'roleManagement',
            path: '/manageCenter/roleManagement',
            component: RoleManagement,
            meta: {
              title: '角色管理',
            },
          },
          {
            name: 'menuManagement',
            path: '/manageCenter/menuManagement',
            component: MenuManagement,
            meta: {
              title: '菜单管理',
            },
          },
        ],
      },
      {
        meta: {
          title: '机机管理',
        },
        name: 'interfaceManager',
        path: '/interfaceManager',
        children: [
          {
            name: 'machineInterface',
            path: '/manageCenter/machineInterface',
            component: MachineInterface,
            meta: {
              title: '机机接口管理',
            },
          },
          {
            name: 'machineAccount',
            path: '/manageCenter/machineAccount',
            component: MachineAccount,
            meta: {
              title: '机机账号管理',
            },
          },
          {
            name: 'machineLog',
            path: '/manageCenter/machineLog',
            component: MachineLog,
            meta: {
              title: '调用日志',
            },
          },
        ],
      },
      {
        meta: {
          title: '日志管理',
        },
        name: 'logManager',
        path: '/logManager',
        children: [
          {
            name: 'businessLog',
            path: '/manageCenter/businessLog',
            component: BusinessLog,
            meta: {
              title: '业务日志',
            },
          },
          {
            name: 'securityLog',
            path: '/manageCenter/securityLog',
            component: SecurityLog,
            meta: {
              title: '安全日志',
            },
          },
        ],
      },
      {
        meta: {
          title: '运维看板',
        },
        name: 'operationManager',
        path: '/operationManager',
        children: [
          {
            name: 'pv',
            path: '/manageCenter/pv',
            component: Pv,
            meta: {
              title: '运维看板',
            },
          },
          {
            name: 'allFeedback',
            path: '/manageCenter/allFeedback',
            component: AllFeedback,
            meta: {
              title: '反馈管理',
            },
          },
          {
            name: 'allEvaluation',
            path: '/manageCenter/allEvaluation',
            component: AllEvaluation,
            meta: {
              title: '评价管理',
            },
          },
          {
            name: 'bulletinBoard',
            path: '/manageCenter/bulletinBoard',
            component: BulletinBoard,
            meta: {
              title: '信息公告栏',
            },
          },
          {
            path: 'userDashboard',
            name: 'userDashboard',
            component: UserDashboard,
            meta: {
              title: '用户看板',
            },
          },
        ],
      },
    ],
  },
];

export default routes;
