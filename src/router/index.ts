import { createRouter, createWebHistory } from 'vue-router';
import { useAppStore } from '@/stores/app';
import { imageProps } from 'element-plus';

import ruleSetRouter from '../router/ruleSetRouter.js'
import platformRouter from './platformRouter.ts';
import codecheckRouter from './codecheckRouter.ts';
import codeCheckRoutesNew from './codeCheck.ts';
import sensDictRoutes from './sensitiveDict.ts';

const Content = () => import('../views/Content.vue');
const Login = () => import('../views/Login.vue');
const About = () => import('../views/AboutView.vue');
const Container = () => import('../views/Container.vue');
const Home = () => import('../views/Home.vue');
const Apps = () => import('../views/Apps/Apps.vue');
const Develop = () => import('../views/Apps/Develop.vue');
const NoPermission = () => import('../views/Apps/NoPermission.vue');
const VersionCheck = () => import('../views/VersionCheck/VersionCheck.vue');
const EntryCheck = () => import('../views/EntryCheck/EntryCheck.vue');
const CommunityList = () => import('@/views/CommunityList/CommunityList.vue');
const Sca = () => import('@/views/sca/layout/index.vue');
const personalScandTaskInfor = () => import('@/views/sca/personalScandTaskInfor/index.vue');
const componentAnalysis = () => import('@/views/sca/componentAnalysis/index.vue');
const PRComponentAnalysis = () => import('@/views/sca/PRComponentAnalysis/index.vue');
const queryExportRecord = () => import('@/views/sca/queryExportRecord');
const managerConfiguration = () => import('@/views/sca/managerConfiguration/index.vue');
const complianceMeasure = () => import('@/views/sca/complianceMeasure/complianceMeasure.vue');
const notification = () => import('@/views/sca/notification/index.vue');
const ManageCenter = () => import('../views/manageCenter/index.vue');
const ProductLine = () => import('../views/ProductLine/index.vue');
const Product = () => import('../views/Product/index.vue');
const Repos = () => import('../views/Repos/index.vue');
const Project = () => import('../views/Project/index.vue');
const UserManagement = () => import('../views/authorityManagement/user.vue');
const RoleManagement = () => import('../views/authorityManagement/role.vue');
const MenuManagement = () => import('../views/authorityManagement/menu.vue');
const UserInfo = () => import('../views/UserInfo/UserInfo.vue');
const AccountBind = () => import('../views/UserInfo/AccountBind.vue');
const AccountSecurity = () => import('../views/UserInfo/AccountSecurity.vue');
const Inspection = () => import('../views/Inspection/Inspection.vue');
const LoginPermission = () => import('../views/LoginPermission/LoginPermission.vue');
const Pv = () => import('../views/manageCenter/Pv/Pv.vue');
const BulletinBoard = () => import('../views/manageCenter/BulletinBoard/index.vue');
const PipelineManage = () => import('../views/pipeline/PipelineManage.vue');
const PipelineDetail = () => import('@/views/pipeline/pipelineDetail.vue');
const Policy = () => import('../views/Policy/index.vue');
const FeedbackContent = () => import('../views/Feedback/FeedbackContent.vue');
const Progress = () => import('../views/Feedback/Progress.vue');
const HelpCenter = () => import('../views/HelpCenter/helpCenter.vue');
const ToDoCenter = () => import('../views/ToDoCenter/ToDoCenter.vue');
const NoPermissionApply = () => import('../views/ToDoCenter/NoPermissionApply.vue');
const Approve = () => import('../views/Feedback/Approve.vue');
const MyOrder = () => import('../views/Feedback/MyOrder.vue')
const PersonalInfo = () => import('../views/UserInfo/PersonalInfo.vue');
const BuildEfficiency = () => import('../views/digitalOperation/buildEfficiency/buildEfficiency.vue')
const EmailControl = () => import('../views/UserInfo/EmailControl.vue');
const JumpIntermediate = () => import('../views/noticeBlank/index.vue');
const Majun = () => import('../views/Majun/Majun.vue');
const PRManage = () => import('@/views/PRManage/list.vue');
const PRDetail = () => import('@/views/PRManage/prDetail.vue');
const GitcodePrDetail = () => import('@/views/PRManage/gitcodePrDetail.vue');
const TransitionPrDetail = () => import('@/views/PRManage/transitionPrDetail.vue');
const PublishReview = () => import('@/views/Publish/publishReview/index.vue');
const PublishReviewDetailLayout = () => import('@/views/Publish/publishReview/detail/index.vue');
const PublishReviewDetail = () => import('@/views/Publish/publishReview/detail/reviewDetail.vue');
const PublishSetting = () => import('@/views/Publish/publishSetting/index.vue');
const PublishReviewHistory = () => import('@/views/Publish/publishReview/detail/executionHistory.vue');
const CommitterManage = () => import('@/views/CommitterManage/index.vue');
const CommentInstruction = () => import('@/views/PRManage/commentInstruction.vue');
const MultRepoDebugging = () => import('@/views/PRManage/multRepoDebugging.vue');
const AllEvaluation = () => import('@/views/Feedback/AllEvaluation.vue');
const AllFeedback = () => import('@/views/Feedback/AllFeedback.vue');
const ObsArtifactRepository = () => import('@/views/Publish/obs/obsArtifactRepository.vue');
const ObsDetails = () => import('@/views/Publish/obs/obsDetails.vue');
const AccountManage = () => import('@/views/AccountManage/index.vue');
const TestManagement = () => import('@/views/TestManagement/index.vue');

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            component: Content,
            children: [
                {
                    path: '',
                    name: 'login',
                    component: Login,
                },
                {
                    path: '',
                    name: 'container',
                    component: Container,
                    children: [
                        {
                            path: 'guest',
                            name: 'guest',
                            component: LoginPermission,
                        },
                        {
                            path: 'home',
                            name: 'home',
                            component: Home,
                        },
                        {
                            path: 'apps',
                            name: 'apps',
                            component: Apps,
                            redirect: '/apps/versionCheck',
                            children: [
                                {
                                    path: 'majun',
                                    name: 'majun',
                                    component: Majun,
                                    meta: {
                                        title: '门禁扫描详情',
                                        noKeepAlive: true
                                    },
                                },
                                {
                                    path: 'progress',
                                    name: 'progress',
                                    component: Progress,
                                    meta: {
                                        title: '服务单进展',
                                    },
                                },
                                {
                                    path: 'approve',
                                    name: 'approve',
                                    component: Approve,
                                    meta: {
                                        title: '审核服务单',
                                    },
                                },
                                {
                                    path: 'myorder',
                                    name: 'myorder',
                                    component: MyOrder,
                                    meta: {
                                        title: '我的服务单',
                                    },
                                },
                                {
                                    path: 'inspection',
                                    name: 'inspection',
                                    component: Inspection,
                                    meta: {
                                        title: '检测中心',
                                        noKeepAlive: true,
                                        auth: 'majun_inspection',
                                    },
                                },
                                {
                                    path: 'versionCheck',
                                    name: 'versionCheck',
                                    component: EntryCheck,
                                    meta: {
                                        title: '版本级检查',
                                        noKeepAlive: true
                                    },
                                },
                                {
                                    path: 'entryCheck',
                                    name: 'entryCheck',
                                    component: VersionCheck,
                                    meta: {
                                        title: '门禁检查',
                                        noKeepAlive: true
                                    },
                                },
                                {	
                                    path: 'communityList',	
                                    name: 'communityList',	
                                    component: CommunityList,	
                                    meta: {	
                                        title: '开源合规(待下线)',	
                                        noKeepAlive: true	
                                    },	
                                },
                                {
                                    path: 'sca',
                                    name: 'sca',
                                    component: Sca,
                                    redirect: '/apps/sca/componentAnalysis',
                                    meta: {
                                        title: '开源合规(新)',
                                        noKeepAlive: true,
                                        auth: 'sca',
                                    },
                                    children: [
                                        {
                                            path: 'componentAnalysis',
                                            name: 'componentAnalysis',
                                            component: componentAnalysis,
                                        },
                                        {
                                            path: 'queryExportRecord',
                                            name: 'queryExportRecord',
                                            component: queryExportRecord,
                                        },
                                        {
                                            path: 'PRComponentAnalysis',
                                            name: 'PRComponentAnalysis',
                                            component: PRComponentAnalysis,
                                        },
                                        {
                                            path: 'managerConfiguration',
                                            name: 'managerConfiguration',
                                            component: managerConfiguration,
                                            meta: {  auth: 'shield_config' },
                                        },
                                        {
                                            path: 'complianceMeasure',
                                            name: 'complianceMeasure',
                                            component: complianceMeasure,
                                            // meta: { title: '合规度量', auth: 'compliance_measure' },
                                        },
                                        {
                                            path: 'notification', // 审核信息
                                            name: 'notification',
                                            component: notification,
                                            meta: { auth: 'audit' },
                                        }
                                    ]
                                },
                                {
                                    path: 'personalScandTaskInfor/:type?/:scanId?',
                                    name: 'personalScandTaskInfor',
                                    component: personalScandTaskInfor,
                                    meta: {
                                        title: '合规详情',
                                        noKeepAlive: true	
                                    },
                                },
                                {
                                    path: 'repos',
                                    name: 'repos',
                                    component: Repos,
                                    meta: {
                                        title: '代码仓管理',
                                        auth: 'repo_manage',
                                    },
                                },
                                {
                                    path: 'committerManage',
                                    name: 'committerManage',
                                    component: CommitterManage,
                                    meta: {
                                        title: '技术委员会管理',
                                        auth: 'committer',
                                    },
                                },
                                {
                                    path: 'prManage',
                                    name: 'prManage',
                                    component: PRManage,
                                    meta: {
                                        title: 'PR管理',
                                        auth: 'prManage',
                                    },
                                },
                                {
                                    path: 'prDetail',
                                    name: 'prDetail',
                                    component: PRDetail,
                                    meta: {
                                        title: 'PR详情-gitee',
                                    },
                                },
                                {
                                    path: 'gitcodePrDetail',
                                    name: 'gitcodePrDetail',
                                    component: GitcodePrDetail,
                                    meta: {
                                        title: 'PR详情-gitcode',
                                    },
                                },
                                {
                                    path: 'transitionPrDetail',
                                    name: 'transitionPrDetail',
                                    component: TransitionPrDetail,
                                    meta: {
                                        title: 'PR详情-过渡',
                                        noKeepAlive: true
                                    },
                                },
                                {
                                    path: 'commentInstruction',
                                    name: 'commentInstruction',
                                    component: CommentInstruction,
                                    meta: {
                                        title: '评论指令管理',
                                    },
                                },
                                {
                                    path: 'multRepoDebugging',
                                    name: 'multRepoDebugging',
                                    component: MultRepoDebugging,
                                    meta: {
                                        title: '多仓联调',
                                    },
                                },
                                {
                                    path: 'project',
                                    name: 'project',
                                    component: Project,
                                    meta: {
                                        auth: 'project_manage',
                                        title: '项目管理',
                                    },
                                },
                                {
                                    path: 'noPermission',
                                    name: 'noAppsPermission',
                                    component: NoPermission,
                                },
                                {
                                    path: 'pipeline',
                                    name: 'pipeline',
                                    component: () => import('@/views/pipeline/pipeline.vue'),
                                    meta: {
                                        title: '流水线',
                                        auth: 'pipeline',
                                    },
                                },
                                {
                                    path: 'pipelineManage',
                                    name: 'pipelineManage',
                                    component: PipelineManage,
                                    meta: {
                                        title: '流水线白名单管理',
                                    },
                                },
                                {
                                    path: 'pipelineDetail',
                                    name: 'pipelineDetail',
                                    component: PipelineDetail,
                                    meta: {
                                        title: '流水线详情',
                                        noKeepAlive: true
                                    },
                                },
                                {
                                    path: '/helpCenter',
                                    name: 'helpCenter',
                                    component: HelpCenter,
                                    meta: {
                                        title: '帮助中心',
                                    },
                                },
                                {
                                    path: '/permissionExamine',
                                    redirect: '/toDoCenter',
                                },
                                {
                                    path: '/toDoCenter',
                                    name: 'toDoCenter',
                                    component: ToDoCenter,
                                    meta: {
                                        title: '待办中心',
                                    },
                                },
                                {
                                    path: '/noPermissionApply',
                                    name: 'noPermissionApply',
                                    component: NoPermissionApply,
                                    meta: {
                                        title: '权限申请',
                                        noKeepAlive: true
                                    },
                                },
                                {
                                    path: 'publishReview',
                                    name: 'publishReview',
                                    component: PublishReview,
                                    meta: {
                                        title: '发布评审',
                                        auth: 'platform_release',
                                        isPublishPlatform: true
                                    },
                                },
                                {
                                    path: 'obsArtifactRepository',
                                    name: 'obsArtifactRepository',
                                    component: ObsArtifactRepository,
                                    meta: {
                                        title: 'OBS制品仓',
                                        auth: 'obs_package'
                                    },
                                },
                                {
                                    path: 'obsDetails',
                                    name: 'obsDetails',
                                    component: ObsDetails,
                                    meta: {
                                        title: '桶对象',
                                        noKeepAlive: true
                                    },
                                },
                                {
                                    path: 'publishReviewDetail',
                                    name: 'publishReviewDetailLayout',
                                    component: PublishReviewDetailLayout,
                                    redirect: '/apps/publishReviewDetail/detail',
                                    meta: {
                                        title: '发布评审详情',
                                        auth: 'platform_release_base',
                                        noKeepAlive: true,
                                        isPublishPlatform: true
                                    },
                                    children: [
                                      {
                                        path: 'detail',
                                        name: 'publishReviewDetail',
                                        component: PublishReviewDetail,
                                        meta: {
                                            auth: 'platform_release_base',
                                            noKeepAlive: true,
                                            isPublishPlatform: true
                                        },
                                      },
                                      {
                                        path: 'history',
                                        name: 'publishReviewHistory',
                                        component: PublishReviewHistory,
                                        meta: {
                                            auth: 'platform_release_base',
                                            isPublishPlatform: true
                                        },
                                      }
                                    ]
                                },
                                {
                                    path: 'publishSetting',
                                    name: 'publishSetting',
                                    component: PublishSetting,
                                    meta: {
                                        title: '评审设置',
                                        auth: 'platform_release_config',
                                        isPublishPlatform: true
                                    },
                                },
                                {
                                    path: 'accountManage',
                                    name: 'accountManage',
                                    component: AccountManage,
                                    meta: {
                                        title: '账号纳管',
                                        auth: 'iam_manager'
                                    },
                                },
                                {
                                    path: 'testManagement',
                                    name: 'testManagement',
                                    component: TestManagement,
                                    meta: {
                                        title: '测试管理',
                                        // auth: ''
                                    },
                                },
                                {
                                    path: 'cve',
                                    name: 'cve',
                                    component: () => import('@/views/cve/cveManager.vue'),
                                    meta: {
                                        title: '漏洞视图',
                                        auth: 'loophole_view:query',
                                    }
                                },
                                ...ruleSetRouter,
                                ...platformRouter,
                                ...codecheckRouter,
                                ...codeCheckRoutesNew,
                                ...sensDictRoutes
                            ]
                        },
                        {
                            path: 'digitalOperation',
                            name: 'digitalOperation',
                            component: Apps,
                            redirect: '/digitalOperation/integrationEfficiency',
                            children: [
                                {
                                    path: 'integrationEfficiency',
                                    name: 'integrationEfficiency',
                                    component: () => import('@/views/digitalOperation/integrationEfficiency/integrationEfficiency.vue'),
                                    meta: {
                                        title: '持续集成效率',
                                        auth: 'cicd_efficiency'
                                    },
                                },
                                {
                                    path: 'buildEfficiency',
                                    name: 'buildEfficiency',
                                    component: BuildEfficiency,
                                    meta: {
                                      title: '黄蓝协同PR',
                                      auth: 'buildEfficiency'
                                    },
                                },
                            ]
                        },
                        {
                            path: 'manageCenter',
                            name: 'manageCenter',
                            component: ManageCenter,
                            redirect: '/manageCenter/roleManagement',
                            meta: {
                                auth: 'manage_config',
                            },
                            children: [
                                {
                                    path: 'productLine',
                                    name: 'productLine',
                                    component: ProductLine,
                                    meta: {
                                        auth: 'productLine_manage',
                                    },
                                },
                                {
                                    path: 'product',
                                    name: 'product',
                                    component: Product,
                                    meta: {
                                        auth: 'product_manage',
                                    },
                                },
                                {
                                    path: 'userManagement',
                                    name: 'userManagement',
                                    component: UserManagement,
                                    meta: {
                                        auth: 'user_manage',
                                    },
                                },
                                {
                                    path: 'roleManagement',
                                    name: 'roleManagement',
                                    component: RoleManagement,
                                    meta: {
                                        auth: 'role_manage',
                                    },
                                },
                                {
                                    path: 'menuManagement',
                                    name: 'menuManagement',
                                    component: MenuManagement,
                                    meta: {
                                        auth: 'menu_manage',
                                    },
                                },
                                {
                                    path: 'machineInterface',
                                    name: 'machineInterface',
                                    component: () => import('@/views/machineManagement/machineInterface.vue'),
                                    meta: {
                                        auth: 'interface_manager',
                                    },
                                },
                                {
                                    path: 'machineAccount',
                                    name: 'machineAccount',
                                    component: () => import('@/views/machineManagement/account/machineAccount.vue'),
                                    meta: {
                                        auth: 'account_manager',
                                    },
                                },
                                {
                                    path: 'machineLog',
                                    name: 'machineLog',
                                    component: () => import('@/views/machineManagement/machineLog.vue'),
                                    meta: {
                                        auth2: 'log_manager',
                                    },
                                },
                                {
                                    path: 'businessLog',
                                    name: 'businessLog',
                                    component: () => import('@/views/manageCenter/log/operationLog.vue'),
                                    meta: {
                                        auth: 'log_manage',
                                    },
                                },
                                {
                                    path: 'securityLog',
                                    name: 'securityLog',
                                    component: () => import('@/views/manageCenter/log/operationLog.vue'),
                                    meta: {
                                        auth: 'log_manage',
                                    },
                                },
                                {
                                    path: 'pv',
                                    name: 'pv',
                                    component: Pv,
                                    meta: {
                                        auth: 'operations _maintenance',
                                    },
                                },
                                {
                                    path: 'allFeedback',
                                    name: 'allFeedback',
                                    component: AllFeedback,
                                    meta: {
                                        auth: 'operations _maintenance',
                                    },
                                },
                                {
                                    path: 'allEvaluation',
                                    name: 'allEvaluation',
                                    component: AllEvaluation,
                                    meta: {
                                        auth: 'operations _maintenance',
                                    },
                                },
                                {
                                    path: 'bulletinBoard',
                                    name: 'bulletinBoard',
                                    component: BulletinBoard,
                                    meta: {
                                        // auth: 'operations _maintenance',
                                    },
                                },
                            ]
                        },
                        {
                            path: 'noPermission',
                            name: 'noManagementPermission',
                            component: NoPermission,
                        },
                        {
                            path: 'userInfo',
                            name: 'userInfo',
                            component: UserInfo,
                            redirect: () => ({ name: 'accountBind' }),
                            children: [
                                {
                                    path: 'accountBind',
                                    name: 'accountBind',
                                    component: AccountBind,
                                },
                                {
                                    path: 'accountSecurity',
                                    name: 'accountSecurity',
                                    component: AccountSecurity,
                                },
                                {
                                    path: 'personalInfo',
                                    name: 'personalInfo',
                                    component: PersonalInfo,
                                },
                                {
                                    path: 'email',
                                    name: 'email',
                                    component: EmailControl,
                                }
                            ]
                        }
                    ],
                },
                {
                    path: '/about',
                    name: 'about',
                    component: About,
                },
                {
                    path: '/jumpIntermediate',
                    name: 'jumpIntermediate',
                    component: JumpIntermediate,
                },
            ]
        },
        {
            path: '/policy',
            name: 'policy',
            component: Policy,
        }
    ],
} as any);

const whiteList = ['login', '404', 'about', 'noAppsPermission', 'noManagementPermission', 'policy'] // 白名单

router.beforeEach(async (to, from, next) => {
    const app = useAppStore();
    const user: any = app.user;
    const permissions = user.permissions || [];
    const projectInfo: any = app.projectInfo;
    const projectName = projectInfo.projectName || ''
    app.setPreRoute(from)

    if (whiteList.includes(to.name)) {
        next();
    } else {
        if (!to.meta || !to.meta.auth) {
            next()
        } else {
            if(to.meta.isPublishPlatform && projectName && projectName === 'openEuler') {
              next('/apps/openeulerPublishReview');
            } else if(to.meta.isOpeneulerPublishPlatform && projectName && projectName !== 'openEuler') {
              next('/apps/publishReview');
            } else if (to.meta && to.meta.auth &&
                (!permissions.length || permissions.includes(to.meta.auth))
            ) {
                next();
            } else {
                next(to.path.includes('manageCenter') ? '/noPermission' : '/apps/noPermission');
            }
        }
    }
})

export default router;
