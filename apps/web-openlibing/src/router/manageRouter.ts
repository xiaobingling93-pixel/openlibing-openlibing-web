import type { RouteRecordRaw } from 'vue-router';

const Product = () => import('@/views/Product/index.vue');
const UserManagement = () => import('@/views/authorityManagement/user.vue');
const RoleManagement = () => import('@/views/authorityManagement/role.vue');
const MenuManagement = () => import('@/views/authorityManagement/menu.vue');
const SwaggerInterface = () =>
  import('@/views/authorityManagement/SwaggerInterface.vue');
const MachineInterface = () =>
  import('@/views/machineManagement/machineInterface.vue');
const MachineAccount = () =>
  import('@/views/machineManagement/account/machineAccount.vue');
const MachineLog = () => import('@/views/machineManagement/machineLog.vue');
const BusinessLog = () => import('@/views/manageCenter/log/operationLog.vue');
const SecurityLog = () => import('@/views/manageCenter/log/operationLog.vue');
const Pv = () => import('@/views/manageCenter/Pv/Pv.vue');
const AllEvaluation = () => import('@/views/Feedback/AllEvaluation.vue');
const AllFeedback = () => import('@/views/Feedback/AllFeedback.vue');
const BulletinBoard = () =>
  import('@/views/manageCenter/BulletinBoard/index.vue');
const ManageCenter = () => import('#/views/manageCenter/index.vue');
const UserDashboard = () =>
  import('#/views/manageCenter/UserDashboard/index.vue');
const OpenSourceProjectDashboard = () =>
  import('@/views/Ops/openSourceProject/openSourceProject.vue');

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: -1,
      title: '管理中心',
      hideInMenu: true,
      auth: 'manage_config',
    },
    component: ManageCenter,
    name: 'manageCenter',
    path: '/manageCenter',
    redirect: '/manageCenter/roleManagement',
    children: [
      {
        meta: {
          title: '组织管理',
        },
        name: 'productManager',
        path: '/productManager',
        children: [
          {
            name: 'product',
            path: '/manageCenter/product',
            component: Product,
            meta: {
              title: '组织管理',
              auth: 'product_manage',
            },
          },
        ],
      },
      {
        meta: {
          title: '权限管理',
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
              auth: 'user_manage',
            },
          },
          {
            name: 'roleManagement',
            path: '/manageCenter/roleManagement',
            component: RoleManagement,
            meta: {
              title: '角色管理',
              auth: 'role_manage',
            },
          },
          {
            name: 'menuManagement',
            path: '/manageCenter/menuManagement',
            component: MenuManagement,
            meta: {
              title: '菜单管理',
              auth: 'menu_manage',
            },
          },
          {
            name: 'swaggerInterface',
            path: '/manageCenter/swaggerInterface',
            component: SwaggerInterface,
            meta: {
              title: 'swagger接口',
              auth: 'menu_manage',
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
              auth: 'interface_manager',
            },
          },
          {
            name: 'machineAccount',
            path: '/manageCenter/machineAccount',
            component: MachineAccount,
            meta: {
              title: '机机账号管理',
              auth: 'account_manager',
            },
          },
          {
            name: 'machineLog',
            path: '/manageCenter/machineLog',
            component: MachineLog,
            meta: {
              title: '调用日志',
              auth: 'log_manager',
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
              auth: 'log_manage',
            },
          },
          {
            name: 'securityLog',
            path: '/manageCenter/securityLog',
            component: SecurityLog,
            meta: {
              title: '安全日志',
              auth: 'log_manage',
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
              auth: 'operations_maintenance',
            },
          },
          {
            name: 'allFeedback',
            path: '/manageCenter/allFeedback',
            component: AllFeedback,
            meta: {
              title: '反馈管理',
              auth: 'operations_maintenance',
            },
          },
          {
            name: 'allEvaluation',
            path: '/manageCenter/allEvaluation',
            component: AllEvaluation,
            meta: {
              title: '评价管理',
              auth: 'operations_maintenance',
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
            path: '/manageCenter/userDashboard',
            name: 'userDashboard',
            component: UserDashboard,
            meta: {
              title: '用户数据看板',
            },
          },
          {
            path: '/manageCenter/oSPDashboard',
            name: 'oSPDashboard',
            component: OpenSourceProjectDashboard,
            meta: {
              title: '开源项目运营看板',
              auth: 'open_source_project',
            },
          },
        ],
      },
    ],
  },
];

export default routes;
