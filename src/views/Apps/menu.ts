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
import mergeRequest from '@/assets/images/home/mergeRequest.png'
import communityOperations from '@/assets/images/home/communityOperations.png';
import publish from '@/assets/images/home/publish.png';
import publishReview from '@/assets/images/home/publishReview.png';
import committer from '@/assets/images/home/committer.png'
import obsCloud from '@/assets/obs/img_cloud.svg'

export const menuList = [
  {
    label: '项目',
    imgUrl: codeRepository,
    auth: 'project_manage',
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
            auth: '',
          },
          {
            label: '门禁检查',
            name: 'entryCheck',
            imgUrl: accessInspection,
            auth: '',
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
            imgUrl: codeRepository,
            auth: 'repo_manage',
          },
          {
            label: '技术委员会管理',
            name: 'committerManage',
            imgUrl: committer,
            auth: 'committer',
          },
          {
            label: 'PR管理',
            name: 'prManage',
            imgUrl: mergeRequest,
            auth: 'prManage',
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
            imgUrl: continuouslyBuilding,
            auth: 'pipeline',
          },
        ],
      },
    ],
  },
  {
    label: '发布',
    imgUrl: publish,
    auth: 'platform_release',
    children: [
      {
        label: '发布评审',
        name: 'publishReview',
        imgUrl: publishReview,
        auth: 'platform_release',
      },
      {
        label: 'OBS制品仓',
        name: 'obsArtifactRepository',
        imgUrl: obsCloud,
        auth: 'obs_package',
      },
    ]
  },
  {
    label: '合法合规',
    imgUrl: operate,
    children: [
      {
        label: '合法合规',
        name: 'communityList',
        imgUrl: crossTesting,
        auth: '',
      }
    ]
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
            imgUrl: accessInspection,
            auth: 'cicd_efficiency',
          },
          {
            label: '黄蓝协同PR',
            name: 'buildEfficiency',
            imgUrl: versionLevel,
            auth: 'buildEfficiency',
          },
        ],
      },
    ],
  },
];
