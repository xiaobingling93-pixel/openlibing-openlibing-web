<template>
  <div class="rule-list-container">
    <div class="rule-list-head">
      <div class="btns">
        <el-button
          v-if="canHandle('rule_set_config:add')"
          type="primary"
          @click="handleDialog({ option: 'add' })"
        >
          <el-icon>
            <Plus />
          </el-icon>
          {{ $t('ruleConfigure.addRulseSet') }}
        </el-button>
        <el-button
          v-if="canHandle('rule_set_config:query')"
          type="primary"
          @click="handleSynchronization"
        >
          同步规则集和规则
        </el-button>

        <el-form
          class="container-header center"
          :model="ruleSet"
          inline="inline"
        >
          <el-form-item>
            <el-select
              v-model="ruleSet.language"
              @change="getRuleSetList"
              style="width: 400px"
              placeholder="全部语言"
              clearable
            >
              <el-option
                v-for="(item, index) in language"
                :label="item.lg"
                :value="item.value"
                :key="index"
              />
            </el-select>
          </el-form-item>

          <el-form-item>
            <el-input
              v-model="ruleSet.templateName"
              placeholder="请输入名称"
              style="width: 400px"
              @change="getRuleSetList"
              clearable
            />
          </el-form-item>
        </el-form>
      </div>
    </div>

    <div class="cl-table">
      <el-scrollbar style="height: 100%" v-if="isEmpty">
        <rule-table
          v-for="item in dataList"
          :key="item.language"
          :table-data="item"
          @option="handleDialog"
          @changeCreator="changeCreator"
          @exportRuleSets="exportRuleSet"
          @defaultRuleSet="handleDefaultRuleSet"
        />
      </el-scrollbar>
      <div v-else class="no-data">
        <empty />
      </div>
    </div>

    <el-dialog
      :width="'30%'"
      :title="$t('ruleConfigure.changeCreator')"
      v-model="showDialog"
      custom-class="backendDialog"
      @close="closeDialog"
    >
      <el-form
        label-position="left"
        label-width="auto"
        ref="elFormRef"
        :model="formInCreator"
        :rules="rules"
      >
        <el-form-item :label="$t('management.giteeUniqueIdentifier')">
          <el-input :value="formInCreator.currentCreator" disabled />
        </el-form-item>
        <el-form-item
          :label="$t('management.giteeNewUniqueIdentifier')"
          prop="newCreatorId"
        >
          <el-input v-model="formInCreator.newCreatorId" />
        </el-form-item>
      </el-form>

      <div class="dialogBtns">
        <el-button @click="submitForm" type="primary">
          {{ $t('platformRelease.confirm') }}
        </el-button>
        <el-button @click="closeDialog" type="info">
          {{ $t('platformRelease.cancel') }}
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, toRefs } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';
import RuleTable from './RuleTable.vue';
import Empty from '@/components/Empty.vue';
import {
  formatLanguage,
  languageList,
  download,
  formatTime,
} from '@/majun/src/utils/common';
import { useAppStore } from '@/stores/app';
import {
  changeRulesetCreator,
  deleteCodeCheckRuleset,
  exportCodeCheckRuleset,
  getPersonalRuleset,
  getSingleRuleset,
  handleRuleSynchronization,
  queryCodeCheckRuleset,
  setDefaultRuleset,
} from '@/api/ruleSetAndInspection/api';

const props = defineProps({
  isAdmin: {
    type: Boolean,
    default: false,
  },
});

/* store & router */
const router = useRouter();
const app = useAppStore();

/* reactive data */
const language = languageList;
const dataList = ref([]);
const isEmpty = ref(true);
const { isAdmin } = toRefs(props);
const showDialog = ref(false);
const deleteRuleSetList = ref([]);
const editRuleSetList = ref([]);
const singleRuleSetList = ref([]);
const allRuleData = ref([]);

const ruleSet = reactive({
  language: '',
  templateName: '',
});

const formInCreator = reactive({
  currentCreator: '',
  newCreatorId: '',
  projectName: '',
  templateId: '',
  templateName: '',
});

const rules = {
  newCreatorId: [
    { required: true, message: '请输入码云唯一标识', trigger: 'blur' },
  ],
};

const elFormRef = ref(null);

/* computed */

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

async function init() {
  await initData();
  getRuleSetList();
}

async function initData() {
  if (!isAdmin.value) {
    return;
  }
  await getManageRuleSetList();
}

async function getManageRuleSetList() {
  const param = {
    projectId: app.projectInfo.projectId,
    projectName: app.projectInfo.projectName,
  };
  const [pResult, sResult] = await Promise.allSettled([
    getPersonalRuleset({ params: { ...param } }),
    getSingleRuleset({ params: { ...param } }),
  ]);
  const personal =
    pResult.status === 'fulfilled' ? pResult.value : { code: 500 };

  const single = sResult.status === 'fulfilled' ? sResult.value : { code: 500 };
  getPersonalRuleSets(personal);
  getSingleRuleSets(single);
}

function getPersonalRuleSets(res) {
  if (res.code === 200) {
    const { deleteRuleSetList: del, editRuleSetList: edit } = res.result;
    deleteRuleSetList.value = del || [];
    editRuleSetList.value = edit || [];
  } else {
    deleteRuleSetList.value = [];
    editRuleSetList.value = [];
  }
}

function getSingleRuleSets(res) {
  if (res.code === 200) {
    singleRuleSetList.value = res.result || [];
  } else {
    singleRuleSetList.value = [];
  }
}

function handleDefaultRuleSet(data) {
  const { templateId, language, projectName, templateName } = data;
  setDefaultRuleset({
    params: {
      templateId,
      language,
      projectName,
      projectId: app.projectInfo?.projectId,
    },
  })
    .then((res) => {
      if (res.code === 200) {
        ElMessage.success(res.message);
        getRuleSetList();
      } else {
        ElMessage.error(res.message);
      }
    })
    .catch((err) => {
      throw new Error(err.message);
    });
}

async function exportRuleSet(row) {
  ElMessageBox.confirm('是否确定导出？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      const tableName = `${row.templateName}_${formatTime()}.xlsx`;
      const res = await exportCodeCheckRuleset({
        params: {
          projectName: app.projectInfo.projectName,
          projectId: app.projectInfo.projectId,
          templateId: row.templateId,
          templateName: row.templateName,
          language: row.language,
        },
        responseType: 'blob',
      });
      const blob = new Blob([res]);
      const url = URL.createObjectURL(blob);
      download(url, tableName);
      URL.revokeObjectURL(url);
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消',
      });
    });
}

function handleDialog(options) {
  const { option, raw, isDisabled } = options;
  switch (option) {
    case 'config':
      if (!isDisabled) {
        linkToRuleConfig(option, {
          templateId: raw.templateId,
        });
      } else {
        ElMessage.info('无权修改此规则集');
      }
      break;
    case 'add':
      linkToRuleConfig(option, {});
      break;
    case 'copy':
      linkToRuleConfig(option, {
        templateId: raw.templateId,
      });
      break;
    case 'query':
      linkToRuleConfig('config', {
        templateId: raw.templateId,
        isDefaultTemplate: isOptionAuth(raw) ? '0' : '1',
      });
      break;
    case 'delete':
      if (!isDisabled) {
        handleDelete(raw);
      } else {
        ElMessage.info('无权删除此规则集');
      }
      break;
  }
}

function isOptionAuth(raw) {
  if (app.user.giteeLogin[0] !== raw.userLogin) {
    return isAdmin.value;
  }
  return true;
}

function linkToRuleConfig(option, query) {
  router.push({
    path: `protectiveNet/ruleset/customConfig/${option}`,
    query,
  });
}

function handleDelete(raw) {
  ElMessageBox.confirm('确定删除此条数据', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '关闭',
    type: 'warning',
  }).then(async () => {
    const result = await deleteCodeCheckRuleset({
      data: {
        templateId: raw.templateId,
        templateName: raw.templateName,
        projectId: app.projectInfo.projectId,
        projectName: app.projectInfo.projectName,
        language: raw.language,
        remark: `删除社区【${raw.account}】下${raw.language}中的【${raw.templateName}】规则集`,
      },
    });
    if (result.code === 200) {
      getRuleSetList();
      ElMessage.success('删除成功');
    } else {
      ElMessage.error(result.message);
    }
  });
}

function changeCreator(raw) {
  if (!isAdmin.value) {
    ElMessage.info('无权修改规则集的创建者');
    return;
  }
  formInCreator.currentCreator = raw.userLogin;
  formInCreator.projectName = raw.account;
  formInCreator.templateId = raw.templateId;
  formInCreator.templateName = raw.templateName;
  showDialog.value = true;
}

function closeDialog() {
  elFormRef.value?.resetFields();
  showDialog.value = false;
  Object.assign(formInCreator, {
    currentCreator: '',
    newCreatorId: '',
    projectName: '',
    templateId: '',
    templateName: '',
  });
}

function submitForm() {
  elFormRef.value?.validate((valid) => {
    if (!valid) return;
    const data = {
      projectName: formInCreator.projectName,
      templateId: formInCreator.templateId,
      userLogin: formInCreator.newCreatorId,
    };
    changeRulesetCreator({
      data: { ...data },
    })
      .then((res) => {
        if (res.code === 200) {
          ElMessage.success(res.message);
          closeDialog();
          getRuleSetList();
        } else {
          ElMessage.error(res.message);
        }
      })
      .catch((err) => {
        ElMessage.error(err.message);
      });
  });
}

function getRuleSetList() {
  if (!isAdmin.value) {
    return;
  }
  dataList.value = [];
  isEmpty.value = false;
  queryCodeCheckRuleset({
    data: {
      projectId: app.projectInfo.projectId,
      projectName: app.projectInfo.projectName,
      ...ruleSet,
    },
  }).then((res) => {
    if (res && res.code === 200) {
      allRuleData.value = res.result;
      formatRuleData(res.result);
    } else {
      ElMessage.error(res.message);
    }
  });
}

function formatRuleData(list) {
  const langMap = new Map();
  const canDeleteSet = new Set(
    deleteRuleSetList.value.map((r) => r.templateId),
  );
  const canEditSet = new Set(editRuleSetList.value.map((r) => r.templateId));
  const controlledSet = new Set(
    singleRuleSetList.value.map((r) => r.templateId),
  );

  for (let i = 0, len = list.length; i < len; i++) {
    const item = list[i];
    const controlled = controlledSet.has(item.templateId);
    item.hasDeleteAuth = controlled ? canDeleteSet.has(item.templateId) : true;
    item.hasEditAuth = controlled ? canEditSet.has(item.templateId) : true;

    item.creatorName = item.creatorName || 'System';
    item.userLogin = item.userLogin || 'System';

    const key = formatLanguage(item.language);
    let group = langMap.get(key);
    if (!group) {
      group = { language: item.language, count: 0, tableDatas: [] };
      langMap.set(key, group);
    }
    group.count++;
    group.tableDatas.push(item);
  }
  dataList.value = Array.from(langMap.values());
  isEmpty.value = dataList.value.length > 0;
}

function handleSynchronization() {
  ElMessageBox.confirm(`是否确认同步规则集和规则`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      const res = await handleRuleSynchronization({
        params: {
          projectId: app.projectInfo.projectId,
          projectName: app.projectInfo.projectName,
        },
      });
      if (res.code === 200) {
        ElMessage.success('同步成功');
        getRuleSetList();
      }
    })
    .catch(() => {
      ElMessage.info('已取消');
    });
}
</script>

<style lang="less" scoped>
.rule-list-container {
  display: flex;
  flex-direction: column;
  height: 100%;

  .rule-list-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 16px;

    .el-form {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;

      .el-form-item {
        margin-left: 0;
        margin-right: 0;
      }
    }

    .btns {
      display: flex;
      gap: 16px;

      > * {
        margin-left: 0;
        margin-right: 0;
      }
    }
  }

  .cl-table {
    flex: 1;
    overflow: hidden;
  }

  .no-data {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
  }
}
</style>
