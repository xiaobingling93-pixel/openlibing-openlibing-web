<template>
  <el-dialog
    v-model="visible"
    :title="dialogTitle"
    :close-on-click-modal="false"
    width="600"
    @close="closeDialog(false)"
  >
    <div class="dialog-form">
      <ContactInformation
        v-if="!branchKeeperData?.branchKeeperId"
        :user-form="userForm"
        @getFormInfor="getFormInline"
      />
      <el-form
        ref="form"
        :model="formData"
        class="mt-10"
        label-width="140"
        :rules="rules"
      >
        <el-form-item label="账号名" prop="userName">
          <el-input v-model="formData.userName" disabled></el-input>
        </el-form-item>
        <el-form-item label="唯一标识" prop="userEmail">
          <el-input v-model="formData.userEmail" disabled></el-input>
        </el-form-item>
        <el-form-item label="已绑定三方平台" prop="userPlatform">
          <el-input v-model="formData.userPlatform" disabled></el-input>
        </el-form-item>
        <el-form-item label="真实姓名" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入真实姓名"
          ></el-input>
        </el-form-item>
        <el-form-item label="工作语言" prop="language">
          <el-input
            v-model="formData.language"
            placeholder="请输入工作语言"
          ></el-input>
        </el-form-item>
        <el-form-item
          v-if="departmentData.platform === 'gitee'"
          label="sig组"
          prop="fieldIdList"
        >
          <el-select
            size="default"
            v-model="formData.fieldIdList"
            multiple
            filterable
            placeholder="请选择sig组"
            no-data-text="暂无sig组数据"
            collapse-tags
            collapse-tags-tooltip
            :max-collapse-tags="2"
          >
            <el-option
              v-for="item in fieldList"
              :key="item.fieldId"
              :value="item.fieldId"
              :label="item.fieldName"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="remark">
          <el-input
            v-model="formData.description"
            placeholder="请输入描述内容"
          ></el-input>
        </el-form-item>
        <el-form-item v-if="departmentData.platform === 'gitcode'" label="提示">
          <span>若需维护成员sig组信息，请前往sig管理维护</span>
        </el-form-item>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="confirm">保存</el-button>
        <el-tooltip
          v-if="departmentData.platform === 'gitee'"
          :show-after="300"
          :content="getIssueStatus().message"
          trigger="hover"
        >
          <el-button
            :disabled="!getIssueStatus().status"
            type="primary"
            @click="saveAndIssued"
            >保存并下发</el-button
          >
        </el-tooltip>
        <el-button @click="closeDialog(false)">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, toRefs } from 'vue';
import ContactInformation from '@/components/ContactInformation.vue';
import {
  addBranchKeeperAxios,
  queryCommitterInfo,
  queryFieldCommitter,
  scheduleGiteeFiled,
  updateBranchKeeperAxios,
} from '@/api/api';
import { ElMessage } from 'element-plus';

const emits = defineEmits(['close']);
const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  branchKeeperData: {
    type: Object,
  },
  departmentData: {
    type: Object,
  },
});

const { visible, branchKeeperData } = toRefs(props);

const dialogTitle = computed(() => {
  return branchKeeperData.value?.branchKeeperId
    ? `修改branchKeeper`
    : `新增branchKeeper`;
});
const formData = ref({
  userName: '',
  userEmail: '',
  name: '',
  language: '',
  role: `普通branchKeeper`,
  description: '',
  branchKeeperId: '',
  cmcId: '',
  userId: '',
  fieldIdList: [],
  userPlatform: '',
});
const rules = ref({
  userName: [{ required: true, message: '请输入用户账号名', trigger: 'blur' }],
  userEmail: [{ required: true, message: '请输入用户标识', trigger: 'blur' }],
  name: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  userPlatform: [
    { required: true, message: '需绑定三方平台才可新增', trigger: 'blur' },
  ],
  language: [{ required: true, message: '请输入工作语言', trigger: 'change' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
});
const fieldList = ref([]);
const userForm = ref({
  userEmail: '',
  accountLogin: '',
  accountPlatform: 'email',
});
const form = ref();
const selectField = computed(() => {
  return fieldList.value?.filter((item) =>
    formData.value?.fieldIdList?.includes(item.fieldId),
  );
});
const userPlatform = ref([]);
const selfAccount = ref(false);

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
    formData.value.userName = data.userName;
    formData.value.userEmail = data.userEmail;
    formData.value.name = data.name;
    formData.value.userId = data.userId;
    formData.value.userPlatform = (data?.userPlatform || []).join(',');
    userPlatform.value = data?.userPlatform || [];
    selfAccount.value = data.flag;
  }
}

async function confirm() {
  await form.value.validate();
  const message = branchKeeperData.value?.branchKeeperId
    ? `修改branchKeeper信息成功`
    : `新增branchKeeper信息成功`;
  const result = await savaChange();
  if (!result) {
    return;
  }
  ElMessage.success(message);
  closeDialog(true);
}

async function savaChange() {
  const noPlatformField = validateFieldPlatForm();
  if (noPlatformField?.length > 0) {
    const platForm = noPlatformField[0].platform;
    const fieldNames = noPlatformField
      .map((item) => item.fieldName)
      .slice(0, 3)
      .join(',');
    ElMessage.warning(
      `branchKeeper无${platForm}平台账号，无法分配${fieldNames}等sig组`,
    );
    return false;
  }
  const param = {
    ...formData.value,
    cmcId: props.departmentData.cmcId,
    departmentId: props.departmentData.departmentId,
    departmentName: props.departmentData.departmentName,
    level: props.departmentData.level,
    userPlatform: userPlatform.value,
  };
  const api = branchKeeperData.value?.branchKeeperId
    ? updateBranchKeeperAxios
    : addBranchKeeperAxios;
  const res = await api({
    data: { ...param },
  });
  return res.code === 200;
}

function closeDialog(refresh) {
  emits('close', refresh);
}

function queryFieldList(value) {
  fieldList.value = [];
  const param = {
    cmcId: props.departmentData.cmcId,
    fieldName: value,
    platform: props.departmentData.platform,
  };
  queryFieldCommitter({
    params: { ...param },
  }).then((res) => {
    if (res.code === 200) {
      fieldList.value = res?.data?.list || [];
    }
  });
}

function validateFieldPlatForm() {
  return selectField.value?.filter(
    (field) => !userPlatform.value.includes(field.platform),
  );
}

function getIssueStatus() {
  const result = {
    status: true,
    message: '保存数据变动并同步至代码仓',
  };
  if (!userPlatform.value.includes('gitee')) {
    result.status = false;
    result.message = '目前下发仅支持gitee仓库';
    return result;
  }
  if (selfAccount.value) {
    result.status = false;
    result.message = `新增branchKeeper为当前登录用户，保存后权限变动，需重新登录后去sig组列表下发branchKeeper`;
    return result;
  }
  if (
    branchKeeperData.value &&
    branchKeeperData.value.role !== formData.value.role &&
    branchKeeperData.value?.branchKeeperId
  ) {
    result.status = false;
    result.message = `branchKeeper权限变更，需前往sig组列表下发branchKeeper`;
    return result;
  }
  // 获取gitee sig组
  const oldFieldList =
    branchKeeperData.value?.fieldInfoList
      ?.filter((item) => item.platform === 'gitee')
      ?.map((item) => item.fieldId) || [];
  const selectGiteeFieldList =
    selectField.value
      ?.filter((item) => item.platform === 'gitee')
      ?.map((item) => item.fieldId) || [];
  if (oldFieldList.length !== selectGiteeFieldList.length) {
    return result;
  }
  return {
    status: !oldFieldList.every((item) => selectGiteeFieldList.includes(item)),
    message: oldFieldList.every((item) => selectGiteeFieldList.includes(item))
      ? `branchKeeper关联的gitee sig组无变动`
      : '保存数据变动并同步至代码仓',
  };
}

async function saveAndIssued() {
  await form.value.validate();
  const result = await savaChange();
  if (!result) {
    return false;
  }
  const oldFieldList =
    branchKeeperData.value?.fieldInfoList
      ?.filter((item) => item.platform === 'gitee')
      ?.map((item) => item.fieldId) || [];
  const selectGiteeFieldList =
    selectField.value
      ?.filter((item) => item.platform === 'gitee')
      ?.map((item) => item.fieldId) || [];
  const lastList = [...new Set([...oldFieldList, ...selectGiteeFieldList])];
  scheduleGiteeFiled({
    data: {
      cmcId: props.departmentData.cmcId,
      fieldIdList: lastList,
    },
  });
  ElMessage.success(`触发下发成功，稍后可在sig组信息内查看下发结果`);
  closeDialog(true);
}

onMounted(async () => {
  await queryFieldList('');
  await nextTick(() => {
    formData.value = {
      ...formData.value,
      ...branchKeeperData.value,
      fieldIdList: branchKeeperData.value?.fieldInfoList?.map(
        (item) => item.fieldId,
      ),
      userPlatform: (branchKeeperData.value?.userPlatform || []).join(','),
    };
    userPlatform.value = branchKeeperData.value?.userPlatform || [];
  });
});
</script>

<style scoped lang="less">
.mt-10 {
  margin-top: 10px;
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
