
const DailyCheckHeader = () => import('@/views/AntiPoisoning/DailyCheckHeader.vue');
const PoisoningDetail = () => import('@/views/AntiPoisoning/PoisoningDetail.vue');
const PoisoningResult = () => import('@/views/AntiPoisoning/PoisoningResult.vue');
const IncrementHeader = () => import('@/views/IncrementCheck/IncrementHeader.vue');
const codecheck = () => import('../views/IncrementCheck/codecheck.vue');

const codecheckRouter = [
  {
    path: 'entryCheck',
    component: IncrementHeader,
    children: [
      {
        path: 'incrementchecks',
        name: 'entryCheckIncrementchecks',
        meta: {
          title: '门禁检查',
          moduleName: 'inc'
        },
        component: codecheck
      },
      {
        path: 'antipoisoning',
        name: 'entryCheckAntipoisoning',
        component: PoisoningDetail,
        meta: {
          title: '门禁检查',
          moduleName: 'poisoning-pr'
        },
      },
    ]
  },
  {
    path: 'entryCheck/antipoisoning/poisoningresult/:id/:community/:repoName',
    name: 'entryCheckAntipoisoningResult',
    component: PoisoningResult,
    meta: {
      title: '门禁防投毒检查详情',
      moduleName: 'poisoning-pr'
    },
  },
  {
    path: 'versionCheck',
    component: DailyCheckHeader,
    children: [
      {
        path: 'incrementchecks',
        name: 'versionCheckIncrementchecks',
        meta: {
          title: '版本级检查',
          moduleName: 'full'
        },
        component: codecheck
      },
      {
        path: 'antipoisoning',
        name: 'versionCheckAntipoisoning',
        component: PoisoningDetail,
        meta: {
          title: '版本级检查',
          moduleName: 'poisoning'
        },
      },
      
    ]
  },
  {
    path: 'versionCheck/antipoisoning/poisoningresult/:id/:community/:repoName',
    name: 'versionCheckAntipoisoningResult',
    component: PoisoningResult,
    meta: {
      title: '版本级防投毒检查详情',
      moduleName: 'poisoning'
    },
  },
]

export default codecheckRouter;
