<template>
  <div class="maintainer-list">
    <div class="tabs-button">
      <el-button
        v-if="canHandle('cmc:edit') && departmentData?.cmcId && editPermission"
        v-uem-record="{ operationModule: '新增Maintainer' }"
        type="primary"
        @click="addMaintainerDialog"
        >新增Maintainer</el-button
      >
    </div>
    <el-table
      :data="maintainerList"
      class="list"
      :header-cell-style="{ background: '#eff3f8', height: '48px' }"
      :row-style="{ height: '48px', borderColor: '#DFE1E6' }"
    >
      <template #empty>
        <Empty />
      </template>
      <el-table-column prop="userName" label="用户名" />
      <el-table-column prop="name" label="姓名" />
      <el-table-column prop="userEmail" label="邮箱" />
      <el-table-column prop="operator" label="任命人" />
      <el-table-column prop="operationTime" label="任命时间" />
      <el-table-column label="操作" width="80" v-if="editPermission">
        <template #default="scope">
          <el-tooltip
            :hide-after="0"
            effect="dark"
            content="删除Maintainer"
            placement="top"
          >
            <el-button
              v-uem-record="{ operationModule: '删除Maintainer' }"
              size="small"
              @click="deleteMaintainers(scope.row)"
              :icon="Delete"
              link
            />
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination" v-if="pageInfo.total > 0">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pageInfo.pageNum"
        :page-size="pageInfo.pageSize"
        :total="pageInfo.total"
        background
        layout="total, sizes, prev, pager, next, jumper"
      >
      </el-pagination>
    </div>
    <el-dialog
      v-if="addDialog.visible"
      v-model="addDialog.visible"
      title="新增Maintainer"
      :close-on-click-modal="false"
      width="600"
      @close="addDialog.visible = false"
    >
      <div class="dialog-form">
        <ContactInformation
          :user-form="userForm"
          @getFormInfor="getFormInline"
        />
        <el-form
          ref="form"
          :model="addDialog"
          class="mt-10"
          label-width="140"
          :rules="rules"
        >
          <el-form-item label="账号名" prop="userName">
            <el-input v-model="addDialog.userName" disabled></el-input>
          </el-form-item>
          <el-form-item label="唯一标识" prop="userEmail">
            <el-input v-model="addDialog.userEmail" disabled></el-input>
          </el-form-item>
          <el-form-item label="真实姓名" prop="name">
            <el-input
              v-model="addDialog.name"
              placeholder="请输入真实姓名"
            ></el-input>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="confirm">保存</el-button>
          <el-button @click="addDialog.visible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import Empty from '@/components/Empty.vue';
import { reactive, ref, toRefs, watch } from 'vue';
import ContactInformation from '@/components/ContactInformation.vue';
import {
  addMaintainer,
  deleteMaintainer,
  queryCommitterInfo,
  queryMaintainer,
} from '@/api/api';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Delete } from '@element-plus/icons-vue';

const props = defineProps({
  departmentData: {
    type: Object,
  },
  editPermission: {
    type: Boolean,
    default: false,
  },
});
const { departmentData } = toRefs(props);
const maintainerList = ref([]);
const pageInfo = reactive({
  pageSize: 10,
  pageNum: 1,
  total: 0,
});
const userForm = ref({
  userEmail: '',
  accountLogin: '',
  accountPlatform: 'email',
});
const addDialog = reactive({
  visible: false,
  userName: '',
  userEmail: '',
  name: '',
  userId: '',
});
const form = ref();
const rules = ref({
  userName: [
    { required: true, message: '请输入Maintainer用户账户名', trigger: 'blur' },
  ],
  userEmail: [
    { required: true, message: '请输入Maintainer用户标识', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入Maintainer真实姓名', trigger: 'blur' },
  ],
});

watch(
  departmentData,
  (newValue) => {
    if (newValue?.cmcId) {
      queryMaintainerList();
    } else {
      maintainerList.value = [];
      pageInfo.total = 0;
    }
  },
  { immediate: true, deep: true },
);

function handleSizeChange(val) {
  pageInfo.pageSize = val;
  pageInfo.pageNum = 1;
  queryMaintainerList();
}

function handleCurrentChange(val) {
  pageInfo.pageNum = val;
  queryMaintainerList();
}

function queryMaintainerList() {
  queryMaintainer({
    params: {
      cmcId: props.departmentData.cmcId,
      pageSize: pageInfo.pageSize,
      pageNum: pageInfo.pageNum,
    },
  }).then((res) => {
    if (res.code === 200) {
      maintainerList.value = res?.data?.list || [];
      pageInfo.total = res?.data?.total || 0;
    } else {
      maintainerList.value = [];
      pageInfo.total = 0;
    }
  });
}

function addMaintainerDialog() {
  addDialog.visible = true;
}

async function confirm() {
  await form.value.validate();
  const param = {
    ...addDialog,
    departmentId: props.departmentData.departmentId,
    cmcId: props.departmentData.cmcId,
    level: props.departmentData.level,
  };
  addMaintainer({
    data: { ...param },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage.success('新增maintainer成功');
      addDialog.visible = false;
      queryMaintainerList();
    }
  });
}

function getFormInline(value) {
  userForm.value = value;
  getUsersAll();
}
async function getUsersAll() {
  const { userEmail, accountLogin, accountPlatform } = userForm.value;
  const { code, data } = await queryCommitterInfo({
    data: {
      userEmail,
      accountLogin,
      accountPlatform,
    },
  });
  if (code === 200) {
    addDialog.userName = data.userName;
    addDialog.userEmail = data.userEmail;
    addDialog.name = data.name;
    addDialog.userId = data.userId;
  }
}

function deleteMaintainers(row) {
  ElMessageBox.alert(`确定删除Maintainer ${row.userName}`, '通知', {
    cancelButtonText: '取消',
    confirmButtonText: '确认',
    callback: (action) => {
      if (action === 'confirm') {
        doDelete(row);
      }
    },
  });
}

function doDelete(row) {
  deleteMaintainer({
    params: {
      maintainerId: row.maintainerId,
    },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage.success('删除maintainer成功');
      queryMaintainerList();
    } else {
      ElMessage.success('删除maintainer失败');
    }
  });
}
</script>

<style scoped lang="less">
.mt-10 {
  margin-top: 10px;
}
.maintainer-list {
  margin-top: 10px;
  .tabs-button {
    margin-bottom: 10px;
  }
  .pagination {
    margin-top: 10px;
    display: flex;
  }
}
.dialog-form {
  padding: 0 20px;
  :deep(.contact-container) {
    .input {
      &.el-form-item {
        margin-bottom: 0;
      }
    }
  }
}
.dialog-footer {
  text-align: center;
}
</style>
