import { $t } from '#/locales';

const multiArchColumns = [
  {
    label: 'platformRelease.reviewFormName',
    prop: 'reviewName',
    minWidth: '150',
    showToolTip: true,
    showImg: true,
    defaultImg: 'file',
    fnName: 'openMultiArchDetail',
  },
  {
    label: 'platformRelease.creatorName',
    prop: 'creatorName',
    showImg: true,
    defaultImg: 'avatar',
  },
  { label: 'platformRelease.createTime', prop: 'createTime' },
  {
    label: 'platformRelease.status',
    prop: 'reviewStatus',
    type: 'txtColored',
    className: 'statusColor',
    filterAble: true,
    filterType: 'radio',
    filters: [
      { label: $t('platformRelease.underReview'), value: '评审中' },
      { label: $t('platformRelease.complete'), value: '完成' },
    ],
  },
  {
    label: 'platformRelease.operation',
    prop: 'operation',
    width: '200',
    icons: [
      {
        label: 'platformRelease.edit',
        icon: 'iconfont icon-bianji1-copy',
        fnName: 'handleEdit',
        type: 'icon',
      },
      {
        label: 'platformRelease.delete',
        icon: 'iconfont icon-shanchu',
        fnName: 'handleDelete',
        type: 'icon',
      },
    ],
  },
];

// CVE&Bugfix
const cveAndBugfixColumns = [
  {
    label: 'platformRelease.name',
    prop: 'issueTitle',
    showToolTip: true,
    minWidth: '150',
    filterAble: true,
  },
  {
    label: 'CVETable.IssueID',
    prop: 'issueId',
    minWidth: '100',
    link: true,
    fnName: 'goIssueUrl',
    filterAble: true,
  },
  {
    label: 'cve.type',
    prop: 'type',
    filterAble: true,
  },
  {
    label: 'platformRelease.score',
    prop: 'score',
    filterAble: true,
  },
  {
    label: 'CVETable.softwarePackage',
    prop: 'software',
    showToolTip: true,
    filterAble: true,
  },
  {
    label: 'platformRelease.transferTestSourceCode',
    prop: 'sourceCodeTestName',
    minWidth: '120',
    showToolTip: true,
    filterAble: true,
  },
  {
    label: 'platformRelease.status',
    prop: 'status',
    type: 'txtColored',
    minWidth: '120',
    className: 'statusColor',
  },
];

//发布软件包
const publishWarehouseAddressColumns = [
  { label: 'platformRelease.repoType', prop: 'label' },
  {
    label: 'platformRelease.url',
    prop: 'url',
    fnName: 'handleTaskResultTableFn',
  },
];

// 发布公告
const publishAnnouncementColumns = [
  { label: 'platformRelease.GenerateAnnouncementsType', prop: 'label' },
  {
    label: 'platformRelease.url',
    prop: 'url',
    fnName: 'handleTaskResultTableFn',
  },
];

export {
  multiArchColumns,
  cveAndBugfixColumns,
  publishWarehouseAddressColumns,
  publishAnnouncementColumns,
};
