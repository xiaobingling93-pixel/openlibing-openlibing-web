<template>
  <div class="ruleconfigure-container">
    <div class="cl-export">
      <div class="subTitle">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('ruleConfigure.CompilationClassRulesDetails') }}
      </div>
      <div class="right">
        <el-button
          type="primary"
          :loading="!exporting"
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
        ref="splitPane"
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
            />
          </div>
        </pane>

        <pane>
          <el-container>
            <el-scrollbar style="height: 100%; width: 30%" ref="scrollbar">
              <div
                class="cl-item-list common"
                v-if="ruleList && ruleList.length"
              >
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
                    <div>
                      <i
                        :class="handleRuleSeverity(item.ruleSeverity, true)"
                      ></i>
                      {{ $t(handleRuleSeverity(item.ruleSeverity, false)) }}
                    </div>
                  </li>
                </ul>
              </div>
            </el-scrollbar>

            <el-scrollbar
              style="height: 100%; width: 70%"
              v-if="ruleList && ruleList.length"
            >
              <div class="cl-detail">
                <div class="cl-detail-top common">
                  <div class="cl-detial-name">
                    <span>{{ ruleDetail.ruleName }}</span>
                  </div>
                  <div class="ci-detail-etime">
                    <ul>
                      <li>
                        {{ $t('ruleConfigure.severity') }}：
                        <span>
                          <i
                            :class="
                              handleRuleSeverity(ruleDetail.ruleSeverity, true)
                            "
                          ></i>
                          {{
                            $t(
                              handleRuleSeverity(
                                ruleDetail.ruleSeverity,
                                false,
                              ),
                            )
                          }}
                        </span>
                      </li>
                      <li v-if="ruleDetail.ruleTages">
                        {{ $t('ruleConfigure.tag') }}：
                        <span class="cl-tag">{{ ruleDetail.ruleTages }}</span>
                      </li>
                      <li v-if="ruleDetail.ruleLanguage">
                        {{ $t('ruleConfigure.language') }}：
                        <span>{{ ruleDetail.ruleLanguage }}</span>
                      </li>
                    </ul>
                  </div>
                </div>
                <div class="cl-detail-minddle">
                  <div class="cl-detail-dsc" v-if="false"><span></span></div>
                  <RuleDetailCode v-if="ruleDetail" :ruleDetail="ruleDetail" />
                </div>
              </div>
            </el-scrollbar>
            <div v-else class="nowrap">
              <Empty />
            </div>
          </el-container>
        </pane>
      </Splitpanes>
    </el-container>
  </div>
</template>

<script setup>
import {
  ref,
  reactive,
  onMounted,
  nextTick,
  watch,
  computed,
  onBeforeUnmount,
} from 'vue';
import { useRoute, useRouter } from 'vue-router';
import RuleMenu from '../../PoisoningRule/children/RuleMenu.vue';
import { Splitpanes, Pane } from 'splitpanes';
import 'splitpanes/dist/splitpanes.css';
import Empty from '@/components/Empty.vue';
import RuleDetailCode from '../../PoisoningRule/children/RuleDetailCode.vue';
import { loadMore } from '@/majun/src/utils/loading';
import { filterNodes } from './ruleConfig';
import { download, formatTime } from '@/majun/src/utils/common';
import { useAppStore } from '@/stores/app';
import {
  exportRulesByTable,
  getCodeCheckRuleList,
  getCodeCheckRuleListByGroup,
} from '@/api/ruleSetAndInspection/api';
import { ElMessage, ElMessageBox } from 'element-plus';

const route = useRoute();
const router = useRouter();

const app = useAppStore();

/* -------------------- state -------------------- */
const ruleList = ref([]);
const ruleGroup = ref([]);
const ruleDetail = ref({});
const loading = ref(false);
const exportRule = ref('common.exportRules');
const exporting = ref(true);
const defaultExpandKeys = ref(['languagesReport', 'severityReport']);
const formDatas = reactive({
  type: 'compile',
  ruleIds: '',
  ruleName: '',
  ruleSeverity: '',
  ruleLanguage: '',
  ruleTag: '',
  pageNum: 1,
  pageSize: 20,
});
const groupForm = reactive({
  language: '',
  ruleSeverity: '',
  ruleTag: '',
  ruleName: '',
  type: 'compile',
});
const total = ref(0);
const severity = {
  critical: '0',
  major: '1',
  minor: '2',
  suggestion: '3',
};
const defaultPercent = ref(18);
const scrollbar = ref(null);
const props = defineProps({
  isAdmin: {
    type: Boolean,
    default: false,
  },
});

/* ---------- 计算属性 ---------- */
const loadEnabled = computed(() => {
  const allPage = Math.ceil(total.value / formDatas.pageSize);
  return formDatas.pageNum < allPage;
});

/* -------------------- lifecycle -------------------- */
watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId && props.isAdmin) {
      init();
    }
  },
  {
    immediate: true,
  },
);

onBeforeUnmount(() =>
  scrollbar.value?.wrapRef?.removeEventListener('scroll', () => {}),
);

/* -------------------- methods -------------------- */
function handleRuleSeverity(value, isClass) {
  const map = {
    0: ['deadly', 'staticCheck.detail.question.terminal'],
    1: ['serious', 'staticCheck.detail.question.serious'],
    2: ['general', 'staticCheck.detail.question.normal'],
    3: ['prompt', 'staticCheck.detail.question.hint'],
  };
  const [cls, txt] = map[value] || ['', ''];
  return isClass ? cls : txt;
}

async function handleItemDetail(ruleID) {
  const keyList = ['rightExample', 'errorExample', 'reviseOpinion'];
  let title = '';
  let content = '';
  try {
    computedSelectItem(ruleID);
    const result = ruleList.value.find((k) => k.ruleId === ruleID);
    ruleDetail.value = result ? JSON.parse(JSON.stringify(result)) : {};
    const keys = Object.keys(ruleDetail.value);
    keys.forEach((k) => {
      if (keyList.includes(k)) {
        const raw = ruleDetail.value[k];
        if (!raw) return;
        const index = raw.indexOf('</h2>');
        if (index > 0) {
          title = raw.substring(0, index + 5);
          content = raw.substring(index + 5);
          ruleDetail.value[k] = { title, content };
        } else {
          ruleDetail.value[k] = { title: '', content: raw };
        }
      }
    });
  } catch (error) {
    ruleDetail.value = {};
  }
}

async function handleSelectNode(node = []) {
  learSelect();
  if (node.length) {
    node.forEach((item) => {
      const result = item.split('-|-');
      if (result[0] === 'languagesReport') {
        formDatas.language = result[1];
        groupForm.language = result[1];
      }
      if (result[0] === 'severityReport') {
        formDatas.ruleSeverity = severity[result[1]];
        groupForm.ruleSeverity = severity[result[1]];
      }
      if (result[0] === 'tagReport') {
        formDatas.ruleTag = result[1];
        groupForm.ruleTag = result[1];
      }
    });
    defaultExpandKeys.value = [
      'languagesReport',
      'severityReport',
      'tagReport',
    ];
  } else {
    defaultExpandKeys.value = ['languagesReport', 'severityReport'];
  }
  ruleList.value = [];
  await getRuleList();
  initRuleHighLight();
  getRuleGroup();
}

function learSelect() {
  formDatas.language = '';
  formDatas.ruleSeverity = '';
  groupForm.language = '';
  groupForm.ruleSeverity = '';
  formDatas.ruleTag = '';
  groupForm.ruleTag = '';
  formDatas.pageNum = 1;
}

function handleSearch(searchKey) {
  if (searchKey.label === 'ruleName') {
    formDatas.ruleName = searchKey.value;
    groupForm.ruleName = searchKey.value;
    ruleList.value = [];
    if (searchKey.value) {
      defaultExpandKeys.value = [
        'languagesReport',
        'severityReport',
        'tagReport',
      ];
    } else {
      defaultExpandKeys.value = [
        'languagesReport',
        'severityReport',
        'tagReport',
      ];
    }
    init();
  }
  if (searchKey.label === 'tagName') {
    const tempNode = tagReport.value
      .slice(1)
      .filter((item) => item.type.includes(searchKey.value));
    const index = ruleGroup.value.findIndex(
      (node) => node.type === 'tagReport',
    );
    if (index >= 0) {
      ruleGroup.value[index].children = [
        {
          pType: 'tagReport',
          type: 'search',
          label: 'search',
          mode: 1,
        },
        ...tempNode,
      ];
    }
  }
}

function initRuleHighLight() {
  if (ruleList.value.length) {
    const preRuleId = route.query.ruleInfo;
    const target = ruleList.value.find((item) => item.ruleId === preRuleId);
    const highlightId = target ? preRuleId : ruleList.value[0].ruleId;
    handleItemDetail(highlightId);
  } else {
    handleItemDetail('');
  }
}

function computedSelectItem(ruleID) {
  ruleList.value = ruleList.value.map((item) =>
    item.ruleId === ruleID
      ? { ...item, isSelect: true }
      : { ...item, isSelect: false },
  );
  router.push({
    path: route.path,
    query: { ...route.query, ruleInfo: ruleID },
  });
}

function scroll(e) {
  if (loading.value) return;
  nextTick(() => loadMore(e, loadMoreData));
}

async function loadMoreData() {
  if (!loadEnabled.value) return;
  formDatas.pageNum++;
  await getRuleList();
}

async function getRuleList() {
  if (loading.value) return;
  loading.value = true;
  const { result } = await getCodeCheckRuleList({
    data: { ...formDatas },
  });
  if (result) {
    total.value = result.count;
    result.codeCheckRuleVos?.forEach((item) => {
      ruleList.value.push({ ...item, isSelect: false });
    });
    loading.value = false;
  }
}

function handleFilterNodes(result, nodeData) {
  const keys = Object.keys(result);
  keys.forEach((k) => {
    const subKeys = Object.keys(result[k]);
    if (nodeData.type === k && nodeData.children.length === 0) {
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

function getRuleGroup() {
  let nodeData = JSON.parse(JSON.stringify(filterNodes));
  nodeData = nodeData.filter((item) => item.type !== 'isCompileReport');
  getCodeCheckRuleListByGroup({
    data: { ...groupForm },
  }).then((res) => {
    if (res?.result) {
      nodeData.forEach((item) => {
        handleFilterNodes(res.result, item);
      });
      ruleGroup.value = nodeData;
    }
  });
}

async function handleExportRule() {
  ElMessageBox.confirm('是否确定导出编译类规则？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async() => {
      if (!exporting.value) return;
      exportRule.value = 'common.exporting';
      exporting.value = false;
      const tableName = 'codecheck语言规则集' + formatTime();
      const result = await exportRulesByTable({
        params: { tableName: tableName },
      });
      const blob = new Blob([result]);
      const url = URL.createObjectURL(blob);
      url && download(url, `${tableName}.xlsx`);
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

async function init() {
  getRuleGroup();
  await getRuleList();
  initRuleHighLight();
  handleListener();
}

function handleListener() {
  const wrap = scrollbar.value?.wrapRef;
  if (!wrap) return;
  wrap.addEventListener('scroll', () => scroll(wrap));
}
</script>
<style lang="less" scoped>
:deep(.splitpanes__splitter) {
  width: 2px;
  background: linear-gradient(to bottom, #c0c4cc 0 4px, transparent 4px 8px);
  background-size: 100% 8px;
  margin: 0 4px;
}
</style>
