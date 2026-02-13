<script setup lang="ts">
import { getCurrentInstance, reactive, ref, watch, computed } from 'vue';
import { useRouter } from 'vue-router';
import { syncRepos } from '@/api/Repos/api';
import {
  addRepo,
  createNewRepoAxios,
  deletePlatformRepoAxios,
  deleteProjectRepo,
  getCheckOpenUBMC,
  getOpenUBMCResources,
  getProjectAntiRuleset,
  getProjectCodeCheckRuleset,
  getRepoLanguageAxios,
  getRepoRulesetAxios,
  getRepoSelectApi,
  queryRepo,
  queryRepoReviewerAxios,
  setRepoWebhook,
  updateRepo,
} from '@/api/api';
import batchOperation from '@/components/BatchOperation.vue';
import Empty from '@/components/Empty.vue';
import useRouterActive from '@/hooks/routerActive.js';
import { formatLanguage } from '@/majun/src/utils/common';
import { useAppStore } from '@/stores/app';
import {
  isExternalLink,
  isTrustDomain,
  safeOpen,
  validateSafeUrl,
} from '@/utils/until';
import {
  Back,
  Delete,
  Edit,
  Plus,
  QuestionFilled,
  RefreshLeft,
  Share,
  Tickets,
  Refresh,
} from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';

import branches from './branches.vue';
import batchEditDialog from './dialog/batchEditDialog.vue';
import ProjectPublicAccountDialog from './dialog/ProjectPublicAccountDialog.vue';
import repoUserManage from './repoUserManage';
import roleMappingDialog from './roleMappingDialog.vue';
import { useVbenMainContentHeight } from '#/hooks/useVbenMainContentHeight';

const useApp = useAppStore();
const active = useRouterActive();
const { appContext } = getCurrentInstance();

const publicAccountDialogRef = ref();

const purposeList = [
  '工程&配置文件',
  '文档',
  '构建',
  '测试',
  '自研工具（不参与构建）',
  '自研工具（参与构建）',
  '自研源码',
  '运维部署',
  '预研&技术',
];

const webhookMap = {
  '2': '配置中',
  '1': '配置成功',
  '0': '配置失败',
};

const visibilityMap = {
  private: '私有',
  internal_source: '内部开源',
  public: '外部开源',
};

const openSourceMap = {
  lead: '主导开源',
  participate: '参与开源',
};

const languageList = ref([]);

const router = useRouter();
const total = ref(0);
const formRef = ref();
const project = ref(useApp.projectInfo);
const showEmpty = ref(false);
const showBranch = ref(false);
const branchData = ref({});
const currentPage = ref(1);
const pageSize = ref(10);
const topFormRef = ref(null);
const topFormData = ref({
  platform: '',
  repoId: '',
});

const { computedHeight: tHeight } = useVbenMainContentHeight(172);

watch(
  () => useApp.projectInfo,
  (newValue) => {
    project.value = useApp.projectInfo;
    if (project.value.projectId) {
      topFormData.value.repoId = '';
      getRepos();
      getRuleSetList();
      showEmpty.value = false;
    } else {
      showEmpty.value = true;
    }
  },
  {
    immediate: true,
  },
);

const validateUrl = (rule: any, value: any, callback: any) => {
  const result = validateSafeUrl(value);
  if (!value) {
    callback(new Error('仓库链接不可为空！'));
  } else if (result.validate) {
    callback();
  } else {
    callback(new Error(result.message));
  }
};

const rules = reactive({
  reviewerId: [
    { required: true, message: '审核人不可为空', trigger: 'change' },
  ],
  repoName: [
    { required: true, message: '代码仓别名不可为空', trigger: 'blur' },
  ],
  realProjectName: [
    { required: true, message: '代码仓归属组织名称不可为空', trigger: 'blur' },
  ],
  repoUrl: [
    { required: true, message: '仓库链接不可为空', trigger: 'blur' },
    { validator: validateUrl, trigger: 'blur' },
  ],
  repoOwner: [
    { required: true, message: '仓库责任人不可为空', trigger: 'blur' },
  ],
  openSource: [
    { required: true, message: '开源类型不可为空', trigger: 'blur' },
  ],
  platform: [
    {
      required: true,
      message: '未识别到托管平台，请填写正确的仓库链接',
      trigger: 'change',
    },
  ],
  purpose: [{ required: true, message: '用途不可为空', trigger: 'change' }],
  // visibility: [
  //   { required: true, message: '可见性不可为空', trigger: 'change' },
  // ],
  repoLanguage: [
    { required: true, message: '语言不可为空', trigger: 'change' },
  ],
});

function toUpdate(repo) {
  branchBack();
  openDialog('edit', repo);
}

function branchBack() {
  showUserManage.value = false;
  showBranch.value = false;
}

function goBranch(row) {
  branchData.value = row;
  showUserManage.value = true;
  showBranch.value = true;
}
function getRepos() {
  // 获取产品线数据
  queryRepo(
    {
      data: {
        projectId: project.value?.projectId,
        pageNum: currentPage.value,
        pageSize: pageSize.value,
        branchCount: true,
        platform: topFormData.value.platform || '',
        repoId: topFormData.value.repoId || '',
      },
    },
    {
      enabledAuth: active.value,
    },
  )
    .then((res) => {
      tableData.value = res.data.list;
      total.value = res.data.total;
    })
    .catch(() => {
      tableData.value = [];
      total.value = 0;
    });
}
const title = ref('新增代码仓');
const formData = reactive({
  reviewerId: '',
  repoName: '',
  repoUrl: '',
  repoOwner: '',
  platform: '',
  purpose: '',
  // visibility: '',
  repoLanguage: [],
  assumePr: '0',
  disallowSelfMerge: 1,
  disallowUnresolvedDiscussionsMerge: 0,
  autoTrigger: '0',
  autoTriggerDesignScan: '0',
  accessToken: '',
  isSetAccessToken: false,
  openSource: '',
  realProjectName: '',
});
const repoManageTable = ref(null);
const tableData = ref([]);
const showDialog = ref(false);
const showBatchEditDialog = ref(false);
const showScanResultDialog = ref(false);
const currentRow = ref({});
const isEditAccessToken = ref(false);
const operateType = ref('add');
const operateTypeRow = ref({});
const isUBMC = ref(false);
// 提取代码仓方法
const dealRepoUrl = (url) => {
  const match = url.match(
    /(?:https?:\/\/|git@)[^/:]+[/:]([^/]+\/[^/.]+?)(?:\.git)?$/,
  );
  return match ? match[1] : null;
};
const codeRepository = computed(() => {
  return dealRepoUrl(formData.repoUrl);
});
const openDialog = (type: string, row: any) => {
  try {
    getCheckOpenUBMC({ params: { projectId: project.value?.projectId } }).then(
      (res) => {
        if (res.code === 200) {
          isUBMC.value = res.data;
        } else {
          ElMessage.error('校验是否UBMC项目失败');
          isUBMC.value = false;
        }
      },
    );
  } catch {
    ElMessage.error('校验是否UBMC项目失败');
    isUBMC.value = false;
  }

  getRepoLanguageAxios().then((res) => {
    if (res.code === 200) {
      languageList.value = res.data;
    }
  });

  operateType.value = type;
  operateTypeRow.value = row;

  if (type == 'edit') {
    title.value = '编辑代码仓';
    isEditAccessToken.value = !row.isSetAccessToken;
    Object.assign(formData, row);
    formData.repoLanguage = formData.repoLanguage.split(',');
    formData.disallowSelfMerge = formData?.disallowSelfMerge
      ? formData?.disallowSelfMerge
      : 0;
    formData.disallowUnresolvedDiscussionsMerge =
      formData?.disallowUnresolvedDiscussionsMerge || 0;
    formData.autoTrigger = formData?.autoTrigger || '0';
    formData.autoTriggerDesignScan = formData?.autoTriggerDesignScan || '0';
  } else {
    if (type === 'add') {
      title.value = '录入代码仓';
    }
    Object.assign(formData, {
      reviewerId: '',
      repoName: '',
      repoUrl: '',
      repoOwner: '',
      platform: '',
      purpose: '',
      // visibility: '',
      repoLanguage: [],
      assumePr: '0',
      disallowSelfMerge: 1,
      disallowUnresolvedDiscussionsMerge: 0,
      autoTrigger: '0',
      autoTriggerDesignScan: '0',
      languageTableData: [],
      accessToken: '',
      isSetAccessToken: false,
      openSource: '',
      realProjectName: '',
    });
    isEditAccessToken.value = true;
  }
  if (type == 'edit') {
    getRepoRuleset(row);
  }
  showDialog.value = true;
};
// 新增状态标签映射
const repoStatus = reactive({
  normal: {
    val: '正常',
    type: 'success',
  },
  suspend: {
    val: '暂停',
    type: 'info',
  },
  archived: {
    val: '已归档',
    type: 'info',
  },
  not_exist: {
    val: '不存在',
    type: 'danger',
  },
});
// 同步仓库
const syncRepoLoading = ref(false);
const syncReposClick = () => {
  syncRepoLoading.value = true;
  syncRepos({
    data: {
      projectId: project.value?.projectId,
    },
  })
    .then((res) => {
      if (res.code !== 200) {
        ElMessage.error(res.msg || '未知错误');
      } else {
        ElMessage.success(res.msg || '开始同步仓库信息，请稍后');
      }
    })
    .catch((err) => {})
    .finally(() => {
      syncRepoLoading.value = false;
    });
};
const changePlatform = (val) => {
  formData.reviewerId = '';
  formData.disallowUnresolvedDiscussionsMerge = 0;
  if (val !== 'gitcode') {
    formData.autoTriggerDesignScan = '0';
  }
  if (val === 'github') {
    formData.assumePr = '0';
    formData.autoTrigger = '0';
  } else {
    getReviewer(formData.platform);
  }
};
// 仓库链接变化的时候
const repoUrlHandleBlur = () => {
  const result = validateSafeUrl(formData.repoUrl);
  if (result.validate) {
    // 带出平台和代码仓
    formData.repoName = getRepoName(formData.repoUrl);
    // formData.platform = getPlatform(formData.repoUrl);
  }
};
formData.platform = computed(() => {
  return getPlatform(formData.repoUrl);
});
const getRepoName = (url: string) => {
  let arr = url.split('/');
  return arr[arr.length - 1].split('.git')[0];
};
const getPlatform = (url: string) => {
  const platformPatterns = [
    { pattern: /github\.com/i, name: 'github' },
    { pattern: /gitee\.com/i, name: 'gitee' },
    { pattern: /gitcode\.com/i, name: 'gitcode' },
  ];

  for (const { pattern, name } of platformPatterns) {
    if (pattern.test(url)) {
      return name;
    }
  }
  return '';
};
const submit = () => {
  if (!formRef.value) {
    return;
  }
  formRef.value.validate((valid: boolean) => {
    if (valid) {
      const checkRepoRule = checkRepoRuleset();
      if (!checkRepoRule) {
        return;
      }
      const repoLanguageRuleset = getRepoRulesetSub();
      if (operateType.value == 'edit') {
        updateRepo({
          data: {
            ...formData,
            ...repoLanguageRuleset,
            isEditAccessToken: isEditAccessToken.value,
            repoLanguage: formData.repoLanguage?.join(','),
            projectId: project.value?.projectId,
          },
        }).then((res) => {
          showDialog.value = false;
          resetFormData();
          getRepos();
        });
      } else if (operateType.value == 'add') {
        addRepo({
          data: {
            ...formData,
            ...repoLanguageRuleset,
            isEditAccessToken: isEditAccessToken.value,
            repoLanguage: formData.repoLanguage?.join(','),
            projectId: project.value?.projectId,
          },
        }).then((res) => {
          showDialog.value = false;
          resetFormData();
          getRepos();
        });
      } else if (operateType.value == 'create') {
        createNewRepoAxios({
          data: {
            ...formData,
            isEditAccessToken: isEditAccessToken.value,
            repoLanguage: formData.repoLanguage?.join(','),
            projectId: project.value?.projectId,
          },
        }).then(() => {
          ElMessage({
            type: 'success',
            message: '申请成功，请等待审批结果',
          });
          resetFormData();
        });
      }
    }
  });
};
const resetFormData = () => {
  if (formRef.value) {
    formRef.value.resetFields();
  }
  isEditAccessToken.value = false;
  showDialog.value = false;
};
const cancle = () => {
  resetFormData();
  showDialog.value = false;
};

const handleSizeChange = (val: number) => {
  currentPage.value = 1;
  pageSize.value = val;
  getRepos();
};

const handleCurrentChange = (val: number) => {
  currentPage.value = val;
  getRepos();
};

const multipleSelection = ref([]);
const handleSelectionChange = (val) => {
  multipleSelection.value = val;
};
const operationItems = ref([
  {
    type: 'batchEdit',
    iconName: 'Edit',
    name: '批量编辑属性',
  },
]);
const handleBatchOperate = (val) => {
  const { type } = val;
  if (type === 'batchEdit') {
    showBatchEditDialog.value = true;
  }
};
const toggleSelection = (rows, ignoreSelectable) => {
  if (rows) {
    rows.forEach((row) => {
      repoManageTable.value?.toggleRowSelection(
        row,
        undefined,
        ignoreSelectable,
      );
    });
  } else {
    repoManageTable.value?.clearSelection();
  }
};
const showDeleteRepoDialog = ref(false);
const deleteRepoFormRef = ref(null);
const deleteRepoFormData = ref({
  repoName: '',
  isPlatformDelete: 0,
  reviewerId: '',
  platform: '',
});
const deleteRepoFormRules = ref({
  reviewerId: [{ required: true, message: '请选择审核人', trigger: 'change' }],
});
const reviewerList = ref([]);
const selectedRepoData = ref({});
const openSourceList = ref([
  { value: 'lead', name: '主导开源' },
  { value: 'participate', name: '参与开源' },
]);
// 获取仓库审核人
const getReviewer = (platform) => {
  queryRepoReviewerAxios({
    params: {
      projectId: project.value?.projectId,
      pageNum: 1,
      pageSize: 100,
    },
  }).then((res) => {
    reviewerList.value = res?.data?.data || [];
  });
};

const handleDeleteRepo = (rowData) => {
  ElMessageBox.confirm(`是否确定删除${rowData.repoName}代码仓？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      deleteProjectRepo({
        params: {
          id: rowData.repoId,
        },
      }).then(() => {
        ElMessage({
          type: 'success',
          message: '删除成功',
        });
        currentPage.value = 1;
        getRepos();
      });
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消',
      });
    });
};

const confirmDeleteRepo = () => {
  if (!deleteRepoFormRef.value) return;
  deleteRepoFormRef.value.validate((valid, fields) => {
    if (valid) {
      if (deleteRepoFormData.value.isPlatformDelete === 0) {
        deleteProjectRepo({
          params: {
            id: selectedRepoData.value.repoId,
          },
        }).then(() => {
          ElMessage({
            type: 'success',
            message: '删除成功',
          });
          currentPage.value = 1;
          getRepos();
          cancelDeleteRepo();
        });
      } else {
        deletePlatformRepoAxios({
          data: {
            repoId: selectedRepoData.value.repoId,
            reviewerId: deleteRepoFormData.value.reviewerId,
          },
        }).then(() => {
          ElMessage({
            type: 'success',
            message: '申请成功，请等待审批结果',
          });
          cancelDeleteRepo();
        });
      }
    }
  });
};

const cancelDeleteRepo = () => {
  deleteRepoFormRef.value?.resetFields();
  showDeleteRepoDialog.value = false;
};

const showUserManage = ref(false);
const currentRepo = ref({});

const handleShowUserManage = (row) => {
  showUserManage.value = true;
  currentRepo.value = row;
};

const returnRepo = () => {
  showUserManage.value = false;
};

const goSearch = async (query: string, cb: any) => {
  const res = await getOpenUBMCResources({
    params: {
      reousrce: query,
      pageNum: 1,
      pageSize: 10,
    },
  });
  let results: any[] = [];
  if (res?.data?.list) {
    results = res.data.list.map((item: any) => {
      return {
        value: item,
        label: item,
      };
    });
    cb(results);
  }
};

const goToNotice = (row: any) => {
  const url = row.repoUrl;
  const resultUrl = router.resolve({
    path: '/jumpIntermediate',
    query: {
      url: encodeURIComponent(url),
    },
  });
  if (isExternalLink(url)) {
    safeOpen(url);
  } else {
    isTrustDomain(url) ? safeOpen(url) : safeOpen(resultUrl.href);
  }
};

const repoNameOptions = ref([]);

const getRepoOptions = (queryString) => {
  getRepoSelectApi({
    data: {
      projectId: project.value?.projectId,
      repoName: queryString,
      platform: topFormData.value.platform || '',
      pageSize: 200,
      pageNum: 1,
    },
  }).then((res) => {
    if (res.code === 200) {
      repoNameOptions.value = res?.data?.data || [];
    }
  });
};

const handleSearchRepo = () => {
  currentPage.value = 1;
  getRepos();
};

async function setWebhook(repoData) {
  const res = await setRepoWebhook({
    params: {
      repoId: repoData.repoId,
    },
  });
  if (res.code === 200) {
    ElMessage.success('重新配置webhook成功');
  }
  getRepos();
}

const showRoleMappingDialog = ref(false);

const openRoleMappingDialog = () => {
  showRoleMappingDialog.value = true;
};

const codeCheckRulesetList = ref([]);
const antiRulesetList = ref([]);

async function getRuleSetList() {
  if (
    !appContext.config.globalProperties.canHandle('repo_manage:update') &&
    !appContext.config.globalProperties.canHandle('repo_manage:add')
  ) {
    return;
  }
  const param = {
    projectId: useApp.projectInfo.projectId,
  };
  const res = await Promise.all([
    getProjectCodeCheckRuleset(
      { params: { ...param } },
      { enabledAuth: active.value },
    ),
    getProjectAntiRuleset(
      { params: { ...param } },
      { enabledAuth: active.value },
    ),
  ]);
  codeCheckRulesetList.value = res[0]?.data || [];
  antiRulesetList.value = res[1]?.data || [];
}

function changeLanguage(val) {
  if (operateTypeRow.value.codecheckParentTaskId) {
    return;
  }
  if (!val) {
    initLanguageTableData(operateTypeRow.value);
  }
}

function getRepoRuleset(repo) {
  repo.languageTableData = [];
  getRepoRulesetAxios({
    params: {
      repoId: repo.repoId,
    },
  })
    .then((res) => {
      if (res.code === 200) {
        res?.data?.codecheck?.forEach((item) => {
          repo.languageTableData.push({
            language: item.language,
            selectedCodeCheckRulesetId: item.ruleSetId,
            selectedCodeCheckRulesetName: item.templateName,
            codeCheckRulesetList: [],
            selectedAntiRulesetId: '',
            selectedAntiRulesetName: '',
            antiRulesetList: [],
          });
        });
        res?.data?.anti?.forEach((item) => {
          const antiRuleset = repo.languageTableData.find(
            (rule) =>
              formatLanguage(rule.language) === formatLanguage(item.language),
          );
          if (antiRuleset) {
            antiRuleset.selectedAntiRulesetId = item.ruleSetId;
            antiRuleset.selectedAntiRulesetName = item.templateName;
          } else {
            repo.languageTableData.push({
              language: item.language,
              selectedCodeCheckRulesetId: '',
              selectedCodeCheckRulesetName: '',
              codeCheckRulesetList: [],
              selectedAntiRulesetId: item.ruleSetId,
              selectedAntiRulesetName: item.templateName,
              antiRulesetList: [],
            });
          }
        });
        initLanguageTableData(repo);
      } else {
        repo.languageTableData = [];
      }
    })
    .catch(() => {
      repo.languageTableData = [];
    });
}

function initLanguageTableData(repo) {
  const tableData =
    formData.repoLanguage.map((language) => {
      const row = repo.languageTableData?.find(
        (tableRow) =>
          formatLanguage(tableRow.language) === formatLanguage(language),
      ) || {
        language,
        selectedCodeCheckRulesetId: '',
        selectedCodeCheckRulesetName: '',
        codeCheckRulesetList: [],
        selectedAntiRulesetId: '',
        selectedAntiRulesetName: '',
        antiRulesetList: [],
      };
      const codeCheckRuleList =
        codeCheckRulesetList.value.filter(
          (rule) => formatLanguage(rule.language) === formatLanguage(language),
        ) || [];
      const poisonRuleList =
        antiRulesetList.value.filter(
          (rule) => formatLanguage(rule.language) === formatLanguage(language),
        ) || [];
      row.codeCheckRulesetList = codeCheckRuleList;
      row.antiRulesetList = poisonRuleList;
      return row;
    }) || [];

  repo.languageTableData = tableData;
}

function selectRule(row, val, type) {
  if (type === 'codeCheck') {
    row.selectedCodeCheckRulesetName =
      row.codeCheckRulesetList.find((rule) => rule.templateId === val)
        ?.templateName || '';
  } else {
    row.selectedAntiRulesetName =
      row.antiRulesetList.find((rule) => rule.id === val)?.templateName || '';
  }
}

function checkRepoRuleset() {
  if (operateTypeRow.value.codecheckParentTaskId) {
    return true;
  }
  const allCodeCheckSelect =
    operateTypeRow.value.languageTableData?.every(
      (row) => row.selectedCodeCheckRulesetId,
    ) ||
    operateTypeRow.value.languageTableData?.every(
      (row) => !row.selectedCodeCheckRulesetId,
    );
  const allAntiSelect =
    operateTypeRow.value.languageTableData?.every(
      (row) => row.selectedAntiRulesetId,
    ) ||
    operateTypeRow.value.languageTableData?.every(
      (row) => !row.selectedAntiRulesetId,
    );
  if (!allCodeCheckSelect || !allAntiSelect) {
    ElMessage.warning(
      '仓库语言规则集配置错误，codeCheck或防投毒规则集需全部配置',
    );
  }
  return allCodeCheckSelect && allAntiSelect;
}

function getRepoRulesetSub() {
  const codecheckRuleSet = [];
  const antiRuleSet = [];
  operateTypeRow.value.languageTableData?.forEach((row) => {
    if (row.selectedCodeCheckRulesetId) {
      codecheckRuleSet.push({
        language: row.language,
        ruleSetId: row.selectedCodeCheckRulesetId,
      });
    }
    if (row.selectedAntiRulesetId) {
      antiRuleSet.push({
        language: row.language,
        ruleSetId: row.selectedAntiRulesetId,
      });
    }
  });
  return { codecheckRuleSet, antiRuleSet };
}

function goInspection() {
  router.push({
    name: 'inspection',
    query: {
      repo: operateTypeRow.value.repoId,
    },
  });
}

function openScanResult(row: any) {
  router.push({
    name: 'interfaceManage',
    query: {
      repoUrl: row.repoUrl,
    },
  });
}
</script>

<template>
  <div class="backend-main">
    <div v-if="!showUserManage" class="repo-container">
      <div v-if="showEmpty">
        <el-empty description="仅支持展示项目下的代码仓" />
      </div>
      <div v-else>
        <div class="top">
          <el-button
            v-uem-record="{ operationModule: '录入仓库' }"
            v-if="canHandle('repo_manage:add')"
            type="primary"
            @click="openDialog('add', {})"
            :icon="Plus"
          >
            录入仓库
          </el-button>
          <el-button
            v-uem-record="{ operationModule: '同步仓库' }"
            v-if="canHandle('repo_manage:add')"
            type="primary"
            @click="syncReposClick"
            :icon="Refresh"
          >
            同步仓库
            <el-tooltip effect="light" trigger="hover" placement="top">
              <template #content>
                每天12点和24点定时同步一次，同步项目可见性、状态和仓库分支，最近一次同步时间{{
                  tableData[0]?.last_sync_time
                }}
              </template>
              <el-icon style="margin-left: 5px"><QuestionFilled /></el-icon>
            </el-tooltip>
          </el-button>
          <!-- <el-button
            v-uem-record="{ operationModule: '新建仓库' }"
            v-if="canHandle('repo_manage:add')"
            type="primary"
            @click="openDialog('create', {})"
            :icon="Plus"
          >
            新建仓库
          </el-button> -->
          <el-button
            v-uem-record="{ operationModule: 'gitcode角色映射' }"
            v-if="canHandle('repo_manage:add')"
            type="primary"
            @click="openRoleMappingDialog"
          >
            gitcode角色映射
            <el-tooltip effect="light" trigger="hover" placement="top">
              <template #content>
                根据gitcode平台角色和openLiBing平台角色的映射关系同步gitcode仓库成员，用于功能鉴权
              </template>
              <el-icon style="margin-left: 5px"><QuestionFilled /></el-icon>
            </el-tooltip>
          </el-button>
          <el-button
            type="primary"
            @click="publicAccountDialogRef?.openDialog()"
          >
            项目公共账号
            <el-tooltip effect="light" trigger="hover" placement="top">
              <template #content>
                用于仓库私有性判断、同步仓库成员、执行门禁/版本级扫描等
              </template>
              <el-icon style="margin-left: 5px"><QuestionFilled /></el-icon>
            </el-tooltip>
          </el-button>

          <el-form ref="topFormRef" :model="topFormData" inline>
            <el-form-item label="托管平台" prop="platform">
              <el-select
                size="default"
                v-model="topFormData.platform"
                clearable
                @change="handleSearchRepo"
              >
                <el-option value="gitee" label="gitee" />
                <el-option value="gitcode" label="gitcode" />
                <el-option value="github" label="github" />
              </el-select>
            </el-form-item>
            <el-form-item label="代码仓别名" prop="repoId">
              <el-select
                v-model="topFormData.repoId"
                filterable
                placeholder="请选择仓库"
                clearable
                remote
                :remote-method="getRepoOptions"
                @change="handleSearchRepo"
              >
                <el-option
                  v-for="item in repoNameOptions"
                  :key="item.repoId"
                  :label="item.repoName"
                  :value="item.repoId"
                />
              </el-select>
            </el-form-item>
          </el-form>
          <el-button class="search" type="primary" @click="handleSearchRepo">
            搜索
          </el-button>
        </div>
        <el-table
          border
          ref="repoManageTable"
          class="repo-manage-table"
          :data="tableData"
          :header-cell-style="{
            background: '#f4f6fa',
            height: '40px',
            borderBottom: '1px solid #f0f0f0',
            fontSize: '14px',
            fontWeight: 'bold',
            color: '#191919',
            lineHeight: '20px',
          }"
          :row-style="{ height: '40px', color: '#191919' }"
          :max-height="tHeight"
          :show-overflow-tooltip="true"
          @selection-change="handleSelectionChange"
        >
          <template #empty>
            <Empty />
          </template>
          <el-table-column type="selection" width="55" />
          <el-table-column
            label="代码托管平台"
            prop="platform"
            width="100px"
            fixed="left"
          />
          <el-table-column
            label="代码仓"
            prop="repoUrl"
            fixed="left"
            :min-width="300"
          >
            <template #default="props">
              <a
                @click="goToNotice(props.row)"
                target="_blank"
                style="cursor: pointer"
                >{{ dealRepoUrl(props.row?.repoUrl || '') }}</a
              >
            </template>
          </el-table-column>
          <el-table-column label="代码仓别名" min-width="180px" prop="repoName">
          </el-table-column>
          <el-table-column label="用途" prop="purpose" width="120px" />
          <el-table-column label="可见性" prop="visibility" width="100px">
            <template #default="scope">
              {{ visibilityMap[scope.row.visibility] }}
            </template>
          </el-table-column>
          <el-table-column label="语言" prop="repoLanguage" min-width="120px" />
          <el-table-column label="状态" prop="status" min-width="120px">
            <template #default="{ row }">
              <el-tag v-if="row.status" :type="repoStatus[row.status]?.type">
                {{ repoStatus[row.status]?.val }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="仓库责任人" prop="repoOwner" width="140px" />
          <el-table-column label="分支数量" prop="branchCount" width="80px" />

          <el-table-column
            label="公共账号令牌"
            prop="publicAccount"
            width="140px"
          >
            <template #default="scope">
              <span v-if="scope.row.isSetAccessToken">{{
                `*** (${scope.row.publicName ? scope.row.publicName : '无效令牌'})`
              }}</span>
              <span v-else>--</span>
            </template>
          </el-table-column>
          <el-table-column label="接管PR管理" prop="assumePr" width="120px">
            <template #default="scope">
              <span>{{ scope.row.assumePr === '1' ? '是' : '否' }}</span>
              <el-tooltip
                v-if="scope.row.assumePr === '1'"
                effect="light"
                show-after="200"
                placement="top"
                :disabled="scope.row.webhookStatus === '1'"
              >
                <template #content>
                  <div v-if="scope.row.webhookStatus !== '2'">
                    <span v-if="scope.row.webhookMessage" class="mr-10">{{
                      scope.row.webhookMessage
                    }}</span>
                    <el-button
                      type="primary"
                      link
                      @click="setWebhook(scope.row)"
                    >
                      重新配置
                    </el-button>
                  </div>
                  <el-button v-else type="primary" link @click="getRepos">
                    刷新配置结果
                  </el-button>
                </template>
                ({{ webhookMap[scope.row.webhookStatus] || '未配置' }})
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column
            label="禁止合并自己的PR"
            prop="disallowSelfMerge"
            width="100px"
          >
            <template #default="scope">
              <span>{{
                scope.row.assumePr === '1'
                  ? scope.row.disallowSelfMerge === 1
                    ? '是'
                    : '否'
                  : '--'
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="评审问题全部解决才能合并"
            prop="disallowUnresolvedDiscussionsMerge"
            width="100px"
          >
            <template #default="scope">
              <span>{{
                scope.row.assumePr === '1'
                  ? scope.row.disallowUnresolvedDiscussionsMerge === 1
                    ? '是'
                    : '否'
                  : '--'
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="自动触发门禁流水线"
            prop="autoTrigger"
            width="120px"
          >
            <template #default="scope">
              <span>{{ scope.row.autoTrigger === '1' ? '是' : '否' }}</span>
              <el-tooltip
                v-if="scope.row.autoTrigger === '1'"
                effect="light"
                show-after="200"
                placement="top"
                :disabled="scope.row.webhookStatus === '1'"
              >
                <template #content>
                  <div v-if="scope.row.webhookStatus !== '2'">
                    <span v-if="scope.row.webhookMessage" class="mr-10">{{
                      scope.row.webhookMessage
                    }}</span>
                    <el-button
                      type="primary"
                      link
                      @click="setWebhook(scope.row)"
                    >
                      重新配置
                    </el-button>
                  </div>
                  <el-button v-else type="primary" link @click="getRepos">
                    刷新配置结果
                  </el-button>
                </template>
                ({{ webhookMap[scope.row.webhookStatus] || '未配置' }})
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column
            label="自动触发接口扫描"
            prop="autoTriggerDesignScan"
            width="100px"
          >
            <template #default="scope">
              <span>
                {{ scope.row.autoTriggerDesignScan === '1' ? '是' : '否' }}
              </span>
              <template v-if="scope.row.autoTriggerDesignScan === '1'">
                <el-tooltip
                  :hide-after="0"
                  class="box-item"
                  effect="dark"
                  content="查看扫描结果"
                  placement="top"
                >
                  <el-tag class="tag">
                    <el-button
                      class="no-padding"
                      @click="openScanResult(scope.row)"
                      :icon="Tickets"
                      link
                    />
                  </el-tag>
                </el-tooltip>
              </template>
            </template>
          </el-table-column>
          <el-table-column label="开源类型" prop="openSource" width="100px">
            <template #header>
              <span>开源类型</span>
              <el-tooltip placement="top">
                <template #content>
                  <div>主导开源为自建开源仓，参与开源为fork他人开源仓</div>
                </template>
                <el-icon style="position: relative; top: 2px; left: 2px">
                  <QuestionFilled />
                </el-icon>
              </el-tooltip>
            </template>
            <template #default="scope">
              {{ openSourceMap[scope.row.openSource] }}
            </template>
          </el-table-column>
          <el-table-column
            label="创建时间"
            prop="platformCreateTime"
            width="170px"
          >
            <template #default="scope">
              {{ scope.row.platformCreateTime || '--' }}
            </template>
          </el-table-column>
          <el-table-column label="创建人" prop="platformCreateBy" width="140px">
            <template #default="scope">
              {{ scope.row.platformCreateBy || '--' }}
            </template>
          </el-table-column>
          <el-table-column label="录入时间" prop="createTime" width="170px">
            <template #default="scope">
              {{ scope.row.createTime || '--' }}
            </template>
          </el-table-column>
          <el-table-column label="录入人" prop="createBy" width="140px">
            <template #default="scope">
              {{ scope.row.createBy || '--' }}
            </template>
          </el-table-column>
          <el-table-column label="更新时间" prop="updateTime" width="170px">
            <template #default="scope">
              {{ scope.row.updateTime || '--' }}
            </template>
          </el-table-column>
          <el-table-column label="更新人" prop="updateBy" width="140px">
            <template #default="scope">
              {{ scope.row.updateBy || '--' }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="140px" fixed="right">
            <template #default="scope">
              <el-tooltip
                :hide-after="0"
                class="box-item"
                effect="dark"
                content="编辑代码仓"
                placement="top"
              >
                <el-button
                  class="repo-manage-table-op-btn"
                  :disabled="!canHandle('repo_manage:update')"
                  v-uem-record="{ operationModule: '编辑代码仓' }"
                  @click="openDialog('edit', scope.row)"
                  :icon="Edit"
                  link
                />
              </el-tooltip>
              <el-tooltip
                :hide-after="0"
                class="box-item"
                effect="dark"
                content="删除代码仓"
                placement="top"
              >
                <el-button
                  class="repo-manage-table-op-btn"
                  v-uem-record="{ operationModule: '删除代码仓' }"
                  @click="handleDeleteRepo(scope.row)"
                  :icon="Delete"
                  link
                />
              </el-tooltip>
              <el-tooltip
                :hide-after="0"
                class="box-item"
                effect="dark"
                content="仓库成员管理"
                placement="top"
              >
                <el-button
                  class="repo-manage-table-op-btn"
                  v-uem-record="{ operationModule: '仓库成员管理' }"
                  :disabled="!canHandle('repo_user_manage')"
                  link
                  @click="handleShowUserManage(scope.row)"
                >
                  <img
                    src="@/assets/images/home/userManagement.png"
                    class="user-manage-img"
                  />
                </el-button>
              </el-tooltip>
              <el-tooltip
                :hide-after="0"
                class="box-item"
                effect="dark"
                content="仓库分支管理"
                placement="top"
              >
                <el-button
                  class="repo-manage-table-op-btn"
                  v-uem-record="{ operationModule: '仓库分支管理' }"
                  @click="goBranch(scope.row)"
                  :icon="Share"
                  link
                />
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          class="repo-manage-pager"
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 40, 50]"
          layout="sizes,total,prev,pager,next"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
        <batch-operation
          :target-ref="repoManageTable"
          :visible="multipleSelection.length > 0"
          :selected-count="multipleSelection.length"
          :operation-items="operationItems"
          @close="toggleSelection()"
          @operate="handleBatchOperate"
        />
        <batch-edit-dialog
          v-if="showBatchEditDialog"
          v-model="showBatchEditDialog"
          :selected-list="multipleSelection"
          @success="getRepos"
        />
        <!-- 新增、录入、编辑仓库 -->
        <el-dialog
          v-if="showDialog"
          :title="title"
          v-model="showDialog"
          destroy-on-close
          :before-close="resetFormData"
          width="1080px"
          class="dialog-common"
        >
          <el-form
            :model="formData"
            ref="formRef"
            label-width="auto"
            :rules="rules"
            class="repo-dialog"
            label-position="top"
            autocomplete="off"
          >
            <!-- <el-form-item
              v-if="operateType === 'create'"
              label="代码仓归属组织名称"
              prop="realProjectName"
            >
              <el-input
                v-model="formData.realProjectName"
                placeholder="请输入代码仓归属组织名称"
              />
            </el-form-item> -->
            <el-form-item label="仓库链接" prop="repoUrl">
              <el-input
                @blur="repoUrlHandleBlur"
                :disabled="operateType == 'edit'"
                v-model="formData.repoUrl"
              />
            </el-form-item>
            <el-form-item label="托管平台" prop="platform">
              <el-select
                placeholder=""
                v-model="formData.platform"
                disabled
                @change="changePlatform"
              >
                <el-option label="gitcode" value="gitcode" />
                <el-option label="gitee" value="gitee" />
                <el-option
                  v-if="operateType === 'add'"
                  label="github"
                  value="github"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="代码仓" prop="repoName">
              <template #label>
                <div class="form-label-fc">
                  代码仓
                  <el-tooltip
                    popper-class="webhook-tooltip"
                    effect="light"
                    trigger="hover"
                    placement="right"
                    :content="formData.repoUrl"
                  >
                    <el-icon
                      @click="goToNotice(formData)"
                      class="form-label-icon-link"
                      ><Link
                    /></el-icon>
                  </el-tooltip>
                </div>
              </template>
              <el-input disabled v-model="codeRepository" />
            </el-form-item>
            <el-form-item label="代码仓别名" prop="repoName">
              <el-input
                v-if="!isUBMC || operateType == 'edit'"
                v-model="formData.repoName"
              />
              <el-autocomplete
                v-else
                v-model="formData.repoName"
                clearable
                placeholder="请选择"
                :fetch-suggestions="goSearch"
              />
            </el-form-item>
            <el-form-item label="仓库责任人" prop="repoOwner">
              <el-input v-model="formData.repoOwner" />
            </el-form-item>
            <el-form-item label="用途" prop="purpose">
              <el-select v-model="formData.purpose">
                <el-option
                  v-for="item in purposeList"
                  :key="item"
                  :label="item"
                  :value="item"
                />
              </el-select>
            </el-form-item>
            <!-- <el-form-item label="可见性" prop="visibility">
              <el-select v-model="formData.visibility">
                <el-option label="私有" value="private" />
                <el-option label="内部开源" value="internal_source" />
                <el-option label="外部开源" value="public" />
              </el-select>
            </el-form-item> -->
            <el-form-item label="语言" prop="repoLanguage">
              <el-select
                multiple
                v-model="formData.repoLanguage"
                @visible-change="changeLanguage"
                @remove-tag="changeLanguage(false)"
              >
                <el-option
                  v-for="item in languageList"
                  :key="item"
                  :labal="item"
                  :value="item"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="开源类型" prop="openSource">
              <template #label>
                <div class="form-label-fc">
                  开源类型
                  <el-tooltip
                    popper-class="webhook-tooltip"
                    effect="light"
                    trigger="hover"
                    placement="right"
                  >
                    <template #content>
                      主导开源为自建开源仓，参与开源为fork他人开源仓
                    </template>
                    <el-icon>
                      <QuestionFilled />
                    </el-icon>
                  </el-tooltip>
                </div>
              </template>
              <el-select v-model="formData.openSource">
                <el-option
                  v-for="item in openSourceList"
                  :key="item.value"
                  :label="item.name"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>

            <el-form-item
              v-if="operateType === 'create'"
              label="审核人"
              prop="reviewerId"
            >
              <el-select v-model="formData.reviewerId">
                <el-option
                  v-for="item in reviewerList"
                  :key="item.userId"
                  :label="item.accountName || item.userName"
                  :value="item.userId"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="公共账号令牌" prop="accessToken">
              <template #label>
                <div class="form-label-fc">
                  公共账号令牌
                  <el-tooltip trigger="hover" placement="right" effect="light">
                    <template #content>
                      该令牌为代码仓机器人账号，用来打印评论、标签等信息，未配置时自动使用项目配置的公共账号
                    </template>
                    <el-icon>
                      <QuestionFilled />
                    </el-icon>
                  </el-tooltip>
                </div>
              </template>
              <div
                v-if="formData.isSetAccessToken && isEditAccessToken === false"
                class="input-with-icon"
              >
                <el-input
                  :value="`*** (${formData.publicName || '无效令牌'})`"
                  disabled
                  class="flex-input"
                />
                <el-button
                  :icon="Edit"
                  type="primary"
                  link
                  size="small"
                  @click="isEditAccessToken = true"
                >
                  修改令牌
                </el-button>
              </div>
              <div v-else class="input-with-icon">
                <el-input
                  @cut.prevent
                  @copy.prevent
                  v-model="formData.accessToken"
                  type="password"
                  class="flex-input"
                  show-password
                  :placeholder="`请输入令牌${formData.isSetAccessToken ? '，输入为空将清除令牌' : ''}`"
                />
                <el-button
                  v-if="formData.isSetAccessToken"
                  :icon="RefreshLeft"
                  link
                  size="small"
                  @click="
                    isEditAccessToken = false;
                    formData.accessToken = '';
                  "
                >
                  取消修改
                </el-button>
              </div>
            </el-form-item>

            <el-form-item
              label="接管PR管理"
              prop="assumePr"
              label-position="left"
              label-width="200px"
            >
              <template #label>
                <div class="form-label-fc">
                  接管PR管理
                  <el-tooltip
                    popper-class="webhook-tooltip"
                    effect="light"
                    trigger="hover"
                    placement="right"
                  >
                    <template #content>
                      选择接管PR管理需将AtlasAccount(gitee)/openLiBingCI(gitcode)账号添加为代码仓管理员，<br />系统将自动配置相关webhook
                    </template>
                    <el-icon>
                      <QuestionFilled />
                    </el-icon>
                  </el-tooltip>
                </div>
              </template>
              <el-radio-group
                v-model="formData.assumePr"
                :disabled="formData.platform === 'github'"
              >
                <el-radio value="1">是</el-radio>
                <el-radio value="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item
              v-if="formData.assumePr === '1'"
              label="禁止合并自己的PR"
              label-position="left"
              label-width="200px"
              prop="disallowSelfMerge"
            >
              <el-radio-group v-model="formData.disallowSelfMerge">
                <el-radio :value="1">是</el-radio>
                <el-radio :value="0">否</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item
              v-if="
                formData.assumePr === '1' && formData.platform === 'gitcode'
              "
              label="评审问题全部解决才能合并"
              label-position="left"
              label-width="200px"
              prop="disallowUnresolvedDiscussionsMerge"
            >
              <el-radio-group
                v-model="formData.disallowUnresolvedDiscussionsMerge"
              >
                <el-radio :value="1">是</el-radio>
                <el-radio :value="0">否</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item
              label="自动触发门禁流水线"
              label-width="200px"
              label-position="left"
              prop="autoTrigger"
            >
              <template #label>
                <div class="form-label-fc">
                  自动触发门禁流水线
                  <el-tooltip
                    popper-class="webhook-tooltip"
                    effect="light"
                    trigger="hover"
                    placement="right"
                  >
                    <template #content>
                      提交PR和更新代码时自动触发蓝区门禁流水线
                    </template>
                    <el-icon>
                      <QuestionFilled />
                    </el-icon>
                  </el-tooltip>
                </div>
              </template>
              <el-radio-group
                v-model="formData.autoTrigger"
                :disabled="formData.platform === 'github'"
              >
                <el-radio value="1">是</el-radio>
                <el-radio value="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item
              label="自动触发接口扫描"
              label-width="200px"
              label-position="left"
              prop="autoTriggerDesignScan"
            >
              <template #label>
                <div class="form-label-fc">
                  自动触发接口扫描
                  <el-tooltip
                    popper-class="webhook-tooltip"
                    effect="light"
                    trigger="hover"
                    placement="right"
                  >
                    <template #content>
                      提交PR和更新代码时自动触发蓝区代码仓扫描，目前仅支持对gitcode代码托管平台的配置
                    </template>
                    <el-icon>
                      <QuestionFilled />
                    </el-icon>
                  </el-tooltip>
                </div>
              </template>
              <el-radio-group
                v-model="formData.autoTriggerDesignScan"
                :disabled="formData.platform !== 'gitcode'"
              >
                <el-radio value="1">是</el-radio>
                <el-radio value="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
            <!-- <el-form-item
              label="是否同步仓库成员"
              label-width="200px"
              label-position="left"
              prop="syncRepoUser"
            >
              <el-radio-group
                v-model="formData.syncRepoUser"
                :disabled="formData.platform === 'github'"
              >
                <el-radio value="1">是</el-radio>
                <el-radio value="0">否</el-radio>
              </el-radio-group>
            </el-form-item> -->
            <div
              class="repo-ruleset-wrapper"
              v-if="formData.platform !== 'github'"
            >
              <div>
                <span>仓库规则集配置</span>
                <span
                  v-if="operateTypeRow.codecheckParentTaskId"
                  class="dis-rule"
                >
                  当前仓库codeCheck存在使用中的规则集，请前往
                  <a @click="goInspection">检测中心</a>
                  进行规则集变更
                </span>
              </div>
              <el-table
                class="repo-ruleset"
                max-height="300px"
                border
                :data="operateTypeRow.languageTableData"
              >
                <el-table-column label="语言" prop="language" width="160px">
                  <template #default="{ row }">
                    <span>{{ formatLanguage(row.language) }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="codeCheck规则集">
                  <template #default="{ row }">
                    <el-select
                      v-model="row.selectedCodeCheckRulesetId"
                      clearable
                      :disabled="!!operateTypeRow?.codecheckParentTaskId"
                      @change="(val) => selectRule(row, val, 'codeCheck')"
                      @clear="(val) => selectRule(row, val, 'anti')"
                    >
                      <el-option
                        v-for="item in row.codeCheckRulesetList"
                        :key="item.templateId"
                        :label="item.templateName"
                        :value="item.templateId"
                      />
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column label="防投毒规则集">
                  <template #default="{ row }">
                    <el-select
                      v-model="row.selectedAntiRulesetId"
                      clearable
                      @change="(val) => selectRule(row, val, 'anti')"
                      @clear="(val) => selectRule(row, val, 'anti')"
                    >
                      <el-option
                        v-for="item in row.antiRulesetList"
                        :key="item.id"
                        :label="item.templateName"
                        :value="item.id"
                      />
                    </el-select>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-form>
          <div class="footer-btns form-btns">
            <el-button
              v-uem-record="{ operationModule: '编辑代码仓' }"
              type="primary"
              @click="submit"
            >
              确定
            </el-button>
            <el-button @click="cancle">取消</el-button>
          </div>
        </el-dialog>
        <el-dialog
          title="代码仓删除"
          v-model="showDeleteRepoDialog"
          align-center
          width="450px"
          destroy-on-close
        >
          <el-form
            ref="deleteRepoFormRef"
            :model="deleteRepoFormData"
            :rules="deleteRepoFormRules"
            label-width="auto"
          >
            <el-form-item label="仓库名" prop="repoName">
              <el-input
                v-model="deleteRepoFormData.repoName"
                style="width: 240px"
                disabled
              />
            </el-form-item>
            <el-form-item label="删除代码平台仓库" prop="isPlatformDelete">
              <el-radio-group
                v-model="deleteRepoFormData.isPlatformDelete"
                :disabled="deleteRepoFormData.platform === 'github'"
              >
                <el-radio :value="1" size="large">是</el-radio>
                <el-radio :value="0" size="large">否</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item
              v-if="deleteRepoFormData.isPlatformDelete === 1"
              label="审核人"
              prop="reviewerId"
            >
              <el-select
                v-model="deleteRepoFormData.reviewerId"
                style="width: 240px"
              >
                <el-option
                  v-for="item in reviewerList"
                  :key="item.userId"
                  :label="item.accountName || item.userName"
                  :value="item.userId"
                />
              </el-select>
              <div class="reviewer-tip">
                <el-tooltip
                  effect="light"
                  content="若无审核人，请去技术委员会管理页面添加"
                  placement="top"
                >
                  <el-icon><QuestionFilled /></el-icon>
                </el-tooltip>
              </div>
            </el-form-item>
          </el-form>
          <div class="delete-repo-btn">
            <el-button
              v-uem-record="{ operationModule: '删除仓库' }"
              type="primary"
              @click="confirmDeleteRepo"
            >
              确定
            </el-button>
            <el-button @click="cancelDeleteRepo">取消</el-button>
          </div>
        </el-dialog>
        <roleMappingDialog
          v-if="showRoleMappingDialog"
          v-model="showRoleMappingDialog"
        />
        <ProjectPublicAccountDialog ref="publicAccountDialogRef" />
      </div>
    </div>
    <div v-else-if="showBranch" class="repo-branches-wrapper">
      <div class="designed-breadcrumb">
        <div class="dbc-arrow" @click="branchBack">
          <el-icon size="20">
            <Back />
          </el-icon>
        </div>
        <div class="dbc-nav">
          <span>仓库管理&nbsp;&nbsp;/&nbsp;&nbsp;</span>
          <span class="dbc-current"
            >分支管理：{{ branchData?.repoName || '-' }}</span
          >
        </div>
      </div>
      <div class="repo-container">
        <branches
          @fresh-data="getRepos"
          :repo="branchData"
          @to-update="toUpdate"
        />
      </div>
    </div>
    <repoUserManage
      v-else
      :current-repo="currentRepo"
      @return-repo="returnRepo"
    />
  </div>
</template>

<style lang="less" scoped>
@import '#/assets/css/backend.less';
@import '#/assets/css/shared/designed/designed_breadcrumb.less';

.backend-main {
  height: 100%;
  padding: 20px;
  background: unset;
  > div {
    border-radius: 6px;
  }
  .search {
    margin-left: 16px !important;
  }
}

.tag {
  margin-left: 4px;
  padding: 0 3px;
  height: 20px;
  position: relative;
  top: -2px;
}

.no-padding {
  padding: 0 !important;
}

.ml-20 {
  margin-left: 20px;
}
.mr-10 {
  margin-right: 10px;
}
.dis-rule {
  margin-left: 10px;
  color: #f56c6c;
  a {
    color: #5e7ce0;
    &:hover {
      cursor: pointer;
      text-decoration: underline;
    }
  }
}
.back-icon {
  margin: 0 0 20px 0;
  font-size: 18px;
  font-weight: 700;
  width: 70px;
}

.flex-center {
  display: flex;
  align-items: center;
}

.repo-container {
  padding: 20px;
  background-color: #ffffff;
  height: 100%;
  border-radius: 6px;

  .top {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin-bottom: 12px;
    .el-button {
      --el-button-bg-color: #006be6;
      --el-button-font-weight: normal;
      margin: 0 16px 0 0;
      height: 32px;
    }
    .el-input,
    .el-select {
      width: 240px;
      @media (max-width: 1520px) {
        width: 200px;
      }
      @media (max-width: 1440px) {
        width: 160px;
      }
      @media (max-width: 1360px) {
        width: 120px;
      }
    }
  }
}
.webhook-tooltip {
  width: 200px;
}

.form-btns {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 20px;
}

.delete-repo-btn {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.reviewer-tip {
  margin-left: 10px;
  color: #999;
}

:deep(.repo-dialog) {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;

  .el-form-item {
    width: calc(33% - 4px);
    margin-right: 0;
    margin-bottom: 12px;
    padding: 0;
    align-items: center;

    &.el-form-item--label-left {
      margin-bottom: 0;
    }
  }

  .el-form-item__label {
    margin-bottom: 2px;
  }

  .form-label-fc {
    display: inline-flex;
    align-items: center;
    .el-icon {
      margin-left: 12px;
    }
  }

  .repo-ruleset-wrapper {
    width: 100%;
    .repo-ruleset {
      margin-top: 10px;
    }
  }
}

.el-table.repo-manage-table {
  --el-table-border: 1px solid #dbdbdb;
  --el-table-border-color: #dbdbdb;
  --el-table-text-color: #000;
}

.el-pagination.repo-manage-pager {
  --el-pagination-button-bg-color: transparent;
  --el-disabled-bg-color: transparent;
  width: 100%;
  height: 35px;
  margin-top: 12px;
  background: #fff;
  justify-content: flex-start;
  :deep(li.is-active) {
    background-color: #e6eeff;
    color: #000;
    font-weight: normal;
    border-radius: 4px;
  }
}

.el-button.repo-manage-table-op-btn {
  --el-button-text-color: #000;
  --el-button-hover-link-text-color: #000;
  --el-button-hover-bg-color: transparent;
  --el-button-hover-border-color: transparent;
  --el-button-active-bg-color: transparent;
  --el-button-active-border-color: transparent;
  padding: 0;
  font-size: 16px;
  vertical-align: text-bottom;
}

.user-manage-img {
  width: 16px;
  height: 16px;
  filter: brightness(0);
}
.input-with-icon {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;

  .flex-input {
    flex: 1;
  }
}

.repo-branches-wrapper {
  height: calc(100% - 40px);
}
.form-label-icon-link {
  cursor: pointer;
}
:deep
  .el-table
  .el-table__body
  .el-table-fixed-column--left.is-last-column.el-table__cell {
  border-right: none;
}

:deep .el-table .el-table__body tr td {
  border-right: none;
  border-left: none;
}
:deep .el-table__border-left-patch {
  background: none;
}
</style>
