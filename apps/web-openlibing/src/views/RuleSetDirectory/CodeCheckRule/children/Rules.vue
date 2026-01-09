<template>
  <div class="ruleconfigure-container">
    <div class="cl-export">
      <div class="subTitle">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('ruleConfigure.CodeCheckRuleDetails') }}
      </div>
      <div class="right">
        <el-button
          type="primary"
          :loading="!exporting"
          style="display: flex"
          @click="handleExportRule"
        >
          <img
            v-if="exporting"
            src="@/majun/src/assets/images/management/export.png"
            alt=""
          />
          {{ $t(exportRule) }}
        </el-button>
      </div>
    </div>

    <el-container class="cl-rules">
      <Splitpanes
        ref="splitPaneRef"
        :min-percent="0"
        :default-percent="defaultPercent"
        split="vertical"
        style="width: 100%"
      >
        <pane size="20">
          <div style="height: 100%; width: 100%">
            <rule-menu
              :filterNodes="ruleGroup"
              :defaultExpandKeys="defaultExpandKeys"
              :showCheckbox="true"
              @handleSelectNode="handleSelectNode"
              @handleSearch="handleSearch"
              ref="ruleTreeRef"
            />
          </div>
        </pane>
        <pane>
          <el-container>
            <el-scrollbar style="height: 100%; width: 30%" ref="scrollbarRef">
              <div v-if="ruleList.length" class="cl-item-list common">
                <ul class="list">
                  <li
                    v-for="item in ruleList"
                    :key="item.ruleId"
                    :class="[item.isSelect ? 'select' : '']"
                    class="list-item"
                    @click="handleItemDetail(item.ruleId)"
                  >
                    <div>
                      <span>{{ item.ruleName }}</span>
                    </div>
                    <div v-if="hadnleRuleSeverity(item.ruleSeverity, false)">
                      <i :class="hadnleRuleSeverity(item.ruleSeverity, true)" />
                      {{ $t(hadnleRuleSeverity(item.ruleSeverity, false)) }}
                    </div>
                  </li>
                </ul>
              </div>
            </el-scrollbar>

            <el-scrollbar
              v-if="ruleList.length"
              style="height: 100%; width: 70%"
            >
              <div class="cl-detail">
                <div class="cl-detail-top common">
                  <div class="cl-detial-name">
                    <span>{{ ruleDetail.ruleName }}</span>
                  </div>
                  <div class="ci-detail-etime">
                    <ul>
                      <li
                        v-if="
                          hadnleRuleSeverity(ruleDetail.ruleSeverity, false)
                        "
                      >
                        {{ $t('ruleConfigure.severity') }}：
                        <span>
                          <i
                            :class="
                              hadnleRuleSeverity(ruleDetail.ruleSeverity, true)
                            "
                          />
                          {{
                            $t(
                              hadnleRuleSeverity(
                                ruleDetail.ruleSeverity,
                                false,
                              ),
                            )
                          }}
                        </span>
                      </li>
                      <li v-if="ruleDetail.ruleTages">
                        {{ $t('ruleConfigure.tag') }}：<span class="cl-tag">{{
                          ruleDetail.ruleTages
                        }}</span>
                      </li>
                      <li v-if="ruleDetail.ruleLanguage">
                        {{ $t('ruleConfigure.language') }}：<span>{{
                          ruleDetail.ruleLanguage
                        }}</span>
                      </li>
                    </ul>
                  </div>
                </div>
                <div class="cl-detail-minddle">
                  <RuleDetailCode :ruleDetail="ruleDetail" />
                </div>
              </div>
            </el-scrollbar>
            <div v-else class="nowrap">
              <empty />
            </div>
          </el-container>
        </pane>
      </Splitpanes>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, onBeforeUnmount, nextTick, computed, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import RuleMenu from '../../PoisoningRule/children/RuleMenu.vue';
import { Splitpanes, Pane } from 'splitpanes';
import 'splitpanes/dist/splitpanes.css';
import Empty from '@/components/Empty.vue';
import RuleDetailCode from '../../PoisoningRule/children/RuleDetailCode.vue';
import { loadMore } from '@/majun/src/utils/loading';
import { filterNodes } from './ruleConfig';
import { useAppStore } from '@/stores/app';
import {
  exportRulesByTable,
  getCodeCheckRule,
  getCodeCheckRuleGroup,
} from '@/api/ruleSetAndInspection/api';
import { formatTime, download } from '@/majun/src/utils/common';

/* ---------- 响应式数据 ---------- */
const app = useAppStore();
const ruleList = ref([]);
const ruleGroup = ref([]);
const ruleDetail = ref({});
const loading = ref(false);
const exportRule = ref('common.exportRules');
const exporting = ref(true);
const defaultExpandKeys = ref([
  'languagesReport',
  'severityReport',
  'isCompileReport',
]);
const formDatas = reactive({
  type: '',
  ruleIds: '',
  ruleName: '',
  ruleSeverity: '',
  language: '',
  ruleType: '',
  ruleTag: '',
  pageNum: 1,
  pageSize: 20,
});
const groupForm = reactive({
  language: '',
  ruleSeverity: '',
  ruleTag: '',
  ruleType: '',
  ruleName: '',
});
const total = ref(0);
const severity = reactive({
  critical: '0',
  major: '1',
  minor: '2',
  suggestion: '3',
});
const defaultPercent = ref(18);
const formInfo = reactive({
  projectName: app.projectInfo.projectName,
});
const props = defineProps({
  isAdmin: {
    type: Boolean,
    default: false,
  },
});

/* ---------- 模板 ref ---------- */
const scrollbarRef = ref();
const ruleTreeRef = ref();
const splitPaneRef = ref();

/* ---------- function 风格方法 ---------- */
function handleListener() {
  const wrap = scrollbarRef.value?.wrapRef;
  if (!wrap) return;
  wrap.addEventListener('scroll', () => scroll(wrap));
}
function scroll(e) {
  if (loading.value) return;
  nextTick(() => loadMore(e, loadMoreData));
}
async function loadMoreData() {
  if (loading.value) return;
  if (loadEnabled.value) {
    formDatas.pageNum++;
    await getRuleList();
  }
}

async function handleExportRule() {
  ElMessageBox.confirm('是否确定导出规则？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      if (!exporting.value) return;
      exportRule.value = 'common.exporting';
      exporting.value = false;
      const tableName = 'codecheck语言规则集' + formatTime();
      const result = await exportRulesByTable({
        params: {
          tableName: tableName,
        },
        responseType: 'blob',
      });
      const blob = new Blob([result]);
      const url = URL.createObjectURL(blob);
      download(url, `${tableName}.xlsx`);
      URL.revokeObjectURL(url);
      exportRule.value = 'common.exportRules';
      exporting.value = true;
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消',
      });
    });
}

function hadnleRuleSeverity(value, isClass) {
  if (value === '0')
    return isClass ? 'deadly' : 'staticCheck.detail.question.terminal';
  if (value === '1')
    return isClass ? 'serious' : 'staticCheck.detail.question.serious';
  if (value === '2')
    return isClass ? 'general' : 'staticCheck.detail.question.normal';
  if (value === '3')
    return isClass ? 'prompt' : 'staticCheck.detail.question.hint';
  return '';
}

function computedSelectItem(ruleID) {
  ruleList.value = ruleList.value.map((item) => ({
    ...item,
    isSelect: item.ruleId === ruleID,
  }));
}
function handleItemDetail(ruleID) {
  const keyList = ['rightExample', 'errorExample', 'reviseOpinion'];
  let title = '';
  let content = '';
  try {
    computedSelectItem(ruleID);
    const result = ruleList.value.find((k) => k.ruleId === ruleID);
    ruleDetail.value = JSON.parse(JSON.stringify(result)) || {};
    const keys = Object.keys(result);
    keys.forEach((k) => {
      if (keyList.includes(k)) {
        const index = result[k] && result[k].indexOf('</h2>');
        if (index > 0) {
          title = result[k].substring(0, index + 5);
          content = result[k].substring(index + 5);
          ruleDetail.value[k] = { title, content };
        } else {
          ruleDetail.value[k] = { title: '', content: result[k] };
        }
      }
    });
  } catch {
    ruleDetail.value = {};
  }
}

function clearSelect(clearable) {
  Object.assign(formDatas, {
    language: '',
    ruleSeverity: '',
    ruleTag: '',
    ruleType: '',
    pageNum: 1,
  });
  Object.assign(groupForm, {
    language: '',
    ruleSeverity: '',
    ruleTag: '',
    ruleType: '',
  });
  if (clearable === 'clear') {
    formDatas.ruleName = '';
    groupForm.ruleName = '';
  }
}
async function handleSelectNode(node, clearable) {
  clearSelect(clearable);
  if (node.length) {
    node.forEach((item) => {
      const arr = item.split('-|-');
      if (arr[0] === 'languagesReport') {
        formDatas.language = arr[1];
        groupForm.language = arr[1];
      }
      if (arr[0] === 'severityReport') {
        formDatas.ruleSeverity = severity[arr[1]];
        groupForm.ruleSeverity = severity[arr[1]];
      }
      if (arr[0] === 'tagReport') {
        formDatas.ruleTag = arr[1];
        groupForm.ruleTag = arr[1];
      }
      if (arr[0] === 'isCompileReport') {
        formDatas.ruleType = arr[1];
        groupForm.ruleType = arr[1];
      }
    });
    defaultExpandKeys.value = [
      'languagesReport',
      'severityReport',
      'isCompileReport',
      'tagReport',
    ];
  } else {
    defaultExpandKeys.value = [
      'languagesReport',
      'severityReport',
      'isCompileReport',
    ];
  }
  ruleList.value = [];
  await getRuleList();
  initRuleHighLight();
  getRuleGroup();
}

function handleSearch(searchKey) {
  if (searchKey.label === 'ruleName') {
    formDatas.ruleName = searchKey.value;
    groupForm.ruleName = searchKey.value;
    ruleList.value = [];
    defaultExpandKeys.value = [
      'languagesReport',
      'severityReport',
      'isCompileReport',
      'tagReport',
    ];
    init();
  }
  if (searchKey.label === 'tagName') {
    const index = ruleGroup.value.find((tag) => tag.type === 'tagReport');
    if (index === -1) return;
    const tempNode = tagReport.value
      .slice(1)
      .filter((item) => item.type.includes(searchKey.value));
    ruleGroup.value[index].children = [
      { pType: 'tagReport', type: 'search', label: 'search', mode: 1 },
      ...tempNode,
    ];
  }
}

function initRuleHighLight() {
  if (ruleList.value.length) {
    handleItemDetail(ruleList.value[0].ruleId || '');
  } else {
    handleItemDetail('');
  }
}

async function getRuleList() {
  if (loading.value) return;
  loading.value = true;
  const { result, code, message } = await getCodeCheckRule({
    data: { ...formDatas },
    params: { projectId: app.projectInfo.projectId },
  });
  if (code === 200) {
    total.value = result.count;
    result?.codeCheckRuleVos?.forEach((item) =>
      ruleList.value.push({ ...item, isSelect: false }),
    );
  } else {
    ElMessage.error(message);
  }
  loading.value = false;
}

function handleFilterNodes(result, nodeData) {
  const keys = Object.keys(result);
  keys.forEach((k) => {
    if (nodeData.type !== k) return;
    const subKeys = Object.keys(result[k]);
    if (nodeData.children.length === 0) {
      if (nodeData.isHasInput) {
        nodeData.children.push({
          pType: k,
          type: 'search',
          label: 'search',
          mode: 1,
        });
      }
      subKeys.forEach((i) => {
        nodeData.children.push({
          pType: k,
          type: i,
          label: i,
          count: result[k][i],
          disabled: !result[k][i],
        });
      });
    } else {
      subKeys.forEach((i) => {
        nodeData.children.forEach((x) => {
          if (i === x.type) x.count = result[k][i] || 0;
          x.disabled = !x.count;
        });
      });
    }
  });
}

const tagReport = ref([]);
async function getRuleGroup() {
  const nodeData = JSON.parse(JSON.stringify(filterNodes));
  const res = await getCodeCheckRuleGroup(
    {
      data: {
        ...groupForm,
      },
      params: { projectId: app.projectInfo.projectId },
    },
    formInfo.projectName,
  );
  if (res?.result) {
    nodeData.forEach((item) => handleFilterNodes(res.result, item));
    ruleGroup.value = nodeData;
    const tag = ruleGroup.value.find((v) => v.type === 'tagReport');
    tagReport.value = JSON.parse(JSON.stringify(tag));
  } else {
    ElMessage.error(res?.message || 'Error');
  }
}

async function init() {
  getRuleGroup();
  await getRuleList();
  initRuleHighLight();
  handleListener();
}

/* ---------- 生命周期 ---------- */
watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId && props.isAdmin) {
      init();
      nextTick(() => {
        scrollbarRef.value?.wrapRef?.addEventListener('scroll', scroll);
      });
    }
  },
  {
    immediate: true,
  },
);
onBeforeUnmount(() =>
  scrollbarRef.value?.wrap?.removeEventListener('scroll', () => {}),
);

/* ---------- 计算属性 ---------- */
const loadEnabled = computed(() => {
  const allPage = Math.ceil(total.value / formDatas.pageSize);
  return formDatas.pageNum < allPage;
});
</script>

<style lang="less" scoped>
:deep(.splitpanes__splitter) {
  width: 2px;
  background: linear-gradient(to bottom, #c0c4cc 0 4px, transparent 4px 8px);
  background-size: 100% 8px;
  margin: 0 4px;
}
</style>
