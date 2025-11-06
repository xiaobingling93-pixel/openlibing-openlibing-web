<template>
  <div class="editor-rules">
    <div class="left common">
      <el-scrollbar style="height: 100%">
        <div class="mj-title"><span>已包含语言</span></div>
        <ul>
          <li
            v-for="item in language"
            :key="item.language"
            :class="{ 'mg-click': item.language === currentLanguage }"
            @click.stop="handleClick(item)"
          >
            <div class="mj-ul-item">
              <span>{{ formatLg(item.language) }}</span>
              <el-switch
                v-model="item.isEnable"
                active-color="#4971FF"
                inactive-color="#BFC4D3"
                @click.stop
                @change="handleInvoke(item)"
              />
            </div>
            <div class="mj-rule-name">
              <span>{{ item.rule?.templateName }}</span>
            </div>
          </li>
        </ul>
      </el-scrollbar>
    </div>

    <div class="right common">
      <el-scrollbar style="height: 100%">
        <div class="mj-title">
          <div class="ow-flex-center">
            <span>启用规则集</span>
            <el-tooltip effect="dark" placement="top-start">
              <template #content>
                新启用的规则集将在下次检查生效，当前启用规则集：{{
                  currRuleSetName
                }}
              </template>
              <el-icon style="margin-left: 10px"><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
        </div>
        <ul>
          <li
            v-for="item in ruleList"
            :key="item.id"
            :class="[
              isCheckedRule(item) ? 'higglight' : '',
              canEditor() ? '' : 'disenbled',
            ]"
            @click="handleChangeRuleSet(item)"
          >
            <div
              class="mj-li-top padding-common"
              :class="[item.defaultTemplate === 1 ? 'custom' : '']"
            >
              <span class="ellipsis" :title="item.templateName">
                {{ item.templateName }}
              </span>
              <div
                class="mj-out"
                :class="[isCheckedRule(item) ? 'borderSize' : '']"
              >
                <div v-if="isCheckedRule(item)" class="mj-in" />
              </div>
            </div>
            <div class="mj-li-minddle padding-common">
              <div>
                <span>{{
                  String(item.defaultTemplate) ||
                  formatStatus({ '1': '自定义', '0': '系统内置' })
                }}</span>
              </div>
              <div class="mj-rule-des"><span /></div>
            </div>
            <div class="padding-common mj-li-bottom">
              <i class="iconfont icon-daima" />
              <span>{{ formatLg(item.language) }}</span>
            </div>
          </li>
        </ul>
      </el-scrollbar>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, toRefs } from 'vue';
import { ElMessageBox } from 'element-plus';
import { QuestionFilled } from '@element-plus/icons-vue';
import { useAppStore } from '@/stores/app';
import {
  queryAntiPoisonRuleset,
  queryAntiRuleById,
  updateAntiTask,
} from '@/api/ruleSetAndInspection/api';
/* -------------------- setup -------------------- */
const app = useAppStore();

/* -------------------- data -------------------- */

const languageList = [
  { language: 'JavaScript', isEnable: false, rule: '' },
  { language: 'Go', isEnable: false, rule: '' },
  { language: 'cpp', isEnable: false, rule: '' },
  { language: 'CSS', isEnable: false, rule: '' },
  { language: 'PHP', isEnable: false, rule: '' },
  { language: 'HTML', isEnable: false, rule: '' },
  { language: 'Java', isEnable: false, rule: '' },
  { language: 'csharp', isEnable: false, rule: '' },
  { language: 'Python', isEnable: false, rule: '' },
  { language: 'TypeScript', isEnable: false, rule: '' },
  { language: 'RUBY', isEnable: false, rule: '' },
  { language: 'Rust', isEnable: false, rule: '' },
  { language: 'LUA', isEnable: false, rule: '' },
  { language: 'SHELL', isEnable: false, rule: '' },
];
const language = ref(languageList);
const ruleList = ref([]);
const currRuleSetName = ref('');
const allPoisoningRule = reactive({});
const currentLanguage = ref('JavaScript');
const defaultRule = ref('');

const props = defineProps({
  detailData: {
    type: Object,
  },
});

const { detailData } = toRefs(props);
/* -------------------- lifecycle -------------------- */

watch(currentLanguage, () => {
  ruleList.value = allPoisoningRule[currentLanguage.value] || [];
});

onMounted(async () => {
  await getRuleSet();
  await getEnableRule();
  currentLanguage.value = 'JavaScript';
});

/* -------------------- methods -------------------- */
function formatLg(language) {
  const map = {
    cpp: 'C/C++',
    javascript: 'JavaScript',
    go: 'Go',
    css: 'CSS',
    php: 'PHP',
    html: 'HTML',
    java: 'Java',
    csharp: 'C#',
    python: 'Python',
    typescript: 'TypeScript',
    RUBY: 'Ruby',
    '': '通用语言',
  };
  return map[language] || language;
}

function formatStatus(val, map) {
  return map[val] || '';
}

function isCheckedRule(rule) {
  const find = language.value.find((i) => i.language === currentLanguage.value);
  return find?.rule?.id === rule.id;
}

function canEditor() {
  return language.value.find((i) => i.language === currentLanguage.value)
    ?.isEnable;
}

function handleClick(value) {
  currentLanguage.value = value.language;
}

async function handleInvoke(item) {
  if (item.isEnable) {
    try {
      ElMessageBox.confirm(
        `当前任务是否要开启【${item.language}】语言检查?`,
        '提示',
        { confirmButtonText: '确定', cancelButtonText: '取消', type: 'info' },
      ).then(async () => {
        await updatePoisonRuleFn();
      });
    } catch {
      item.isEnable = false;
    }
  } else {
    await updatePoisonRuleFn();
  }
}

async function handleChangeRuleSet(rule) {
  if (!canEditor()) return;
  try {
    ElMessageBox.confirm(
      `当前任务是否要切换成【${rule.templateName}】规则集检查?`,
      '提示',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'info' },
    ).then(async () => {
      language.value.forEach((item) => {
        if (item.language === currentLanguage.value) item.rule = rule;
      });
      await updatePoisonRuleFn();
    });
  } catch (e) {
    console.error(e);
  }
}

async function updatePoisonRuleFn() {
  const antiCheckRules = language.value
    .filter((item) => item.isEnable)
    .map((item) => ({
      ruleSetId: item.rule?.id,
      language: item.language,
    }));
  await updateAntiTask({
    data: {
      id: detailData.value.id,
      repoId: detailData.value.repoId,
      antiCheckRules,
      remark: `修改${antiCheckRules.language}语言规则集`,
    },
  });
}

async function getRuleSet() {
  Object.keys(allPoisoningRule).forEach((k) => delete allPoisoningRule[k]);
  const { result } = await queryAntiPoisonRuleset({
    data: {
      branchId: detailData.value.branchId,
      projectId: app.projectInfo.projectId,
      projectName: app.projectInfo.projectName,
    },
  });
  result.forEach((item) => {
    if (allPoisoningRule[item.language]) {
      allPoisoningRule[item.language].unshift(item);
    } else {
      allPoisoningRule[item.language] = [item];
    }
  });
  const commonRule = result.find((i) => i.language === '');
  if (commonRule) {
    defaultRule.value = commonRule;
    language.value.forEach((lang) => {
      if (allPoisoningRule[lang.language]) {
        allPoisoningRule[lang.language].unshift(commonRule);
      } else {
        allPoisoningRule[lang.language] = [commonRule];
      }
    });
  }
}

async function getEnableRule() {
  const {
    result: { antiCheckRules },
  } = await queryAntiRuleById({
    data: { repoId: detailData.value.repoId },
  });
  language.value.forEach((item) => {
    item.rule = defaultRule.value;
    const found = antiCheckRules.find((e) => e.language === item.language);
    if (found) {
      item.isEnable = true;
      item.rule = allPoisoningRule[item.language]?.find(
        (e) => e.id === found.ruleSetId,
      );
    } else {
      item.isEnable = false;
    }
  });
}
</script>
<style lang="less" scoped>
.editor-rules {
  width: 100%;
  height: 100%;
  display: flex;
  background-color: white;
  border-radius: 12px;
  justify-content: space-between;
  .left {
    width: 255px;
    position: relative;
    background-color: #fff;
    border-radius: 12px;

    ul {
      padding: 0 10px;
      .mg-click {
        background-color: #f2f4fc;
      }
      li {
        height: 60px;
        display: flex;
        flex-direction: column;
        justify-content: space-evenly;
        align-items: center;
        margin-bottom: 10px;
        padding-left: 6px;
        padding-right: 6px;
        &:hover {
          background-color: #f2f4fc;
        }
        .mj-ul-item {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          span {
            font-weight: bold;
            font-size: 14px;
            color: #333333;
            margin-left: 10px;
          }
        }
        .mj-rule-name {
          width: 100%;
          font-size: 14px;
          font-weight: 400;
          color: #98a0a7;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }
  .right {
    width: calc(100% - 270px);
    background-color: #fff;
    border-radius: 12px;
    padding-right: 16px;
    padding-bottom: 10px;
    ul {
      display: flex;
      justify-content: flex-start;
      flex-wrap: wrap;
      width: 100%;
      li {
        border: 1px solid #e5e5e5;
        background-color: #ffffff;
        border-radius: 8px;
        width: calc(33% - 20px);
        padding: 20px 15px 20px 30px;
        margin-top: 24px;
        margin-left: 10px;
        margin-right: 10px;
        &.disenbled {
          background-color: #f9f7f8;
          .mj-li-top span {
            color: #b8b8b8;
          }
          .mj-out {
            cursor: not-allowed;
          }
        }
        .mj-li-top {
          display: flex;
          justify-content: space-between;
          // align-items: center;
          margin-bottom: 5px;
          position: relative;
          span.mj-name {
            font-size: 14px;
            font-weight: bold;
            color: #000;
            // word-break: break-all;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            &:hover {
              cursor: pointer;
              color: #4971ff;
            }
          }
          .mj-out {
            flex-shrink: 0;
            width: 20px;
            height: 20px;
            border-radius: 50%;
            border: 1px solid #d2d2d2;
            display: flex;
            justify-content: center;
            align-items: center;
            cursor: pointer;
            .mj-in {
              width: 8px;
              height: 8px;
              border-radius: 50%;
              background-color: #fff;
            }
          }
          .borderSize {
            background-color: #4971ff;
          }
        }
        .mj-li-minddle {
          font-size: 14px;
          color: #b8b8b8;
          span {
            margin-bottom: 10px;
          }
        }
        .mj-li-bottom {
          display: flex;
          align-items: center;
          margin-top: 20px;
          span {
            margin-left: 5px;
            font-size: 12px;
            color: rgba(84, 107, 137, 0.5);
            font-weight: bold;
          }
          .icon-daima {
            font-size: 12px;
            color: #6d83a1;
          }
        }
        &.higglight {
          background-color: #f4f7ff;
          border: 1px solid #4971ff;
          border-left: 5px solid #4971ff;
          .mj-li-top span {
            color: #000;
          }
        }
      }
    }
  }
  .el-scrollbar {
    :deep(.el-scrollbar__wrap) {
      overflow-x: hidden;
    }
  }
  .common {
    .mj-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-left: 20px;
      font-size: 14px;
      height: 48px;
      font-weight: bold;
      color: #333333;
      border-bottom: 1px solid #eef0f1;
      margin-bottom: 3px;
      padding-right: 10px;
      .icon-xinxi {
        font-size: 14px;
      }
      .el-button {
        padding: 9px 12px;
        background-color: #4971ff;
        border-radius: 4px;
        font-size: 14px;
        color: #fff;
      }
    }
    .language-list {
      height: 100%;
      overflow-y: auto;
      ul {
        list-style: none;
        li {
          box-sizing: border-box;
        }
      }
    }
  }
}
</style>
