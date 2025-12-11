<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { ref, reactive } from 'vue';
import { useAppStore } from '#/stores/app';
import { addCommunityUser, addRepoUser } from '#/api/api';
import { MEMBER_TYPE_OPTIONS } from '#/utils/common';

import type { FormRules } from 'element-plus';

const props = defineProps<{
  title: string,
  roles: Array<{role: string, roleName: string}>,
  type: 'project' | 'repo',
  repoId?: number,
}>();
const emit = defineEmits(['refresh']);

const appStore = useAppStore();
const formRef = ref();
const showDialog = ref(false);
const loading = ref(false);
let refreshFlag = false;

const userForm = reactive({
  user: [''],
  role: '',
  accountPlatform: 'email',
});
const canEdit = ref(true);
const saveFailed = ref(true);
const userResMap = ref(new Map<string, string>());

const rules: FormRules = {
  user: [
    { required: true, message: '请输入账号信息', trigger: 'blur' },
    {
      validator(_, value, cb) {
        if (!value) {
          return cb();
        }
        if (userForm.user.filter(v => v === value).length > 1) {
          return cb(new Error('存在重复的项，请检查'));
        }
        cb();
      },
      trigger: 'blur'
    },
  ],
  accountPlatform: [{ required: true, message: '请选择', trigger: 'change' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
};

function checkDuplicate(fromIdx: number) {
  userForm.user.forEach((v, i) => {
    if (v && i !== fromIdx) {
      formRef.value?.validateField(`user.${i}`).catch(() => {});
    }
  })
}

function getReqData() {
  const data = {
    userRole: userForm.role,
    userEmails: [] as string[],
    accountLogins: [] as string[],
    accountPlatform: userForm.accountPlatform,
  } as Record<string, unknown>
  if (data.accountPlatform === 'email') {
    data.userEmails = [...userForm.user];
  } else {
    data.accountLogins = [...userForm.user];
  }
  if (props.type === 'project') {
    data.projectId = appStore.projectInfo?.projectId;
  } else {
    data.repoId = props.repoId;
  }
  return data;
}

async function saveInfo() {
  if (!formRef.value) {
    return;
  }
  const isValid = await formRef.value.validate((valid: boolean) => valid);
  if (!isValid) {
    return;
  }

  loading.value = true;
  const reqFunc = props.type === 'project' ? addCommunityUser : addRepoUser;
  const res = await reqFunc({ data: getReqData() }, {
    enabledErrorMsg: false,
    disabledLoading: true,
  }).catch(err => err);
  loading.value = false;

  const hasErrData = Object.keys(res?.data?.error || {}).length > 0;
  if (!hasErrData && res?.code === 200) {
    // 全部成功
    ElMessage.success('添加成功');
    canEdit.value = false;
    refreshFlag = true;
    return;
  }
  if (!hasErrData && res?.code === 500) {
    // 全部失败，且可重新提交
    ElMessage.error(`添加失败: ${res?.msg || '未知错误'}`);
    return;
  }
  if (res?.data?.error) {
    // 存在失败，显示失败原因
    const keys = Object.keys(res.data.error);
    keys.forEach((key) => {
      userResMap.value.set(key, res.data.error[key]);
    });
    ElMessage.warning('存在添加失败的数据，请检查');
    canEdit.value = false;
    if (keys.length < userForm.user.length) {
      refreshFlag = true;
    }
  } else {
    // 兜底
    ElMessage.error(`添加失败: ${res?.msg || '未知错误'}`);
  }
}

function resetUsers() {
  const savedUsers = [];
  const savedInfo = {
    role: userForm.role,
    accountPlatform: userForm.accountPlatform,
  }
  if (saveFailed.value) {
    userForm.user.forEach(v => {
      if (userResMap.value.has(v)) {
        savedUsers.push(v);
      }
    })
  }
  if (!savedUsers.length) {
    savedUsers.push('');
  }
  formRef.value?.resetFields();
  userForm.user = savedUsers;
  userForm.role = savedInfo.role;
  userForm.accountPlatform = savedInfo.accountPlatform;
  userResMap.value.clear();
  saveFailed.value = true;
  canEdit.value = true;
}

function beforeDialogClose(done: () => void) {
  if (loading.value) {
    return;
  }
  formRef.value?.resetFields();
  userForm.user = [''];
  saveFailed.value = true;
  canEdit.value = true;
  if (refreshFlag) {
    emit('refresh');
  }
  done();
}

defineExpose({
  openDialog: () => {
    refreshFlag = false;
    showDialog.value = true;
  },
});
</script>

<template>
  <el-dialog
    class="batch-add-member-dialog-unscoped"
    v-model="showDialog"
    :title="props.title"
    width="680px"
    align-center
    destroy-on-close
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :before-close="beforeDialogClose"
  >
    <el-form
      :model="userForm"
      label-width="100px"
      :rules="rules"
      ref="formRef"
      :disabled="loading || !canEdit"
    >
      <div class="form-same-line">
        <el-form-item label="账号类型" prop="accountPlatform" :required="true">
          <el-select v-model="userForm.accountPlatform">
            <el-option
              v-for="item in MEMBER_TYPE_OPTIONS"
              :key="item.prop"
              :label="item.label"
              :value="item.prop"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="角色" prop="role" required>
          <el-select v-model="userForm.role" placeholder="请选择角色">
            <el-option
              v-for="item in roles"
              :key="item.role"
              :label="item.roleName"
              :value="item.role"
            ></el-option>
          </el-select>
        </el-form-item>
      </div>
      <el-form-item
        v-for="(v, i) in userForm.user"
        :key="i"
        :label="`账号${i + 1}`"
        :prop="`user.${i}`"
        required
        :rules="rules.user"
      >
        <el-input
          v-model.trim="userForm.user[i]"
          placeholder="请填写账号"
          :disabled="!canEdit"
          style="width: 70%"
          @blur="checkDuplicate(i)"
        />
        <div class="row-result" v-if="!canEdit">
          <template v-if="userResMap.has(v)">
            <span class="res-fail">添加失败，</span>
            <el-tooltip
              effect="dark"
              placement="top"
              :content="userResMap.get(v) || '未知错误'"
            >
              <span class="res-fail res-reason">原因</span>
            </el-tooltip>
          </template>
          <span v-else class="res-suc">添加成功</span>
        </div>
        <div class="row-result" v-else>
          <el-button
            v-show="userForm.user.length > 1"
            @click="() => {
              userForm.user.splice(i, 1);
              checkDuplicate(-1);
            }"
          >
            删除
          </el-button>
          <el-button
            v-show="i === userForm.user.length - 1 && userForm.user.length < 10"
            @click="userForm.user.push('')"
          >
            增加
          </el-button>
        </div>
      </el-form-item>
    </el-form>
    <div class="dialog-btn" v-if="canEdit">
      <el-button
        v-uem-record="{ operationModule: '添加项目成员' }"
        type="primary"
        @click="saveInfo"
        :loading="loading"
      >
        提交
      </el-button>
    </div>
    <div class="dialog-btn" v-else>
      <el-button
        type="primary"
        @click="resetUsers"
      >
        继续添加
      </el-button>
      <el-checkbox v-model="saveFailed">保留失败项</el-checkbox>
    </div>
  </el-dialog>
</template>

<style lang="less" scoped>
.form-same-line {
  display: flex;
  align-items: center;

  .el-form-item {
    width: 50%;
  }
}

.row-result {
  width: 30%;
  padding-left: 1em;

  .res-suc {
    color: var(--el-color-success);
  }
  .res-fail {
    color: var(--el-color-danger);
  }
  .res-reason {
    text-decoration: underline;
    cursor: pointer;
  }
}

.dialog-btn {
  padding-top: 24px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  .el-button {
    padding: 12px 20px;
    border-radius: 4px;
    font-size: 14px;
    &.cancel {
      margin-left: 12px;
      color: #000000;
    }
  }
  .el-checkbox {
    margin-left: 12px;
  }
}
</style>

<style lang="less">
.batch-add-member-dialog-unscoped {
  .el-dialog__header {
    height: 60px;
    padding: 16px 24px;
    border-bottom: 1px solid #dededf;
    .el-dialog__title {
      font-size: 16px;
      font-weight: bold;
      color: #191a36;
    }
  }
  .el-dialog__body {
    padding: 18px 20px;
    max-height: calc(100vh - 80px);
    overflow: auto;
  }
}
</style>
