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
        v-if="!committerData?.committerId"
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
            >
            </el-option>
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
  addCommitter,
  queryCommitterInfo,
  queryFieldCommitter,
  scheduleGitcodeFiled,
  scheduleGiteeFiled,
  updateCommitter,
} from '@/api/api';
import { ElMessage } from 'element-plus';
import { useAppStore } from '@/stores/app';

const emits = defineEmits(['close']);
const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  committerData: {
    type: Object,
  },
  departmentData: {
    type: Object,
  },
});

const app = useAppStore();
const { visible, committerData } = toRefs(props);
const dialogTitle = computed(() => {
  return committerData.value?.committerId ? '修改committer' : '新增committer';
});
const formData = ref({
  userName: '',
  userEmail: '',
  name: '',
  language: '',
  role: '普通committer',
  description: '',
  committerId: '',
  cmcId: '',
  userId: '',
  fieldIdList: [],
  userPlatform: '',
});
const rules = ref({
  userName: [
    { required: true, message: '请输入committer用户账户名', trigger: 'blur' },
  ],
  userEmail: [
    { required: true, message: '请输入committer用户标识', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入committer真实姓名', trigger: 'blur' },
  ],
  userPlatform: [
    {
      required: true,
      message: '需绑定三方平台才可新增为committer',
      trigger: 'blur',
    },
  ],
  language: [
    { required: true, message: '请输入committer工作语言', trigger: 'change' },
  ],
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
  const message = committerData.value?.committerId
    ? '修改committer信息成功'
    : '新增committer成功';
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
      `committer无${platForm}平台账号，无法分配${fieldNames}等sig组`,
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
  const api = committerData.value?.committerId ? updateCommitter : addCommitter;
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
  if (selfAccount.value) {
    result.status = false;
    result.message =
      '新增committer为当前登录用户，保存后权限变动，需重新登录后去sig组列表下发committer';
    return result;
  }
  // 获取gitee sig组
  const oldFieldList =
    committerData.value?.fieldInfoList?.map((item) => item.fieldId) || [];
  const selectFieldList = selectField.value?.map((item) => item.fieldId) || [];
  if (oldFieldList.length !== selectFieldList.length) {
    return result;
  }
  return {
    status: !oldFieldList.every((item) => selectFieldList.includes(item)),
    message: oldFieldList.every((item) => selectFieldList.includes(item))
      ? 'committer关联的sig组无变动'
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
    committerData.value?.fieldInfoList?.map((item) => item.fieldId) || [];
  const selectFieldList = selectField.value?.map((item) => item.fieldId) || [];
  const lastList = [...new Set([...oldFieldList, ...selectFieldList])];
  const api =
    props.departmentData.platform === 'gitee'
      ? scheduleGiteeFiled
      : scheduleGitcodeFiled;
  api(
    {
      data: {
        cmcId: props.departmentData.cmcId,
        fieldIdList: lastList,
      },
    },
    {
      disabledLoading: true,
    },
  );
  ElMessage.success(`触发下发成功，稍后可在sig组信息内查看下发结果`);
  closeDialog(true);
}

onMounted(async () => {
  await queryFieldList('');
  await nextTick(() => {
    formData.value = {
      ...formData.value,
      ...committerData.value,
      fieldIdList: committerData.value?.fieldInfoList?.map(
        (item) => item.fieldId,
      ),
      userPlatform: (committerData.value?.userPlatform || []).join(','),
    };
    userPlatform.value = committerData.value?.userPlatform || [];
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
