<template>
  <div class="rule-list-container">
    <div class="rule-list-head">
      <el-form
        class="container-header center"
        label-width="auto"
        :model="ruleSet"
        inline="inline"
      >
        <el-form-item :label="$t('ruleConfigure.filterLanguage')">
          <el-select
            v-model="ruleSet.language"
            clearable
            @change="handFilter"
            style="width: 400px"
          >
            <el-option
              v-for="(item, index) in language"
              :key="index"
              :label="item.lg"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>

      <div class="operate-button">
        <el-button
          v-if="canHandle('anti-poison-ruleset:add')"
          type="primary"
          @click="handleDialog({ option: 'add' })"
        >
          <el-icon><Plus /></el-icon> {{ $t('ruleConfigure.addRulseSet') }}
        </el-button>
      </div>
    </div>

    <div class="cl-table">
      <el-scrollbar style="height: 100%" v-if="isEmpty">
        <rule-table
          v-for="(item, index) in dataList"
          :key="index"
          :table-data="item"
          @option="handleDialog"
        />
      </el-scrollbar>
      <div v-else class="no-data">
        <Empty />
      </div>
    </div>
  </div>
</template>

<script setup lang="js">
import { ref, reactive, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';
import RuleTable from './RuleTable.vue';
import Empty from '@/components/Empty.vue';
import { languageList } from '@/majun/src/utils/common';
import { useAppStore } from '@/stores/app';
import {
  deleteAntiPoisonRuleset,
  queryAntiPoisonRuleset,
} from '@/api/ruleSetAndInspection/api';

/* -------------------- setup -------------------- */
const router = useRouter();

const app = useAppStore();

/* -------------------- state -------------------- */
const language = languageList;
const dataList = ref([]);
const isEmpty = ref(true);
const ruleSet = reactive({
  language: '',
});

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      init();
    }
  },
  {
    immediate: true,
  },
);

/* -------------------- methods ---------------------*/
function linkToRuleConfig(option, query) {
  router.push({
    path: `poisoningRuleset/customConfig/${option}`,
    query,
  });
}

function handleDialog(options) {
  const { option, raw } = options;
  switch (option) {
    case 'config':
      linkToRuleConfig(option, {
        templateId: raw.id,
        projectName: raw.projectName,
      });
      break;
    case 'add':
      linkToRuleConfig(option, {});
      break;
    case 'copy':
      linkToRuleConfig(option, {
        templateId: raw.id,
        projectName: raw.projectName,
      });
      break;
    case 'query':
      linkToRuleConfig('config', {
        templateId: raw.id,
        projectName: raw.projectName,
        isDefaultTemplate: '0',
      });
      break;
    case 'delete':
      handleDelete(raw);
  }
}

function handleDelete(raw) {
  ElMessageBox.confirm('确定删除此条数据', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '关闭',
  }).then(async () => {
    const res = await deleteAntiPoisonRuleset({
      data: {
        id: raw.id,
        remark: `删除社区【${raw.projectName}】的【${raw.templateName}】规则集`,
      },
    });
    if (res.code === 200) {
      getRuleSetList();
      ElMessage.success(res.message);
    } else {
      ElMessage.error(res.message);
    }
  });
}

function handFilter() {
  getRuleSetList();
}

async function getRuleSetList() {
  dataList.value = [];
  isEmpty.value = false;
  const res = await queryAntiPoisonRuleset({
    data: {
      projectId: app.projectInfo.projectId,
      projectName: app.projectInfo.projectName,
      ...ruleSet,
    },
  });
  if (res?.result) {
    res.result.forEach((item) => {
      item.userLogin = item.templateCreateName || 'System';
      item.isUsed = item.used ? '1' : '0';
      const exist = dataList.value.find((i) => i.language === item.language);
      if (!exist) {
        dataList.value.push({
          language: item.language,
          count: 1,
          tableDatas: [item],
        });
      } else {
        exist.count++;
        exist.tableDatas.push(item);
      }
    });
    isEmpty.value = !!dataList.value.length;
  }
}

async function init() {
  getRuleSetList();
}
</script>

<style lang="less" scoped>
/* 原样式保留 */
</style>
