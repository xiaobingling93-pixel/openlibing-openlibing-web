<template>
  <div class="editor-rules">
    <div class="left common">
      <div class="language-list">
        <div class="mj-title">
          <span>已包含语言</span>
        </div>
        <ul>
          <li
            v-for="item in languageList"
            :key="item.template_id"
            :class="{ 'mg-click': item.hightligt }"
            @click.stop="handleClick(item)"
          >
            <div class="mj-ul-item">
              <span>{{ getLg(item.language) }}</span>
              <el-switch
                v-model="item.type"
                active-value="selected"
                inactive-value="optional"
                active-color="#4971FF"
                inactive-color="#BFC4D3"
                @click.stop
                @change="handleInvoke($event, item)"
              />
            </div>
            <div class="mj-rule-name">
              <span>{{ item.template_name }}</span>
            </div>
          </li>
        </ul>
      </div>
    </div>

    <div class="right common">
      <div class="language-list">
        <div class="mj-title">
          <div class="ow-flex-center">
            <span>启用规则集</span>
            <el-tooltip class="item" effect="dark" placement="top-start">
              <template #content>
                新启用的规则集将在下次检查生效，当前启用规则集：{{
                  currRuleSetName
                }}
              </template>
              <el-icon style="margin-left: 10px">
                <QuestionFilled />
              </el-icon>
            </el-tooltip>
          </div>
        </div>

        <ul v-show="ruleList?.length > 0">
          <li
            v-for="item in ruleList"
            :key="item.templateId"
            :class="[
              item.currentUse ? 'higglight' : '',
              item.isEnabled ? '' : 'disenbled',
            ]"
          >
            <div
              class="mj-li-top padding-common"
              :class="[item.isDefaultTemplate === '0' ? 'custom' : '']"
            >
              <span
                class="mj-name"
                :title="item.templateName"
                @click="goRulePage(item)"
              >
                {{ item.templateName }}
              </span>
              <div
                class="mj-out"
                :class="[item.currentUse ? 'borderSize' : '']"
                @click="handleChangeRuleSet(item)"
              >
                <div v-if="item.currentUse" class="mj-in" />
              </div>
            </div>
            <div class="mj-li-minddle padding-common">
              <div>
                <span>{{
                  formatStatus(item.isDefaultTemplate, {
                    '0': '自定义',
                    '1': '系统内置',
                  })
                }}</span>
              </div>
            </div>
            <div class="padding-common mj-li-bottom">
              <i class="iconfont icon-daima" />
              <span>{{ getLg(item.language) }}</span>
            </div>
          </li>
        </ul>
        <div class="no-rules" v-show="!ruleList?.length">
          <img :src="emptyPic" alt="no data" />
          <span>无相关规则集</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
/* -------------------- imports -------------------- */
import { ref, reactive, toRefs, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { QuestionFilled } from '@element-plus/icons-vue';
import { formatLanguage } from '@/majun/src/utils/common';
import { useAppStore } from '@/stores/app';
import {
  queryCodeCheckRuleset,
  queryTaskRuleset,
  updateCodeCheckRuleTask,
} from '@/api/ruleSetAndInspection/api';
import emptyPic from '#/assets/images/common/no-data.png';

/* -------------------- setup -------------------- */
const router = useRouter();
const app = useAppStore();
const props = defineProps({
  detailData: {
    type: Object,
  },
});

/* -------------------- reactive / ref -------------------- */
const languageList = ref([]);
const ruleList = ref([]);
const currRuleSetName = ref('');

const ruleSet = reactive(new Map());
const { detailData } = toRefs(props);

onMounted(() => {
  getRuleSet();
});

/* -------------------- methods -------------------- */
function formatStatus(val, map) {
  return map[val] || '';
}

function getLg(lg) {
  return formatLanguage(lg);
}

function handleClick(value) {
  languageList.value.forEach((item) => (item.hightligt = false));
  value.hightligt = true;
  currRuleSetName.value = value.template_name;
  ruleList.value = ruleSet.get(formatLanguage(value.language)) || [];
  handleIsClick();
}

async function handleIsClick(flag = false) {
  try {
    let list = languageList.value;
    if (flag) {
      const res = await queryTaskRuleset({
        params: { taskId: detailData.value.codecheckTaskId },
      });
      list = handleToSort(res.result);
      languageList.value = list;
    }
    let changeStatus = null;
    if (ruleList.value.length) {
      const result = list.find(
        (item) =>
          formatLanguage(item.language) ===
          formatLanguage(ruleList.value[0].language),
      );
      changeStatus = result?.type === 'selected';
    }
    ruleList.value.forEach((ix) => {
      ix.isEnabled = changeStatus;
    });
  } catch (e) {
    console.error(e);
  }
}

async function handleInvoke(e, itemValue) {
  const newRuleSets = languageList.value.map((item) => ({
    ruleSetId: item.template_id,
    language: item.language,
    ifUse:
      item.language === itemValue.language
        ? e === 'selected'
          ? '1'
          : '0'
        : item.type === 'optional'
          ? '0'
          : '1',
  }));

  if (e === 'selected') {
    try {
      ElMessageBox.confirm(
        `当前任务是否要开启【${itemValue.language}】语言检查?`,
        '提示',
        { confirmButtonText: '确定', cancelButtonText: '取消', type: 'info' },
      ).then(async () => {
        await banRuleItem(newRuleSets);
      });
    } catch {
      itemValue.type = 'optional';
    }
  } else {
    await banRuleItem(newRuleSets);
  }
}

async function handleChangeRuleSet(itemValue) {
  const newRuleSets = languageList.value.map((item) => ({
    ruleSetId:
      formatLanguage(item.language) === formatLanguage(itemValue.language)
        ? itemValue.templateId
        : item.template_id,
    language: item.language,
    ifUse: item.type === 'optional' ? '0' : '1',
  }));

  const isConfirm =
    languageList.value.find(
      (item) =>
        formatLanguage(item.language) === formatLanguage(itemValue.language),
    )?.type === 'selected';

  if (!isConfirm) return;

  try {
    ElMessageBox.confirm(
      `当前任务是否要切换成【${itemValue.templateName}】规则集检查?`,
      '提示',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'info' },
    ).then(async () => {
      await banRuleItem(newRuleSets);
      ruleList.value.forEach((item) => (item.currentUse = false));
      itemValue.currentUse = true;
    });
  } catch (e) {
    console.error(e);
  }
}

async function banRuleItem(ruleSets) {
  const { codecheckTaskId, repoName, branchName } = detailData.value;
  const data = {
    taskId: codecheckTaskId,
    projectId: app.projectInfo.projectId,
    repoName: repoName,
    branchName: branchName,
    ruleSets,
    status: '1',
  };
  const res = await updateCodeCheckRuleTask({
    data: { ...data },
  });
  if (res.code === 200) {
    ElMessage.success(res.message);
    await handleIsClick(true);
  } else {
    ElMessage.error(res.message);
  }
}

async function getRuleSet() {
  try {
    Object.clear ? Object.clear(ruleSet) : ruleSet.clear();
    const { result } = await queryCodeCheckRuleset({
      data: {
        projectId: app.projectInfo.projectId,
        projectName: app.projectInfo.projectName,
      },
    });
    result?.forEach((item) => {
      const lg = formatLanguage(item.language);
      ruleSet.set(lg, [...(ruleSet.get(lg) || []), item]);
    });

    const res = await queryTaskRuleset({
      params: { taskId: detailData.value.codecheckTaskId },
    });
    if (res.result) {
      res.result.forEach((item) => {
        const lg = formatLanguage(item.language);
        const list = ruleSet.get(lg) || [];
        list.forEach((ix) => {
          ix.isEnabled = item.type === 'selected';
          ix.currentUse = ix.templateId === item.template_id;
        });
        ruleSet.set(lg, list);

        if (!ruleList.value.length) {
          item.hightligt = item.type === 'selected';
          currRuleSetName.value = item.template_name;
          ruleList.value = item.type === 'selected' ? list : [];
        }
      });
      languageList.value = handleToSort(res.result);
    }
  } catch (e) {
    console.error(e);
  }
}

function handleToSort(arr) {
  try {
    return arr.sort((a, b) => {
      const A = a.type.toUpperCase();
      const B = b.type.toUpperCase();
      return A < B ? 1 : A > B ? -1 : 0;
    });
  } catch {
    return [];
  }
}

function goRulePage(item) {
  router.push({
    path: '/apps/protectiveNet/ruleset/customConfig/config',
    query: {
      templateId: item.templateId,
      projectName: app.projectInfo.projectName,
      type: 'inspection',
    },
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
    height: 100%;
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
      align-items: flex-start;
      align-content: flex-start;
      flex-wrap: wrap;
      width: 100%;
      li {
        border: 1px solid #e5e5e5;
        background-color: #ffffff;
        border-radius: 8px;
        width: calc(33% - 16px);
        padding: 20px;
        margin: 12px 8px;
        .mj-li-top {
          display: flex;
          justify-content: space-between;
          margin-bottom: 5px;
          position: relative;
          span.mj-name {
            font-size: 14px;
            font-weight: bold;
            color: #000;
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
        &.disenbled {
          background-color: #f9f7f8;
          .mj-li-top span {
            color: #b8b8b8;
          }
          .mj-li-top .mj-out {
            cursor: not-allowed;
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
      font-size: 16px;
      height: 48px;
      font-weight: bold;
      color: #333333;
      border-bottom: 1px solid #eef0f1;
      padding-right: 10px;
    }
    .language-list {
      height: 100%;
      ul {
        height: calc(100% - 48px);
        padding-top: 10px;
        list-style: none;
        overflow-y: auto;
        li {
          box-sizing: border-box;
        }
      }
      .no-rules {
        width: 100%;
        height: calc(100% - 48px);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
      }
    }
  }
}
</style>
