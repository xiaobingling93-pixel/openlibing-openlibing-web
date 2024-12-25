// import Vue from 'vue'
// import Router from 'vue-router'
// Vue.use(Router)
// const originalPush = Router.prototype.push
// Router.prototype.push = function push(location) {
//   return originalPush.call(this, location).catch(err => err)
// }
// export const constantRoutes = [
//   {
//     path: '',
//     component: () => import('@/sca/src/views/layout/index'),
//     hidden: true,
//     isRoot: true,
//     redirect: '/componentAnalysis',
//     children: [
//       {
//         path: '/componentAnalysis/:community?/:req?',
//         name: 'componentAnalysis',
//         component: () => import('@/sca/src/views/componentAnalysis'),
//         meta: { title: '开源社区工程' },
//         hidden: true
//       },
//       {
//         path: '/queryExportRecord',
//         name: 'queryExportRecord',
//         component: () => import('@/sca/src/views/queryExportRecord'),
//         meta: { title: '导出查询记录' },
//         hidden: true
//       },
//       {
//         path: '/PRComponentAnalysis/:req?',
//         name: 'PRComponentAnalysis',
//         component: () => import('@/sca/src/views/PRComponentAnalysis'),
//         meta: { title: 'PR扫描信息' },
//         hidden: true
//       },
//       {
//         path: '/managerConfiguration/:req?',
//         name: 'managerConfiguration',
//         component: () => import('@/sca/src/views/managerConfiguration'),
//         meta: { title: '社区管理', auth: 'commu_manager' },
//         hidden: true
//       },
//       {
//         path: '/systemConfiguration/:req?',
//         name: 'systemConfiguration',
//         component: () => import('@/sca/src/views/systemConfiguration'),
//         meta: { title: '系统配置', auth: 'system_config' },
//         hidden: true
//       },
//       {
//         path: '/complianceMeasure',
//         name: 'complianceMeasure',
//         component: () => import('@/sca/src/views/complianceMeasure/complianceMeasure.vue'),
//         meta: { title: '合规度量', auth: 'compliance_measure' },
//         hidden: true
//       },
//       {
//         path: '/helpSystem', // 帮助中心
//         name: 'helpSystem',
//         component: () => import('@/sca/src/views/helpSystem'),
//         hidden: true
//       },
//       {
//         path: '/notification/:req?', // 审核通知
//         name: 'notification',
//         component: () => import('@/sca/src/views/notification'),
//         hidden: true
//       }
//     ]
//   },
//   {
//     path: '/personalScandTaskInfor/:type?/:scanId?/:req?',
//     name: 'personalScandTaskInfor',
//     component: () => import('@/sca/src/views/personalScandTaskInfor'),
//     hidden: true
//   },
//   {
//     path: '/404',
//     name: 'Page404',
//     component: () => import('@/sca/src/views/404'),
//     hidden: true
//   },
//
//   // 404 page must be placed at the end !!!
//   { path: '*', redirect: '/404', hidden: true }
// ]
//
// const createRouter = () => new Router({
//   // mode: 'history', // require service support
//   scrollBehavior: () => ({ y: 0 }),
//   ignoreDuplicates: true,
//   routes: constantRoutes
// })
//
// const router = createRouter()
//
// export function resetRouter() {
//   const newRouter = createRouter()
//   router.matcher = newRouter.matcher // reset router
// }

// export default router


export default {};