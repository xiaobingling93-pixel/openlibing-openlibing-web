import { reactive } from 'vue';
import { apiClientInstant } from '@/api/api';
import {
  CK_EXCEL_DOWNLOAD_LOG,
  CK_INC_TASK_RESULT_SUMMARY,
  CK_INC_TASK_SUM,
  CK_SELECT_SUMMARY_PROJECT,
} from '@/api/url';

function formInlineFactory() {
  return {
    projectName: '', // 设备level
    projectId: '',
    branch: '', // 分支id
    repoName: '', // 权限管理,
    triggerUser: '',
    startTime: '',
    endTime: '',
    // buildTargets: null,
    time: [] as string[],
    mrId: ''
  }
}

export const formInlineGating = reactive(formInlineFactory());
export const formInlineVersion = reactive(formInlineFactory());

export function resetFormInline(formInline: ReturnType<typeof formInlineFactory>) {
  formInline.projectName = '';
  formInline.projectId = '';
  formInline.branch = '';
  formInline.repoName = '';
  formInline.triggerUser = '';
  formInline.startTime = '';
  formInline.endTime = '';
  // formInline.buildTargets = null;
  formInline.time = [];
  formInline.mrId = '';
}

// 组织、仓库、分支 获取接口
export async function getSelect(data: any) {
  return apiClientInstant.post(
    CK_SELECT_SUMMARY_PROJECT,
    { data },
    { canCancel: true }
  )
}

export function getIncCheckList (data: any) {
  // apiClientInstant.get(
  //   `/gateway/openlibing-codecheck/ci-portal/v1/get/inc/redis/project-summary?projectId=${data.projectId}`
  // )
  return apiClientInstant.post(
    CK_INC_TASK_RESULT_SUMMARY,
    { data },
    {}
  )
}

export function getIncChildCheckList (data: any) {
  return apiClientInstant.post(
    CK_INC_TASK_SUM,
    { data },
    { disabledLoading: true }
  )
}

// 任务下载日志
export function downloadLog (
  projectName: string,
  taskId: string,
  fileName: string
) {
  return apiClientInstant.get(
    `${CK_EXCEL_DOWNLOAD_LOG(projectName, taskId)}?fileName=${fileName}`,
    { responseType: 'blob' },
    {}
  )
}
