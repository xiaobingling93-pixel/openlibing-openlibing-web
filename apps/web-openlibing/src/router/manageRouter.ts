import { createRouter, createWebHistory } from "vue-router";

import { useAppStore } from "@/stores/app";

import ruleSetRouter from "../router/ruleSetRouter.js";
import codecheckRouter from "./codecheckRouter.ts";
import inspectionCenterRouter from "./inspectionCenterRouter.js";
import platformRouter from "./platformRouter.ts";
import sensDictRoutes from "./sensitiveDict.ts";

const Content = () => import("../views/Content.vue");
const Login = () => import("../views/Login.vue");
const About = () => import("../views/AboutView.vue");
const Container = () => import("../views/Container.vue");
const Home = () => import("../views/Home.vue");
const Apps = () => import("../views/Apps/Apps.vue");
const Develop = () => import("../views/Apps/Develop.vue");
const NoPermission = () => import("../views/Apps/NoPermission.vue");
const VersionCheck = () => import("../views/VersionCheck/VersionCheck.vue");
const EntryCheck = () => import("../views/EntryCheck/EntryCheck.vue");
const CommunityList = () => import("@/views/CommunityList/CommunityList.vue");
const Sca = () => import("@/views/sca/layout/index.vue");
const personalScandTaskInfor = () => import("@/views/sca/personalScandTaskInfor/index.vue");
const componentAnalysis = () => import("@/views/sca/componentAnalysis/index.vue");
const PRComponentAnalysis = () => import("@/views/sca/PRComponentAnalysis/index.vue");
const queryExportRecord = () => import("@/views/sca/queryExportRecord");
const managerConfiguration = () => import("@/views/sca/managerConfiguration/index.vue");
const complianceMeasure = () => import("@/views/sca/complianceMeasure/complianceMeasure.vue");
const notification = () => import("@/views/sca/notification/index.vue");
const ManageCenter = () => import("../views/manageCenter/index.vue");
const Product = () => import("../views/Product/index.vue");
const Repos = () => import("../views/Repos/index.vue");
const Project = () => import("../views/Project/index.vue");
const UserManagement = () => import("../views/authorityManagement/user.vue");
const RoleManagement = () => import("../views/authorityManagement/role.vue");
const MenuManagement = () => import("../views/authorityManagement/menu.vue");
const UserInfo = () => import("../views/UserInfo/UserInfo.vue");
const AccountBind = () => import("../views/UserInfo/AccountBind.vue");
const AccountSecurity = () => import("../views/UserInfo/AccountSecurity.vue");
const Inspection = () => import("../views/Inspection/Inspection.vue");
const LoginPermission = () => import("../views/LoginPermission/LoginPermission.vue");
const Pv = () => import("../views/manageCenter/Pv/Pv.vue");
const BulletinBoard = () => import("../views/manageCenter/BulletinBoard/index.vue");
const PipelineManage = () => import("../views/pipeline/PipelineManage.vue");
const PipelineDetail = () => import("@/views/pipeline/pipelineDetail.vue");
const Policy = () => import("../views/Policy/index.vue");
const FeedbackContent = () => import("../views/Feedback/FeedbackContent.vue");
const Progress = () => import("../views/Feedback/Progress.vue");
const HelpCenter = () => import("../views/HelpCenter/helpCenter.vue");
const ToDoCenter = () => import("../views/ToDoCenter/ToDoCenter.vue");
const NoPermissionApply = () => import("../views/ToDoCenter/NoPermissionApply.vue");
const Approve = () => import("../views/Feedback/Approve.vue");
const MyOrder = () => import("../views/Feedback/MyOrder.vue");
const PersonalInfo = () => import("../views/UserInfo/PersonalInfo.vue");
const BuildEfficiency = () =>
  import("../views/digitalOperation/buildEfficiency/buildEfficiency.vue");
const EmailControl = () => import("../views/UserInfo/EmailControl.vue");
const JumpIntermediate = () => import("../views/noticeBlank/index.vue");
const Majun = () => import("../views/Majun/Majun.vue");
const PRManage = () => import("@/views/PRManage/list.vue");
const PRDetail = () => import("@/views/PRManage/prDetail.vue");
const GitcodePrDetail = () => import("@/views/PRManage/gitcodePrDetail.vue");
const TransitionPrDetail = () => import("@/views/PRManage/transitionPrDetail.vue");
const PublishReview = () => import("@/views/Publish/publishReview/index.vue");
const PublishReviewDetailLayout = () => import("@/views/Publish/publishReview/detail/index.vue");
const PublishReviewDetail = () => import("@/views/Publish/publishReview/detail/reviewDetail.vue");
const PublishSetting = () => import("@/views/Publish/publishSetting/index.vue");
const PublishReviewHistory = () =>
  import("@/views/Publish/publishReview/detail/executionHistory.vue");
const CommitterManage = () => import("@/views/CommitterManage/index.vue");
const CommentInstruction = () => import("@/views/PRManage/commentInstruction.vue");
const MultRepoDebugging = () => import("@/views/PRManage/multRepoDebugging.vue");
const AllEvaluation = () => import("@/views/Feedback/AllEvaluation.vue");
const AllFeedback = () => import("@/views/Feedback/AllFeedback.vue");
const ObsArtifactRepository = () => import("@/views/Publish/obs/obsArtifactRepository.vue");
const ObsDetails = () => import("@/views/Publish/obs/obsDetails.vue");
const AccountManage = () => import("@/views/AccountManage/index.vue");
const TestManagement = () => import("@/views/TestManagement/index.vue");

const router = [
  {
    path: "/manageCenter",
    name: "manageCenter",
    component: ManageCenter,
    redirect: "/manageCenter/roleManagement",
    meta: {
      auth: "manage_config"
    },
    children: [
      {
        path: "product",
        name: "product",
        component: Product,
        meta: {
          auth: "product_manage"
        }
      },
      {
        path: "userManagement",
        name: "userManagement",
        component: UserManagement,
        meta: {
          auth: "user_manage"
        }
      },
      {
        path: "roleManagement",
        name: "roleManagement",
        component: RoleManagement,
        meta: {
          auth: "role_manage"
        }
      },
      {
        path: "menuManagement",
        name: "menuManagement",
        component: MenuManagement,
        meta: {
          auth: "menu_manage"
        }
      },
      {
        path: "machineInterface",
        name: "machineInterface",
        component: () => import("@/views/machineManagement/machineInterface.vue"),
        meta: {
          auth: "interface_manager"
        }
      },
      {
        path: "machineAccount",
        name: "machineAccount",
        component: () => import("@/views/machineManagement/account/machineAccount.vue"),
        meta: {
          auth: "account_manager"
        }
      },
      {
        path: "machineLog",
        name: "machineLog",
        component: () => import("@/views/machineManagement/machineLog.vue"),
        meta: {
          auth2: "log_manager"
        }
      },
      {
        path: "businessLog",
        name: "businessLog",
        component: () => import("@/views/manageCenter/log/operationLog.vue"),
        meta: {
          auth: "log_manage"
        }
      },
      {
        path: "securityLog",
        name: "securityLog",
        component: () => import("@/views/manageCenter/log/operationLog.vue"),
        meta: {
          auth: "log_manage"
        }
      },
      {
        path: "pv",
        name: "pv",
        component: Pv,
        meta: {
          auth: "operations _maintenance"
        }
      },
      {
        path: "allFeedback",
        name: "allFeedback",
        component: AllFeedback,
        meta: {
          auth: "operations _maintenance"
        }
      },
      {
        path: "allEvaluation",
        name: "allEvaluation",
        component: AllEvaluation,
        meta: {
          auth: "operations _maintenance"
        }
      },
      {
        path: "bulletinBoard",
        name: "bulletinBoard",
        component: BulletinBoard,
        meta: {
          // auth: 'operations _maintenance',
        }
      }
    ]
  },
];

export default router;
