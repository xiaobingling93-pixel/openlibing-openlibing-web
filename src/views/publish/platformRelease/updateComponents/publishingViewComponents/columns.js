import dayjs from 'dayjs';

// 高危漏洞修复概览
const highRiskOverviewColumns = [
  { label: 'platformRelease.name', prop: 'issueTitle' },
  { label: 'CVETable.softwarePackage', prop: 'software' },
  { label: 'CVETable.CVSSScore', prop: 'scoreNumber' },
]

function getLastMonthDate() {
  const date = new Date();
  date.setMonth(date.getMonth() - 1);
  return dayjs(date).format('YYYY-MM-DD');
};

const defaultDateRange = [
  getLastMonthDate(),
  dayjs(new Date()).format('YYYY-MM-DD')
];

function diffInMonths(dateRange) {
  const startDate = dayjs(dateRange[0]);
  const endDate = dayjs(dateRange[1]);
  const diffInMonths = endDate.diff(startDate, 'month');
  return diffInMonths < 2;
}

export {
  highRiskOverviewColumns,
  defaultDateRange,
  diffInMonths
}