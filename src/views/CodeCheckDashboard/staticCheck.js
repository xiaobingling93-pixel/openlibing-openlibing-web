import { useCodecheckStore } from '@/stores/codecheck.ts';
import { apiClientInstant } from '@/api/api.ts';
import {
  CK_DETAIL_NUM,
  CK_ISSUES_INC_REPORT,
  CK_ISSUES_REPORT,
  CK_ISSUES_TREND,
  CK_RESULT_DETAIL,
  CK_SHIELD_APPLY_AUDIT_NUMBER,
  CK_SHIELD_SUBMIT,
  CK_TASK_BY_ID,
} from '@/api/url.ts';

export const SEVERITY_MAP = [
  {
    level: '0',
    label: 'terminal'
  },
  {
    level: '1',
    label: 'serious'
  },
  {
    level: '2',
    label: 'normal'
  },
  {
    level: '3',
    label: 'hint'
  }
];

export const STATUS_MAP = [
  {
    level: '0',
    label: 'unhandled'
  },
  {
    level: '1',
    label: 'handled'
  },
  {
    level: '2',
    label: 'ignored'
  },
  {
    level: '3',
    label: 'examine'
  },
  {
    level: '4',
    label: 'invalid'
  }
];

// 门禁/每日检查获取未解决问题数
export function getUnresolvedNum(type, routeParams) {
  const { uuid, taskid, id } = routeParams;
  const params = type === 'inc' ? {
    type,
    uuid,
    taskId: taskid
  } : {
    type,
    summaryId: id
  };
  apiClientInstant.get(
    CK_DETAIL_NUM,
    { params },
    { disabledLoading: true }
  ).then(res => {
    const ckStore = useCodecheckStore();
    if (res.code === 200) {
      const { fossNum, codeNum, sensitiveNum } = res.result
      ckStore.setIssueCount({
        codeNum,
        sensitiveNum,
        fossNum
      })
    } else {
      ckStore.setIssueCount({
        codeNum: 0,
        sensitiveNum: 0,
        fossNum: 0
      })
    }
  })
}

export function applyShield(data) {
  return apiClientInstant.post(
    CK_SHIELD_SUBMIT,
    {
      data,
      timeout: 1000 * 30
    },
    {}
  )
}

export function getReport(id, data) {
  console.log('getReportgetReportgetReportgetReportgetReportgetReport', id, data);
  return apiClientInstant.post(
    CK_ISSUES_REPORT,
    {
      data,
      params: { id }
    },
    { disabledLoading: true }
  )
}

export function getTrend(id) {
  return apiClientInstant.get(CK_ISSUES_TREND, { params: { taskId: id } });
}

export function getINCReport(uuid, taskId, data) {
  console.log('getINCReportgetINCReportgetINCReportgetINCReport', uuid, taskId, data);
  return apiClientInstant.post(
    CK_ISSUES_INC_REPORT,
    {
      data,
      params: { uuid, taskId }
    },
    {}
  )
}

export function getCodeDetails(id, data) {
  return apiClientInstant.post(
    CK_RESULT_DETAIL,
    {
      data,
      params: { id }
    },
    {}
  )
}

export function getEventDetails(uuid, taskId, data) {
  console.log('UUUUUUUUUUUUUUUUUUUUUUU', uuid, taskId, data);
  return apiClientInstant.post(
    CK_TASK_BY_ID,
    {
      data: { ...data, ruleName: data.rule, projectId: `${data.projectId || ''}` },
      params: { uuid, taskId }
    },
    {}
  )
}

export function getShieldCount(params) {
  return apiClientInstant.get(
    CK_SHIELD_APPLY_AUDIT_NUMBER,
    { params }
  )
}
