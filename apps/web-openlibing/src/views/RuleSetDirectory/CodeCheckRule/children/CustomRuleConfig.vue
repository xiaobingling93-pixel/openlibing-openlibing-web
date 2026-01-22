<script setup>
/* --------------------------------- 依赖 --------------------------------- */
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useTabbarStore } from '@vben/stores';

import { searchProject } from '@/api/api';
import {
  addCodeCheckRuleset,
  getCodeCheckRule,
  getCodeCheckRuleGroup,
  getCodeCheckRuleSetConfig,
  getCodeCheckRuleSetList,
  setSensitiveConfig,
  thresholdConfig,
} from '@/api/ruleSetAndInspection/api';
import Empty from '@/components/Empty.vue';
import MyDialog from '@/components/myDialog.vue';
import { languageList } from '@/majun/src/utils/common';
import { loadMore } from '@/majun/src/utils/loading';
import { useAppStore } from '@/stores/app';
import { xssFilter } from '@/utils/until';
import { Back, CircleClose, Warning } from '@element-plus/icons-vue';
import { useElementSize } from '@vueuse/core';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Pane, Splitpanes } from 'splitpanes';

import { useFrontendExcelParser } from '#/hooks/useFrontendExcelParser';

import RuleDetailCode from '../../PoisoningRule/children/RuleDetailCode.vue';
import RuleMenu from '../../PoisoningRule/children/RuleMenu.vue';
import { RuleNodes } from './ruleConfig';
import SensitiveConfig from './SensitiveConfig.vue';

import 'splitpanes/dist/splitpanes.css';

/* --------------------------------- 常量 --------------------------------- */
const ruleSetItemTpl = {
  ruleIds: null,
  type: '',
  ruleName: '',
  ruleSeverity: '',
  ruleType: '',
  language: '',
  pageNum: 1,
  pageSize: 20,
  ruleTag: '',
  templateId: '',
};
const groupFormTpl = {
  language: '',
  ruleSeverity: '',
  ruleType: '',
  ruleTag: '',
  ruleName: '',
  type: '',
  ruleIds: '',
};

const importRules = ref([]);
const importRuleNames = computed(() =>
  importRules.value.map((item) => item.ruleName),
);
const { parseExcel } = useFrontendExcelParser([
  {
    key: 'ruleName',
    header: '规则名称',
    required: true,
    transform: (v) => v.trim(),
    message: '规则名称不能为空',
  },
]);

const beforeUpload = async (file) => {
  try {
    const { data, errors } = await parseExcel(file);
    console.log(errors);

    if (errors.length > 0) {
      ElMessage.error(`Excel 中存在 ${errors.length} 条错误`);
      return false;
    }

    // 👉 提取为 string[]
    importRules.value = data;

    ElMessage.success(`成功解析 ${importRuleNames.value.length} 条规则`);
    getImportRuleList();

    // ⚠️ 阻止 el-upload 默认行为
    return false;
  } catch (error) {
    ElMessage.error(error.message || '解析失败');
    return false;
  }
};

const diffImportRuleList = (frontend, backend) => {
  console.log(frontend);
  console.log(backend);

  const front = frontend
    .map((r) => ({
      ruleName: r.ruleName.trim(),
      row: r.row,
    }))
    .filter((r) => r.ruleName);

  const back = backend.map((r) => r.ruleName.trim()).filter(Boolean);

  /* ========== 2. 构建前端映射 ========= */

  // ruleName -> 行号[]
  const frontMap = new Map();
  front.forEach(({ ruleName, row }) => {
    if (!frontMap.has(ruleName)) {
      frontMap.set(ruleName, []);
    }
    frontMap.get(ruleName)?.push(row);
  });

  /* ========== 3. 构建后端计数 ========= */

  // ruleName -> count
  const backCountMap = new Map();
  back.forEach((name) => {
    backCountMap.set(name, (backCountMap.get(name) ?? 0) + 1);
  });

  /* ========== 4. 差异 1：前端 → 后端多对一 ========= */

  const frontendToMultipleBackend = [];

  frontMap.forEach((rows, ruleName) => {
    const backendCount = backCountMap.get(ruleName);
    if (backendCount && backendCount > 1) {
      frontendToMultipleBackend.push({
        ruleName,
        frontendRows: rows,
        backendCount,
      });
    }
  });

  /* ========== 5. 差异 2：前端有，后端没有 ========= */

  const onlyInFrontend = [];

  frontMap.forEach((rows, ruleName) => {
    if (!backCountMap.has(ruleName)) {
      onlyInFrontend.push({
        ruleName,
        frontendRows: rows,
      });
    }
  });

  /* ========== 6. 差异 3：后端有，前端没有 ========= */

  const onlyInBackend = [];

  backCountMap.forEach((count, ruleName) => {
    if (!frontMap.has(ruleName)) {
      onlyInBackend.push({
        ruleName,
        backendCount: count,
      });
    }
  });

  return {
    frontendToMultipleBackend,
    onlyInFrontend,
    onlyInBackend,
  };
};
async function getImportRuleList() {
  const { result, code, message } = await getCodeCheckRule({
    data: {
      ruleNames: importRuleNames.value,
      language: changeLanguage(ruleSetItem.language),
    },
    params: { projectId: app.projectInfo.projectId },
  });
  if (code === 200) {
    const importRuleIds = result?.codeCheckRuleVos?.map((v) => v.ruleId) ?? [];
    console.log(
      diffImportRuleList(importRules.value, result?.codeCheckRuleVos),
    );
    // handleImportRuleIds(importRuleIds);
  } else {
    ElMessage.error(message);
  }
}
const handleImportRuleIds = (importRuleIds) => {
  newRule.value = [];
  oldRule.value = [];
  const baseRuleIdString = ruleSet.value?.ruleIds ?? '';
  const baseRuleIds = baseRuleIdString?.split(',').filter(Boolean) ?? [];
  importRuleIds.forEach((id) => {
    const isBaseId = baseRuleIds.includes(id);
    if (!isBaseId) {
      newRule.value.push(id);
    }
  });
  baseRuleIds.forEach((id) => {
    const isImportId = importRuleIds.includes(id);
    if (!isImportId) {
      oldRule.value.push(id);
    }
  });

  ruleList.value.forEach((item) => {
    if (oldRule.value.includes(item.ruleId)) {
      item.isEnable = false;
    } else if (newRule.value.includes(item.ruleId)) {
      item.isEnable = true;
    }
  });
  handleIsSave(ruleSet.value);
};

const severityMap = { critical: '0', major: '1', minor: '2', suggestion: '3' };

/* --------------------------------- 路由 & Store --------------------------------- */
const route = useRoute();
const router = useRouter();
const app = useAppStore();
const projectId = ref();
const tabbarStore = useTabbarStore();

/* --------------------------------- 响应式数据 --------------------------------- */
const baseList = ref([]);
const ruleList = ref([]);
const ruleNodes = ref(JSON.parse(JSON.stringify(RuleNodes)));
const ruleDetail = ref({});
const tagReport = ref([]);

const drawer = ref(false);
const isEmpty = ref(true);
const isVisited = ref(false);
const sensitiveRegDialogShow = ref(false);

const copyProjectName = ref('');
const copyProjectId = ref('');
const projectList = ref([]);
const lgEmptyTip = ref('');
const defaultPercent = ref(18);

const ruleSetItem = reactive({ ...ruleSetItemTpl });
const groupForm = reactive({ ...groupFormTpl });

const newRule = ref([]);
const oldRule = ref([]);

const tempSensitiveRule = ref({});
const sensitiveWord = ref('');
const isCanAddWord = ref(false);
const lightKey = ref('');
const valid = ref(true);
const errorMessage = ref('');
const lastRang = ref(null);
const textTitle = ref('');

const ruleTotal = ref(0);
const allTotal = ref(0);
const severityInitReport = ref({});
const defaultExpandKeys = ref([
  'severityReport',
  'userStatusReport',
  'isCompileReport',
]);
const highLightNodeClass = ref(['userStatusReport-|-enable']);

const ruleInForm = reactive({
  ruleSetName: '',
  language: '',
  baseRuleSet: '',
  projectName: '',
  projectId: '',
});

const rules = {
  ruleSetName: [
    { required: true, message: '规则集名称不能为空', trigger: 'blur' },
    { min: 3, message: '长度至少3位', trigger: 'blur' },
  ],
  projectName: [{ required: true, message: '请选择社区', trigger: 'change' }],
  language: [{ required: true, message: '请选择语言', trigger: 'change' }],
};

const isSave = ref(true);

const domRuleConfigHeadRef = ref();
const { height: hHead } = useElementSize(domRuleConfigHeadRef);

/* --------------------------------- 计算属性 --------------------------------- */
const option = computed(() => route.params.option);
const ruleSet = computed(() =>
  baseList.value.find((i) => i.templateId === ruleInForm.baseRuleSet),
);
const enableRuleIds = computed(() =>
  ruleSet.value ? ruleSet.value.ruleIds.split(',') : [],
);
const loadEnabled = computed(() => {
  const allPage = Math.ceil(ruleTotal.value / ruleSetItem.pageSize);
  return ruleSetItem.pageNum < allPage;
});
const isConfig = computed(
  () => option.value === 'config' || option.value === 'copy',
);
const subNavText = computed(() => {
  switch (option.value) {
    case 'add': {
      return '新增规则集';
    }
    case 'config': {
      return `规则集设置：${ruleInForm.ruleSetName || '-'}`;
    }
    case 'copy': {
      return '复制规则集';
    }
    default: {
      return `规则集详情：${ruleInForm.ruleSetName || '-'}`;
    }
  }
});
const configMainHeight = computed(
  () => `calc(100% - ${Math.ceil(hHead.value || 200)}px)`,
);
/* --------------------------------- 生命周期 --------------------------------- */
watch(
  () => app.projectInfo,
  async () => {
    if (app.projectInfo?.projectId) {
      if (projectId.value && projectId.value !== app.projectInfo?.projectId) {
        await goBackList();
        return;
      }
      projectId.value = app.projectInfo?.projectId;
      await init();
      await nextTick();
      const wrap = multipleTableRef.value?.$refs.bodyWrapper.querySelector(
        '.el-scrollbar__wrap',
      );
      if (wrap) {
        wrap.addEventListener('scroll', () => scroll(wrap));
      }
    }
  },
  {
    immediate: true,
  },
);

onBeforeUnmount(() => {
  const wrap = multipleTableRef.value?.$refs.bodyWrapper.querySelector(
    '.el-scrollbar__wrap',
  );
  if (wrap) {
    wrap.removeEventListener('scroll', () => scroll(wrap));
  }
});

/* --------------------------------- function 风格方法 --------------------------------- */
function formatStatusMap(val, map) {
  return map[val] || '';
}

function handleBg(val) {
  return val === '0'
    ? 'critical'
    : val === '1'
      ? 'major'
      : val === '2'
        ? 'minor'
        : val === '3'
          ? 'suggestion'
          : '';
}

function gobackInspection() {
  router.push(app.preRoute.fullPath);
}

function isSelection() {
  return route.query.isDefaultTemplate !== '1';
}

async function goBackList() {
  const currentRoute = router.currentRoute.value;
  const tab = tabbarStore.getTabByKey(
    currentRoute.meta?.title ||
      currentRoute?.name ||
      currentRoute?.path ||
      currentRoute?.fullPath,
  );
  if (tab) {
    await tabbarStore.closeTab(tab, router);
  }
  if (route.query.type === 'inspection') {
    gobackInspection();
  } else {
    router.push({ name: 'rule', query: { activeName: 'RulesList' } });
  }
}

// 显示规则详情
async function showRuleDetail(item) {
  const keyList = new Set(['errorExample', 'reviseOpinion', 'rightExample']);
  let title = '';
  let content = '';
  const detail = {};
  isEmpty.value = true;
  drawer.value = true;
  try {
    if (!item) {
      isEmpty.value = false;
      return;
    }

    for (const k in item) {
      if (keyList.has(k)) {
        const raw = item[k];
        if (!raw) continue;

        const index = raw.indexOf('</h2>');
        if (index > 0) {
          title = raw.slice(0, Math.max(0, index + 5));
          content = raw.slice(Math.max(0, index + 5));
          detail[k] = { title, content };
        } else {
          detail[k] = { title: '', content: raw };
        }
      } else {
        detail[k] = item[k];
      }
    }

    ruleDetail.value = detail;
  } catch (error) {
    throw new Error(error.message);
  }
}

function resetRuleSetForm() {
  Object.assign(ruleSetItem, {
    ...ruleSetItemTpl,
    ruleName: groupForm.ruleName,
    language: ruleInForm.language,
    templateId: ruleInForm.baseRuleSet,
  });
  Object.assign(groupForm, {
    ...groupFormTpl,
    ruleName: groupForm.ruleName,
    language: ruleInForm.language,
    templateId: ruleInForm.baseRuleSet,
  });
}

function beforeClose() {
  ruleDetail.value = {};
}

async function handleSelectLg(lg) {
  resetRuleSetForm();
  ruleInForm.baseRuleSet = '';
  groupForm.language = lg;
  await handleSelectNode([]);
  newRule.value = [];
  oldRule.value = [];
}

async function handleRuleSetID(value) {
  oldRule.value = [];
  newRule.value = [];
  ruleList.value = [];
  resetRuleSetForm();
  if (value) {
    menutreeRef.value.highLightNodeClass = ['userStatusReport-|-enable'];
    await handleSelectNode(['userStatusReport-|-enable']);
  } else {
    menutreeRef.value.highLightNodeClass = [];
    await handleSelectNode([]);
  }
  handleIsSave(value);
}

async function getProjectList(value) {
  try {
    const param = {
      projectName: value || '',
      pageNum: 1,
      pageSize: 50,
    };
    const res = await searchProject({
      params: { ...param },
    });
    projectList.value = res?.data?.list || [];
  } catch {
    projectList.value = [];
  }
}

function selectProject(projectId) {
  copyProjectName.value = projectList.value.find(
    (project) => project.projectId === projectId,
  ).projectName;
}

async function getRuleSet() {
  try {
    const data = {
      projectName: app.projectInfo.projectName,
      projectId: app.projectInfo.projectId,
      templateId: ruleInForm.baseRuleSet,
      language: ruleInForm.language,
    };
    if (option.value === 'add') data.templateId = '';
    baseList.value = [];
    const res = await getCodeCheckRuleSetList({
      data: { ...data },
    });
    if (res.code === 200) baseList.value = res.result;
    else ElMessage.error(res.message);
  } catch (error) {
    ElMessage.error(error.message);
  }
}

function getRuleSetData(visible) {
  if (ruleInForm.language) {
    lgEmptyTip.value = '';
    if (visible) getRuleSet();
  } else {
    lgEmptyTip.value = '请选择语言';
  }
}

async function handleUpdateTable(enableCount, disenable, type) {
  const index = ruleNodes.value.findIndex((n) => n.type === 'userStatusReport');
  if (type === 'disenable') {
    ruleNodes.value[index].children[1].count = enableCount;
    ruleNodes.value[index].children[0].count = Math.max(disenable, 0);
  } else {
    ruleNodes.value[index].children[0].count = enableCount;
    ruleNodes.value[index].children[1].count = Math.max(disenable, 0);
  }
  handleRowSelection();
}

async function handleRuleGroup() {
  const res = await getCodeCheckRuleGroup({
    data: { ...groupForm },
    params: { projectId: app.projectInfo.projectId },
  });
  if (res.code === 200) {
    const keys = Object.keys(res.result);
    keys.forEach((i) => {
      const subKeys = Object.keys(res.result[i]);
      const idx = ruleNodes.value.findIndex((n) => n.type === i);
      if (i === 'severityReport') {
        ruleNodes.value[idx].children.forEach((item) => {
          item.count = 0;
          subKeys.forEach((j) => {
            if (item.value === j) item.count = res.result[i][j];
          });
        });
      }
      if (i === 'isCompileReport') {
        ruleNodes.value[idx].children.forEach((item) => {
          item.count = 0;
          subKeys.forEach((j) => {
            if (item.type === j) item.count = res.result[i][j];
          });
        });
      }
      if (i === 'tagReport') {
        ruleNodes.value[idx].children = [
          { pType: 'tagReport', type: 'search', label: 'search', mode: 1 },
        ];
        subKeys.forEach((j) =>
          ruleNodes.value[idx].children.push({
            pType: 'tagReport',
            type: j,
            label: j,
            count: res.result[i][j],
            disabled: !res.result[i][j],
          }),
        );
        tagReport.value = JSON.parse(
          JSON.stringify(ruleNodes.value[idx].children),
        );
      }
    });
  } else ElMessage.error(res.message);
}

async function handleSearch(searchKey) {
  if (searchKey.label === 'ruleName') {
    ruleSetItem.ruleName = searchKey.value;
    groupForm.ruleName = searchKey.value;
    await computedTreeMenuData(menutreeRef.value.highLightNodeClass);
    ruleList.value = [];
    await handleSelectNode();
  }
  if (searchKey.label === 'tagName') {
    const tempNode = tagReport.value
      .slice(1)
      .filter((item) => item.type.includes(searchKey.value));
    const idx = ruleNodes.value.findIndex((n) => n.type === 'tagReport');
    ruleNodes.value[idx].children = [
      { pType: 'tagReport', type: 'search', label: 'search', mode: 1 },
      ...tempNode,
    ];
  }
}

async function handleSelectNode(node = highLightNodeClass.value) {
  resetRuleSetForm();
  if (node.length > 0) {
    node.forEach((item) => {
      const arr = item.split('-|-');
      if (arr[0] === 'severityReport') {
        ruleSetItem.ruleSeverity = severityMap[arr[1]];
        groupForm.ruleSeverity = '';
      }
      if (arr[0] === 'userStatusReport' && ruleSet.value) {
        ruleSetItem.ruleIds = ruleSet.value.ruleIds;
        ruleSetItem.type = arr[1];
        groupForm.type = arr[1];
        groupForm.ruleIds = ruleSet.value.ruleIds;
      }
      if (arr[0] === 'tagReport') {
        ruleSetItem.ruleTag = arr[1];
        groupForm.ruleTag = arr[1];
      }
      if (arr[0] === 'isCompileReport') {
        ruleSetItem.ruleType = arr[1];
        groupForm.ruleType = arr[1];
      }
    });
  } else {
    ruleSetItem.ruleName = '';
    groupForm.ruleName = '';
  }
  ruleList.value = [];
  await handleRuleList();
  computedTreeMenuData(node);
}

function handleSelectionChange(selection, row) {
  const isEnableRule =
    ruleSet.value && ruleSet.value.ruleIds.includes(row.ruleId);
  if (isEnableRule) {
    if (row.isEnable) oldRule.value.push(row.ruleId);
    else oldRule.value = oldRule.value.filter((k) => k !== row.ruleId);
  } else {
    if (row.isEnable) {
      newRule.value = newRule.value.filter((k) => k !== row.ruleId);
    } else {
      newRule.value.push(row.ruleId);
    }
  }
  ruleList.value.forEach((item) => {
    if (item.ruleId === row.ruleId) item.isEnable = !item.isEnable;
  });
  handleIsSave(ruleSet.value);
}

function handleSelectAll(selection) {
  if (ruleSet.value && ruleSet.value.ruleIds && ruleSetItem.type === 'enable') {
    oldRule.value =
      selection.length > 0 ? [] : ruleList.value.map((i) => i.ruleId);
    ruleList.value.forEach((item) => {
      item.isEnable = oldRule.value.length === 0;
    });
  } else {
    newRule.value = selection.map((i) => i.ruleId);
    ruleList.value.forEach((item) => {
      if (newRule.value.includes(item.ruleId)) item.isEnable = !item.isEnable;
    });
  }
  handleIsSave(ruleSet.value);
}

function handleIsSave(val) {
  isSave.value =
    val && (option.value === 'add' || option.value === 'copy')
      ? false
      : !(newRule.value.length > 0 || oldRule.value.length > 0);
}

function scroll(e) {
  loadMore(e, loadMoreData);
}

async function loadMoreData() {
  if (loadEnabled.value) {
    ruleSetItem.pageNum++;
    await handleRuleList();
    handleRowSelection();
  }
}

function handleRowSelection() {
  nextTick(() => {
    ruleList.value.forEach((item) => {
      if (item.isEnable) multipleTableRef.value?.toggleRowSelection(item, true);
    });
  });
}

async function handleRuleList() {
  const { result } = await getCodeCheckRuleSetConfig({
    data: {
      ...ruleSetItem,
      language: changeLanguage(ruleSetItem.language),
    },
    params: {
      projectId: app.projectInfo.projectId,
    },
  });
  const {
    allRulesBySet: { codeCheckRuleVos: list, count },
    listTemplateRules,
  } = result;
  const tmp = (list || []).map((item) => {
    const ruleItem = { ...item, isEnable: false, sensitiveFlag: false };
    const tmpList = listTemplateRules?.info || [];
    const hit = tmpList.find((k) => k.rule_id === item.ruleId);
    if (hit) {
      ruleItem.sensitiveFlag = hit.rule_config_list.length > 0;
      ruleItem.ruleConfigList = hit.rule_config_list;
    }
    return ruleItem;
  });
  if (ruleInForm.baseRuleSet && ruleSetItem.type !== 'disEnable') {
    enableRuleIds.value.forEach((id) => {
      const t = tmp.find((i) => i.ruleId === id);
      if (t) t.isEnable = true;
    });
  }
  if (oldRule.value.length > 0)
    oldRule.value.forEach((id) => {
      const t = tmp.find((i) => i.ruleId === id);
      if (t) t.isEnable = false;
    });
  if (newRule.value.length > 0)
    newRule.value.forEach((id) => {
      const t = tmp.find((i) => i.ruleId === id);
      if (t) t.isEnable = true;
    });
  ruleList.value = [...ruleList.value, ...tmp];
  ruleTotal.value = count;
}

function changeLanguage(lg) {
  return lg === 'csharp' ? 'C#' : lg === 'cpp' ? 'C++' : lg;
}

async function computedTreeMenuData(node) {
  const isTagExit = node?.find((i) => i.startsWith('tagReport'));
  if (isTagExit) {
    const [, tag] = isTagExit.split('-|-');
    await recordSeverityReport({ ruleTag: tag, ruleName: groupForm.ruleName });
  } else {
    await recordSeverityReport({ ruleName: groupForm.ruleName });
  }
  const type =
    node.length === 0 && ruleSet.value ? ruleSetItem.type || 'enable' : '';
  const { count, enableCount } = await recordUseStatusReport(type);
  let disenable = 0;
  const severityExit = node.find((i) => i.startsWith('severityReport'));
  if (severityExit) {
    const [, sev] = severityExit.split('-|-');
    disenable = severityInitReport.value[severityMap[sev]] - enableCount;
  } else disenable = allTotal.value - enableCount;
  handleUpdateTable(enableCount, disenable, type);
  await handleRuleGroup();
}

async function recordSeverityReport(config = {}) {
  const data = {
    language: ruleInForm.language,
    ruleSeverity: '',
    ruleType: '',
    ruleTag: '',
    ruleName: '',
    type: '',
    ruleIds: '',
    templateId: '',
    ...config,
  };
  allTotal.value = 0;
  const res = await getCodeCheckRuleGroup({
    data: { ...data },
    params: { projectId: app.projectInfo.projectId },
  });
  if (res.code === 200) {
    severityInitReport.value = res.result.severityReport || {};
    Object.keys(severityInitReport.value).forEach((k) => {
      allTotal.value += severityInitReport.value[k] - 0;
    });
  } else ElMessage.error(res.message);
}

async function recordUseStatusReport(type) {
  const { result } = await getCodeCheckRuleSetConfig({
    data: {
      ...ruleSetItem,
      templateId: ruleInForm.baseRuleSet,
      type,
      ruleIds: ruleSet.value ? ruleSet.value.ruleIds : '',
    },
    params: {
      projectId: app.projectInfo.projectId,
    },
  });
  return {
    count: result.allRulesBySet.count,
    enableCount: result.allRulesBySet.enableCount,
  };
}

function handleSubmitData() {
  const { ruleSetName, language, baseRuleSet } = ruleInForm;
  const data = {
    templateId: baseRuleSet,
    templateName: ruleSetName,
    language,
    isDefault: '0',
    ruleIds: '',
    uncheckIds: '',
  };
  let filterRuleID = [...enableRuleIds.value];
  data.uncheckIds = oldRule.value.length > 0 ? oldRule.value.join(',') : '';
  if (data.uncheckIds)
    oldRule.value.forEach((id) => {
      filterRuleID = filterRuleID.filter((i) => i !== id);
    });
  data.ruleIds = `${newRule.value.join(',')}${newRule.value.length > 0 ? ',' : ''}${filterRuleID.join(',')}`;
  if (option.value === 'copy' || (option.value === 'add' && baseRuleSet))
    data.isDefault = 1;
  return data;
}

function handleSubmit(data, isCopyTo) {
  ruleFormRef.value.validate(async (valid) => {
    if (!valid) return;
    const res = await addCodeCheckRuleset({
      data: {
        ...data,
      },
      params: {
        projectId: copyProjectId.value || app.projectInfo.projectId,
        projectName: isCopyTo,
      },
    });
    if (res.code === 200) {
      ElMessage.success(res.message);
      if (option.value === 'add') {
        router.replace({ path: 'rule', query: { activeName: 'RulesList' } });
      }
      await handleOperateLog();
      if (option.value === 'config') {
        newRule.value = [];
        oldRule.value = [];
        await init(menutreeRef.value.highLightNodeClass);
      }
    } else {
      ElMessage.error(res.message);
    }
  });
}

function submitForm() {
  const data = handleSubmitData();
  const isCopyTo = copyProjectName.value || ruleInForm.projectName;
  if (copyProjectId.value) {
    ElMessageBox.confirm(
      `确认将规则集复制到 ${copyProjectName.value} 社区？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      },
    ).then(() => {
      handleSubmit(data, isCopyTo);
    });
  } else {
    handleSubmit(data, isCopyTo);
  }
}

async function handleOperateLog() {
  const optMap = { add: '新增', config: '修改', copy: '复制' };
  const data = {
    tableName: 'rulesConfig_log',
    operationModule: '规则集配置',
    projectName: ruleInForm.projectName,
    operation: optMap[option.value],
    remark: '',
  };
  const newRuleId = newRule.value.join(',');
  const closeRuleId = oldRule.value.join(',');
  if (option.value === 'add') {
    data.remark = `【${ruleInForm.language}】语言：新增了【${ruleInForm.ruleSetName}】规则集`;
  }
  if (option.value === 'config') {
    data.remark = `【${ruleInForm.language}】语言：修改规则集【${ruleInForm.ruleSetName}】，新开启：【${newRuleId}】规则，关闭了：【${closeRuleId}】规则`;
  }
  if (option.value === 'copy') {
    if (copyProjectId.value) {
      data.projectName = copyProjectName.value;
      data.remark = `社区【${copyProjectName.value}】复制了社区【${ruleInForm.projectName}】的【${ruleInForm.language}】语言的【${ruleSet.value.templateName}】规则集，并且新开启了：【${newRuleId}】规则，关闭了：【${closeRuleId}】规则`;
    } else {
      data.remark = `【${ruleInForm.language}】语言：【${ruleInForm.ruleSetName}】规则集复制了【${ruleSet.value.templateName}】规则集，并且新开启了：【${newRuleId}】规则，关闭了：【${closeRuleId}】规则`;
    }
  }
}

/* 敏感词相关 */
function setSensitiveWords(row) {
  tempSensitiveRule.value = row;
  if (row.ruleName.includes('WordsTool.regular')) {
    sensitiveRegDialogShow.value = true;
    valid.value = true;
  } else {
    sensitiveWord.value = row.ruleConfigList[0].option_value;
    textTitle.value = row.ruleConfigList[0].option_name || '阈值配置';
    if (sensitiveWord.value) {
      validateSensitiveWord(sensitiveWord.value);
      nextTick(() => {
        editorRef.value.innerHTML = xssFilter(sensitiveWord.value);
        isCanAddWord.value = 'plaintext-only';
      });
    } else isCanAddWord.value = false;
    isVisited.value = true;
  }
}

function handleCancel() {
  if (editorRef.value) editorRef.value.innerHTML = '';
  isCanAddWord.value = false;
  sensitiveWord.value = '';
  tempSensitiveRule.value = {};
  lightKey.value = '';
  isVisited.value = false;
  sensitiveRegDialogShow.value = false;
}

async function confirmClick(sensitiveSetId, type) {
  const { templateName, templateId } = ruleSet.value;
  const { language } = ruleInForm;
  const { ruleId, ruleConfigList } = tempSensitiveRule.value;
  const data = {
    templateId,
    templateName,
    language,
    isDefault: '0',
    ruleIds: ruleId,
    uncheckIds: '',
    customAttributes: [],
    ruleAttributes: null,
  };
  const optionValue = type === 'regular' ? sensitiveSetId : sensitiveWord.value;
  if (!valid.value) return;
  const customAttributesItem = {
    attribute: 'severity',
    rules: [
      {
        rule_id: ruleId,
        value: '2',
        rule_config_list: ruleConfigList.map((item) => {
          delete item.id;
          delete item.rule_id;
          return { ...item, option_value: optionValue };
        }),
      },
    ],
  };
  data.customAttributes = [customAttributesItem];
  let result = null;
  result = await (sensitiveSetId && type === 'regular'
    ? setSensitiveConfig({
        data: { ...data },
        params: {
          projectId: app.projectInfo.projectId,
          ruleName: tempSensitiveRule.value.ruleName,
        },
      })
    : thresholdConfig({
        data: { ...data },
        params: { projectId: app.projectInfo.projectId },
      }));
  if (result) {
    if (result.code === 200) {
      ElMessage.success(result.message || result.msg);
      option.value === 'add' && ruleInForm.baseRuleSet
        ? handleRuleSetID(ruleInForm.baseRuleSet)
        : await init();
      handleCancel();
    } else {
      ElMessage.error(result.message);
    }
  } else {
    ElMessage.error('error');
  }
}

function getEditorValue() {
  sensitiveWord.value = editorRef.value.innerHTML
    .replaceAll(/<[^>]+>/g, '')
    .trim();
  sensitiveWord.value = xssFilter(sensitiveWord.value);
  const select = document.getSelection();
  lastRang.value = select.getRangeAt(0).endOffset;
  validateSensitiveWord(sensitiveWord.value);
  if (sensitiveWord.value.length > 5000) {
    sensitiveWord.value = sensitiveWord.value.slice(0, 5000);
    editorRef.value.innerHTML = xssFilter(sensitiveWord.value);
  }
  const text = select.baseNode;
  const parent = text?.parentNode;
  parent?.classList.remove('light');
  clearFontTag(select);
}

function handleAddWord() {
  isCanAddWord.value = 'plaintext-only';
  nextTick(() => editorRef.value?.focus());
}

function handleLight(key) {
  if (!key) {
    editorRef.value.innerHTML = xssFilter(
      sensitiveWord.value.replaceAll(/<[^>]+>/g, ''),
    );
    return;
  }
  const temp = editorRef.value.textContent.trim();
  const list = temp.split(key);
  let html = '';
  list.forEach((item, i) => {
    html +=
      item + (i === list.length - 1 ? '' : `<span class="light">${key}</span>`);
  });
  editorRef.value.innerHTML = xssFilter(html);
}

function clearFontTag(select) {
  const editor = editorRef.value;
  const font = editor.querySelector('font');
  if (!font) return;
  const node = document.createTextNode(font.textContent);
  font.replaceWith(node);
  select.collapse(select.baseNode, lastRang.value);
}

function validateSensitiveWord(value) {
  const isKey = textTitle.value.includes('敏感词');
  if (/\uFF0C/.test(value)) {
    errorMessage.value = isKey
      ? '多个敏感词请使用英文逗号隔开'
      : '不能包含中文逗号';
    valid.value = false;
    return;
  }
  const map = new Map();
  value
    .trim()
    .split(',')
    .forEach((k) => {
      map.set(k, (map.get(k) || 0) + 1);
    });
  const repeat = [...map.entries()]
    .filter(([, v]) => v > 1)
    .map(([k]) => k)
    .join(',');
  if (repeat) {
    errorMessage.value = `敏感词：${repeat} 重复`;
    valid.value = false;
  } else valid.value = true;
}

/* 初始化 */
async function init(node = '') {
  ruleInForm.projectName = app.projectInfo.projectName;
  ruleInForm.projectId = app.projectInfo.projectId;
  if (option.value === 'config' || option.value === 'copy') {
    ruleInForm.baseRuleSet = route.query.templateId;
    await getRuleSet();
    ruleInForm.ruleSetName =
      option.value === 'config' ? ruleSet.value?.templateName || '' : '';
    ruleInForm.language = ruleSet.value?.language || '';
    ruleSetItem.language = ruleSet.value?.language || '';
    groupForm.language = baseList.value[0]?.language || '';
    await handleSelectNode(node || highLightNodeClass.value);
  }
  isSave.value = !(option.value === 'add' || option.value === 'copy');
}

/* -------------------------------- 模板 ref -------------------------------- */
const ruleFormRef = ref();
const menutreeRef = ref();
const multipleTableRef = ref();
const editorRef = ref();
</script>

<template>
  <div class="rule-config-container">
    <!-- 面包屑 -->
    <div class="rule-config-breadcrumb">
      <div class="designed-breadcrumb">
        <div
          class="dbc-arrow"
          @click="
            () => {
              $router.replace({
                name: 'rule',
                query: { activeName: 'RulesList' },
              });
            }
          "
        >
          <el-icon size="20">
            <Back />
          </el-icon>
        </div>
        <div class="dbc-nav">
          <span>
            {{ $t('ruleConfigure.ruleSet') }}&nbsp;&nbsp;/&nbsp;&nbsp;
          </span>
          <span class="dbc-current">
            {{ subNavText }}
          </span>
        </div>
      </div>
    </div>

    <!-- 主体 -->
    <div class="config-main">
      <!-- 基本信息 -->
      <div class="rule-config-head" ref="domRuleConfigHeadRef">
        <div class="subTitle">
          <div class="icons">
            <span class="blue"></span><span class="black"></span>
          </div>
          {{ $t('ruleConfigure.basicInformation') }}
        </div>

        <el-form
          ref="ruleFormRef"
          :model="ruleInForm"
          :rules="rules"
          class="demo-ruleForm"
          inline
        >
          <!-- 社区 -->
          <el-form-item
            label="项目"
            prop="projectName"
            :class="{ copy: option === 'copy' }"
          >
            <el-input
              v-model="ruleInForm.projectName"
              :disabled="true"
              style="width: 300px"
            />
            <span v-if="option === 'copy'" class="copy-to">{{
              $t('ruleConfigure.copyTo')
            }}</span>
            <el-select
              v-if="option === 'copy'"
              v-model="copyProjectId"
              filterable
              placeholder="请选择项目"
              clearable
              reserve-keyword
              remote
              :remote-method="getProjectList"
              @change="selectProject"
              style="width: 300px"
            >
              <el-option
                v-for="item in projectList"
                :key="item.projectId"
                :label="item.projectName"
                :value="item.projectId"
              />
            </el-select>
          </el-form-item>

          <!-- 语言 -->
          <el-form-item
            :label="$t('ruleConfigure.language')"
            prop="language"
            :error="lgEmptyTip"
          >
            <el-select
              v-model="ruleInForm.language"
              :disabled="isConfig"
              :placeholder="$t('ruleConfigure.plzlanguage')"
              @change="handleSelectLg"
              style="width: 300px"
            >
              <el-option
                v-for="item in languageList"
                :key="item.value"
                :label="item.lg"
                :value="item.value"
              />
            </el-select>
          </el-form-item>

          <!-- 规则集名称 -->
          <el-form-item label="规则集名称" prop="ruleSetName">
            <el-input
              v-model="ruleInForm.ruleSetName"
              :disabled="option === 'config'"
              :placeholder="$t('ruleConfigure.repeat')"
              style="width: 300px"
            />
          </el-form-item>

          <!-- 基于规则集 -->
          <el-form-item
            v-if="option !== 'config'"
            :label="$t('ruleConfigure.base')"
            prop="baseRuleSet"
          >
            <el-select
              v-model="ruleInForm.baseRuleSet"
              clearable
              :disabled="isConfig"
              @visible-change="getRuleSetData"
              @change="handleRuleSetID"
              style="width: 300px"
            >
              <el-option
                v-for="(item, index) in baseList"
                :key="index"
                :label="item.templateName"
                :value="item.templateId"
              />
            </el-select>
          </el-form-item>
        </el-form>
      </div>

      <!-- 规则配置 -->
      <div class="rule-config-main" :style="{ height: configMainHeight }">
        <div class="subTitle">
          <div>
            <div class="icons">
              <span class="blue"></span><span class="black"></span>
            </div>
            <span>{{ $t('ruleConfigure.ruleSetConfig') }}<span> </span></span>
          </div>
          <div
            style="
              height: 20px;
              position: relative;
              top: -4px;
              margin-right: 20px;
            "
          >
            <el-upload
              v-if="ruleInForm.language"
              :before-upload="beforeUpload"
              accept=".xlsx"
              :show-file-list="false"
            >
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <div style="font-size: 12px; font-weight: 600">
                    <span>支持导入.xlsx文件选择启用规则，</span>
                    <a
                      class="link-text"
                      href="https://openlibing-codecheck.obs.cn-north-4.myhuaweicloud.com/ruleset/ruleSetImportTemplate/%E8%A7%84%E5%88%99%E9%9B%86%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF.xlsx"
                      download
                      >下载模板</a>
                  </div>
                </template>
                <el-button size="small" type="primary">导入规则</el-button>
              </el-tooltip>

              <template #tip> </template>
            </el-upload>
          </div>
        </div>

        <el-container>
          <Splitpanes
            ref="splitPaneRef"
            :min-percent="DEFLAULT_PERCENT_MIN"
            :default-percent="defaultPercent"
            split="vertical"
            style="width: 100%"
          >
            <Pane size="20">
              <el-aside style="height: 100%">
                <RuleMenu
                  ref="menutreeRef"
                  :filter-nodes="ruleNodes"
                  :default-expand-keys="defaultExpandKeys"
                  :show-checkbox="false"
                  :default-node-class="highLightNodeClass"
                  @handle-select-node="handleSelectNode"
                  @handle-search="handleSearch"
                />
              </el-aside>
            </Pane>

            <Pane>
              <div class="cl-config-cnt">
                <div class="cl-config-table">
                  <el-table
                    ref="multipleTableRef"
                    border
                    height="100%"
                    :data="ruleList"
                    tooltip-effect="dark"
                    @select="handleSelectionChange"
                    @select-all="handleSelectAll"
                    :header-cell-style="{
                      background: '#f4f6fa',
                      height: '40px',
                      borderBottom: '1px solid #f0f0f0',
                      fontSize: '14px',
                      color: '#191919',
                      fontWeight: 'bold',
                      lineHeight: '20px',
                    }"
                    :row-style="{
                      fontSize: '14px',
                      color: '#191919',
                    }"
                  >
                    <template #empty>
                      <Empty />
                    </template>
                    <el-table-column
                      type="selection"
                      width="55"
                      :selectable="isSelection"
                    />
                    <el-table-column
                      show-overflow-tooltip
                      :label="$t('ruleConfigure.ruleID')"
                    >
                      <template #default="{ row }">
                        <span class="link" @click="showRuleDetail(row)">{{
                          row.ruleName
                        }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column
                      :label="$t('ruleConfigure.severity')"
                      width="120"
                    >
                      <template #default="{ row }">
                        <i
                          class="icon-image"
                          :class="[handleBg(row.ruleSeverity)]"
                        ></i>
                        {{
                          formatStatusMap(row.ruleSeverity, {
                            0: $t('staticCheck.detail.question.terminal'),
                            1: $t('staticCheck.detail.question.serious'),
                            2: $t('staticCheck.detail.question.normal'),
                            3: $t('staticCheck.detail.question.hint'),
                          })
                        }}
                      </template>
                    </el-table-column>
                    <el-table-column
                      prop="ruleLanguage"
                      :label="$t('ruleConfigure.language')"
                      width="120"
                    />
                    <el-table-column
                      prop="ruleTages"
                      :label="$t('ruleConfigure.tag')"
                      width="180"
                    />
                    <el-table-column
                      :label="$t('ruleConfigure.option')"
                      width="180"
                    >
                      <template #default="{ row }">
                        <el-button
                          v-if="row.sensitiveFlag"
                          type="primary"
                          link
                          @click="setSensitiveWords(row)"
                        >
                          {{ row.ruleConfigList[0].option_name || '阈值配置' }}
                        </el-button>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </div>
            </Pane>
          </Splitpanes>
        </el-container>
        <div class="cl-submit">
          <el-button type="primary" :disabled="isSave" @click="submitForm">
            {{ $t('ruleConfigure.save') }}
          </el-button>
          <div
            v-if="newRule.length > 0 || oldRule.length > 0"
            class="cl-new-num"
          >
            <span v-if="newRule.length > 0">
              {{ $t('ruleConfigure.newOpen') }} {{ newRule.length }}
              {{ $t('ruleConfigure.twig') }},
            </span>
            <span v-if="oldRule.length > 0">
              {{ $t('ruleConfigure.newClose') }} {{ oldRule.length }}
              {{ $t('ruleConfigure.twig') }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- 规则详情抽屉 -->
    <el-drawer
      v-model="drawer"
      size="40%"
      direction="rtl"
      :with-header="false"
      @close="beforeClose"
    >
      <template v-if="isEmpty">
        <div v-if="Object.keys(ruleDetail).length > 0" class="header">
          <div class="rule-title">
            <span>{{ ruleDetail.ruleName }}</span>
          </div>
          <div class="rule-desc">
            <ul>
              <li v-if="handleBg(ruleDetail.ruleSeverity)">
                {{ $t('ruleConfigure.severity') }}：
                <i :class="handleBg(ruleDetail.ruleSeverity)"></i>
                <span>
                  {{
                    formatStatusMap(ruleDetail.ruleSeverity, {
                      0: $t('staticCheck.detail.question.terminal'),
                      1: $t('staticCheck.detail.question.serious'),
                      2: $t('staticCheck.detail.question.normal'),
                      3: $t('staticCheck.detail.question.hint'),
                    })
                  }}
                </span>
              </li>
              <li v-if="ruleDetail.ruleTages">
                {{ $t('ruleConfigure.tag') }}：<span>{{
                  ruleDetail.ruleTages
                }}</span>
              </li>
              <li>
                {{ $t('ruleConfigure.language') }}：<span>{{
                  ruleDetail.ruleLanguage
                }}</span>
              </li>
            </ul>
          </div>
        </div>
        <div class="scroll-wrap">
          <el-scrollbar style="height: calc(100% - 90px)">
            <div class="drawer-mian">
              <div v-if="ruleDetail.ruleDesc" class="cl-pdetail-code">
                <span v-html="xssFilter(ruleDetail.ruleDesc)"></span>
              </div>
              <RuleDetailCode :rule-detail="ruleDetail" />
            </div>
          </el-scrollbar>
        </div>
      </template>
      <Empty v-else />
    </el-drawer>

    <!-- 敏感词弹窗 -->
    <MyDialog
      :show-dialog="isVisited"
      title="选项"
      width="950px"
      @cancel-click="handleCancel"
      @close="handleCancel"
      @confirm-click="confirmClick"
    >
      <div class="e-row">
        <div class="el-col-1">
          <div class="el-tip">
            <div>
              <img src="@/majun/src/assets/images/style.png" alt />
              <span>{{ textTitle }}</span>
            </div>
            <div v-if="textTitle.includes('敏感词')" class="tip-text">
              <el-icon>
                <Warning />
              </el-icon>
              <span>多个敏感词请用英文","隔开;</span>
            </div>
          </div>
          <div class="el-search">
            <el-input
              v-model="lightKey"
              clearable
              placeholder="请输入关键词"
              prefix-icon="Search"
              @change="handleLight"
            />
          </div>
        </div>
        <div
          ref="editorRef"
          :contenteditable="isCanAddWord"
          class="el-col-2"
          :class="[{ 'error-border': !valid }]"
          @input="getEditorValue"
        ></div>
        <div
          v-if="!isCanAddWord && textTitle.includes('敏感词')"
          class="add-word"
          @click.stop="handleAddWord"
        >
          + 新增敏感词
        </div>
        <div class="limit">
          <span>{{ sensitiveWord?.length || 0 }}</span> / <span>5000</span>
        </div>
        <div v-if="!valid" class="error">
          <el-icon>
            <CircleClose />
          </el-icon>
          <span>{{ errorMessage }}</span>
        </div>
      </div>
    </MyDialog>

    <!-- 敏感词正则表达式配置 -->
    <el-dialog
      v-if="sensitiveRegDialogShow"
      v-model="sensitiveRegDialogShow"
      width="900px"
      :title="$t('common.SensitiveConfig')"
      custom-class="backendDialog"
    >
      <SensitiveConfig
        :sensitive-info="tempSensitiveRule"
        @close-dialog="sensitiveRegDialogShow = false"
        @handle-confirm="(id) => confirmClick(id, 'regular')"
      />
    </el-dialog>
  </div>
</template>

<style lang="less" scoped>
@import '#/assets/css/shared/designed/designed_breadcrumb.less';

.link-text {
  color: var(--el-color-primary, #526ecc);
  &:hover {
    text-decoration: underline;
  }
}
.rule-config-container {
  height: 100%;
  padding: 20px;
  display: flex;
  flex-direction: column;

  .rule-config-breadcrumb {
    margin-bottom: 0;
    padding: 0;

    .goback {
      display: flex;
      align-items: center;
      gap: 8px;
    }
  }

  .config-main {
    margin-top: 0;
    height: calc(100% - 40px);
    display: flex;
    flex-direction: column;

    .rule-config-head {
      margin-bottom: 0;

      .subTitle {
        display: flex;
        align-items: center;
        margin-bottom: 8px;
        padding: 0 0 20px 0;

        .icons {
          margin-right: 8px;

          span {
            display: inline-block;
            width: 14px;
            height: 14px;
            border-radius: 50%;

            &.blue {
              background: #1890ff;
            }

            &.black {
              background: #333;
              margin-left: -5px;
            }
          }
        }
      }

      .copy-to {
        margin: 0 5px;
        color: #666;
      }

      .el-form .el-form-item {
        margin-bottom: 16px;
      }
    }

    .rule-config-main {
      padding: 20px 0;
      flex: 1;
      display: flex;
      flex-direction: column;

      :deep(.splitpanes__splitter) {
        width: 2px;
        background: linear-gradient(
          to bottom,
          #c0c4cc 0 4px,
          transparent 4px 8px
        );
        background-size: 100% 8px;
        margin: 0 4px;
      }

      .subTitle {
        padding: 0 0 20px 0;
        margin-bottom: 0;
        line-height: 20px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .el-container {
        height: calc(100% - 72px);
        box-shadow: 0 6px 10px -6px rgba(0, 0, 0, 0.12);
      }

      .cl-config-cnt {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;

        .cl-config-table {
          flex: 1;
          min-height: 0;
        }
      }

      .cl-submit {
        margin-top: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
      }
    }
  }

  .header {
    padding: 12px 0;
    border-bottom: 1px solid #eee;

    .rule-title {
      font-size: 16px;
      font-weight: 600;
      margin-bottom: 8px;
    }

    .rule-desc ul {
      list-style: none;
      padding: 0;
      margin: 0;

      li {
        margin-bottom: 4px;
      }
    }
  }

  .e-row {
    width: 100%;
    height: 320px;
    position: relative;
    .el-col-1 {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      max-width: 100% !important;
      > div {
        width: 50%;
      }
      .el-tip {
        display: flex;
        align-items: center;
        > div {
          display: flex;
          align-items: center;
        }
        &:first-child {
          span {
            margin-right: 60px;
            margin-left: 6px;
            font-weight: 500;
            color: #666666;
            line-height: 24px;
          }
        }
        .tip-text {
          color: #f97c39;
          font-size: 16px;
          span {
            margin-left: 6px;
            font-weight: 500;
            line-height: 24px;
            font-size: 12px;
            color: #f97c39;
          }
        }
      }
      .el-search {
        text-align: right;
        .el-input {
          width: 60%;
        }
      }
    }
    .el-col-2 {
      position: relative;
      width: 100%;
      max-width: 100% !important;
      margin: 12px 0 5px 0;
      height: 270px;
      background: #f7f8fc;
      border: 1px solid #e5e5e5;
      border-radius: 8px;
      padding: 8px;
      box-sizing: border-box;
      overflow: auto;
      outline: none;

      :deep(.light) {
        color: #2878ff;
      }
      :deep(.error-key) {
        color: #f06077;
      }
    }
    .add-word {
      position: absolute;
      top: 62%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 125px;
      height: 47px;
      background: #ffffff;
      border: 2px solid #e5e5e5;
      border-radius: 8px;
      text-align: center;
      line-height: 47px;
      color: #409eff;
      font-size: 14px;
      cursor: pointer;
    }
    .limit {
      position: absolute;
      right: 10px;
      bottom: 15px;
      z-index: 99;

      font-size: 12px;
      color: #999999;
    }
    .error {
      display: flex;
      height: 20px;
      width: 100%;
      align-items: center;
      color: #f06077;
      font-size: 14px;
      span {
        margin-left: 8px;
      }
    }

    .error-border {
      border: 1px solid #f06077;
    }
  }

  :deep(.el-drawer__body) {
    padding: 20px;
    .header {
      box-sizing: border-box;
      background-color: #f2f4fc;
      border-radius: 8px;
      padding: 12px 20px 16px 20px;
      .rule-title {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        margin-bottom: 16px;
        font-size: 20px;
        font-weight: 700;
        color: #000;
        display: inline-block;
        width: 100%;
      }
      .rule-desc {
        ul {
          display: flex;
          justify-content: flex-start;
          align-items: center;
          font-size: 14px;
          li {
            background-color: #ffffff;
            border-radius: 4px;
            padding: 6px 8px;
            color: #999999;
            margin-right: 20px;
            i {
              display: inline-block;
              width: 8px;
              height: 8px;
              border-radius: 50%;
              margin-right: 3px;
            }
            span {
              color: #333;
            }
          }
        }
      }
    }
  }
  :deep(.scroll-wrap) {
    height: 100%;
    .drawer-mian {
      padding: 20px 0 20px 0;
      .cl-detail-example {
        font-weight: bold;
        color: #191a35;
        font-size: 14px;
        position: relative;
        display: flex;
        align-items: center;
        span {
          margin-left: 10px;
        }
      }
      .cl-pdetail-code {
        margin: 12px 0 20px 0;
        padding: 20px;
        background-color: #f4f4f4;
        border: 1px solid #e7eaf3;
        border-radius: 8px;
        box-sizing: border-box;
        word-break: break-all;
        white-space: pre-line;
        font-size: 12px;
        line-height: 22px;
        color: #000;
        font-family:
          PingFang SC,
          Helvetica Neue,
          helvetica,
          arial,
          Hiragino Sans GB,
          Heiti SC,
          Microsoft YaHei,
          WenQuanYi Micro Hei,
          sans-serif;
        &.update {
          background-color: #ffffff;
          border: 1px solid #cfd5e3;
        }
      }
      :deep(h2) {
        margin: 20px 0 10px 0;
        font-size: 14px !important;
      }
    }
  }
}
</style>
<style lang="less"></style>
