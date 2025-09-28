import development from '@/assets/images/home/development.png';
import versionLevel from '@/assets/images/home/versionLevel.png';
import vulnerabilityManagement from '@/assets/images/home/vulnerabilityManagement.png';
import accessInspection from '@/assets/images/home/accessInspection.png';
import projectManagement from '@/assets/images/home/projectManagement.png';
import codeRepository from '@/assets/images/home/codeRepository.png';
import build from '@/assets/images/home/build.png';
import continuouslyBuilding from '@/assets/images/home/continuouslyBuilding.png';
import operate from '@/assets/images/home/operate.png';
import crossTesting from '@/assets/images/home/crossTesting.png';
import mergeRequest from '@/assets/images/home/mergeRequest.png';
import communityOperations from '@/assets/images/home/communityOperations.png';
import testDesign from '@/assets/images/home/testDesign.png';
import testing from '@/assets/images/home/testing.png';
import publish from '@/assets/images/home/publish.png';
import publishReview from '@/assets/images/home/publishReview.png';
import committer from '@/assets/images/home/committer.png';
import obsCloud from '@/assets/obs/img_cloud.svg';
import vulnerability from '@/assets/images/home/vulnerability.png';
import platformRelease from '@/assets/images/home/platformRelease.png';

export const menuList = [
  {
    label: '项目',
    imgUrl: codeRepository,
    children: [
      {
        label: '项目管理服务',
        children: [
          {
            label: '项目管理',
            name: 'project',
            imgUrl: projectManagement,
            auth: 'project_manage',
          },
        ],
      },
      {
        label: '账号纳管',
        name: 'accountManage',
        imgUrl: communityOperations,
        auth: 'iam_manager',
      },
    ],
  },
  {
    label: '开发',
    imgUrl: development,
    children: [
      {
        label: 'CleanCode',
        children: [
          {
            label: '版本级检查',
            name: 'versionCheck',
            imgUrl: accessInspection,
          },
          {
            label: '门禁检查',
            name: 'entryCheck',
            imgUrl: accessInspection,
          },
          {
            label: '版本级检查-new',
            name: 'versionCheckNew',
            imgUrl: accessInspection,
          },
          {
            label: '门禁检查-new',
            name: 'entryCheckNew',
            imgUrl: accessInspection,
          },
          {
            label: '版本级检查-NEW',
            name: 'versionCheckNewVer',
            imgUrl: accessInspection,
          },
          {
            label: '门禁检查-NEW',
            name: 'entryCheckNewVer',
            imgUrl: accessInspection,
          },
          {
            label: '规则集',
            name: 'rule',
            imgUrl: versionLevel,
            auth: 'majun_rule',
          },
          {
            label: '防投毒规则集',
            name: 'poisoningRule',
            imgUrl: versionLevel,
            auth: 'majun_poisoning_rule',
          },
          {
            label: '敏感词集',
            name: 'sensitiveDict',
            imgUrl: versionLevel,
            auth: 'sensitive_rule_set_config',
          },
          {
            label: '检测中心',
            name: 'inspection',
            imgUrl: vulnerabilityManagement,
            auth: 'majun_inspection',
          },
        ],
      },
      {
        label: '代码仓管理服务',
        children: [
          {
            label: '代码仓管理',
            name: 'repos',
            auth: 'repo_manage',
            imgUrl: codeRepository,
          },
          {
            label: '技术委员会管理',
            name: 'committerManage',
            auth: 'committer',
            imgUrl: committer,
          },
          {
            label: 'PR管理',
            name: 'prManage',
            auth: 'prManage',
            imgUrl: mergeRequest,
          },
        ],
      },
    ],
  },
  {
    label: '构建',
    imgUrl: build,
    children: [
      {
        label: '持续集成',
        children: [
          {
            label: '流水线',
            name: 'pipeline',
            auth: 'pipeline',
            imgUrl: continuouslyBuilding,
          },
        ],
      },
    ],
  },
  {
    label: '发布',
    imgUrl: publish,
    children: [
      {
        label: '发布评审',
        name: 'publishReview',
        auth: 'platform_release',
        imgUrl: publishReview,
      },
      {
        label: 'OBS制品仓',
        name: 'obsArtifactRepository',
        auth: 'obs_package',
        imgUrl: obsCloud,
      },
    ],
  },
  {
    label: '合法合规',
    imgUrl: operate,
    children: [
      {
        label: '合法合规(新)',
        name: 'sca',
        imgUrl: crossTesting,
      },
      {
        label: '合法合规(待下线)',
        name: 'communityList',
        imgUrl: crossTesting,
      },
    ],
  },
  {
    label: '测试管理',
    imgUrl: testing,
    children: [
      {
        label: '测试管理',
        name: 'testManagement',
        imgUrl: testDesign,
        auth: '',
      },
    ],
  },
  {
    label: '漏洞管理',
    imgUrl: vulnerability,
    children: [
      {
        label: '漏洞视图',
        name: 'cve',
        imgUrl: vulnerabilityManagement,
      },
    ],
  },
];

export const digitalOperationMenuList = [
  {
    label: '软件工程能力',
    imgUrl: development,
    children: [
      {
        label: '持续集成',
        children: [
          {
            label: '持续集成效率',
            name: 'integrationEfficiency',
            auth: 'cicd_efficiency',
            imgUrl: accessInspection,
          },
          {
            label: '黄蓝协同PR',
            name: 'buildEfficiency',
            auth: 'buildEfficiency',
            imgUrl: versionLevel,
          },
        ],
      },
    ],
  },
];
