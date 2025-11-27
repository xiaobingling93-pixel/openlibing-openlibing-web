import type { RouteRecordRaw } from 'vue-router';

const NoPermission = () => import('@/views/Apps/NoPermission.vue');
const HelpCenter = () => import('@/views/HelpCenter/helpCenter.vue');
const ToDoCenter = () => import('@/views/ToDoCenter/ToDoCenter.vue');
const NoPermissionApply = () =>
  import('@/views/ToDoCenter/NoPermissionApply.vue');
const PRDetail = () => import('@/views/PRManage/prDetail.vue');
const GitcodePrDetail = () => import('@/views/PRManage/gitcodePrDetail.vue');
const TransitionPrDetail = () =>
  import('@/views/PRManage/transitionPrDetail.vue');
const CommentInstruction = () =>
  import('@/views/PRManage/commentInstruction.vue');
const MultRepoDebugging = () =>
  import('@/views/PRManage/multRepoDebugging.vue');
const InspectionEditor = () =>
  import('@/views/InspectionCenter/Codecheck/EditorCodeCheck.vue');
const InspectionEditorAnti = () =>
  import('@/views/InspectionCenter/Antipoison/EditorCodeCheck.vue');
const SensitiveConfig = () =>
  import('@/views/SensitiveDict/CustomRuleConfig.vue');
const PoisoningRuleConfig = () =>
  import(
    '@/views/RuleSetDirectory/PoisoningRule/children/CustomRuleConfig.vue'
  );
const codeCheckRuleConfig = () =>
  import(
    '@/views/RuleSetDirectory/CodeCheckRule/children/CustomRuleConfig.vue'
  );
const SensitiveDictHome = () =>
  import('@/views/SensitiveDict/SensitiveDictHome.vue');
const Header = () => import('@/views/AntiPoisoning/Header.vue');
const PoisoningResult = () =>
  import('@/views/AntiPoisoning/PoisoningResult.vue');
const GatingCheckReview = () =>
  import('@/views/CodeCheckDashboard/selfShieldData.vue');
const StaticDetail = () =>
  import('@/views/CodeCheckDashboard/StaticDetail.vue');
const StaticSeverity = () =>
  import('@/views/CodeCheckDashboard/StaticSeverity.vue');
const personalScandTaskInfor = () =>
  import('@/views/sca/personalScandTaskInfor/index.vue');
const Majun = () => import('@/views/Majun/Majun.vue');
const Progress = () => import('@/views/Feedback/Progress.vue');
const Approve = () => import('@/views/Feedback/Approve.vue');
const MyOrder = () => import('@/views/Feedback/MyOrder.vue');
const PipelineManage = () => import('@/views/pipeline/PipelineManage.vue');
const PipelineDetail = () => import('@/views/pipeline/pipelineDetail.vue');
const ObsDetails = () => import('@/views/Publish/obs/obsDetails.vue');
const PublishReviewDetailLayout = () =>
  import('@/views/Publish/publishReview/detail/index.vue');
const PublishReviewDetail = () =>
  import('@/views/Publish/publishReview/detail/reviewDetail.vue');
const PublishSetting = () => import('@/views/Publish/publishSetting/index.vue');
const PublishReviewHistory = () =>
  import('@/views/Publish/publishReview/detail/executionHistory.vue');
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
const PlatformRelease = () =>
  import('@/views/Publish/platformRelease/platformRelease.vue');
const PlatformReleaseLtsReviewDetail = () =>
  import(
    '@/views/Publish/platformRelease/ltsComponents/publishReviewDetail/index.vue'
  );
const VulnerabilityScanningReport = () =>
  import(
    '@/views/Publish/platformRelease/vulnerabilityScanningReport/index.vue'
  );
const Vulnerability0DayViewDetail = () =>
  import(
    '@/views/Vulnerability0Day/vulnerabilityView/vulnDetail/index.vue'
  );
const SbomManageDetail = () =>
  import('@/views/SbomManagement/CompositionAnalysis/detail.vue');
const SbomVulImpactChart = () =>
  import('@/views/SbomManagement/components/SbomVulImpactChart.vue');

const routes: RouteRecordRaw[] = [
  {
    path: 'noMenu',
    name: 'noMenu',
    meta: {
      hideInMenu: true,
      title: 'Apps',
      hideInBreadcrumb: true,
    },
    children: [
      {
        path: '/apps/noPermission',
        name: 'noAppsPermission',
        component: NoPermission,
        meta: {
          hideInMenu: true,
          title: '无权限提示',
        },
      },
      {
        path: '/helpCenter',
        name: 'helpCenter',
        component: HelpCenter,
        meta: {
          hideInMenu: true,
          title: '帮助中心',
          noKeepAlive: true,
        },
      },
      {
        path: '/toDoCenter',
        name: 'toDoCenter',
        component: ToDoCenter,
        meta: {
          hideInMenu: true,
          title: '待办中心',
        },
      },
      {
        path: '/apps/protectiveNet/ruleset/customConfig/:option',
        name: 'ruleConfig_protectiveNet',
        meta: {
          title: '规则集',
          hideInMenu: true,
          noKeepAlive: true,
        },
        component: codeCheckRuleConfig,
      },
      {
        path: '/apps/poisoningRuleset/customConfig/:option',
        name: 'poisoningRuleConfig_protectiveNet',
        meta: {
          noKeepAlive: true,
          title: '防投毒规则集',
          hideInMenu: true,
        },
        component: PoisoningRuleConfig,
      },
      {
        path: '/apps/inspection/editor',
        name: 'inspectionEditor',
        component: InspectionEditor,
        meta: {
          title: '检测中心',
          hideInMenu: true,
          noKeepAlive: true,
        },
      },
      {
        path: '/apps/inspection-editor/antipoisoning/editor',
        name: 'inspectionEditorAnti',
        component: InspectionEditorAnti,
        meta: {
          title: '检测中心',
          hideInMenu: true,
          noKeepAlive: true,
        },
      },
      {
        path: '/apps/noPermissionApply',
        name: 'noPermissionApply',
        component: NoPermissionApply,
        meta: {
          title: '权限申请',
          noKeepAlive: true,
        },
      },
      {
        path: '/apps/prDetail',
        name: 'prDetail',
        component: PRDetail,
        meta: {
          hideInMenu: true,
          title: 'PR详情-gitee',
        },
      },
      {
        path: '/apps/gitcodePrDetail',
        name: 'gitcodePrDetail',
        component: GitcodePrDetail,
        meta: {
          hideInMenu: true,
          title: 'PR详情-gitcode',
        },
      },
      {
        path: '/apps/transitionPrDetail',
        name: 'transitionPrDetail',
        component: TransitionPrDetail,
        meta: {
          hideInTab: true,
          noKeepAlive: true,
          title: 'PR详情-过渡',
          hideInMenu: true,
        },
      },
      {
        path: '/apps/commentInstruction',
        name: 'commentInstruction',
        component: CommentInstruction,
        meta: {
          hideInMenu: true,
          title: '评论指令管理',
        },
      },
      {
        path: '/apps/multRepoDebugging',
        name: 'multRepoDebugging',
        component: MultRepoDebugging,
        meta: {
          hideInMenu: true,
          title: '多仓联调',
        },
      },
      {
        path: '/apps/sensitiveWord',
        name: 'sensitiveWord',
        component: SensitiveDictHome,
        meta: {
          title: '敏感词集',
          hideInMenu: true,
          auth: 'sensitive_rule_set_config',
          noKeepAlive: true,
        },
      },
      {
        path: '/apps/sensitiveCfg/:option',
        name: 'sensitiveCfg',
        component: SensitiveConfig,
        meta: {
          title: '敏感词集',
          hideInMenu: true,
          auth: 'sensitive_rule_set_config',
          noKeepAlive: true,
        },
      },
      {
        path: '/apps/entryCheckNew',
        component: Header,
        name: 'entryCheckNew',
        meta: {
          noKeepAlive: true,
          title: '门禁检查',
          newProjectUrl: true,
        },
      },
      {
        path: '/apps/entryCheckDash/:taskid/:uuid',
        name: 'entryCheckDash',
        component: StaticDetail,
        meta: {
          title: '门禁检查',
          noKeepAlive: true,
          pathType: 'increment',
          newProjectUrl: true,
        },
      },
      {
        path: '/apps/entryCheckDashCode/:taskid/:uuid',
        name: 'entryCheckDashCode',
        component: StaticSeverity,
        meta: {
          title: '门禁检查',
          noKeepAlive: true,
          pathType: 'increment',
          newProjectUrl: true,
        },
      },
      {
        path: '/apps/entryCheckDashSens/:taskid/:uuid',
        name: 'entryCheckDashSens',
        component: StaticSeverity,
        meta: {
          title: '门禁检查',
          noKeepAlive: true,
          pathType: 'increment',
          newProjectUrl: true,
        },
      },
      {
        path: '/apps/entryCheckReview',
        name: 'entryCheckReview',
        component: GatingCheckReview,
        meta: {
          title: '门禁检查',
          noKeepAlive: true,
          pathType: 'increment',
          newProjectUrl: true,
        },
      },
      {
        path: '/apps/entryCheckNew/poisoningresult/:id/:community/:repoName',
        name: 'entryCheckAntipoisoningResult',
        component: PoisoningResult,
        meta: {
          title: '门禁检查',
          noKeepAlive: true,
          newProjectUrl: true,
        },
      },
      {
        path: '/apps/versionCheckNew',
        name: 'versionCheckNew',
        component: Header,
        meta: {
          noKeepAlive: true,
          title: '版本级检查',
          newProjectUrl: true,
        },
      },
      {
        path: '/apps/versionCheckDash/:id/:taskid',
        name: 'versionCheckDash',
        component: StaticDetail,
        meta: {
          title: '版本级检查',
          noKeepAlive: true,
          pathType: 'fulltask',
          newProjectUrl: true,
        },
      },
      {
        path: '/apps/versionCheckDashCode/:id/:taskid',
        name: 'versionCheckDashCode',
        component: StaticSeverity,
        meta: {
          title: '版本级检查',
          noKeepAlive: true,
          pathType: 'fulltask',
          newProjectUrl: true,
        },
      },
      {
        path: '/apps/versionCheckDashSens/:id/:taskid',
        name: 'versionCheckDashSens',
        component: StaticSeverity,
        meta: {
          title: '版本级检查',
          noKeepAlive: true,
          pathType: 'fulltask',
          newProjectUrl: true,
        },
      },
      {
        path: '/apps/versionCheckReview',
        name: 'versionCheckReview',
        component: GatingCheckReview,
        meta: {
          title: '版本级检查',
          noKeepAlive: true,
          pathType: 'fulltask',
          newProjectUrl: true,
        },
      },
      {
        path: '/apps/versionCheckNew/poisoningresult/:id/:community/:repoName',
        name: 'versionCheckAntipoisoningResult',
        component: PoisoningResult,
        meta: {
          title: '版本级检查',
          noKeepAlive: true,
          newProjectUrl: true,
        },
      },
      {
        path: '/apps/personalScandTaskInfor/:type/:scanId',
        name: 'personalScandTaskInfor',
        component: personalScandTaskInfor,
        meta: {
          title: '合规详情',
          noKeepAlive: true,
          hideInMenu: true,
          newProjectUrl: true,
        },
      },
      {
        path: '/apps/pipelineManage',
        name: 'pipelineManage',
        component: PipelineManage,
        meta: {
          hideInMenu: true,
          title: '流水线白名单管理',
        },
      },
      {
        path: '/apps/pipelineDetail',
        name: 'pipelineDetail',
        component: PipelineDetail,
        meta: {
          hideInMenu: true,
          title: '流水线详情',
          noKeepAlive: true,
        },
      },
      {
        name: 'publishReviewDetailLayout',
        path: '/apps/publishReviewDetailLayout',
        component: PublishReviewDetailLayout,
        redirect: '/apps/publishReviewDetail/detail',
        meta: {
          title: '发布评审详情',
          icon: 'lucide:area-chart',
          auth: 'platform_release',
          isPublishPlatform: true,
          hideInMenu: true,
          noKeepAlive: true,
        },
        children: [
          {
            name: 'publishReviewDetail',
            path: '/apps/publishReviewDetail/detail',
            component: PublishReviewDetail,
            meta: {
              title: '发布评审详情',
              auth: 'platform_release_base',
              hideInMenu: true,
              isPublishPlatform: true,
              noKeepAlive: true,
            },
          },
          {
            name: 'publishReviewHistory',
            path: '/apps/publishReviewDetail/history',
            component: PublishReviewHistory,
            meta: {
              title: '发布评审历史',
              auth: 'platform_release_base',
              isPublishPlatform: true,
              noKeepAlive: true,
            },
          },
        ],
      },
      {
        path: '/apps/publishSetting',
        name: 'publishSetting',
        component: PublishSetting,
        meta: {
          hideInMenu: true,
          title: '评审设置',
          auth: 'platform_release_config',
          isPublishPlatform: true,
        },
      },
      {
        path: '/apps/openeulerPublishReview',
        name: 'openeulerPublishReview',
        component: PlatformRelease,
        meta: {
          title: '发布评审',
          auth: 'platform_release_openeuler',
          isOpeneulerPublishPlatform: true,
          noKeepAlive: true,
        },
      },
      {
        path: '/apps/openeulerPublishReview/lts/reviewDetail',
        name: 'openeulerReleaseReviewDetail',
        component: PlatformReleaseLtsReviewDetail,
        meta: {
          title: '发布评审',
          noKeepAlive: true,
          auth: 'platform_release_lts_config',
          isOpeneulerPublishPlatform: true,
        },
      },
      {
        path: '/apps/openeulerVulnerabilityScanningReport',
        name: 'openeulerVulnerabilityScanningReport',
        component: VulnerabilityScanningReport,
        meta: {
          title: '发布评审',
          noKeepAlive: true,
          auth: 'platform_release_update_review',
          isOpeneulerPublishPlatform: true,
        },
      },
      {
        path: '/apps/obsDetails',
        name: 'obsDetails',
        component: ObsDetails,
        meta: {
          title: '桶对象',
          noKeepAlive: true,
          hideInMenu: true,
        },
      },
      {
        path: '/apps/majun',
        name: 'majun',
        component: Majun,
        meta: {
          title: '门禁扫描详情',
          noKeepAlive: true,
          hideInMenu: true,
          newProjectUrl: false,
        },
      },
      {
        path: '/apps/progress',
        name: 'progress',
        component: Progress,
        meta: {
          title: '服务单进展',
          hideInMenu: true,
        },
      },
      {
        path: '/apps/approve',
        name: 'approve',
        component: Approve,
        meta: {
          title: '审核服务单',
          hideInMenu: true,
        },
      },
      {
        path: '/apps/myorder',
        name: 'myorder',
        component: MyOrder,
        meta: {
          title: '我的服务单',
          hideInMenu: true,
        },
      },
      {
        name: 'sca',
        path: '/apps/sca',
        component: Sca,
        redirect: '/apps/sca/componentAnalysis',
        meta: {
          noKeepAlive: true,
          hideInMenu: true,
          title: '合法合规',
          auth: 'sca',
          newProjectUrl: true,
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
        path: '/apps/vulnerability0DayViewDetail',
        name: 'vulnerability0DayViewDetail',
        component: Vulnerability0DayViewDetail,
        meta: {
          title: '0-day漏洞分析详情',
          noKeepAlive: true,
        },
      },
      {
        path: '/apps/sbomManageDetail',
        name: 'sbomManageDetail',
        component: SbomManageDetail,
        meta: {
          noKeepAlive: true,
          title: '软件包详情',
          // auth: 'sbom_manage',
        },
      },
      {
        path: '/apps/sbomVulImpactChart',
        name: 'sbomVulImpactChart',
        component: SbomVulImpactChart,
        meta: {
          noKeepAlive: true,
          title: '漏洞影响范围',
          // auth: 'sbom_manage',
        },
      },
    ],
  },
];

export default routes;
