<template>
  <el-dialog
    v-model="showDialog"
    title="规则集权限配置"
    width="70%"
    custom-class="dialog-common ruleDialog"
    :close-on-click-modal="false"
    append-to-body
    @close="showDialog = false"
    center
  >
    <div class="ruleSet-permission">
      <div class="part">
        <div class="title">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          {{ $t('platformRelease.toBeSelectedList') }}
        </div>

        <el-form label-width="auto" :model="queryList">
          <el-form-item label="项目">
            <el-input
              v-model="app.projectInfo.projectName"
              :disabled="true"
              style="width: 300px"
            />
          </el-form-item>
          <el-form-item :label="$t('ruleConfigure.language')">
            <el-select
              v-model="queryList.language"
              clearable
              @change="getAllRules"
              style="width: 200px"
            >
              <el-option
                v-for="item in languageList"
                :key="item.value"
                :label="item.lg"
                :value="item.value"
              />
            </el-select>
          </el-form-item>

          <el-form-item :label="$t('daily.rule')">
            <el-input
              v-model="queryList.ruleName"
              placeholder="enter键回车检索"
              @keyup.enter="handleSearchRule"
              style="width: 200px"
            />
          </el-form-item>
        </el-form>

        <PlatformTable
          ref="ruleSetTableAllData"
          multiple
          has-border
          :table-data="ruleList"
          :columns="rulePermissionDialogColumns"
          :show-pagination="false"
          row-key="templateId"
          @select="selectionChange"
          @select-all="selectAll"
        />
      </div>

      <div class="part">
        <div class="title">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          {{ $t('platformRelease.selectedList') }}
        </div>

        <PlatformTable
          ref="ruleSetTableCheckedData"
          has-border
          :table-data="checkedRules"
          :columns="rulesCheckedColumns"
          :show-pagination="false"
          :has-release-auth="true"
          @delete-all="deleteAllCheckedRules"
          @handle-delete-checked-data="handleDeleteCheckedData"
        />
      </div>
    </div>

    <el-form
      ref="ruleSetPermissionForm"
      label-width="130px"
      :model="formInfo"
      :rules="formRuleList"
      class="ruleSet-form"
    >
      <el-form-item label="可删除规则集人员">
        <el-select v-model="formInfo.deleteRuleSetPerson" multiple>
          <el-option
            v-for="(user, index) in communityUsers"
            :key="index"
            :label="user.userName"
            :value="user.userId"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="可编辑规则集人员">
        <el-select v-model="formInfo.editRuleSetPerson" multiple filterable>
          <el-option
            v-for="(user, index) in communityUsers"
            :key="index"
            :label="user.userName"
            :value="user.userId"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="规则集集合名称" prop="ruleSetListName">
        <el-input
          v-model="formInfo.ruleSetListName"
          :placeholder="$t('feedBack.enter')"
          filterable
        />
      </el-form-item>
    </el-form>

    <div class="dialogBtns">
      <el-button type="primary" @click="confirm">{{
        $t('platformRelease.confirm')
      }}</el-button>
      <el-button class="cancel" @click="cancel">{{
        $t('platformRelease.cancel')
      }}</el-button>
    </div>
  </el-dialog>
</template>

<script setup>
/* ------------------------ 依赖 ------------------------ */
import { ref, reactive, computed, nextTick } from 'vue';
import { ElMessage } from 'element-plus';

import PlatformTable from '../../TransTableComponents/PlatformTable.vue';
import { rulePermissionDialogColumns } from './ruleConfig.ts';
import { languageList } from '@/majun/src/utils/common';
import { useAppStore } from '@/stores/app';
import {
  getCodeCheckRuleSetList,
  getCommunityManager,
  setOperateRulesetList,
} from '@/api/ruleSetAndInspection/api';

/* ------------------------ Emit / Props ------------------------ */
const emit = defineEmits(['refresh']);
const props = defineProps({
  projectList: { type: Array, default: () => [] },
});
const app = useAppStore();

/* ------------------------ 响应式数据 ------------------------ */
const showDialog = ref(false);
const ruleList = ref([]);
const allRuleList = ref([]);
const checkedRules = ref([]);

const queryList = reactive({
  projectName: '',
  language: '',
  ruleName: '',
});

const communityUsers = ref([]);
const formInfo = reactive({
  deleteRuleSetPerson: [],
  editRuleSetPerson: [],
  ruleSetListName: '',
});

const formRuleList = reactive({
  ruleSetListName: [
    { required: true, message: '请输入规则集名称', trigger: 'blur' },
  ],
});

const dialogType = ref(''); // add | update

const ruleSetPermissionForm = ref(); // el-form ref

/* ------------------------ 计算属性 ------------------------ */

const rulesCheckedColumns = computed(() => {
  const base = JSON.parse(JSON.stringify(rulePermissionDialogColumns));
  base.unshift({
    label: '',
    prop: 'operation',
    width: '55px',
    canDeleteAll: true,
    icons: [
      {
        label: 'platformRelease.delete',
        icon: 'Delete',
        fnName: 'handleDeleteCheckedData',
        type: 'icon',
      },
    ],
  });
  return base;
});

/* ------------------------ function 风格方法 ------------------------ */
function deleteAllCheckedRules() {
  checkedRules.value = [];
  ruleSetTableAllData.value?.handleClearSelection();
}

function handleDeleteCheckedData({ data }) {
  const idx = checkedRules.value.findIndex(
    (d) => d.templateId === data.templateId,
  );
  if (idx > -1) {
    checkedRules.value.splice(idx, 1);
    ruleSetTableAllData.value?.handleToggleRowSelection(data, false);
  }
}

function selectionChange(selection, row) {
  const idx = checkedRules.value.findIndex(
    (d) => d.templateId === row.templateId,
  );
  if (idx > -1) {
    checkedRules.value.splice(idx, 1);
  } else if (selection?.length) {
    checkedRules.value.push(row);
  }
}

function selectAll(rows) {
  if (!rows || !rows.length) {
    checkedRules.value = checkedRules.value.filter(
      (checked) =>
        !ruleList.value.some((d) => d.templateId === checked.templateId),
    );
  } else {
    const arr = [...checkedRules.value, ...rows].filter(
      (item, index, self) => item && self.indexOf(item) === index,
    );
    checkedRules.value = arr;
  }
}

function handleSearchRule() {
  const key = queryList.ruleName.trim();
  ruleList.value = allRuleList.value.filter((item) =>
    item.templateName.toLowerCase().includes(key.toLowerCase()),
  );
  nextTick(() => {
    checkedRules.value.forEach((d) =>
      ruleSetTableAllData.value?.handleToggleRowSelection(d, true),
    );
  });
}

async function getAllRules() {
  const { language } = queryList;
  const res = await getCodeCheckRuleSetList({
    data: {
      projectId: app.projectInfo.projectId,
      language,
    },
  });
  if (res.code === 200) {
    const data = (res.result || []).filter(
      (item) => item.isDefaultTemplate !== '1',
    );
    ruleList.value = data;
    allRuleList.value = data;
    nextTick(() => {
      checkedRules.value.forEach((d) =>
        ruleSetTableAllData.value?.handleToggleRowSelection(d, true),
      );
    });
  } else {
    ruleList.value = [];
    allRuleList.value = [];
    ElMessage.error(res.message);
  }
}

async function getCommunityUserFunc() {
  const res = await getCommunityManager({
    params: {
      projectId: app.projectInfo.projectId,
    },
  });
  if (res.code === 200) {
    communityUsers.value = res.result || [];
  } else {
    communityUsers.value = [];
    ElMessage.error(res.message);
  }
}

async function openDialog(data) {
  if (data) {
    Object.assign(formInfo, data);
    checkedRules.value = data.ruleSetList || [];
    queryList.projectName = app.projectInfo.projectName;
    queryList.language = '';
    queryList.ruleName = '';
    dialogType.value = 'update';
  } else {
    checkedRules.value = [];
    Object.assign(formInfo, {
      deleteRuleSetPerson: [],
      editRuleSetPerson: [],
      ruleSetListName: '',
    });
    queryList.projectName = app.projectInfo.projectName;
    queryList.language = '';
    queryList.ruleName = '';
    dialogType.value = 'add';
  }
  showDialog.value = true;
  getAllRules();
  getCommunityUserFunc();
}

function confirm() {
  ruleSetPermissionForm.value.validate(async (valid) => {
    if (!valid) return;
    const data = {
      ...formInfo,
      projectName: queryList.projectName,
      projectId: app.projectInfo.projectId,
      ruleSetList: checkedRules.value,
    };
    const type = dialogType.value === 'update' ? 'update' : 'save';
    const res = await setOperateRulesetList({
      data: { ...data },
      params: { optionType: type },
    });
    if (res.code === 200) {
      ElMessage.success(res.message);
      emit('refresh');
      showDialog.value = false;
    } else {
      ElMessage.error(res.message);
    }
  });
}

function cancel() {
  showDialog.value = false;
}

defineExpose({
  openDialog,
});

/* ------------------------ 模板 Ref ------------------------ */
const ruleSetTableAllData = ref();
const ruleSetTableCheckedData = ref();
</script>

<style lang="less" scoped>
.ruleSet-permission {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  .part {
    width: calc(50% - 8px);
    .title {
      font-size: 16px;
      font-weight: bold;
      color: #191a35;
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      gap: 6px;
      .icons {
        span {
          display: inline-block;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          &.blue {
            background-color: #4971ff;
          }
          &.black {
            background-color: #aab8ff;
            margin-left: -10px;
          }
        }
      }
    }
    &:first-child {
      padding-right: 16px;
      border-right: 2px dashed #d9e0ed;
    }
  }
  /* 穿透 PlatformTable 内部 el-table 高度 */
  :deep(.el-table) {
    height: 500px;
    .el-table__body-wrapper {
      height: calc(100% - 50px);
      overflow: auto;
    }
  }
  .el-form {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    :deep(.el-form-item) {
      margin-bottom: 16px;
    }
  }
}
.el-dialog {
  .el-dialog__body .dialogBtns {
    padding: 20px 0 30px;
    text-align: center;
  }
}
.ruleSet-form {
  width: calc(50% - 8px);
  margin-top: 30px;
}
</style>
