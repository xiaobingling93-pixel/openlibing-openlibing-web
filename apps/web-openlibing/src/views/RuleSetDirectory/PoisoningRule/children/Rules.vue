<template>
  <div class="ruleconfigure-container">
    <div class="cl-export">
      <div class="left">
        <div class="subTitle">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          {{ $t('ruleConfigure.PoisoningRulesDetails') }}
        </div>
        <el-button
          v-if="!canHandle('poisoning_rule:add')"
          type="primary"
          @click="openDialog('add')"
        >
          <el-icon><Plus /></el-icon> {{ $t('ruleConfigure.addRule') }}
        </el-button>
      </div>
      <div class="right">
        <el-button
          v-if="!canHandle('poisoning_rule:export')"
          type="primary"
          :loading="!exporting"
          @click="handleExportRule"
        >
          <img
            v-if="exporting"
            src="@/majun/src/assets/images/management/export.png"
            alt=""
          />{{ $t(exportRule) }}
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
          <div>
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
          <el-container style="width: 100%; justify-content: center">
            <el-scrollbar
              style="height: 100%; width: 30%"
              ref="scrollbarRef"
              v-if="ruleList && ruleList.length"
            >
              <div class="cl-item-list common">
                <ul class="list">
                  <li
                    v-for="item in ruleList"
                    :key="item.ruleId"
                    :class="[item.isSelect ? 'select' : '']"
                    class="list-item"
                    @click="handleItemDetail(item.ruleId)"
                  >
                    <div>
                      <span>{{ item.ruleDesc }}</span>
                    </div>
                    <div>
                      <i
                        :class="
                          item.status && item.status === '1' ? 'green' : 'red'
                        "
                      ></i>
                      {{
                        item.status && item.status === '1'
                          ? $t('ruleConfigure.StartUsing')
                          : $t('ruleConfigure.deactivated')
                      }}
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
                  <div class="cl-detail-top-spec">
                    <div
                      class="cl-detial-name"
                      @click="goToHelpCenter(ruleDetail.linkName)"
                      :class="{ cursor: ruleDetail.linkName }"
                    >
                      <span>{{ ruleDetail.ruleDesc }}</span>
                    </div>
                    <el-button
                      v-if="!canHandle('poisoning_rule:update')"
                      type="primary"
                      @click="openDialog('update')"
                    >
                      {{ $t('cve.edit') }}
                    </el-button>
                  </div>
                  <div class="ci-detail-etime">
                    <ul>
                      <li
                        v-if="
                          handleRuleSeverity(ruleDetail.ruleSeverity, false)
                        "
                      >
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
                      <li v-if="ruleDetail.ruleLanguage">
                        {{ $t('ruleConfigure.language') }}：
                        <span>{{ ruleDetail.ruleLanguage }}</span>
                      </li>
                      <li v-if="ruleDetail.tag">
                        {{ $t('ruleConfigure.tag') }}：
                        <span class="cl-tag">{{ ruleDetail.tag }}</span>
                      </li>
                      <li v-if="ruleDetail.status">
                        {{ $t('staticCheck.state') }}：
                        <span>{{
                          ruleDetail.status === '1'
                            ? $t('ruleConfigure.StartUsing')
                            : $t('ruleConfigure.deactivated')
                        }}</span>
                      </li>
                    </ul>
                  </div>
                </div>
                <div class="cl-detail-minddle" v-if="ruleDetail">
                  <RuleDetailCode :ruleDetail="ruleDetail" />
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

    <el-dialog
      v-if="showDialog"
      v-model="showDialog"
      width="45%"
      :title="
        dialogType === 'add'
          ? $t('ruleConfigure.AddRule')
          : $t('ruleConfigure.ModifyingRule')
      "
      custom-class="backendDialog"
    >
      <AddRule
        :formInfo="dialogInfo"
        :type="dialogType"
        @closeDialog="closeDialog"
      />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, nextTick, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Plus } from '@element-plus/icons-vue';
import RuleMenu from './RuleMenu.vue';
import { Splitpanes, Pane } from 'splitpanes';
import 'splitpanes/dist/splitpanes.css';
import Empty from '@/components/Empty.vue';
import AddRule from './AddRule.vue';
import RuleDetailCode from './RuleDetailCode.vue';
import { download, formatTime } from '@/majun/src/utils/common';
import { filterNodes } from '@/views/RuleSetDirectory/PoisoningRule/children/ruleConfig';
import {
  queryAntiPoisonRulesConfig,
  queryAntiPoisonRules,
  exportAntiPoisonRules,
} from '@/api/ruleSetAndInspection/api';
import { useAppStore } from '@/stores/app';
import { loadMore } from '@/majun/src/utils/loading';
import { ElMessage, ElMessageBox } from 'element-plus';

const route = useRoute();
const router = useRouter();

const app = useAppStore();

const ruleList = ref([]);
const ruleGroup = ref([]);
const tagReport = ref([]);
const ruleDetail = ref({});
const loading = ref(false);
const exportRule = ref('common.exportRules');
const exporting = ref(true);
const defaultExpandKeys = ref(['languagesReport', 'severityReport']);
const formDatas = reactive({
  type: '',
  ruleIds: '',
  ruleDesc: '',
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
  ruleDesc: '',
});
const total = ref(0);
const severity = {
  critical: '0',
  major: '1',
  minor: '2',
  suggestion: '3',
};
const defaultPercent = ref(18);
const showDialog = ref(false);
const dialogType = ref('');
const dialogInfo = ref({});

const scrollbarRef = ref();

/* -------------------- lifecycle -------------------- */
watch(
  () => app.projectInfo,
  async () => {
    if (app.projectInfo?.projectId) {
      await init();
    }
  },
  {
    immediate: true,
  },
);

const loadEnabled = computed(() => {
  const { pageNum, pageSize } = formDatas;
  const allPage = Math.ceil(total.value / pageSize);
  return pageNum < allPage;
});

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

function handleItemDetail(ruleID) {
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

async function handleSelectNode(node) {
  clearSelect();
  if (node.length) {
    node.forEach((item) => {
      const result = item.split('-|-');
      if (result[0] === 'languagesReport') {
        formDatas.ruleLanguage = result[1];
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
}

function clearSelect() {
  formDatas.ruleLanguage = '';
  formDatas.ruleSeverity = '';
  groupForm.language = '';
  groupForm.ruleSeverity = '';
  formDatas.ruleTag = '';
  groupForm.ruleTag = '';
  formDatas.pageNum = 1;
}

function handleSearch(searchKey) {
  if (searchKey.label === 'ruleName') {
    formDatas.ruleDesc = searchKey.value;
    groupForm.ruleDesc = searchKey.value;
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
    const temp = tagReport.value
      .slice(1)
      .filter((item) => item.type.includes(searchKey.value));
    ruleGroup.value[2].children = [
      {
        pType: 'tagReport',
        type: 'search',
        label: 'search',
        mode: 1,
      },
      ...temp,
    ];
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
  if (loadEnabled.value) {
    formDatas.pageNum++;
    await getRuleList();
  }
}

async function getRuleList() {
  if (loading.value) return;
  loading.value = true;
  const { result } = await queryAntiPoisonRules({
    data: {
      ...formDatas,
    },
  });
  if (result) {
    total.value = result.total;
    result.list?.forEach((item) => {
      ruleList.value.push({ ...item, isSelect: false });
    });
    loading.value = false;
  }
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

function getRuleGroup() {
  const nodeData = JSON.parse(JSON.stringify(filterNodes));
  queryAntiPoisonRulesConfig().then((res) => {
    if (res?.result) {
      const resData = {
        languagesReport: res.result,
        severityReport: {},
        tagReport: {},
      };
      nodeData.forEach((item) => {
        handleFilterNodes(resData, item);
      });
      ruleGroup.value = nodeData;
      tagReport.value = JSON.parse(JSON.stringify(ruleGroup.value[0].children));
    }
  });
}

function openDialog(type) {
  dialogType.value = type;
  if (type === 'update') {
    const keyList = ['rightExample', 'errorExample', 'reviseOpinion'];
    const info = {};
    keyList.forEach((key) => {
      info[key] = ruleDetail.value[key]?.content || '';
    });
    dialogInfo.value = { ...ruleDetail.value, ...info };
  } else {
    dialogInfo.value = {};
  }
  showDialog.value = true;
}

function closeDialog(value, type) {
  if (value === 'refresh') {
    if (type === 'add') clearSelect();
    ruleGroup.value = [];
    ruleList.value = [];
    init();
  }
  showDialog.value = false;
}

function goToHelpCenter(linkName) {
  if (linkName) {
    // 假设存在全局方法
    // goToHelpCenterPoisoning({ linkName })
  }
}

async function handleExportRule() {
  ElMessageBox.confirm('是否确定导出防投毒规则？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      if (!exporting.value) return;
      exportRule.value = 'common.exporting';
      exporting.value = false;
      const tableName = '防投毒规则集_' + formatTime();
      const { ruleIds, ruleLanguage, ruleDesc, ruleTag } = formDatas;
      const result = await exportAntiPoisonRules({
        data: { ruleIds, ruleLanguage, ruleDesc, ruleTag },
        responseType: 'blob',
      });
      if (result) {
        const blob = new Blob([result]);
        const url = URL.createObjectURL(blob);
        download(url, `${tableName}.xlsx`);
        URL.revokeObjectURL(url);
        exportRule.value = 'common.exportRules';
      }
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
  const wrap = scrollbarRef.value?.wrapRef;
  if (wrap) {
    wrap.addEventListener('scroll', () => scroll(wrap));
  }
}
</script>

<style lang="less" scoped>
:deep(.splitpanes__splitter) {
  width: 2px;
  background: linear-gradient(to bottom, #c0c4cc 0 4px, transparent 4px 8px);
  background-size: 100% 8px;
  margin: 0 4px;
}
.cl-detail .cl-detail-top-spec {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  .cl-detial-name {
    max-width: calc(100% - 100px);
    overflow: hidden;
    text-overflow: ellipsis;
    margin-bottom: 0;
    &.cursor {
      cursor: pointer;
    }
  }
}
.cl-export {
  .left {
    display: flex;
    align-items: center;
    .el-button {
      margin-left: 10px;
    }
  }
}
</style>
