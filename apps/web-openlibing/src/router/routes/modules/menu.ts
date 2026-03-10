import type { RouteRecordRaw } from 'vue-router';

import accessInspection from '@/assets/images/home/accessInspection.png';
import aiManagement from '@/assets/images/home/aislogo.png';
import build from '@/assets/images/home/build.png';
import codeRepository from '@/assets/images/home/codeRepository.png';
import committer from '@/assets/images/home/committer.png';
import communityOperations from '@/assets/images/home/communityOperations.png';
import continuouslyBuilding from '@/assets/images/home/continuouslyBuilding.png';
import crossTesting from '@/assets/images/home/crossTesting.png';
import development from '@/assets/images/home/development.png';
import mergeRequest from '@/assets/images/home/mergeRequest.png';
import mirrorManageIcon from '@/assets/images/home/mirrorManage.png';
import operate from '@/assets/images/home/operate.png';
import projectManagement from '@/assets/images/home/projectManagement.png';
import publish from '@/assets/images/home/publish.png';
import publishReview from '@/assets/images/home/publishReview.png';
import testDesign from '@/assets/images/home/testDesign.png';
import testing from '@/assets/images/home/testing.png';
import versionLevel from '@/assets/images/home/versionLevel.png';
import vulnerability from '@/assets/images/home/vulnerability.png';
import vulnerabilityManagement from '@/assets/images/home/vulnerabilityManagement.png';
import sbom from '@/assets/images/sbom/sbom.png';
import obsCloud from '@/assets/obs/img_cloud.svg';
import { getIcon } from '@/utils/common';

const Sca = () => import('@/views/sca/layout/index.vue');
const componentAnalysis = () =>
  import('@/views/sca/componentAnalysis/index.vue');
const PRComponentAnalysis = () =>
  import('@/views/sca/PRComponentAnalysis/index.vue');
const queryExportRecord = () => import('@/views/sca/queryExportRecord');
const managerConfiguration = () =>
  import('@/views/sca/managerConfiguration/index.vue');
const complianceMeasure = () =>
  import('@/views/sca/complianceMeasure/complianceMeasure.vue');
const notification = () => import('@/views/sca/notification/index.vue');
const Header = () => import('@/views/AntiPoisoning/Header.vue');
const Project = () => import('@/views/Project/index.vue');
const AccountManage = () => import('@/views/AccountManage/index.vue');
const codeCheckRule = () =>
  import('@/views/RuleSetDirectory/CodeCheckRule/RulesHome.vue');
const PoisoningRule = () =>
  import('@/views/RuleSetDirectory/PoisoningRule/RulesHome.vue');
const SensitiveDictHome = () =>
  import('@/views/SensitiveDict/SensitiveDictHome.vue');
const Inspection = () => import('@/views/InspectionCenter/index.vue');
const Repos = () => import('@/views/Repos/index.vue');
const InterfaceManage = () => import('@/views/InterfaceManage/index.vue');
const CommitterManage = () => import('@/views/CommitterManage/index.vue');
const PRManage = () => import('@/views/PRManage/list.vue');
const Pipeline = () => import('#/views/pipeline/pipeline.vue');
const TestManagement = () => import('@/views/TestManagement/index.vue');
const PublishReview = () => import('@/views/Publish/publishReview/index.vue');
const ObsArtifactRepository = () =>
  import('@/views/Publish/obs/obsArtifactRepository.vue');
const Cve = () => import('#/views/cve/cveManager.vue');
const IntegrationEfficiency = () =>
  import(
    '@/views/digitalOperation/integrationEfficiency/integrationEfficiency.vue'
  );
const BuildEfficiency = () =>
  import('@/views/digitalOperation/buildEfficiency/buildEfficiency.vue');
const PrAccessDashboard = () => import('@/views/Ops/prAccess/prAccess.vue');
const Vulnerability0Day = () =>
  import('@/views/Vulnerability0Day/vulnerabilityView/index.vue');

const SbomManage = () => import('@/views/SbomManagement/sbomHome.vue');
const WujieMiddleware = () => import('#/views/WujieMiddleware.vue');
const MirrorManage = () => import('#/views/MirrorManage/index.vue');

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: getIcon(codeRepository),
      order: -1,
      title: '项目管理',
    },
    name: 'ProjectManage',
    path: '/projectManage',
    children: [
      {
        name: 'project',
        path: '/apps/project',
        component: Project,
        meta: {
          icon: getIcon(projectManagement),
          title: '项目管理',
          auth: 'project_manage',
        },
      },
      {
        name: 'accountManage',
        path: '/apps/accountManage',
        component: AccountManage,
        meta: {
          icon: getIcon(communityOperations),
          title: '账号纳管',
          auth: 'iam_manager',
        },
      },
    ],
  },
  {
    meta: {
      icon: getIcon(development),
      order: -1,
      title: '开发管理',
    },
    name: 'DevelopManage',
    path: '/developManage',
    children: [
      {
        path: '/apps/entryCheckNew',
        component: Header,
        name: 'entryCheckNew',
        meta: {
          affixTab: true,
          icon: getIcon(accessInspection),
          title: '门禁检查',
          noKeepAlive: true,
        },
      },
      {
        path: '/apps/versionCheckNew',
        name: 'versionCheckNew',
        component: Header,
        meta: {
          icon: getIcon(accessInspection),
          title: '版本级检查',
          noKeepAlive: true,
        },
      },
      {
        name: 'sca',
        path: '/apps/sca',
        component: Sca,
        redirect: '/apps/sca/componentAnalysis',
        meta: {
          icon: getIcon(crossTesting),
          noKeepAlive: true,
          hideChildrenInMenu: true,
          title: '合法合规',
          auth: 'sca',
        },
        children: [
          {
            path: '/apps/sca/componentAnalysis',
            name: 'componentAnalysis',
            component: componentAnalysis,
            meta: {
              hideInMenu: true,
              title: '合法合规',
              newProjectUrl: true,
            },
          },
          {
            path: '/apps/sca/queryExportRecord',
            name: 'queryExportRecord',
            component: queryExportRecord,
            meta: {
              hideInMenu: true,
              title: '合法合规',
              newProjectUrl: true,
            },
          },
          {
            path: '/apps/sca/PRComponentAnalysis',
            name: 'PRComponentAnalysis',
            component: PRComponentAnalysis,
            meta: {
              hideInMenu: true,
              title: '合法合规',
              newProjectUrl: true,
            },
          },
          {
            path: '/apps/sca/managerConfiguration',
            name: 'managerConfiguration',
            component: managerConfiguration,
            meta: {
              hideInMenu: true,
              title: '合法合规',
              auth: 'shield_config',
              newProjectUrl: true,
            },
          },
          {
            path: '/apps/sca/complianceMeasure',
            name: 'complianceMeasure',
            component: complianceMeasure,
            meta: {
              hideInMenu: true,
              title: '合法合规',
              newProjectUrl: true,
            },
          },
          {
            path: '/apps/sca/notification', // 审核信息
            name: 'notification',
            component: notification,
            meta: {
              hideInMenu: true,
              title: '开源合规',
              auth: 'audit',
              newProjectUrl: true,
            },
          },
        ],
      },
      {
        name: 'rule',
        path: '/apps/ruleConfigure',
        component: codeCheckRule,
        meta: {
          noKeepAlive: true,
          icon: getIcon(versionLevel),
          title: '规则集',
          auth: 'majun_rule',
        },
      },
      {
        name: 'poisoningRule',
        path: '/apps/poisoningRule',
        component: PoisoningRule,
        meta: {
          icon: getIcon(versionLevel),
          title: '防投毒规则集',
          noKeepAlive: true,
          auth: 'majun_poisoning_rule',
        },
      },
      {
        name: 'sensitiveDict',
        path: '/apps/sensitiveDict',
        component: SensitiveDictHome,
        meta: {
          icon: getIcon(versionLevel),
          title: '敏感词集',
          noKeepAlive: true,
          auth: 'sensitive_rule_set_config',
        },
      },
      {
        name: 'inspection',
        path: '/apps/inspection',
        component: Inspection,
        meta: {
          icon: getIcon(vulnerabilityManagement),
          title: '检测中心',
          noKeepAlive: true,
          auth: 'majun_inspection',
        },
      },
      {
        name: 'repos',
        path: '/apps/repos',
        component: Repos,
        meta: {
          icon: getIcon(codeRepository),
          title: '代码仓管理',
          auth: 'repo_manage',
        },
      },
      {
        name: 'interfaceManage',
        path: '/apps/interfaceManage',
        component: InterfaceManage,
        meta: {
          icon: getIcon(codeRepository),
          title: '接口兼容性管理',
          auth: 'interface_manage',
        },
      },
      {
        name: 'committerManage',
        path: '/apps/committerManage',
        component: CommitterManage,
        meta: {
          icon: getIcon(committer),
          title: '技术委员会管理',
          auth: 'committer',
        },
      },
      {
        name: 'prManage',
        path: '/apps/prManage',
        component: PRManage,
        meta: {
          icon: getIcon(mergeRequest),
          title: 'PR管理',
          auth: 'prManage',
        },
      },
    ],
  },
  {
    meta: {
      icon: getIcon(build),
      order: -1,
      title: '构建管理',
    },
    name: 'pipelineManageG',
    path: '/pipelineManageG',
    children: [
      {
        path: '/apps/pipeline',
        name: 'pipeline',
        component: Pipeline,
        meta: {
          title: '流水线',
          icon: getIcon(continuouslyBuilding),
          auth: 'pipeline',
        },
      },
      {
        path: '/apps/sbomManage',
        name: 'sbomManage',
        component: SbomManage,
        meta: {
          icon: getIcon(sbom),
          title: 'SBOM',
          auth: 'sbom_manage',
        },
      },
      {
        path: '/apps/mirrorManage',
        name: 'mirrorManage',
        component: MirrorManage,
        meta: {
          icon: getIcon(mirrorManageIcon),
          title: '镜像管理',
          auth: 'mirror_manage',
        },
      },
    ],
  },
  {
    meta: {
      icon: getIcon(testing),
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
          icon: getIcon(testDesign),
        },
      },
    ],
  },
  {
    meta: {
      icon: getIcon(publish),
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
          icon: getIcon(publishReview),
          auth: 'platform_release',
          isPublishPlatform: true,
          noKeepAlive: true,
        },
      },
      {
        name: 'obsArtifactRepository',
        path: '/apps/obsArtifactRepository',
        component: ObsArtifactRepository,
        meta: {
          title: 'OBS制品仓',
          icon: getIcon(obsCloud),
          auth: 'obs_package',
        },
      },
    ],
  },
  {
    path: '/aiManagement',
    name: 'aiManagement',
    meta: {
      title: 'AI工具管理',
      icon: getIcon(aiManagement),
    },
    children: [
      {
        path: '/apps/ai/aitools-apply',
        name: 'aiToolsApply',
        component: WujieMiddleware,
        meta: {
          title: 'AI工具申请',
          // url: `http://localhost:3000/ai/aitools-apply`,
          url: `${import.meta.env.VITE_APP_OPENLIBING_URL}/ai/aitools-apply`,
          icon: getIcon(accessInspection),
          noKeepAlive: true,
        },
      },
      {
        path: '/apps/ai/aitools-manage',
        name: 'aiToolsManage',
        component: WujieMiddleware,
        meta: {
          title: 'AI工具管理',
          // url: `http://localhost:3000/ai/aitools-manage`,
          url: `${import.meta.env.VITE_APP_OPENLIBING_URL}/ai/aitools-manage`,
          icon: getIcon(versionLevel),
          noKeepAlive: true,
          auth: 'ai_tools_manage',
        },
      },
      {
        path: '/apps/ai/ai-dev-tools',
        name: 'agentDevTools',
        component: WujieMiddleware,
        meta: {
          title: 'Agent管理',
          // url: `http://localhost:3000/ai/ai-dev-tools`,
          url: `${import.meta.env.VITE_APP_OPENLIBING_URL}/ai/ai-dev-tools`,
          icon: getIcon(communityOperations),
          noKeepAlive: true,
        },
      },
      {
        path: '/apps/ai/aitools-statistics',
        name: 'aiToolsstatistics',
        component: WujieMiddleware,
        meta: {
          title: 'AI工具统计',
          url: `${import.meta.env.VITE_APP_OPENLIBING_URL}/ai/aitools-statistics`,
          // url: `http://localhost:3000/ai/aitools-statistics`,
          icon: getIcon(codeRepository),
          noKeepAlive: true,
          auth: 'ai_tools_manage',
        },
      },
    ],
  },
  {
    meta: {
      icon: getIcon(vulnerability),
      order: -1,
      title: '漏洞管理',
    },
    name: 'cveManage',
    path: '/cveManage',
    children: [
      {
        path: '/apps/cve',
        name: 'cve',
        component: Cve,
        meta: {
          icon: getIcon(vulnerabilityManagement),
          title: '漏洞视图',
          auth: 'loophole_view:query',
        },
      },
      {
        path: '/apps/vulnerability0Day',
        name: 'vulnerability0Day',
        component: Vulnerability0Day,
        meta: {
          icon: getIcon(operate),
          title: '0-day漏洞',
          auth: 'cve:zero_manager',
        },
      },
    ],
  },
  {
    path: '/digitalOperation',
    name: 'digitalOperation',
    meta: {
      title: '数字化运营',
      order: -1,
      icon: getIcon(development),
    },
    children: [
      {
        path: '/apps/integrationEfficiency',
        name: 'integrationEfficiency',
        component: IntegrationEfficiency,
        meta: {
          icon: getIcon(accessInspection),
          title: '持续集成效率',
          auth: 'cicd_efficiency',
        },
      },
      {
        path: '/apps/buildEfficiency',
        name: 'buildEfficiency',
        component: BuildEfficiency,
        meta: {
          icon: getIcon(versionLevel),
          title: '黄蓝协同PR',
          auth: 'buildEfficiency',
        },
      },
      {
        path: '/apps/prAccessDashboard',
        name: 'prAccessDashboard',
        component: PrAccessDashboard,
        meta: {
          icon: getIcon(versionLevel),
          title: 'PR门禁看板',
        },
      },
    ],
  },
];

export default routes;
