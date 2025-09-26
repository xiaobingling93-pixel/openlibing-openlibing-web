
const Header = () => import('@/views/AntiPoisoning/Header.vue');
const PoisoningResult = () => import('@/views/AntiPoisoning/PoisoningResult.vue');

const codecheckRouter = [
  {
    path: 'entryCheckNew',
    component: Header,
    name: 'entryCheckNew',
    meta: {
      title: '门禁检查-new',
    },
  },
  {
    path: 'entryCheckNew/antipoisoning/poisoningresult/:id/:community/:repoName',
    name: 'entryCheckAntipoisoningResult',
    component: PoisoningResult,
    meta: {
      title: '门禁防投毒检查详情',
      noKeepAlive: true,
    },
  },
  {
    path: 'versionCheckNew',
    component: Header,
    name: 'versionCheckNew',
    meta: {
      title: '版本级检查-new',
    },
  },
  {
    path: 'versionCheckNew/antipoisoning/poisoningresult/:id/:community/:repoName',
    name: 'versionCheckAntipoisoningResult',
    component: PoisoningResult,
    meta: {
      title: '版本级防投毒检查详情',
      noKeepAlive: true,
    },
  },
]

export default codecheckRouter;
