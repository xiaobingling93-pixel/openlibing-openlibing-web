
const Header = () => import('@/views/AntiPoisoning/Header.vue');
const PoisoningResult = () => import('@/views/AntiPoisoning/PoisoningResult.vue');
const GatingCheckReview = () => import('../views/CodeCheckDashboard/selfShieldData.vue');
const StaticDetail = () => import('../views/CodeCheckDashboard/StaticDetail.vue');
const StaticSeverity = () => import('../views/CodeCheckDashboard/StaticSeverity.vue');

const codecheckRouter = [
  {
    path: 'entryCheckNew',
    component: Header,
    name: 'entryCheckNew',
    meta: {
      title: '门禁检查-NEW',
    },
  },
  
  // 门禁检查 - 结果看板 - 概览
  {
    path: 'entryCheckDash/:taskid/:uuid',
    name: 'entryCheckDash',
    component: StaticDetail,
    meta: {
      title: '门禁检查-NEW',
      noKeepAlive: true,
      pathType: 'increment' // 还有fulltask
    },
  },

  // 门禁检查 - 结果看板 - 代码问题
  {
    path: 'entryCheckDashCode/:taskid/:uuid',
    name: 'entryCheckDashCode',
    component: StaticSeverity,
    meta: {
      title: '门禁检查-NEW',
      noKeepAlive: true,
      pathType: 'increment'
    },
  },

  // 门禁检查 - 结果看板 - 敏感词问题
  {
    path: 'entryCheckDashSens/:taskid/:uuid',
    name: 'entryCheckDashSens',
    component: StaticSeverity,
    meta: {
      title: '门禁检查-NEW',
      noKeepAlive: true,
      pathType: 'increment'
    },
  },

  // 门禁检查 - 审核 - 代码问题
  {
    path: 'entryCheckReview',
    name: 'entryCheckReview',
    component: GatingCheckReview,
    meta: {
      title: '门禁检查-NEW',
      noKeepAlive: true,
      pathType: 'increment'
    },
  },

  // 门禁检查 - 防投毒 - 详情
  {
    path: 'entryCheckNew/poisoningresult/:id/:community/:repoName',
    name: 'entryCheckAntipoisoningResult',
    component: PoisoningResult,
    meta: {
      title: '门禁检查-NEW',
      noKeepAlive: true,
    },
  },

  {
    path: 'versionCheckNew',
    component: Header,
    name: 'versionCheckNew',
    meta: {
      title: '版本级检查-NEW',
    },
  },
  

  // 版本级检查 - 结果看板 - 概览
  {
    path: 'versionCheckDash/:id/:taskid',
    name: 'versionCheckDash',
    component: StaticDetail,
    meta: {
      title: '版本级检查-NEW',
      noKeepAlive: true,
      pathType: 'fulltask'
    },
  },

  // 版本级检查 - 结果看板 - 代码问题
  {
    path: 'versionCheckDashCode/:id/:taskid',
    name: 'versionCheckDashCode',
    component: StaticSeverity,
    meta: {
      title: '版本级检查-NEW',
      noKeepAlive: true,
      pathType: 'fulltask'
    },
  },

  // 版本级检查 - 结果看板 - 敏感词问题
  {
    path: 'versionCheckDashSens/:id/:taskid',
    name: 'versionCheckDashSens',
    component: StaticSeverity,
    meta: {
      title: '版本级检查-NEW',
      noKeepAlive: true,
      pathType: 'fulltask'
    },
  },

  // 版本级检查 - 审核 - 代码问题
  {
    path: 'versionCheckReview',
    name: 'versionCheckReview',
    component: GatingCheckReview,
    meta: {
      title: '版本级检查-NEW',
      noKeepAlive: true,
      pathType: 'fulltask'
    },
  },

  // 版本级检查 - 防投毒 - 详情
  {
    path: 'versionCheckNew/poisoningresult/:id/:community/:repoName',
    name: 'versionCheckAntipoisoningResult',
    component: PoisoningResult,
    meta: {
      title: '版本级检查-NEW',
      noKeepAlive: true,
    },
  },
]

export default codecheckRouter;
