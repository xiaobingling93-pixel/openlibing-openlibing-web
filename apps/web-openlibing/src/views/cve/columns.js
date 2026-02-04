import dayjs from 'dayjs';
import { CVE_NVD_BASE_URL } from '@/assets/js/config.json';
import { useAppStore } from '@/stores/app';
const app = useAppStore();
const community = app.projectInfo?.projectName;
const ISSUE_STATE_FILTERS = [
  { label: '进行中', value: 'progressing' },
  { label: '已开启', value: 'open' },
  { label: '已拒绝', value: 'rejected' },
  { label: '已关闭', value: 'closed' },
];
const CVE_LEVEL_FILTERS = [
  { label: '致命', value: 'Critical' },
  { label: '高', value: 'High' },
  { label: '中', value: 'Medium' },
  { label: '低', value: 'Low' },
  { label: '无', value: 'None' },
];
const CVE_LEVEL_COLORS = {
  Critical: 'red',
  High: 'lightRed',
  Medium: 'yellow',
  Low: 'gray',
  None: 'lightGray',
};
const SLO_FILTERS = [
  { label: '是', value: 1 },
  { label: '否', value: 0 },
];
const CVE_COLUMNS = [
  {
    label: 'CVETable.CVENo',
    prop: 'cveNum',
    fixed: true,
    link: true,
    url: 'cveNumUrl',
    filterAble: true,
  },
  {
    label: 'CVETable.IssueID',
    prop: 'issueId',
    fixed: true,
    link: true,
    url: 'issueUrl',
    filterAble: true,
  },
  {
    label: 'CVETable.issueCreateTime',
    prop: 'issueCreatedTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
    sortable: 'custom',
  },
  {
    label: 'CVETable.CVELevel',
    prop: 'cveLevel',
    name: 'cveLevel',
    filters: CVE_LEVEL_FILTERS,
    hasBgColor: true,
    filterAble: true,
  },
  {
    label: 'CVETable.vulnerabilityStatus',
    prop: 'issueCustomizeState',
    filterAble: true,
  },
  {
    label: 'CVETable.IssueState',
    prop: 'issueState',
    name: 'issueState',
    filters: ISSUE_STATE_FILTERS,
    filterAble: true,
  },
  {
    label: 'CVETable.CVERecDuration',
    prop: 'cveRecDuration',
    minWidth: '150',
    fixedNumber: 2,
  },
  {
    label: 'CVETable.CVECloseDuration',
    prop: 'cveClosedDuration',
    minWidth: '150',
  },
  {
    label: 'CVETable.rpmPublicTime',
    prop: 'rpmPublicTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
  },
  {
    label: `${community}社区评分`,
    prop: 'cvssScore',
    score: true,
  },
  { label: 'CVETable.NVDScore', prop: 'nvdScore', score: true },
  {
    label: 'CVETable.affectedSoftware',
    prop: 'affectedSoftware',
    minWidth: '150',
    filterAble: true,
  },
  {
    label: 'CVETable.isSLO',
    prop: 'isSlo',
    minWidth: '150',
    name: 'isSlo',
    filters: SLO_FILTERS,
    filterAble: true,
  },
  {
    label: 'CVETable.planClosedTime',
    prop: 'issuePlanClosedTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
    minWidth: '300',
  },
  {
    label: 'CVETable.creator',
    prop: 'userLogin',
  },
  {
    label: 'CVETable.CVEPublicTime',
    prop: 'cvePublicTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
  },
  {
    label: 'CVETable.SAPublicTime',
    prop: 'saPublicTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
  },
  {
    label: 'CVETable.affectedBranchs',
    prop: 'affectedBranches',
    queryProp: 'branch',
    name: 'affectedBranchesList',
    minWidth: '350',
    filterAble: true,
    showToolTip: true,
  },
  {
    label: 'CVETable.unaffectedBranchs',
    prop: 'unaffectedBranches',
    queryProp: 'branch',
    name: 'unaffectedBranchesList',
    minWidth: '350',
    filterAble: true,
    showToolTip: true,
  },
  {
    label: 'CVETable.notAnalyzeDbranchs',
    prop: 'notAnalyzedBranches',
    queryProp: 'branch',
    name: 'notAnalyzedBranchesList',
    minWidth: '350',
    filterAble: true,
    showToolTip: true,
  },
  {
    label: 'CVETable.openeulerScore',
    prop: 'organizationScore',
    minWidth: '150',
  },
  { label: 'CVETable.milestone', prop: 'milestone', minWidth: '350' },
  { label: 'CVETable.IssueURL', prop: 'issueUrl', minWidth: '350', link: true },
  { label: 'CVETable.issueLabels', prop: 'issueLabels', minWidth: '250' },
  { label: 'CVETable.SIG', prop: 'sig' },
  { label: 'cve.maintenance', prop: 'personLabel' },
  { label: 'CVETable.person', prop: 'person' },
];

const VULNERABILITIES_COLUMNS = [
  { prop: 'name', minWidth: 100 },
  { label: 'CVETable.max', prop: 'max', tip: 'cve.maxTip', minWidth: 100 },
  {
    label: 'CVETable.current',
    prop: 'currentCount',
    tip: 'cve.currentTip',
    minWidth: 100,
  },
  {
    label: 'CVETable.total',
    prop: 'totalYear',
    tip: 'cve.totalTip',
    minWidth: 100,
  },
];

const VULNERABILITIES_STATISTICS_COLUMNS = [
  { label: 'CVETable.month', prop: 'year_month' },
  {
    label: 'CVETable.averagePerceptionHour',
    prop: 'avg',
    tip: 'cve.avgPerceiveTip',
  },
  {
    label: 'CVETable.lte12',
    headerClass: 'success',
    children: [
      { label: 'CVETable.CVEAccount', prop: 'lte12Count' },
      {
        label: 'CVETable.CVEProportion',
        prop: 'lte12Ratio',
        tip: 'cve.CVEProportionTip',
      },
    ],
  },
  {
    label: 'CVETable.gte12',
    headerClass: 'warning',
    children: [
      { label: 'CVETable.CVEAccount', prop: 'gte12Count' },
      {
        label: 'CVETable.CVEProportion',
        prop: 'gte12Ratio',
        tip: 'cve.CVEProportionTip',
      },
    ],
  },
  {
    label: 'CVETable.lte24',
    headerClass: 'success',
    children: [
      { label: 'CVETable.CVEAccount', prop: 'lte24Count' },
      {
        label: 'CVETable.CVEProportion',
        prop: 'lte24Ratio',
        tip: 'cve.CVEProportionTip',
      },
    ],
  },
  {
    label: 'CVETable.lte48',
    headerClass: 'warning',
    children: [
      { label: 'CVETable.CVEAccount', prop: 'lte48Count' },
      {
        label: 'CVETable.CVEProportion',
        prop: 'lte48Ratio',
        tip: 'cve.CVEProportionTip',
      },
    ],
  },
];

const VTOPIA_STATISTICS_COLUMNS = [
  {
    label: 'CVETable.month',
    prop: 'year_month',
    sortable: true,
    minWidth: 100,
  },
  { label: 'CVETable.totalVulnerabilities', prop: 'total', minWidth: 100 },
  { label: 'CVETable.vtopiaAccount', prop: 'vtopia', minWidth: 100 },
  {
    label: 'CVETable.vtopiaProportion',
    prop: 'ratio',
    minWidth: 100,
    rate: true,
  },
];
const MAJUN_STATISTICS_COLUMNS = [
  {
    label: 'CVETable.month',
    prop: 'year_month',
    sortable: true,
    minWidth: 100,
  },
  { label: 'CVETable.totalVulnerabilities', prop: 'total', minWidth: 60 },
  { label: 'CVETable.majunAccount', prop: 'majun', minWidth: 60 },
  {
    label: 'CVETable.majunProportion',
    prop: 'majunRatio',
    minWidth: 100,
    rate: true,
  },
  { label: 'CVETable.vtopiaAccount', prop: 'vtopia', minWidth: 60 },
  {
    label: 'CVETable.vtopiaProportion',
    prop: 'ratio',
    minWidth: 100,
    rate: true,
  },
  { label: 'CVETable.otherAccount', prop: 'others', minWidth: 60 },
  {
    label: 'CVETable.otherProportion',
    prop: 'otherRatio',
    minWidth: 100,
    rate: true,
  },
];
const AWARENESS_DETAIL_COLUMNS = [
  { type: 'selection', width: '50' },
  {
    label: 'CVETable.vulnerabilityNo',
    prop: 'cveNum',
    link: true,
    url: 'cveNumUrl',
    filterAble: true,
  },
  {
    label: 'CVETable.IssueID',
    prop: 'issueId',
    link: true,
    url: 'issueUrl',
    filterAble: true,
  },
  {
    label: 'CVETable.publicationTime',
    prop: 'cvePublicTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
    sortable: 'custom',
  },
  {
    label: 'CVETable.pushTime',
    prop: 'issueCreatedTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
  },
  {
    label: 'CVETable.identifyAffectedTime',
    prop: 'cveVtopiaRecTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
  },
  {
    label: 'CVETable.perceivedDuration',
    prop: 'cveRecDuration',
    tip: [
      'cve.perceivedDurationTip1',
      'cve.perceivedDurationTip2',
      'cve.perceivedDurationTip3',
      'cve.perceivedDurationTip4',
    ],
  },
  {
    label: 'CVETable.affectedSoftware',
    prop: 'affectedSoftware',
    filterAble: true,
  },
  { label: 'CVETable.creator', prop: 'userLogin', filterAble: true },
];

const REPAIR_PENDING_COLUMNS1 = [
  { type: 'selection', width: '50' },
  {
    label: 'CVETable.vulnerabilityNo',
    prop: 'cveNum',
    url: 'cveNumUrl',
    fixed: true,
    link: true,
    filterAble: true,
  },
  {
    label: 'CVETable.IssueID',
    link: true,
    url: 'issueUrl',
    fixed: true,
    prop: 'issueId',
    filterAble: true,
  },
  {
    label: 'CVETable.affectedSoftware',
    prop: 'affectedSoftware',
    filterAble: true,
  },
  {
    label: 'CVETable.issueCreateTime',
    prop: 'issueCreatedTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
    sortable: 'custom',
  },
  {
    label: 'CVETable.planClosedTime',
    prop: 'issuePlanClosedTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
  },
  { label: 'CVETable.vulnerabilityStatus', prop: 'issueCustomizeState' },
  {
    label: 'CVETable.pendingBranchRelease',
    prop: 'branch',
    showToolTip: true,
  },
];

const REPAIR_PENDING_COLUMNS2 = [
  {
    label: 'CVETable.CVELevel',
    prop: 'cveLevel',
    filters: CVE_LEVEL_FILTERS,
    name: 'cveLevel',
    hasBgColor: true,
    filterAble: true,
  },
  { label: 'CVETable.SIG', prop: 'sig' },
  { label: 'cve.maintenance', prop: 'personLabel' },
  { label: 'CVETable.person', prop: 'person' },
];

const CVE_REPAIR_DETAIL_COLUMNS = [
  { type: 'selection', width: '50' },
  {
    label: 'CVETable.vulnerabilityNo',
    prop: 'cveNum',
    url: 'cveNumUrl',
    fixed: true,
    link: true,
    filterAble: true,
  },
  {
    label: 'CVETable.IssueID',
    link: true,
    url: 'issueUrl',
    fixed: true,
    prop: 'issueId',
    filterAble: true,
  },
  {
    label: 'CVETable.affectedSoftware',
    prop: 'affectedSoftware',
    filterAble: true,
  },
  { label: 'CVETable.SIG', prop: 'sig', filterAble: true },
  {
    label: 'CVETable.issueCreateTime',
    prop: 'issueCreatedTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
    sortable: 'custom',
  },
  {
    label: 'CVETable.planClosedTime',
    prop: 'issuePlanClosedTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
  },
  {
    label: 'CVETable.vulnerabilityStatus',
    prop: 'issueCustomizeState',
    filterAble: true,
  },
  {
    label: 'CVETable.rpmPublicTime',
    prop: 'rpmPublicTime',
    time: true,
    formatString: 'YYYY-MM-DD',
    refresh: true,
  },
  {
    label: 'CVETable.repairStartTime',
    prop: 'cveRepairStartTime',
    filterAble: true,
  },
  {
    label: `${community}社区评分`,
    prop: 'cvssScore',
    filterAble: true,
    score: true,
  },
  {
    label: 'CVETable.NVDScore',
    prop: 'nvdScore',
    filterAble: true,
    score: true,
  },
  {
    label: 'CVETable.affectedBranchs',
    prop: 'affectedBranches',
    name: 'affectedBranchesList',
    queryProp: 'branch',
    minWidth: '350',
    filterAble: true,
    showToolTip: true,
  },
  {
    label: 'CVETable.unaffectedBranchs',
    prop: 'unaffectedBranches',
    queryProp: 'branch',
    name: 'unaffectedBranchesList',
    minWidth: '350',
    filterAble: true,
    showToolTip: true,
  },
  {
    label: 'CVETable.notAnalyzeDbranchs',
    prop: 'notAnalyzedBranches',
    queryProp: 'branch',
    name: 'notAnalyzedBranchesList',
    minWidth: '350',
    filterAble: true,
    showToolTip: true,
  },
  {
    label: 'CVETable.FixedBranch',
    prop: 'affectedBranchesRepairs',
    name: 'affectedBranchesRepair',
    queryProp: 'branch',
    minWidth: '350',
    filterAble: true,
    showToolTip: true,
  },
  {
    label: 'CVETable.RepairIntermediateBranch',
    prop: 'affectedBranchesOpens',
    name: 'affectedBranchesOpen',
    queryProp: 'branch',
    minWidth: '350',
    filterAble: true,
    showToolTip: true,
  },
  {
    label: 'CVETable.UnrepairBranch',
    prop: 'affectedBranchesUnRepairs',
    name: 'affectedBranchesUnRepair',
    queryProp: 'branch',
    minWidth: '350',
    filterAble: true,
    showToolTip: true,
  },
  {
    label: 'CVETable.CVELevel',
    prop: 'cveLevel',
    filters: CVE_LEVEL_FILTERS,
    name: 'cveLevel',
    hasBgColor: true,
    filterAble: true,
  },
  { label: 'CVETable.CVECloseDuration', prop: 'cveClosedDuration' },
  {
    label: 'CVETable.isSLO',
    prop: 'isSlo',
    name: 'isSlo',
    filters: SLO_FILTERS,
    filterAble: true,
  },
  { label: 'cve.maintenance', prop: 'personLabel' },
  { label: 'CVETable.person', prop: 'person' },
  { label: 'CVETable.overdueRemark', prop: 'overdueRemark' },
];

const SLO_ACHIEVING_RATE_COLUMNS = [
  { label: 'CVETable.softwareName', prop: 'softwareName', minWidth: 110 },
  { label: 'CVETable.CVETotalNum', prop: 'CVETotalNum', minWidth: 110 },
  { label: 'CVETable.achieveNum', prop: 'achieveNum', minWidth: 110 },
  { label: 'CVETable.achievingRate', prop: 'achievingRate', minWidth: 110 },
];

const SLO_RATE_COLUMNS = [
  { label: 'CVETable.month', prop: 'year_month', sortable: true },
  {
    label: 'CVETable.all',
    headerClass: 'success',
    children: [
      { label: 'CVETable.total', prop: 'total' },
      { label: 'CVETable.achieveNum', prop: 'sloNum' },
      { label: 'CVETable.achievingRate', prop: 'sloRate' },
    ],
  },
  {
    label: 'CVETable.gte9',
    headerClass: 'error',
    children: [
      { label: 'CVETable.total', prop: 'gteNineTotal' },
      {
        label: 'CVETable.achieveNum',
        prop: 'gteNineSloNum',
        tip: 'cve.achieveNum9Tip',
      },
      {
        label: 'CVETable.achievingRate',
        prop: 'gteNineSloRate',
        tip: 'cve.achievingRateTip9',
      },
    ],
  },
  {
    label: 'CVETable.gte7',
    headerClass: 'warning',
    children: [
      { label: 'CVETable.total', prop: 'gteSevenTotal' },
      {
        label: 'CVETable.achieveNum',
        prop: 'gteSevenSloNum',
        tip: 'cve.achieveNum7Tip',
      },
      {
        label: 'CVETable.achievingRate',
        prop: 'gteSevenSloRate',
        tip: 'cve.achievingRateTip9',
      },
    ],
  },
  {
    label: 'CVETable.gte0',
    headerClass: 'primary',
    children: [
      { label: 'CVETable.total', prop: 'ltSevenTotal' },
      {
        label: 'CVETable.achieveNum',
        prop: 'ltSevenSloNum',
        tip: 'cve.achieveNum0Tip',
      },
      {
        label: 'CVETable.achievingRate',
        prop: 'ltSevenSloRate',
        tip: 'cve.achievingRateTip9',
      },
    ],
  },
];
const TOP20_COLUMNS = [
  { type: 'index', width: '80' },
  { label: 'CVETable.softwareName', prop: 'software' },
  { label: 'CVETable.CVETotalNum', prop: 'total' },
  { label: 'CVETable.achieveNum', prop: 'sloNum', tip: 'cve.achieveNumTip' },
  {
    sortable: 'custom',
    label: 'CVETable.achievingRate',
    rate: true,
    tip: 'cve.achievingRateTip',
    prop: 'sloRate',
  },
];
const SIG_COLUMNS = [
  { type: 'index', width: '80' },
  { label: 'SIG', prop: 'sig' },
  { label: 'CVETable.achieveNum', prop: 'sloNum', tip: 'cve.achieveNumTip' },
  { label: 'CVETable.CVETotalNum', prop: 'total' },
  {
    label: 'CVETable.achievingRate',
    prop: 'sloRate',
    tip: 'cve.achievingRateTip',
    sortable: 'custom',
    rate: true,
  },
];
const REPOSITORY_COLUMNS = [
  { label: 'CVETable.name', prop: 'name', filterAble: true },
  { label: 'CVETable.branchFrom', prop: 'branchFrom' },
  { label: 'CVETable.branchTo', prop: 'branchTo' },
  { label: 'CVETable.date', prop: 'date' },
  { label: 'ruleConfigure.tag', prop: 'flag' },
];
const TERM_COLUMNS = [
  {
    label: 'CVETable.month',
    prop: 'year_month',
  },
  {
    label: 'CVETable.all',
    headerClass: 'success',
    children: [
      { label: 'CVETable.total', prop: 'total' },
      { label: 'CVETable.unexpiredNumber', prop: 'noOverdueNum' },
      { label: 'CVETable.unexpiredRate', prop: 'noOverdueRate' },
    ],
  },
  {
    label: 'CVETable.gte9',
    headerClass: 'error',
    children: [
      { label: 'CVETable.total', prop: 'gteNineTotal' },
      { label: 'CVETable.unexpiredNumber', prop: 'gteNineNoOverdueNum' },
      { label: 'CVETable.unexpiredRate', prop: 'gteNineNoOverdueRate' },
    ],
  },
  {
    label: 'CVETable.gte7',
    headerClass: 'warning',
    children: [
      { label: 'CVETable.total', prop: 'gteSevenTotal' },
      { label: 'CVETable.unexpiredNumber', prop: 'gteSevenNoOverdueNum' },
      { label: 'CVETable.unexpiredRate', prop: 'gteSevenNoOverdueRate' },
    ],
  },
  {
    label: 'CVETable.gte0',
    headerClass: 'primary',
    children: [
      { label: 'CVETable.total', prop: 'ltSevenTotal' },
      { label: 'CVETable.unexpiredNumber', prop: 'ltSevenNoOverdueNum' },
      { label: 'CVETable.unexpiredRate', prop: 'ltSevenNoOverdueRate' },
    ],
  },
  {
    label: 'CVETable.operate',
    prop: 'operate',
    width: '80',
    button: [
      {
        text: 'platformRelease.download',
        type: 'primary',
        size: 'mini',
        plain: true,
        fnName: 'downloadMonthExcel',
        disabled: false,
        icon: 'iconfont icon-download16418061978571',
      },
    ],
  },
];

const COMMON_OVERDUE_COLUMNS1 = [
  { type: 'selection', width: '50' },
  {
    label: 'CVETable.vulnerabilityNo',
    prop: 'cveNum',
    name: 'cveNum',
    link: true,
    url: 'cveNumUrl',
    filterAble: true,
  },
  {
    label: 'CVETable.IssueID',
    prop: 'issueId',
    link: true,
    url: 'issueUrl',
  },
  {
    label: 'CVETable.creationDate',
    prop: 'issueCreatedTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
    name: 'issueCreatedTime',
  },
  { label: 'CVETable.repairStartTime', prop: 'cveRepairStartTime' },
  {
    label: 'CVETable.plannedSettlementDate',
    prop: 'issuePlanClosedTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
    name: 'issuePlanClosedTime',
  },
];
const COMMON_OVERDUE_COLUMNS2 = [
  {
    label: `${community}社区评分`,
    prop: 'cvssScore',
    name: 'cvssScore',
    score: true,
  },
  { label: 'CVETable.NVDScore', prop: 'nvdScore', score: true },
  {
    label: 'CVETable.softwarePackage',
    prop: 'affectedSoftware',
    name: 'affectedSoftware',
    filterAble: true,
  },
  {
    label: 'CVETable.rpmPublicTime',
    prop: 'rpmPublicTime',
    time: true,
    formatString: 'YYYY-MM-DD',
    filterAble: true,
    name: 'rpmPublicTimeList',
  },
  {
    label: 'CVETable.responsibleSIG',
    prop: 'sig',
    name: 'sig',
  },
  {
    label: 'cve.maintenance',
    prop: 'personLabel',
    name: 'personLabel',
  },
  { label: 'CVETable.overdueRemark', prop: 'overdueRemark' },
  { label: 'CVETable.affectedBranchs', prop: 'affectedBranches' },
  { label: 'CVETable.notAnalyzeDbranchs', prop: 'notAnalyzedBranches' },
];
const OVERDUE_WARNING_COLUMNS = [
  ...COMMON_OVERDUE_COLUMNS1,
  {
    label: 'CVETable.daysRemaining',
    prop: 'overdueWarningTime',
    name: 'warningOrAlarm',
  },
  {
    label: 'CVETable.vulnerabilityStatus',
    prop: 'issueCustomizeState',
    name: 'state',
  },
  ...COMMON_OVERDUE_COLUMNS2,
];

const OVERDUE_ALARM_COLUMNS = [
  ...COMMON_OVERDUE_COLUMNS1,
  {
    label: 'CVETable.overdueDays',
    prop: 'overdueAlarmTime',
    name: 'warningOrAlarm',
  },
  {
    label: 'CVETable.vulnerabilityStatus',
    prop: 'issueCustomizeState',
    name: 'state',
  },
  ...COMMON_OVERDUE_COLUMNS2,
];

const PERSON_COLUMNS = [
  { type: 'selection', width: '50' },
  {
    label: 'CVETable.softwarePackage',
    prop: 'software',
    name: 'software',
    filterAble: true,
  },
  {
    label: 'CVETable.responsibleSIG',
    prop: 'sig',
    name: 'sig',
    filterAble: true,
  },
  {
    label: 'CVETable.responsibleTeam',
    prop: 'personLabel',
    name: 'personLabel',
    filterAble: true,
  },
  {
    label: 'CVETable.person',
    prop: 'person',
    name: 'person',
    filterAble: true,
  },
  {
    label: 'CVETable.operate',
    prop: 'operate',
    auth: 'person_liable_data:update;person_liable_data:delete',
    button: [
      {
        text: 'platformRelease.edit',
        type: 'info',
        size: 'mini',
        plain: true,
        fnName: 'handleUpdate',
        disabled: false,
        icon: 'iconfont icon-bianji1-copy',
        auth: 'person_liable_data:update',
      },
      {
        text: 'platformRelease.delete',
        type: 'info',
        size: 'mini',
        plain: true,
        fnName: 'handleDelete',
        disabled: false,
        icon: 'iconfont icon-shanchu',
        auth: 'person_liable_data:delete',
      },
    ],
  },
];

const PERSON_FORMITEMS = [
  { label: 'CVETable.softwarePackage', prop: 'software' },
  { label: 'CVETable.responsibleSIG', prop: 'sig' },
  { label: 'CVETable.responsibleTeam', prop: 'personLabel' },
  { label: 'CVETable.person', prop: 'person' },
];

const PERSON_BATCH_MODIFY_FORMITEMS = [
  { label: 'CVETable.responsibleTeam', prop: 'personLabels' },
  { label: 'CVETable.person', prop: 'persons' },
];

const OPETATION_LOG_COLUMNS = [
  { label: 'daily.date', prop: 'operationDate' },
  {
    label: 'log.module',
    prop: 'operationModule',
    name: 'operationModules',
    filterAble: true,
  },
  {
    label: 'log.type',
    prop: 'operation',
    name: 'operations',
    filterAble: true,
  },
  { label: 'staticCheck.scanning.remark', prop: 'remark', showToolTip: true },
  {
    label: 'home.trigger',
    prop: 'userName',
    name: 'userNames',
    filterAble: true,
  },
  {
    label: 'home.hint.detail',
    prop: 'detail',
    width: '120',
    button: [
      {
        text: 'platformRelease.detail',
        type: 'info',
        size: 'mini',
        plain: true,
        fnName: 'handleLogDetail',
        disabled: false,
        unShow: 'noDetail',
        icon: 'el-icon-view',
      },
    ],
  },
];

const OPERATION_TYPE = {
  perception: '漏洞感知异常设置',
  repair: '漏洞修复异常设置',
  duplicateReport: '重复单异常设置',
  personAdd: '新增维护责任表数据',
  personUpdate: '修改维护责任表数据',
  personDelete: '删除维护责任表数据',
  personImport: '维护责任表导入',
  abnormalRevoke: '撤销异常设置',
  repairStartTime: '设置修复起始时间',
  overdueRemark: '设置超期预警/告警备注',
  submitIssueBill: '上传Issue单',
  stockVulPerception: '漏洞感知存量漏洞设置',
  stockVulRevoke: '撤销存量漏洞设置',
};

const ABNORMAL_COLUMNS = [
  { type: 'selection', width: '50' },
  {
    label: 'CVETable.vulnerabilityNo',
    prop: 'cveNum',
    fixed: true,
    link: true,
    url: 'cveNumUrl',
    filterAble: true,
  },
  {
    label: 'CVETable.IssueID',
    prop: 'issueId',
    link: true,
    url: 'issueUrl',
    fixed: true,
    filterAble: true,
  },
  { label: 'CVETable.abnormalOperator', prop: 'abnormalOperator' },
  { label: 'CVETable.abnormalCreateTime', prop: 'abnormalCreateTime' },
  { label: 'cve.abnormalReason', prop: 'abnormalReason', showToolTip: true },
  { label: 'CVETable.abnormalState', prop: 'abnormalState' },
  {
    label: 'CVETable.affectedSoftware',
    prop: 'affectedSoftware',
    filterAble: true,
  },
  {
    label: 'CVETable.issueCreateTime',
    prop: 'issueCreatedTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
  },
  {
    label: 'CVETable.planClosedTime',
    prop: 'issuePlanClosedTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
    minWidth: '250',
  },
  { label: `${community}社区评分`, prop: 'cvssScore', score: true },
  {
    label: 'CVETable.CVELevel',
    prop: 'cveLevel',
    name: 'cveLevel',
    hasBgColor: true,
  },
  {
    label: 'CVETable.rpmPublicTime',
    prop: 'rpmPublicTime',
    time: true,
    formatString: 'YYYY-MM-DD',
  },
  { label: 'CVETable.CVECloseDuration', prop: 'cveClosedDuration' },
  {
    label: 'CVETable.vulnerabilityStatus',
    prop: 'issueCustomizeState',
    filterAble: true,
  },
  {
    label: 'CVETable.isSLO',
    prop: 'isSlo',
    name: 'isSlo',
    filters: SLO_FILTERS,
    filterAble: true,
  },
  { label: 'CVETable.SIG', prop: 'sig' },
  { label: 'cve.maintenance', prop: 'personLabel' },
  { label: 'CVETable.person', prop: 'person' },
  { label: 'CVETable.creator', prop: 'userLogin' },
];

const CVE_PENDING_REPORT_COLUMNS = [
  ...REPAIR_PENDING_COLUMNS1,
  { label: `${community}社区评分`, prop: 'cvssScore', score: true },
  ...REPAIR_PENDING_COLUMNS2,
];

const CVE_SUBMIT_COLUMNS = [
  { label: 'CVETable.vulnerabilityNo', prop: 'cveId' },
  { label: 'communityPanel.community', prop: 'projectName' },
  { label: 'CVETable.issueBillStatus', prop: 'issueBillStatus' },
  { label: 'CVETable.softwarePackage', prop: 'software' },
  { label: 'platformRelease.versionNum', prop: 'version' },
  { label: 'CVETable.vulnDescEn', prop: 'vulnDescEn' },
  { label: 'CVETable.vulnDescZh', prop: 'vulnDescZh' },
  { label: `${community}社区评分`, prop: 'cvssValue', score: true },
  { label: 'CVETable.cvssVer', prop: 'cvssVer' },
  { label: 'CVETable.attackVector', prop: 'attackVector' },
  { label: 'CVETable.officialPublishDate', prop: 'officialPublishDate' },
  { label: 'CVETable.issueBillCreateTime', prop: 'createTime' },
  { label: 'CVETable.operatorBillName', prop: 'operatorName' },
  {
    label: 'CVETable.IssueID',
    link: true,
    url: 'issueUrl',
    prop: 'issueId',
  },
  {
    label: 'CVETable.issueCreateTime',
    prop: 'issueCreatedTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
    sortable: 'custom',
  },
  { label: 'CVETable.submitorType', prop: 'flag' },
];

const CVE_EMAIL_COLUMNS = [
  { label: 'platformRelease.name', prop: 'name', width: '200' },
  { label: 'CVETable.recipientMailbox', prop: 'personNotice' },
  {
    label: 'CVETable.operate',
    prop: 'operate',
    width: '200',
    auth: 'overdue_mail:update;overdue_mail:delete',
    button: [],
  },
];

function addMonth(date) {
  return dayjs(date).add(1, 'month').format('YYYY-MM');
}

function formatSeriesTime(monthrange) {
  if (monthrange && monthrange.length) {
    return [
      {
        startTime: monthrange && monthrange[0] ? monthrange[0] : '',
        endTime: monthrange && monthrange[1] ? addMonth(monthrange[1]) : '',
      },
    ];
  } else {
    return [];
  }
}

function addDate(date) {
  return dayjs(date).add(1, 'day').format('YYYY-MM-DD');
}

function formatQueryTime(daterange) {
  if (daterange && daterange.length) {
    return [
      {
        startTime: daterange && daterange[0] ? daterange[0] : '',
        endTime: daterange && daterange[1] ? addDate(daterange[1]) : '',
      },
    ];
  } else {
    return [];
  }
}

const STOCK_COLUMNS = [
  { type: 'selection', width: '50' },
  {
    label: 'CVETable.vulnerabilityNo',
    prop: 'cveNum',
    link: true,
    url: 'cveNumUrl',
    // filterAble: true
  },
  {
    label: 'CVETable.IssueID',
    prop: 'issueId',
    link: true,
    url: 'issueUrl',
    // filterAble: true
  },
  { label: 'CVETable.stockOperator', prop: 'lnventoryOperator' },
  { label: 'CVETable.stockCreateTime', prop: 'lnventoryCreateTime' },
  { label: 'CVETable.stockReason', prop: 'lnventoryReason', showToolTip: true },
  {
    label: 'CVETable.publicationTime',
    prop: 'cvePublicTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
    sortable: 'custom',
  },
  {
    label: 'CVETable.pushTime',
    prop: 'issueCreatedTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
  },
  {
    label: 'CVETable.identifyAffectedTime',
    prop: 'cveVtopiaRecTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
  },
  {
    label: 'CVETable.perceivedDuration',
    prop: 'cveRecDuration',
    tip: [
      'cve.perceivedDurationTip1',
      'cve.perceivedDurationTip2',
      'cve.perceivedDurationTip3',
      'cve.perceivedDurationTip4',
    ],
  },
  { label: 'CVETable.affectedSoftware', prop: 'affectedSoftware' },
  { label: 'CVETable.creator', prop: 'userLogin' },
];

// 软件包维度统计
const SOFTWARE_REPAIR_COLUMNS = [
  {
    label: 'CVETable.softwarePackage',
    prop: '_id',
    queryProp: 'software',
    filterAble: true,
  },
  {
    label: 'CVETable.responsibleSIG',
    prop: 'sig',
    filterAble: true,
  },
  {
    label: 'CVETable.totalVulnerabilities',
    prop: 'total',
    fnName: 'openDialog',
  },
];

// 分支修复统计
const BRANCH_REPAIR_STATISTICS_COLUMNS = [
  { label: 'common.branch', prop: 'branch', showToolTip: true },
  { label: 'CVETable.Fixed', prop: 'repair', fnName: 'openDialog' },
  {
    label: 'CVETable.RepairIntermediate',
    prop: 'repairing',
    fnName: 'openDialog',
  },
  { label: 'CVETable.unrepair', prop: 'noRepair', fnName: 'openDialog' },
  { label: 'CVETable.unaffected', prop: 'unAffected', fnName: 'openDialog' },
  { label: 'CVETable.notAnalyzed', prop: 'noAnalyze', fnName: 'openDialog' },
  { label: 'CVETable.notRepair', prop: 'unRepair', fnName: 'openDialog' },
];

// issue状态统计
const ISSUE_STATUS_STATISTICS_COLUMNS = [
  { label: 'cve.completed', prop: '已完成', fnName: 'openDialog' },
  { label: 'cve.agency', prop: '待办的', fnName: 'openDialog' },
  { label: 'cve.rejected', prop: '已拒绝', fnName: 'openDialog' },
  { label: 'cve.suspended', prop: '已挂起', fnName: 'openDialog' },
  { label: 'cve.progressing', prop: '进行中', fnName: 'openDialog' },
];

// 漏洞等级统计
const VULNERABILITY_LEVEL_STATISTICS_COLUMNS = [
  { label: 'common.branch', prop: 'branch', showToolTip: true },
  {
    label: 'CVETable.Critical',
    prop: 'nine',
    tip: '(>= 9.0)',
    fnName: 'openDialog',
  },
  {
    label: 'vulnerabilityScanning.high',
    prop: 'sevenNine',
    tip: '(8.9 >= Score >= 7.0)',
    fnName: 'openDialog',
  },
  {
    label: 'vulnerabilityScanning.medium',
    prop: 'fourSeven',
    tip: '(6.9 >= Score >= 4.0)',
    fnName: 'openDialog',
  },
  {
    label: 'vulnerabilityScanning.low',
    prop: 'zeroFour',
    tip: '(3.9 >= Score >= 0.1)',
    fnName: 'openDialog',
  },
  {
    label: 'CVETable.None',
    prop: 'zero',
    tip: '(0.0)',
    fnName: 'openDialog',
  },
];

// 友商PK统计
const PK_STATISTICS_COLUMNS = [
  {
    label: 'CVETable.softwarePackage',
    prop: 'software',
    fnName: 'openDialog',
    name: 'softwareList',
    filterAble: true,
  },
  { label: 'CVETable.OETotalNum', prop: 'count', txtClassName: 'countColor' },
  {
    label: 'CVETable.OEFixedNum',
    prop: 'isRepair',
    txtClassName: 'isRepairColor',
  },
  {
    label: 'CVETable.OEDifferencesNum',
    prop: 'compareCount',
    txtClassName: 'compareCountColor',
    sortable: true,
  },
  {
    label: 'CVETable.vulnFixedNum',
    children: [
      {
        label: 'CVETable.RedHat',
        prop: 'redHotCount',
        txtClassName: 'redHotCountColor',
      },
      {
        label: 'CVETable.longxi',
        prop: 'longixCount',
        txtClassName: 'longixCountColor',
      },
    ],
  },
];

// cve详情
const CVE_DETAIL_COLUMNS = [
  { label: 'CVETable.vulnerabilityNo', prop: 'cveNum' },
  {
    label: 'CVETable.IssueID',
    prop: 'issueId',
    link: true,
    url: 'issueUrl',
  },
  { label: 'CVETable.affectedSoftware', prop: 'affectedSoftware' },
  { label: 'CVETable.vulnerabilityStatus', prop: 'issueCustomizeState' },
  {
    label: 'vulnerabilityScanning.vulnLevel',
    prop: 'cveLevel',
    hasBgColor: true,
  },
  {
    label: `${community}社区评分`,
    prop: 'cvssScore',
    score: true,
  },
  { label: 'CVETable.SIG', prop: 'sig' },
  {
    label: 'CVETable.issueCreateTime',
    prop: 'issueCreatedTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
    showToolTip: true,
  },
  { label: 'CVETable.reason', prop: 'reason', showToolTip: true },
];

// 友商PK详情
const PK_STATISTICS_DETAIL_COLUMNS = [
  {
    label: 'CVETable.CVENo',
    prop: 'cveId',
    name: 'cveList',
    queryProp: 'cveList',
    filterAble: true,
  },
  {
    label: 'CVETable.oeRepaired',
    prop: 'oeIsRepair',
    name: 'oeIsRepairList',
    queryProp: 'oeRepair',
    filterAble: true,
  },
  {
    label: 'CVETable.RedHat',
    children: [
      {
        label: 'CVETable.repaired',
        prop: 'redHotIsRepair',
      },
      {
        label: 'daily.url',
        prop: 'redHotFixId',
        link: true,
        url: 'redHotFixUrl',
      },
    ],
  },
  {
    label: 'CVETable.longxi',
    children: [
      {
        label: 'CVETable.repaired',
        prop: 'longxiIsRepair',
      },
      {
        label: 'daily.url',
        prop: 'longxiFixId',
        link: true,
        url: 'longxiFixUrl',
      },
    ],
  },
];
// SIG组漏洞修复统计
const SIG_REPAIR_COLUMNS = [
  {
    label: 'CVETable.sigGroupName',
    prop: 'sig',
  },
  {
    label: 'vulnerabilityScanning.vulnerabilities',
    prop: 'total',
  },
  {
    label: 'CVETable.repairsNum',
    prop: 'repair',
  },
  {
    label: 'CVETable.repairRate',
    prop: 'repairRate',
  },
];

// 友商修复PK统计（分数）
const PK_REPAIR_STATISTICS_SCORE_COLUMNS = [
  {
    label: 'CVETable.softwarePackage',
    prop: 'software',
    name: 'softwareList',
    filterAble: true,
  },
  {
    label: 'CVETable.OETotalNum',
    prop: 'count',
  },
  {
    label: 'CVETable.vulnFixedNum',
    children: [
      {
        label: 'CVETable.openEuler',
        prop: 'isRepair',
        txtClassName: 'isRepairColor',
      },
      {
        label: 'CVETable.RedHat',
        prop: 'redHotIsRepair',
        txtClassName: 'redHotIsRepairColor',
      },
      {
        label: 'CVETable.longxi',
        prop: 'longXiIsRepair',
        txtClassName: 'longXiIsRepairColor',
      },
    ],
  },
  {
    label: 'CVETable.gte9',
    children: [
      {
        label: 'CVETable.openEuler',
        prop: 'oeNineScore',
        txtClassName: 'oeNineScoreColor',
      },
      {
        label: 'CVETable.RedHat',
        prop: 'redHotNineScore',
        txtClassName: 'redHotNineScoreColor',
      },
      {
        label: 'CVETable.longxi',
        prop: 'longXiNineScore',
        txtClassName: 'longXiNineScoreColor',
      },
    ],
  },
  {
    label: 'CVETable.gte7',
    children: [
      {
        label: 'CVETable.openEuler',
        prop: 'oeSevenScore',
        txtClassName: 'oeSevenScoreColor',
      },
      {
        label: 'CVETable.RedHat',
        prop: 'redHotSevenScore',
        txtClassName: 'redHotSevenScoreColor',
      },
      {
        label: 'CVETable.longxi',
        prop: 'longXiSevenScore',
        txtClassName: 'longXiSevenScoreColor',
      },
    ],
  },
  {
    label: 'CVETable.gte0',
    children: [
      {
        label: 'CVETable.openEuler',
        prop: 'oeZeroScore',
        txtClassName: 'oeZeroScoreColor',
      },
      {
        label: 'CVETable.RedHat',
        prop: 'redHotZeroScore',
        txtClassName: 'redHotZeroScoreColor',
      },
      {
        label: 'CVETable.longxi',
        prop: 'longXiZeroScore',
        txtClassName: 'longXiZeroScoreColor',
      },
    ],
  },
];

// 友商修复PK统计（天数）
const PK_REPAIR_STATISTICS_DAYS_COLUMNS = [
  {
    label: 'CVETable.softwarePackage',
    prop: 'software',
    name: 'softwareList',
    filterAble: true,
  },
  {
    label: 'CVETable.OETotalNum',
    prop: 'count',
  },
  {
    label: 'CVETable.vulnFixedNum',
    children: [
      {
        label: 'CVETable.openEuler',
        prop: 'isRepair',
        txtClassName: 'isRepairColor',
      },
      {
        label: 'CVETable.RedHat',
        prop: 'redHotIsRepair',
        txtClassName: 'redHotIsRepairColor',
      },
      {
        label: 'CVETable.longxi',
        prop: 'longXiIsRepair',
        txtClassName: 'longXiIsRepairColor',
      },
    ],
  },
  {
    label: 'CVETable.within7Days',
    children: [
      {
        label: 'CVETable.openEuler',
        prop: 'oeSevenDay',
        txtClassName: 'oeSevenDayColor',
      },
      {
        label: 'CVETable.RedHat',
        prop: 'redHotSevenDay',
        txtClassName: 'redHotSevenDayColor',
      },
      {
        label: 'CVETable.longxi',
        prop: 'longXiSevenDay',
        txtClassName: 'longXiSevenDayColor',
      },
    ],
  },
  {
    label: 'CVETable.within14Days',
    children: [
      {
        label: 'CVETable.openEuler',
        prop: 'oeSevenTeenDay',
        txtClassName: 'oeSevenTeenDayColor',
      },
      {
        label: 'CVETable.RedHat',
        prop: 'redHotSevenTeenDay',
        txtClassName: 'redHotSevenTeenDayColor',
      },
      {
        label: 'CVETable.longxi',
        prop: 'longXiSevenTeenDay',
        txtClassName: 'longXiSevenTeenDayColor',
      },
    ],
  },
  {
    label: 'CVETable.within30Days',
    children: [
      {
        label: 'CVETable.openEuler',
        prop: 'oeThirtyDay',
        txtClassName: 'oeThirtyDayColor',
      },
      {
        label: 'CVETable.RedHat',
        prop: 'redHotThirtyDay',
        txtClassName: 'redHotThirtyDayColor',
      },
      {
        label: 'CVETable.longxi',
        prop: 'longXiThirtyDay',
        txtClassName: 'longXiThirtyDayColor',
      },
    ],
  },
];

// 超期清单-漏洞修复率
const REPAIR_RATE_COLUMNS = [
  {
    label: 'CVETable.month',
    prop: 'month',
  },
  {
    label: 'CVETable.totalVulnerabilities',
    prop: 'total',
  },
  {
    label: 'CVETable.repairsNum',
    prop: 'isRepair',
  },
  {
    label: 'CVETable.repairRate',
    prop: 'rate',
  },
  {
    label: 'CVETable.operate',
    prop: 'operate',
    width: '80',
    button: [
      {
        text: 'platformRelease.download',
        type: 'primary',
        size: 'mini',
        plain: true,
        fnName: 'downloadMonthExcel',
        disabled: false,
        icon: 'iconfont icon-download16418061978571',
      },
    ],
  },
];

// 分支修复统计
const BRANCH_OVERDUE_COMMON_COLUMNS = [
   {
    label: 'cve.version',
    prop: 'branchName',
    showToolTip: true,
  },
  {
    label: 'CVETable.reapirStatus',
    children: [
      {
        label: 'CVETable.Fixed',
        prop: 'Fixed',
        children: [
          {
            label: 'CVETable.number',
            prop: 'repairTotal',
            showToolTip: true,
          },
          {
            label: 'CVETable.CVEProportion',
            prop: 'repairRate',
            showToolTip: true,
          },
          {
            label: 'CVETable.operate',
            prop: 'repair',
            button: [
              {
                text: 'platformRelease.download',
                type: 'primary',
                size: 'mini',
                plain: true,
                fnName: 'handleDownload',
                icon: 'iconfont icon-download16418061978571',
              },
            ],
          },
        ],
      },
      {
        label: 'CVETable.unrepair',
        prop: 'unRepair',
        children: [
          {
            label: 'CVETable.number',
            prop: 'unRepairTotal',
            showToolTip: true,
          },
          {
            label: 'CVETable.CVEProportion',
            prop: 'unRepairRate',
            showToolTip: true,
          },
          {
            label: 'CVETable.operate',
            prop: 'unRepair',
            button: [
              {
                text: 'platformRelease.download',
                type: 'primary',
                size: 'mini',
                plain: true,
                fnName: 'handleDownload',
                icon: 'iconfont icon-download16418061978571',
              },
            ],
          },
        ],
      },
      {
        label: 'CVETable.notRepair',
        prop: 'notRepair',
        children: [
          {
            label: 'CVETable.number',
            prop: 'noRepairTotal',
            showToolTip: true,
          },
          {
            label: 'CVETable.CVEProportion',
            prop: 'noRepairRate',
            showToolTip: true,
          },
          {
            label: 'CVETable.operate',
            prop: 'noRepair',
            button: [
              {
                text: 'platformRelease.download',
                type: 'primary',
                size: 'mini',
                plain: true,
                fnName: 'handleDownload',
                icon: 'iconfont icon-download16418061978571',
              },
            ],
          },
        ],
      },
      {
        label: 'CVETable.notAnalyzed',
        prop: 'notAnalyzed',
        children: [
          {
            label: 'CVETable.number',
            prop: 'unAnalyzedTotal',
            showToolTip: true,
          },
          {
            label: 'CVETable.CVEProportion',
            prop: 'unAnalyzedRate',
            showToolTip: true,
          },
          {
            label: 'CVETable.operate',
            prop: 'unAnalyzed',
            button: [
              {
                text: 'platformRelease.download',
                type: 'primary',
                size: 'mini',
                plain: true,
                fnName: 'handleDownload',
                icon: 'iconfont icon-download16418061978571',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    label: 'cve.rejected',
    prop: 'rejected',
    children: [
      {
        label: 'CVETable.number',
        prop: 'rejectTotal',
        showToolTip: true,
      },
      {
        label: 'CVETable.operate',
        prop: 'rejected',
        button: [
          {
            text: 'platformRelease.download',
            type: 'primary',
            size: 'mini',
            plain: true,
            fnName: 'handleDownload',
            icon: 'iconfont icon-download16418061978571',
          },
        ],
      },
    ],
  },
];
const BRANCH_REPAIR_RATE_COLUMNS = [
  ...BRANCH_OVERDUE_COMMON_COLUMNS,
  {
    label: 'cve.suspended',
    prop: 'suspended',
    children: [
      {
        label: 'CVETable.number',
        prop: 'suSpendTotal',
        showToolTip: true,
      },
      {
        label: 'CVETable.operate',
        prop: 'suSpend',
        button: [
          {
            text: 'platformRelease.download',
            type: 'primary',
            size: 'mini',
            plain: true,
            fnName: 'handleDownload',
            icon: 'iconfont icon-download16418061978571',
          },
        ],
      },
    ],
  },
  {
    label: 'CVETable.operate',
    prop: 'operate',
    with: '100',
    button: [
      {
        text: 'platformRelease.download',
        type: 'primary',
        size: 'mini',
        plain: true,
        fnName: 'handleDownloadByBranch',
        icon: 'iconfont icon-download16418061978571',
      },
    ],
  },
];

// 分支超期统计
const BRANCH_OVERDUE_COLUMNS = [
  {
    label: 'cve.version',
    prop: 'branch',
    showToolTip: true,
  },
  {
    label: 'CVETable.all',
    headerClass: 'success',
    children: [
      {
        label: 'CVETable.total',
        prop: 'allCount',
      },
      {
        label: 'CVETable.unexpiredNumber',
        prop: 'allNotOverdueCount',
      },
      {
        label: 'CVETable.unexpiredRate',
        prop: 'allNotOverdueRatio',
      },
    ],
  },
  {
    label: 'CVETable.points9',
    headerClass: 'error',
    children: [
      {
        label: 'CVETable.total',
        prop: 'nineCount',
      },
      {
        label: 'CVETable.unexpiredNumber',
        prop: 'nineNotOverdueCount',
      },
      {
        label: 'CVETable.unexpiredRate',
        prop: 'nineNotOverdueRatio',
      },
    ],
  },
  {
    label: 'CVETable.points79',
    headerClass: 'warning',
    children: [
      {
        label: 'CVETable.total',
        prop: 'sevenCount',
      },
      {
        label: 'CVETable.unexpiredNumber',
        prop: 'sevenNotOverdueCount',
      },
      {
        label: 'CVETable.unexpiredRate',
        prop: 'sevenNotOverdueRatio',
      },
    ],
  },
  {
    label: 'CVETable.gte0',
    headerClass: 'primary',
    children: [
      {
        label: 'CVETable.total',
        prop: 'zeroCount',
      },
      {
        label: 'CVETable.unexpiredNumber',
        prop: 'zeroNotOverdueCount',
      },
      {
        label: 'CVETable.unexpiredRate',
        prop: 'zeroNotOverdueRatio',
      },
    ],
  },
  {
    label: 'CVETable.operate',
    prop: 'operate',
    width: '110',
    button: [
      {
        text: 'platformRelease.download',
        type: 'primary',
        size: 'mini',
        plain: true,
        fnName: 'handleDownload',
        icon: 'iconfont icon-download16418061978571',
      },
    ],
  },
];

// 已挂起报表
const SUSPENDED_REPORT_COLUMNS = [
  {
    label: 'CVETable.vulnerabilityNo',
    prop: 'cveNum',
    link: true,
    url: 'cveNumUrl',
  },
  {
    label: 'CVETable.IssueID',
    prop: 'issueId',
    link: true,
    url: 'issueUrl',
  },
  {
    label: 'CVETable.issueCreateTime',
    prop: 'issueCreatedTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
  },
  { label: 'CVETable.repairStartTime', prop: 'cveRepairStartTime' },
  {
    label: 'CVETable.plannedSettlementDate',
    prop: 'issuePlanClosedTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
  },
  {
    label: 'CVETable.vulnerabilityStatus',
    prop: 'issueCustomizeState',
  },
  {
    label: `${community}社区评分`,
    prop: 'cvssScore',
    score: true,
  },
  { label: 'CVETable.NVDScore', prop: 'nvdScore', score: true },
  {
    label: 'CVETable.softwarePackage',
    prop: 'affectedSoftware',
  },
  {
    label: 'CVETable.rpmPublicTime',
    prop: 'rpmPublicTime',
    time: true,
    formatString: 'YYYY-MM-DD',
  },
  {
    label: 'CVETable.responsibleSIG',
    prop: 'sig',
  },
  {
    label: 'cve.maintenance',
    prop: 'personLabel',
  },
  {
    label: 'CVETable.person',
    prop: 'person',
    name: 'person',
  },
];

// 超期修复统计
const OVERDUE_REPAIR_STATISTICS_COLUMNS = [
  {
    label: 'CVETable.responsibleTeam',
    prop: 'personLabel',
  },
  {
    label: 'CVETable.overdueTotal',
    prop: 'overdueCount',
  },
  {
    label: 'CVETable.CVEProportion',
    prop: 'overdueRate',
  },
  {
    label: 'CVETable.softwarePackage',
    prop: 'software',
  },
  {
    label: 'CVETable.SIG',
    prop: 'sig',
  },
  {
    label: 'CVETable.deadlineUnrepaired',
    prop: 'overdueNoRepair',
  },
  {
    label: 'CVETable.deadlineRepaired',
    prop: 'overdueRepair',
  },
  {
    label: 'CVETable.lastweekRepaired',
    prop: 'lastWeekRepair',
  },
];

const UNREPAIRED_PACKAGE_SORTING_COLUMNS = [
  {
    label: 'CVETable.responsibleTeam',
    prop: 'personLabel',
    filterAble: true,
  },
  {
    label: 'CVETable.softwarePackage',
    prop: 'software',
    filterAble: true,
  },
  {
    label: 'CVETable.SIG',
    prop: 'sig',
    filterAble: true,
  },
  {
    label: 'CVETable.overdueCveNumber',
    prop: 'overdueNumber',
    filterAble: true,
  },
  {
    label: 'CVETable.suspendedCveNumber',
    prop: 'suspendedNumber',
    filterAble: true,
  },
  {
    label: 'CVETable.total',
    prop: 'total',
  },
];

// 超期清单（版本维度）
const COMMON_VERSION_OVERDUE_COLUMNS1 = [
  { type: 'selection', width: '50' },
  {
    label: 'CVETable.vulnerabilityNo',
    prop: 'cveNum',
    name: 'cveNum',
    link: true,
    url: 'cveNumUrl',
  },
  {
    label: 'CVETable.IssueID',
    prop: 'issueId',
    link: true,
    url: 'issueUrl',
  },
  {
    label: 'CVETable.creationDate',
    prop: 'issueCreatedTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
    name: 'issueCreatedTime',
  },
  { label: 'CVETable.repairStartTime', prop: 'cveRepairStartTime' },
  {
    label: 'CVETable.plannedSettlementDate',
    prop: 'issuePlanClosedTime',
    time: true,
    formatString: 'YYYY-MM-DD HH:mm:ss',
    name: 'issuePlanClosedTime',
  },
];
const COMMON_VERSION_OVERDUE_COLUMNS2 = [
  {
    label: `${community}社区评分`,
    prop: 'cvssScore',
    name: 'cvssScore',
    score: true,
  },
  { label: 'CVETable.NVDScore', prop: 'nvdScore', score: true },
  {
    label: 'CVETable.softwarePackage',
    prop: 'affectedSoftware',
    name: 'affectedSoftware',
  },
  {
    label: 'CVETable.rpmPublicTime',
    prop: 'rpmPublicTime',
    time: true,
    formatString: 'YYYY-MM-DD',
    name: 'rpmPublicTimeList',
  },
  {
    label: 'CVETable.responsibleSIG',
    prop: 'sig',
    name: 'sig',
  },
  {
    label: 'cve.maintenance',
    prop: 'personLabel',
    name: 'personLabel',
  },
];
const VERSION_OVERDUE_WARNING_COLUMNS = [
  ...COMMON_VERSION_OVERDUE_COLUMNS1,
  {
    label: 'CVETable.daysRemaining',
    prop: 'overdueWarningTime',
    name: 'warningOrAlarm',
  },
  {
    label: 'CVETable.vulnerabilityStatus',
    prop: 'issueCustomizeState',
    name: 'state',
  },
  ...COMMON_VERSION_OVERDUE_COLUMNS2,
];

const VERSION_OVERDUE_ALARM_COLUMNS = [
  ...COMMON_VERSION_OVERDUE_COLUMNS1,
  {
    label: 'CVETable.overdueDays',
    prop: 'overdueAlarmTime',
    name: 'warningOrAlarm',
  },
  {
    label: 'CVETable.vulnerabilityStatus',
    prop: 'issueCustomizeState',
    name: 'state',
  },
  ...COMMON_VERSION_OVERDUE_COLUMNS2,
];

// 分支修复统计（版本维度）
const BRANCH_REPAIR_RATE_VERSION_COLUMNS = [
  ...BRANCH_OVERDUE_COMMON_COLUMNS,
  
  {
    label: 'CVETable.operate',
    prop: 'operate',
    with: '100',
    button: [
      {
        text: 'platformRelease.download',
        type: 'primary',
        size: 'mini',
        plain: true,
        fnName: 'handleDownloadByVersion',
        icon: 'iconfont icon-download16418061978571',
      },
    ],
  },
];

const baseCveUrl = CVE_NVD_BASE_URL;

export {
  SIG_COLUMNS,
  REPOSITORY_COLUMNS,
  CVE_COLUMNS,
  VULNERABILITIES_COLUMNS,
  VULNERABILITIES_STATISTICS_COLUMNS,
  VTOPIA_STATISTICS_COLUMNS,
  MAJUN_STATISTICS_COLUMNS,
  AWARENESS_DETAIL_COLUMNS,
  CVE_REPAIR_DETAIL_COLUMNS,
  SLO_ACHIEVING_RATE_COLUMNS,
  SLO_RATE_COLUMNS,
  TOP20_COLUMNS,
  TERM_COLUMNS,
  OVERDUE_WARNING_COLUMNS,
  OVERDUE_ALARM_COLUMNS,
  PERSON_COLUMNS,
  PERSON_FORMITEMS,
  PERSON_BATCH_MODIFY_FORMITEMS,
  OPETATION_LOG_COLUMNS,
  OPERATION_TYPE,
  ABNORMAL_COLUMNS,
  CVE_PENDING_REPORT_COLUMNS,
  CVE_SUBMIT_COLUMNS,
  CVE_LEVEL_COLORS,
  ISSUE_STATE_FILTERS,
  baseCveUrl,
  CVE_EMAIL_COLUMNS,
  STOCK_COLUMNS,
  formatQueryTime,
  formatSeriesTime,
  addMonth,
  SOFTWARE_REPAIR_COLUMNS,
  BRANCH_REPAIR_STATISTICS_COLUMNS,
  ISSUE_STATUS_STATISTICS_COLUMNS,
  VULNERABILITY_LEVEL_STATISTICS_COLUMNS,
  PK_STATISTICS_COLUMNS,
  CVE_DETAIL_COLUMNS,
  PK_STATISTICS_DETAIL_COLUMNS,
  SIG_REPAIR_COLUMNS,
  REPAIR_RATE_COLUMNS,
  BRANCH_REPAIR_RATE_COLUMNS,
  SUSPENDED_REPORT_COLUMNS,
  OVERDUE_REPAIR_STATISTICS_COLUMNS,
  PK_REPAIR_STATISTICS_SCORE_COLUMNS,
  PK_REPAIR_STATISTICS_DAYS_COLUMNS,
  UNREPAIRED_PACKAGE_SORTING_COLUMNS,
  BRANCH_OVERDUE_COLUMNS,
  VERSION_OVERDUE_WARNING_COLUMNS,
  VERSION_OVERDUE_ALARM_COLUMNS,
  BRANCH_REPAIR_RATE_VERSION_COLUMNS,
};
