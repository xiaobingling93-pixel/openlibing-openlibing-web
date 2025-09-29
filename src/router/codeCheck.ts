const GatingCheck = () => import('../views/CodeCheckPages/GatingCheck/GatingCheck.vue');
const GatingCheckReview = () => import('../views/CodeCheckDashboard/selfShieldData.vue');
const StaticDetail = () => import('../views/CodeCheckDashboard/StaticDetail.vue');
const StaticSeverity = () => import('../views/CodeCheckDashboard/StaticSeverity.vue');
const VersionCheck = () => import('../views/CodeCheckPages/VersionCheck/StaticCheck.vue');

export default [
  // 门禁检查 - CodeCheck
  {
    path: 'entryCheckNewVer',
    name: 'entryCheckNewVer',
    component: GatingCheck,
    meta: {
      title: '门禁检查-NEW',
      noKeepAlive: true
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

  // 门禁检查 - AntiPoison
  {
    path: 'entryCheckPoison',
    name: 'entryCheckPoison',
    component: GatingCheck,
    meta: {
      title: '门禁检查-NEW',
      noKeepAlive: true
    },
  },

  // 版本级检查（每日检查） - CodeCheck
  {
    path: 'versionCheckNewVer',
    name: 'versionCheckNewVer',
    component: VersionCheck,
    meta: {
      title: '版本级检查-NEW',
      noKeepAlive: true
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
]
