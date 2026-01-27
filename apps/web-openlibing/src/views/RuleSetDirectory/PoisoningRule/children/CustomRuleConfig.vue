<template>
  <div class="rule-config-container">
    <div class="rule-config-breadcrumb">
      <el-breadcrumb separator-class="el-icon-arrow-right">
        <el-breadcrumb-item
          :to="{ name: 'poisoningRule', query: { activeName: 'RulesList' } }"
        >
          <span>{{ $t('ruleConfigure.ruleSet') }}</span>
        </el-breadcrumb-item>
        <el-breadcrumb-item>{{
          $t('ruleConfigure.ruleSetConfig')
        }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <div class="config-main">
      <div class="rule-config-head">
        <div class="subTitle">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          {{ $t('ruleConfigure.basicInformation') }}
        </div>
        <el-form
          :model="ruleInForm"
          :rules="rules"
          inline
          ref="ruleFormRef"
          class="demo-ruleForm"
        >
          <el-form-item
            label="项目"
            prop="projectName"
            :class="[option === 'copy' ? 'copy' : '']"
          >
            <el-input
              v-model="ruleInForm.projectName"
              :disabled="true"
              style="width: 300px"
            />
            <span class="copy-to" v-if="option === 'copy'">{{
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
          <el-form-item
            :label="$t('ruleConfigure.language')"
            prop="language"
            :error="lgEmptyTip"
          >
            <el-select
              v-model="ruleInForm.language"
              :placeholder="$t('ruleConfigure.plzlanguage')"
              :disabled="isConfig"
              @change="handleSelectLg"
              style="width: 300px"
            >
              <el-option
                v-for="item in language"
                :label="item.lg"
                :value="item.value"
                :key="item.lg"
              />
            </el-select>
          </el-form-item>
          <el-form-item
            :label="$t('ruleConfigure.poisoningRuleID')"
            prop="ruleSetName"
          >
            <el-input
              v-model="ruleInForm.ruleSetName"
              :disabled="option === 'config'"
              style="width: 300px"
              :placeholder="$t('ruleConfigure.repeat')"
            >
            </el-input>
          </el-form-item>
          <el-form-item :label="$t('ruleConfigure.base')" prop="baseRuleSet">
            <el-select
              v-model="ruleInForm.baseRuleSet"
              clearable
              style="width: 300px"
              :disabled="isConfig"
              @change="handleRuleSetID"
            >
              <el-option
                v-for="item in baseList"
                :label="item.templateName"
                :value="item.id"
                :key="item.templateId"
              />
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <div class="rule-config-main">
        <div class="subTitle">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          {{ $t('ruleConfigure.ruleSetConfig') }}
        </div>
        <el-container>
          <Splitpanes
            ref="splitPane"
            :min-percent="0"
            :default-percent="defaultPercent"
            split="vertical"
            style="width: 100%"
            class="table-format"
          >
            <pane size="20">
              <div style="height: 100%; width: 100%">
                <rule-menu
                  :filterNodes="ruleNodes"
                  :defaultExpandKeys="defaultExpandKeys"
                  :showCheckbox="false"
                  :defaultNodeClass="highLightNodeClass"
                  @handleSelectNode="handleSelectNode"
                  @handleSearch="handleSearch"
                  ref="menutree"
                ></rule-menu>
              </div>
            </pane>
            <pane>
              <div class="cl-config-cnt">
                <div class="cl-config-table">
                  <el-table
                    ref="multipleTable"
                    :data="ruleList"
                    tooltip-effect="dark"
                    style="width: 100%"
                    height="100%"
                    border
                    @select="handleSelectionChange"
                    @select-all="handleSelectAll"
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
                      :label="$t('ruleConfigure.poisoningRuleID')"
                    >
                      <template #default="scope">
                        <span @click="showRuleDetail(scope.row)" class="link">{{
                          scope.row.ruleName
                        }}</span>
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
                  </el-table>
                </div>
              </div>
            </pane>
          </Splitpanes>
        </el-container>
        <div class="cl-submit">
          <el-button type="primary" :disabled="isSave" @click="submitForm">
            {{ $t('ruleConfigure.save') }}
          </el-button>
          <div class="cl-new-num" v-if="newRule.length || oldRule.length">
            <span v-if="newRule.length">
              {{ $t('ruleConfigure.newOpen') }} {{ newRule.length }}
              {{ $t('ruleConfigure.twig') }},
            </span>
            <span v-if="oldRule.length">
              {{ $t('ruleConfigure.newClose') }} {{ oldRule.length }}
              {{ $t('ruleConfigure.twig') }}
            </span>
          </div>
        </div>
      </div>
    </div>
    <!-- 规则详情弹窗 -->
    <el-drawer
      v-model="drawer"
      direction="rtl"
      size="40%"
      :withHeader="false"
      @close="beforeClose"
    >
      <template v-if="isEmpty">
        <div v-if="Object.keys(ruleDetail).length">
          <div class="header">
            <div class="rule-title">
              <span>{{ ruleDetail['ruleName'] }}</span>
            </div>
            <div class="rule-desc">
              <ul>
                <li v-if="handleBg(ruleDetail['ruleSeverity'])">
                  {{ $t('ruleConfigure.severity') }}：
                  <i :class="handleBg(ruleDetail['ruleSeverity'])"></i>
                  <span>
                    {{
                      formatStatus(ruleDetail['ruleSeverity'], {
                        0: $t('staticCheck.detail.question.terminal'),
                        1: $t('staticCheck.detail.question.serious'),
                        2: $t('staticCheck.detail.question.normal'),
                        3: $t('staticCheck.detail.question.hint'),
                      })
                    }}
                  </span>
                </li>
                <li v-if="ruleDetail['ruleTages']">
                  {{ $t('ruleConfigure.tag') }}：
                  <span>{{ ruleDetail['ruleTages'] }} codemars</span>
                </li>
                <li>
                  {{ $t('ruleConfigure.language') }}：
                  <span>{{ ruleDetail['ruleLanguage'] }}</span>
                </li>
              </ul>
            </div>
          </div>
          <div class="scroll-wrap">
            <el-scrollbar style="height: calc(100% - 90px)">
              <div class="drawer-main">
                <div class="cl-pdetail-code" v-if="ruleDetail['ruleDesc']">
                  <span v-html="xssFilter(ruleDetail.ruleDesc)"></span>
                </div>
                <RuleDetailCode v-if="ruleDetail" :ruleDetail="ruleDetail" />
              </div>
            </el-scrollbar>
          </div>
        </div>
        <div v-else></div>
      </template>
      <template v-else>
        <Empty />
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, computed, nextTick, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import RuleMenu from './RuleMenu.vue';
import { Splitpanes, Pane } from 'splitpanes';
import 'splitpanes/dist/splitpanes.css';
import Empty from '@/components/Empty.vue';
import RuleDetailCode from './RuleDetailCode.vue';
import { RuleNodes } from './ruleConfig';
import { languageList } from '@/majun/src/utils/common';
import { xssFilter, formatStatus } from '@/utils/until';
import {
  addAntiPoisonRuleset,
  queryAntiPoisonRuleset,
  queryAntiPoisonRulesetDetail,
} from '@/api/ruleSetAndInspection/api';
import { useAppStore } from '@/stores/app';
import { searchProject } from '@/api/api';
import { loadMore } from '@/majun/src/utils/loading';

/* -------------------- setup -------------------- */
const router = useRouter();
const route = useRoute();
const app = useAppStore();
const projectId = ref();

/* -------------------- static -------------------- */
const ruleSetItem = reactive({
  templateId: '',
  ruleIds: null,
  type: '',
  ruleName: '',
  ruleSeverity: '',
  language: '',
  pageNum: 1,
  pageSize: 20,
  ruleTag: '',
});
const groupForm = reactive({
  language: '',
  ruleSeverity: '',
  ruleTag: '',
  ruleName: '',
  type: '',
  ruleIds: '',
});
const severity = { critical: '0', major: '1', minor: '2', suggestion: '3' };

/* -------------------- state -------------------- */
const ruleNodes = ref(JSON.parse(JSON.stringify(RuleNodes)));
const language = languageList;
const defaultExpandKeys = ref(['severityReport', 'userStatusReport']);
const highLightNodeClass = ref(['userStatusReport-|-enable']);
const baseList = ref([]);
const ruleList = ref([]);
const enableCountData = ref({
  count: 0,
  enableCount: 0,
});
const ruleDetail = ref({});
const copyProjectName = ref('');
const copyProjectId = ref('');
const projectList = ref([]);
const isConfig = ref(false);
const isSave = ref(true);
const drawer = ref(false);
const isEmpty = ref(true);
const lgEmptyTip = ref('');
const ruleFormRef = ref();
const multipleTable = ref();

const ruleInForm = reactive({
  ruleSetName: '',
  language: '',
  baseRuleSet: '',
  projectName: '',
});

const rules = {
  ruleSetName: [
    { required: true, message: () => '规则集名称不能为空', trigger: 'blur' },
    { min: 3, message: () => '长度必需大于3个字符', trigger: 'blur' },
  ],
  projectName: [
    { required: true, message: () => '社区不能为空', trigger: 'change' },
  ],
  language: [
    { required: true, message: () => '语言不能为空', trigger: 'change' },
  ],
};

const newRule = ref([]);
const oldRule = ref([]);
const defaultPercent = ref(18);

/* -------------------- computed -------------------- */
const option = computed(() => route.params.option);
const ruleSet = computed(() =>
  baseList.value.find((i) => i.id === ruleInForm.baseRuleSet),
);
const enableRuleIds = computed(() => ruleSet.value?.ruleIds || []);
const loadEnabled = computed(() => {
  const { pageNum, pageSize } = ruleSetItem;
  const allPage = Math.ceil(ruleTotal.value / pageSize);
  return pageNum < allPage;
});

/* -------------------- lifecycle -------------------- */
watch(
  () => app.projectInfo,
  async () => {
    if (app.projectInfo?.projectId) {
      if (projectId.value && app.projectInfo?.projectId !== projectId.value) {
        await goBackList();
        return;
      }
      projectId.value = app.projectInfo?.projectId;
      await init();
      await nextTick(() => {
        const wrap = multipleTable.value?.$refs.bodyWrapper.querySelector(
          '.el-scrollbar__wrap',
        );
        wrap?.addEventListener('scroll', () => scroll(wrap));
      });
    }
  },
  {
    immediate: true,
  },
);

/* -------------------- methods -------------------- */

function handleBg(value) {
  const map = { 0: 'critical', 1: 'major', 2: 'minor', 3: 'suggestion' };
  return map[value] || '';
}

async function init(value = '') {
  ruleInForm.projectName = app.projectInfo.projectName;
  ruleInForm.projectId = app.projectInfo.projectId;
  if (option.value === 'config' || option.value === 'copy') {
    isConfig.value = true;
    ruleInForm.baseRuleSet = route.query.templateId;
    await getRuleSet();
    if (option.value === 'config') {
      ruleInForm.ruleSetName = ruleSet.value?.templateName || '';
    } else {
      ruleInForm.ruleSetName = '';
    }
    ruleInForm.language = ruleSet.value?.language || '';
    ruleSetItem.language = ruleSet.value?.language || '';
    groupForm.language = baseList.value[0]?.language || '';
    value
      ? await handleSelectNode(value)
      : await handleSelectNode(highLightNodeClass.value);
  }
  isSave.value = option.value !== 'copy';
}

function isSelection() {
  return route.query.isDefaultTemplate !== '1';
}

async function goBackList() {
  router.push({ name: 'poisoningRule', query: { activeName: 'RulesList' } });
}

async function getProjectList(value) {
  try {
    const param = {
      projectName: value || '',
      pageNum: 1,
      pageSize: 100,
    };
    const res = await searchProject({
      params: { ...param },
    });
    projectList.value = res?.data?.list || [];
  } catch (error) {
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
      projectName: ruleInForm.projectName,
      projectId: ruleInForm.projectId,
      id: ruleInForm.baseRuleSet,
      language: ruleInForm.language,
    };
    if (option.value === 'add') data.id = '';
    const res = await queryAntiPoisonRuleset({
      data: { ...data },
    });
    if (res.code === 200) {
      baseList.value = res?.result || [];
    } else {
      baseList.value = [];
    }
  } catch (e) {
    throw new Error(e.message);
  }
}

function getRuleSetData() {
  if (!ruleInForm.language) {
    lgEmptyTip.value = '请选择语言';
  } else {
    lgEmptyTip.value = '';
    getRuleSet();
  }
}

// 显示规则详情
async function showRuleDetail(item) {
  const keyList = ['rightExample', 'errorExample', 'reviseOpinion'];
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
      if (keyList.includes(k)) {
        const raw = item[k];
        if (!raw) continue;

        const index = raw.indexOf('</h2>');
        if (index > 0) {
          title = raw.substring(0, index + 5);
          content = raw.substring(index + 5);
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

function beforeClose() {
  ruleDetail.value = {};
}

async function handleSelectLg(lg) {
  resetRuleSetForm();
  ruleInForm.baseRuleSet = '';
  groupForm.language = lg;
  getRuleSetData();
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
    // 假设 menutree 已挂载
    const tree =
      document.querySelector('rule-menu')?.__vueParentComponent?.proxy;
    if (tree) tree.highLightNodeClass = ['userStatusReport-|-enable'];
    await handleSelectNode(highLightNodeClass.value);
  } else {
    const tree =
      document.querySelector('rule-menu')?.__vueParentComponent?.proxy;
    if (tree) tree.highLightNodeClass = [];
    await handleSelectNode([]);
  }
  handleIsSave(value);
}

async function handleSelectNode(node) {
  resetRuleSetForm();
  if (node.length) {
    node.forEach((item) => {
      const result = item.split('-|-');
      if (result[0] === 'severityReport') {
        ruleSetItem.ruleSeverity = severity[result[1]];
        groupForm.ruleSeverity = '';
      }
      if (result[0] === 'userStatusReport') {
        if (ruleSet.value) {
          ruleSetItem.ruleIds = ruleSet.value.ruleIds;
          ruleSetItem.type = result[1];
          groupForm.type = result[1];
          groupForm.ruleIds = ruleSet.value.ruleIds;
        }
      }
      if (result[0] === 'tagReport') {
        ruleSetItem.ruleTag = result[1];
        groupForm.ruleTag = result[1];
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

async function handleRuleList() {
  const { ruleList: list, count, enableCount } = await getRuleList();
  if (ruleInForm.baseRuleSet && ruleSetItem.type !== 'disEnable') {
    enableRuleIds.value.forEach((id) => {
      list.forEach((item) => {
        if (item.ruleId === id) item.isEnable = true;
        item.isUsed = item.isUsed ? '1' : '0';
      });
    });
  }
  if (oldRule.value.length) {
    oldRule.value.forEach((id) => {
      const idx = list.findIndex((item) => item.ruleId === id);
      if (idx >= 0) list[idx].isEnable = false;
    });
  }
  if (newRule.value.length) {
    newRule.value.forEach((id) => {
      const idx = list.findIndex((item) => item.ruleId === id);
      if (idx >= 0) list[idx].isEnable = true;
    });
  }
  ruleList.value = [...ruleList.value, ...list];
  ruleTotal.value = count;
}

async function getRuleList() {
  const { templateId, type, language, ruleIds, pageSize, pageNum, ruleName } =
    ruleSetItem;
  const { result } = await queryAntiPoisonRulesetDetail({
    data: {
      id: templateId,
      type: type || 'enable',
      language,
      ruleIds: ruleIds || [],
      ruleName,
      pageSize,
      pageNum,
    },
  });
  const {
    listTemplateRules,
    count,
    enableCount,
    ruleModels: codeCheckRuleVos,
  } = result;
  const ruleList = codeCheckRuleVos.map((item) => {
    const isSensitive = listTemplateRules?.info?.find(
      (k) => k.rule_id === item.ruleId,
    );
    return {
      ...item,
      isEnable: false,
      sensitiveFlag: !!isSensitive?.rule_config_list?.length,
      ruleConfigList: isSensitive?.rule_config_list || [],
    };
  });
  allTotal.value = count;
  enableCountData.value = { count, enableCount };
  return { ruleList, count, enableCount };
}

async function handleSearch(searchKey) {
  if (searchKey.label === 'ruleName') {
    ruleSetItem.ruleName = searchKey.value;
    groupForm.ruleName = searchKey.value;
    ruleList.value = [];
    handleRuleList();
    computedTreeMenuData(menutree.value.hightlightNodeClass);
  }
}

function handleSelectionChange(selection, row) {
  const isEnableRule = enableRuleIds.value.includes(row.ruleId);
  if (isEnableRule) {
    if (row.isEnable) {
      oldRule.value.push(row.ruleId);
    } else {
      oldRule.value = oldRule.value.filter((id) => id !== row.ruleId);
    }
  } else {
    if (!row.isEnable) {
      newRule.value.push(row.ruleId);
    } else {
      newRule.value = newRule.value.filter((id) => id !== row.ruleId);
    }
  }
  ruleList.value.forEach((item) => {
    if (item.ruleId === row.ruleId) item.isEnable = !item.isEnable;
  });
  handleIsSave(ruleSet.value);
}

function handleSelectAll(selection) {
  if (ruleSet.value?.ruleIds && ruleSetItem.type === 'enable') {
    oldRule.value = selection.length ? [] : ruleList.value.map((i) => i.ruleId);
    ruleList.value.forEach((item) => {
      item.isEnable = !oldRule.value.length;
    });
  } else {
    newRule.value = selection.map((i) => i.ruleId);
    ruleList.value.forEach((item) => {
      item.isEnable = newRule.value.includes(item.ruleId);
    });
  }
  handleIsSave(ruleSet.value);
}

function handleIsSave(value) {
  if (value && (option.value === 'add' || option.value === 'copy')) {
    isSave.value = false;
  } else {
    isSave.value = !(newRule.value.length || oldRule.value.length);
  }
}

function scroll(e) {
  nextTick(() => loadMore(e, loadMoreData));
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
      if (item.isEnable) {
        multipleTable.value?.toggleRowSelection(item, true);
      }
    });
  });
}

function resetRuleSetForm() {
  Object.assign(ruleSetItem, {
    ruleIds: null,
    type: '',
    ruleName: groupForm.ruleName,
    ruleSeverity: '',
    language: ruleInForm.language,
    pageNum: 1,
    pageSize: 20,
    templateId: ruleInForm.baseRuleSet,
  });
  Object.assign(groupForm, {
    language: ruleInForm.language,
    ruleSeverity: '',
    ruleTag: '',
    ruleName: groupForm.ruleName,
    type: '',
    ruleIds: '',
  });
}

function handleSubmitData() {
  const { ruleSetName, language, baseRuleSet } = ruleInForm;
  const baseItem = baseList.value.find(
    (item) => item.ruleIds?.join(',') === ruleSet.value?.ruleIds?.join(','),
  );
  const data = {
    id: baseRuleSet,
    templateName: ruleSetName,
    language,
    ruleIds: [],
    templateCreateTime: baseItem?.templateCreateTime || '',
    defaultTemplate: baseItem?.defaultTemplate || '',
  };
  let filterRuleID = [...enableRuleIds.value];
  data.uncheckIds = oldRule.value.join(',');
  if (data.uncheckIds) {
    oldRule.value.forEach((id) => {
      filterRuleID = filterRuleID.filter((i) => i !== id);
    });
  }
  data.ruleIds = [...newRule.value, ...filterRuleID];
  return data;
}

function handleOperateLog() {
  let remark = '';
  const { ruleSetName, language, projectName } = ruleInForm;
  if (option.value === 'add') {
    remark = `【${language}】语言:新增了【${ruleSetName}】规则集`;
  }
  if (option.value === 'config') {
    const newIds = newRule.value.join(',');
    const oldIds = oldRule.value.join(',');
    remark = `【${language}】语言:修改规则集【${ruleSetName}】,新开启:【${newIds}】,关闭:【${oldIds}】`;
  }
  if (option.value === 'copy') {
    const newIds = newRule.value.join(',');
    const oldIds = oldRule.value.join(',');
    if (copyProjectId.value) {
      remark = `社区【${copyProjectName.value}】复制了社区【${projectName}】的【${language}】语言的【${ruleSet.value?.templateName}】规则集,新开启:【${newIds}】,关闭:【${oldIds}】`;
    } else {
      remark = `【${language}】语言:【${ruleSetName}】规则集复制了【${ruleSet.value?.templateName}】规则集,新开启:【${newIds}】,关闭:【${oldIds}】`;
    }
  }
  return remark;
}

function submitForm() {
  const data = handleSubmitData();
  const isCopyTo = copyProjectName.value || ruleInForm.projectName;
  if (copyProjectId.value) {
    ElMessageBox.confirm(
      `确认将规则集复制到${copyProjectName.value}社区?`,
      '提示',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' },
    ).then(() => handleSubmit(data, isCopyTo));
  } else {
    handleSubmit(data, isCopyTo);
  }
}

function handleSubmit(data, isCopyTo) {
  data.projectName = isCopyTo;
  data.projectId = copyProjectId.value || app.projectInfo.projectId;
  if (option.value === 'add' || option.value === 'copy') delete data.id;
  data.remark = handleOperateLog();
  ruleFormRef.value.validate((valid) => {
    if (!valid) return;
    addAntiPoisonRuleset({
      data: { ...data },
    }).then(async (res) => {
      if (res.code === 200) {
        ElMessage.success(res.message);
        if (option.value === 'config') {
          newRule.value = [];
          oldRule.value = [];
          await init(highLightNodeClass.value);
        }
      } else {
        ElMessage.error(res.message);
      }
    });
  });
}

async function computedTreeMenuData(node) {
  const type =
    node.length === 0 && ruleSet.value ? ruleSetItem.type || 'enable' : '';
  const { enableCount } = enableCountData.value;
  let disenable = 0;
  const isExit = node.find((item) => {
    const result = item.split('-|-');
    return result[0] === 'severityReport';
  });
  if (isExit) {
    const result = isExit.split('-|-');
    disenable = severityInitReport.value[severity[result[1]]] - enableCount;
  } else {
    disenable = allTotal.value - enableCount;
  }
  handleUpdateTable(enableCount, disenable, type);
}

const severityInitReport = ref({});
const ruleTotal = ref(0);
const allTotal = ref(0);

function handleUpdateTable(enableCount, disenable, type) {
  if (type !== 'disenable') {
    ruleNodes.value[0].children[0].count = enableCount;
    ruleNodes.value[0].children[1].count = disenable < 0 ? 0 : disenable;
  } else {
    ruleNodes.value[0].children[1].count = enableCount;
    ruleNodes.value[0].children[0].count = disenable < 0 ? 0 : disenable;
  }
  handleRowSelection();
}
</script>
<style lang="less">
@import '../../rules.less';
</style>
<style lang="less" scoped>
@import '../../../../assets/css/table-format.less';
.copy-to {
  margin: 0 5px;
}
.demo-ruleForm {
  .el-form-item__label-wrap {
    margin-left: 10px !important;
  }
}
:deep(.splitpanes__splitter) {
  width: 2px;
  background: linear-gradient(to bottom, #c0c4cc 0 4px, transparent 4px 8px);
  background-size: 100% 8px;
  margin: 0 4px;
}
.config-main {
  height: calc(100% - 34px);
  display: flex;
  flex-direction: column;
  > .rule-config-head {
    flex: 0 0 auto;
  }
  > .rule-config-main {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    height: auto;
    padding-bottom: 0px;
    > .subTitle {
      flex: 0 0 auto;
    }
    > .cl-submit {
      flex: 0 0 72px;
      .cl-new-num {
        margin-left: 8px;
      }
    }
    .el-container {
      flex: 1 1 auto;
    }
  }
}
</style>
