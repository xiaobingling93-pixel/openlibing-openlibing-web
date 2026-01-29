<template>
  <div class="review-item-container">
    <div class="query-list">
      <div class="btns">
        <el-button
          type="primary"
          @click="openDialog('add')"
          v-uem-record="{ operationModule: '新建中心仓' }"
        >
          新建
        </el-button>
        <el-button
          type="primary"
          @click="confirmDelete()"
          v-uem-record="{ operationModule: '批量删除中心仓' }"
        >
          批量删除
        </el-button>
      </div>
    </div>
    <div class="table-list">
      <el-table
        :data="tableList"
        stripe
        class="table-common"
        @selection-change="selectionChange"
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column type="selection" />
        <el-table-column type="index" label="序号" width="80" />
        <el-table-column label="仓库名称" prop="repoName" />
        <el-table-column
          label="仓库地址"
          prop="repoUrl"
          show-overflow-tooltip
        />
        <el-table-column label="仓库类型" width="140">
          <template #default="{ row }">
            {{ repoTypeMap[row.repoType] }}
          </template>
        </el-table-column>
        <el-table-column label="仓库用户名" prop="userName" width="180" />
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-tooltip effect="dark" content="编辑中心仓" placement="top">
              <el-button
                class="btn-icon"
                @click="openDialog('edit', row)"
                v-uem-record="{ operationModule: '编辑中心仓' }"
                text
                :icon="EditPen"
              />
            </el-tooltip>
            <el-tooltip effect="dark" content="删除中心仓" placement="top">
              <el-button
                class="btn-icon"
                @click="confirmDelete(row)"
                v-uem-record="{ operationModule: '删除中心仓' }"
                text
                :icon="Delete"
              />
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-dialog
      v-if="dialogInfo.visible"
      :title="dialogInfo.title"
      v-model="dialogInfo.visible"
      destroy-on-close
      :append-to-body="false"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        :model="formInfo"
        label-width="100px"
        :rules="rules"
        ref="formInfoRef"
      >
        <el-form-item label="仓库类型" prop="repoType">
          <el-select v-model="formInfo.repoType">
            <el-option :value="1" label="PYPI仓库" />
            <el-option :value="2" label="RUN仓库" />
          </el-select>
        </el-form-item>
        <el-form-item label="仓库名称" prop="repoName">
          <el-input v-model="formInfo.repoName" placeholder="请输入仓库名称" />
        </el-form-item>
        <el-form-item label="仓库地址" prop="repoUrl">
          <el-input v-model="formInfo.repoUrl" placeholder="请输入仓库地址" />
        </el-form-item>
        <el-form-item label="仓库用户名" prop="userName">
          <el-input
            v-model="formInfo.userName"
            placeholder="请输入仓库用户名"
          />
        </el-form-item>
        <el-form-item
          label="仓库密码"
          prop="password"
          :required="getPasswordRequired()"
        >
          <el-button v-if="!showPassword" @click="showPassword = true">
            修改密码
          </el-button>
          <el-input
            v-else
            v-disable-copy
            v-model="formInfo.password"
            show-password
            placeholder="请输入密码"
          />
        </el-form-item>
      </el-form>
      <div class="dialog-btns" style="text-align: center">
        <el-button
          type="primary"
          v-uem-record="{ operationModule: '新建/修改中心仓' }"
          @click="saveInfo"
        >
          确定
        </el-button>
        <el-button @click="dialogInfo.visible = false">取消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';

import {
  addCentralRepoInfo,
  deleteCentralRepoInfo,
  queryCentralRepoInfoList, updateCentralRepoInfo,
} from '@/api/PlatformRelease/api.js';
import Empty from "@/components/Empty.vue";
import { useAppStore } from "@/stores/app.js";
import { Delete, EditPen } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

const repoTypeMap = {
  1: 'PYPI仓库',
  2: 'RUN仓库',
};

const app = useAppStore();

const tableList = ref([]);
const selections = ref([]);
const dialogInfo = ref({
  type: 'add',
  title: '新增中心仓',
  visible: false,
  rowData: {},
});

const showPassword = ref(false);
const formInfoRef = ref();
const formInfo = ref({
  repoName: '',
  repoType: '',
  repoUrl: '',
  userName: '',
  password: '',
});
const rules = ref({
  repoName: [{ required: true, message: '请输入仓库名称', trigger: 'blur' }],
  repoType: [{ required: true, message: '请选择仓库类型', trigger: 'change' }],
  repoUrl: [{ required: true, message: '请输入仓库地址', trigger: 'blur' }],
  userName: [
    { required: true, message: '请输入登录仓库用户名', trigger: 'blur' },
  ],
  password: [
    {
      validator: validatePassword,
    },
  ],
});

function validatePassword(rule, value, callback) {
  if (dialogInfo.value.type === 'add' && !value) {
    callback(new Error('请输入用户名密码'));
  } else if (
    dialogInfo.value.type === 'edit' &&
    !value &&
    formInfo.value.userName !== dialogInfo.value.rowData.userName
  ) {
    callback(new Error('请输入用户名密码'));
  } else {
    callback();
  }
}

function getPasswordRequired() {
  if (dialogInfo.value.type === 'add') {
    return true;
  }
  return (
    dialogInfo.value.type === 'edit' &&
    formInfo.value.userName !== dialogInfo.value.rowData.userName
  );
}

function openDialog(type, row) {
  resetForm();
  if (type === 'add') {
    showPassword.value = true;
    dialogInfo.value.rowData = {};
    dialogInfo.value.title = '新增中心仓';
  } else {
    showPassword.value = false;
    dialogInfo.value.rowData = { ...row };
    formInfo.value = { ...row };
    dialogInfo.value.title = '修改中心仓';
  }
  dialogInfo.value.type = type;
  dialogInfo.value.visible = true;
}

function resetForm() {
  Object.keys(formInfo.value).forEach((key) => {
    formInfo.value[key] = '';
  });
}

function confirmDelete(row) {
  let deleteIdList = [];
  if (row?.id) {
    deleteIdList.push(row.id);
  } else {
    deleteIdList = selections.value.map((item) => item.id);
  }
  deleteCentralRepoInfo({
    params: {
      projectId: app.projectInfo.projectId,
    },
    data: [...deleteIdList],
  }).then((res) => {
    if (res.code === 200) {
      ElMessage({
        type: 'success',
        message: '删除成功',
        duration: 500,
        onClose() {
          queryCentralRepos();
        },
      });
    }
  });
}

function selectionChange(selected) {
  selections.value = selected;
}

async function saveInfo() {
  await formInfoRef.value.validate();
  const api =
    dialogInfo.value.type === 'add'
      ? addCentralRepoInfo
      : updateCentralRepoInfo;
  api({
    data: { ...formInfo.value },
    params: {
      projectId: app.projectInfo.projectId,
    },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage({
        type: 'success',
        message: dialogInfo.value.type === 'add' ? '新增成功' : '修改成功',
        duration: 500,
        onClose() {
          dialogInfo.value.visible = false;
          queryCentralRepos();
        },
      });
    }
  });
}

function queryCentralRepos() {
  tableList.value = [];
  queryCentralRepoInfoList({
    params: {
      projectId: app.projectInfo.projectId,
    },
  }).then((res) => {
    if (res.code === 200) {
      tableList.value = res.data || [];
    }
  });
}

onMounted(() => {
  queryCentralRepos();
});
</script>

<style scoped lang="less">
.review-item-container {
  .query-list {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin-bottom: 12px;
    .query-item {
      display: flex;
      align-items: center;
      width: 400px;
      text-align: right;
    }
    .btns {
      margin-right: 12px;
      .el-button {
        width: 88px;
      }
    }
  }
  .table-list {
    .btn-icon {
      padding: 8px 0;
    }
  }
}
</style>
