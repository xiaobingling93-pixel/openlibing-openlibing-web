import type { RouteRecordRaw } from 'vue-router';

const Project = () => import('@/views/Project/index.vue');
const AccountManage = () => import('@/views/AccountManage/index.vue');
const EntryCheck = () => import('@/views/EntryCheck/EntryCheck.vue');
const VersionCheck = () => import('@/views/VersionCheck/VersionCheck.vue');
const CommunityList = () => import('@/views/CommunityList/CommunityList.vue');
const codeCheckRule = () => import('@/views/RuleSetDirectory/CodeCheckRule/RulesHome.vue');
const PoisoningRule = () => import('@/views/RuleSetDirectory/PoisoningRule/RulesHome.vue');
const SensitiveDictHome = () => import('@/views/SensitiveDict/SensitiveDictHome.vue');
const Inspection = () => import('@/views/InspectionCenter/index.vue');
const Repos = () => import('@/views/Repos/index.vue');
const CommitterManage = () => import('@/views/CommitterManage/index.vue');
const PRManage = () => import('@/views/PRManage/list.vue');
const Pipeline = () => import('@/views/pipeline/pipeline.vue');
const TestManagement = () => import('@/views/TestManagement/index.vue');
const PublishReview = () => import('@/views/Publish/publishReview/index.vue');
const ObsArtifactRepository = () => import('@/views/Publish/obs/obsArtifactRepository.vue');
const Cve = () => import('@/views/cve/cveManager.vue');
const IntegrationEfficiency = () =>
  import('@/views/digitalOperation/integrationEfficiency/integrationEfficiency.vue');
const BuildEfficiency = () =>
  import('@/views/digitalOperation/buildEfficiency/buildEfficiency.vue');
const PrAccessDashboard = () => import('@/views/digitalOperation/prAccess/prAccess.vue');

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: -1,
      title: '项目',
    },
    name: 'ProjectManage',
    path: '/projectManage',
    children: [
      {
        name: 'project',
        path: '/apps/project',
        component: Project,
        meta: {
          affixTab: true,
          icon: 'lucide:area-chart',
          title: '项目管理',
        },
      },
      {
        name: 'accountManage',
        path: '/apps/accountManage',
        component: AccountManage,
        meta: {
          icon: 'carbon:workspace',
          title: '账号纳管',
        },
      },
    ],
  },
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: -1,
      title: '开发',
    },
    name: 'DevelopManage',
    path: '/developManage',
    children: [
      {
        name: 'versionCheck',
        path: '/apps/versionCheck',
        component: EntryCheck,
        meta: {
          icon: 'lucide:area-chart',
          title: '版本级检查',
          noKeepAlive: true,
        },
      },
      {
        name: 'entryCheck',
        path: '/apps/entryCheck',
        component: VersionCheck,
        meta: {
          icon: 'carbon:workspace',
          title: '门禁检查',
          noKeepAlive: true,
        },
      },
      {
        name: 'communityList',
        path: '/apps/communityList',
        component: CommunityList,
        meta: {
          icon: 'carbon:workspace',
          title: '合法合规',
          noKeepAlive: true,
        },
      },
      {
        name: 'rule',
        path: '/apps/ruleConfigure',
        component: codeCheckRule,
        meta: {
          noKeepAlive: true,
          icon: 'carbon:workspace',
          title: '规则集',
        },
      },
      {
        name: 'poisoningRule',
        path: '/apps/poisoningRule',
        component: PoisoningRule,
        meta: {
          icon: 'carbon:workspace',
          title: '防投毒规则集',
          noKeepAlive: true,
        },
      },
      {
        name: 'sensitiveDict',
        path: '/apps/sensitiveDict',
        component: SensitiveDictHome,
        meta: {
          icon: 'carbon:workspace',
          title: '敏感词集',
          noKeepAlive: true,
        },
      },
      {
        name: 'inspection',
        path: '/apps/inspection/:project?/:repo?/:branch?',
        component: Inspection,
        meta: {
          icon: 'carbon:workspace',
          title: '检测中心',
          noKeepAlive: true,
        },
      },
      {
        name: 'repos',
        path: '/apps/repos',
        component: Repos,
        meta: {
          icon: 'carbon:workspace',
          title: '代码仓管理',
        },
      },
      {
        name: 'committerManage',
        path: '/apps/committerManage',
        component: CommitterManage,
        meta: {
          icon: 'carbon:workspace',
          title: '技术委员会管理',
        },
      },
      {
        name: 'prManage',
        path: '/apps/prManage',
        component: PRManage,
        meta: {
          icon: 'carbon:workspace',
          title: 'PR管理',
        },
      },
    ],
  },
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: -1,
      title: '构建管理',
    },
    name: 'pipelineManage',
    path: '/pipelineManage',
    children: [
      {
        path: '/apps/pipeline',
        name: 'pipeline',
        component: Pipeline,
        meta: {
          title: '流水线',
          icon: 'lucide:area-chart',
          auth: 'pipeline',
        },
      },
    ],
  },
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: -1,
      title: '测试管理',
    },
    name: 'testManage',
    path: '/testManage',
    children: [
      {
        name: 'testManagement',
        path: '/apps/testManagement',
        component: TestManagement,
        meta: {
          title: '测试管理',
          icon: 'lucide:area-chart',
          auth: 'pipeline',
        },
      },
    ],
  },
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: -1,
      title: '发布管理',
    },
    name: 'publishManage',
    path: '/publishManage',
    children: [
      {
        name: 'publishReview',
        path: '/apps/publishReview',
        component: PublishReview,
        meta: {
          title: '发布评审',
          icon: 'lucide:area-chart',
          auth: 'platform_release',
          isPublishPlatform: true,
        },
      },
      {
        name: 'obsArtifactRepository',
        path: '/apps/obsArtifactRepository',
        component: ObsArtifactRepository,
        meta: {
          title: 'OBS制品仓',
          icon: 'lucide:area-chart',
          auth: 'obs_package',
        },
      },
    ],
  },
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: -1,
      title: '漏洞管理',
    },
    name: 'cveManage',
    path: '/cveManage',
    children: [
      {
        path: 'cve',
        name: 'cve',
        component: Cve,
        meta: {
          title: '漏洞视图',
          auth: 'loophole_view:query',
        },
      },
    ],
  },
  {
    path: 'digitalOperation',
    name: 'digitalOperation',
    redirect: '/digitalOperation/integrationEfficiency',
    meta: {
      title: '软件工程能力',
      order: -1,
    },
    children: [
      {
        path: '/digitalOperation/integrationEfficiency',
        name: 'integrationEfficiency',
        component: IntegrationEfficiency,
        meta: {
          title: '持续集成效率',
          auth: 'cicd_efficiency',
        },
      },
      {
        path: '/digitalOperation/buildEfficiency',
        name: 'buildEfficiency',
        component: BuildEfficiency,
        meta: {
          title: '黄蓝协同PR',
          auth: 'buildEfficiency',
        },
      },
      {
        path: '/digitalOperation/prAccessDashboard',
        name: 'prAccessDashboard',
        component: PrAccessDashboard,
        meta: {
          title: 'PR门禁看板',
        },
      },
    ],
  },
];

export default routes;
