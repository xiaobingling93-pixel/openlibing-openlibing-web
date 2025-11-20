<template>
  <div class="form-container">
    <el-form
      :rules="formRules"
      ref="formRef"
      :model="formData"
      label-width="auto"
      :before-close="resetFormData"
      class="project-form"
    >
      <el-form-item label="项目名称" required prop="projectName">
        <el-input
          v-model="formData.projectName"
          :disabled="type === 'edit'"
          placeholder="请输入项目名称"
        ></el-input>
      </el-form-item>
      <el-form-item
        v-if="type === 'create'"
        label="组织"
        required
        prop="productId"
      >
        <el-select
          v-model="formData.productId"
          placeholder="请选择组织"
          @change="changeProduct"
        >
          <el-option
            v-for="item in productOptions"
            :label="item.label"
            :value="item.value"
            :key="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item v-if="type === 'create'" label="项目" prop="projectId">
        <el-cascader
          v-model="formData.projectId"
          :options="projectOptions"
          :props="cascaderProps"
          :show-all-levels="false"
          popper-class="dropDownPanel"
          clearable
          style="width: 100%"
        />
      </el-form-item>
      <!-- <el-form-item label="是否接入漏洞试图">
        <el-radio-group v-model="formData.isCve">
          <el-radio value="1" size="large">是</el-radio>
          <el-radio value="0" size="large">否</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="是否接入发布平台">
        <el-radio-group v-model="formData.isRelease">
          <el-radio value="1" size="large">是</el-radio>
          <el-radio value="0" size="large">否</el-radio>
        </el-radio-group>
      </el-form-item> -->
      <el-form-item>
        <template #label>
          <div class="m-flex-center">
            对接华为云项目
            <el-tooltip
              class="box-item"
              effect="dark"
              content="用于接入构建和codecheck"
              placement="top"
            >
              <el-icon style="margin-left: 5px"><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
        </template>
        <el-radio-group v-model="formData.isHwProject">
          <el-radio value="1" size="large">是</el-radio>
          <el-radio value="0" size="large">否</el-radio>
        </el-radio-group>
      </el-form-item>
      <div v-if="formData.isHwProject === '1'" style="margin-bottom: 16px">
        <el-form-item
          label="项目ID"
          :required="type === 'create'"
          prop="hwProjectId"
        >
          <el-input
            v-model="formData.hwProjectId"
            placeholder="请输入华为云项目ID"
          ></el-input>
        </el-form-item>
        <el-form-item label="AK" :required="type === 'create'" prop="ak">
          <template v-if="type === 'edit' && !akInput">
            <el-button @click="akInput = true">修改AK</el-button>
          </template>
          <el-input
            v-else
            v-disable-copy
            v-model="formData.ak"
            placeholder="请输入华为云项目AK"
            show-password
          ></el-input>
        </el-form-item>
        <el-form-item label="SK" :required="type === 'create'" prop="sk">
          <template v-if="type === 'edit' && !skInput">
            <el-button @click="skInput = true">修改SK</el-button>
          </template>
          <el-input
            v-else
            v-disable-copy
            v-model="formData.sk"
            placeholder="请输入华为云项目SK"
            show-password
          ></el-input>
        </el-form-item>
        <el-form-item
          label="租户名称"
          :required="type === 'create'"
          prop="accountName"
        >
          <el-input
            v-model="formData.accountName"
            placeholder="请输入华为云租户名称"
          ></el-input>
        </el-form-item>
        <el-form-item label="IAM用户名" prop="userName">
          <el-input
            v-model="formData.userName"
            placeholder="请输入华为云IAM用户名"
          ></el-input>
        </el-form-item>
        <el-form-item
          label="项目区域"
          :required="type === 'create'"
          prop="region"
        >
          <el-select v-model="formData.region" placeholder="请选择项目区域">
            <el-option
              v-for="item in regionOptions"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </div>
      <el-form-item>
        <template #label>
          <div class="m-flex-center">
            对接代码托管平台
            <el-tooltip
              class="box-item"
              effect="dark"
              content="配置Gitcode/Gitee平台相关信息，用于同步成员、设置仓库配置、执行仓库检查等"
              placement="top"
            >
              <el-icon style="margin-left: 5px"><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
        </template>
        <el-radio-group v-model="formData.isHaveCommonAccount">
          <el-radio value="1" size="large">是</el-radio>
          <el-radio value="0" size="large">否</el-radio>
        </el-radio-group>
      </el-form-item>
      <template v-if="formData.isHaveCommonAccount === '1'">
        <el-form-item>
          <template #label>
            <div class="m-flex-center">
              同步项目成员
              <el-tooltip
                class="box-item"
                effect="dark"
                content="数据来源为Gitcode组织成员或Gitee企业/组织成员"
                placement="top"
              >
                <el-icon style="margin-left: 5px"><QuestionFilled /></el-icon>
              </el-tooltip>
            </div>
          </template>
          <el-radio-group v-model="formData.syncProjectUser">
            <el-radio value="1" size="large">是</el-radio>
            <el-radio value="0" size="large">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="对接Gitee" prop="isDockGitee">
          <el-radio-group
            v-model="formData.isDockGitee"
            @change="handleChangeDockGitee"
          >
            <el-radio value="1" size="large">是</el-radio>
            <el-radio value="0" size="large">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <template v-if="formData.isDockGitee === '1'">
          <el-form-item label="Gitee类型" prop="giteeType">
            <el-select
              v-model="formData.giteeType"
              placeholder="请选择Gitee类型"
              clearable
            >
              <el-option label="组织" value="0" />
              <el-option label="企业" value="1" />
            </el-select>
          </el-form-item>
          <el-form-item
            v-if="formData.giteeType === '0'"
            label="Gitee组织名称"
            required
            prop="giteeOrganizationName"
          >
            <el-input
              v-model="formData.giteeOrganizationName"
              placeholder="请输入Gitee组织名称"
            ></el-input>
          </el-form-item>
          <el-form-item
            v-else-if="formData.giteeType === '1'"
            label="Gitee企业名称"
            required
            prop="giteeEnterpriseName"
          >
            <el-input
              v-model="formData.giteeEnterpriseName"
              placeholder="请输入Gitee企业名称"
            ></el-input>
          </el-form-item>
          <el-form-item
            label="Gitee公共账号用户名"
            prop="giteeLogin"
            :required="!!formData.giteeToken && type !== 'edit'"
          >
            <el-input
              v-model="formData.giteeLogin"
              placeholder="请输入Gitee公共账号用户名"
              @change="(value) => clearValidate(value, 'giteeToken')"
            ></el-input>
          </el-form-item>
          <el-form-item
            label="Gitee公共账号令牌"
            prop="giteeToken"
            :required="!!formData.giteeLogin && type !== 'edit'"
          >
            <template v-if="type === 'edit' && !giteeInput">
              <el-button @click="giteeInput = true"
                >修改Gitee公共账号令牌</el-button
              >
            </template>
            <el-input
              v-else
              v-disable-copy
              v-model="formData.giteeToken"
              placeholder="请输入Gitee公共账号令牌"
              @change="(value) => clearValidate(value, 'giteeLogin')"
              show-password
            ></el-input>
          </el-form-item>
        </template>
        <el-form-item label="对接Gitcode" prop="isDockGitcode">
          <el-radio-group
            v-model="formData.isDockGitcode"
            @change="handleChangeDockGitcode"
          >
            <el-radio value="1" size="large">是</el-radio>
            <el-radio value="0" size="large">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <template v-if="formData.isDockGitcode === '1'">
          <el-form-item label="Gitcode组织名称" prop="gitcodeOrganizationName">
            <el-input
              v-model="formData.gitcodeOrganizationName"
              placeholder="请输入Gitcode组织名称"
            ></el-input>
          </el-form-item>
          <el-form-item
            label="Gitcode公共账号用户名"
            prop="gitcodeLogin"
            :required="!!formData.gitcodeToken && type !== 'edit'"
          >
            <el-input
              v-model="formData.gitcodeLogin"
              placeholder="请输入Gitcode公共账号用户名"
              @change="(value) => clearValidate(value, 'gitcodeToken')"
            ></el-input>
          </el-form-item>
          <el-form-item
            label="Gitcode公共账号令牌"
            prop="gitcodeToken"
            :required="!!formData.gitcodeLogin && type !== 'edit'"
          >
            <template v-if="type === 'edit' && !gitCodeInput">
              <el-button @click="gitCodeInput = true"
                >修改GitCode公共账号令牌</el-button
              >
            </template>
            <el-input
              v-else
              v-disable-copy
              v-model="formData.gitcodeToken"
              placeholder="请输入Gitcode公共账号令牌"
              @change="(value) => clearValidate(value, 'gitcodeLogin')"
              show-password
            ></el-input>
          </el-form-item>
        </template>
        <el-form-item prop="isDockGithub">
          <template #label>
            <div class="m-flex-center">
              对接GitHub
              <el-tooltip
                class="box-item"
                effect="dark"
                content="用于运营数据（仓库信息、分支、Issue、PR等内容）的获取"
                placement="top"
              >
                <el-icon style="margin-left: 5px"><QuestionFilled /></el-icon>
              </el-tooltip>
            </div>
          </template>
          <el-radio-group
            v-model="formData.isDockGithub"
            @change="() => {
              formData.githubOrganizationName = '';
              formData.githubLogin = '';
              formData.githubToken = '';
            }"
          >
            <el-radio value="1" size="large">是</el-radio>
            <el-radio value="0" size="large">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <template v-if="formData.isDockGithub === '1'">
          <el-form-item label="GitHub组织名称" prop="githubOrganizationName">
            <el-input
              v-model="formData.githubOrganizationName"
              placeholder="请输入GitHub组织名称"
            ></el-input>
          </el-form-item>
          <el-form-item
            label="GitHub公共账号用户名"
            prop="githubLogin"
            :required="!!formData.githubToken && type !== 'edit'"
          >
            <el-input
              v-model="formData.githubLogin"
              placeholder="请输入GitHub公共账号用户名"
              @change="(value) => clearValidate(value, 'githubToken')"
            ></el-input>
          </el-form-item>
          <el-form-item
            label="GitHub公共账号令牌"
            prop="githubToken"
            :required="!!formData.githubLogin && type !== 'edit'"
          >
            <template v-if="type === 'edit' && !githubInput">
              <el-button @click="githubInput = true">
                修改GitHub公共账号令牌
              </el-button>
            </template>
            <el-input
              v-else
              v-disable-copy
              v-model="formData.githubToken"
              placeholder="请输入GitHub公共账号令牌"
              @change="(value) => clearValidate(value, 'githubLogin')"
              show-password
            ></el-input>
          </el-form-item>
        </template>
      </template>
      <el-form-item>
        <div class="footer-btn">
          <el-button
            v-uem-record="{ operationModule: '编辑项目' }"
            type="primary"
            @click="submit"
            :loading="submitLoading"
            >确定</el-button
          >
          <el-button @click="cancle">取消</el-button>
        </div>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, toRefs } from 'vue';
import {
  getSpaceSelectApi,
  getRegion,
  addProject,
  updateProject,
} from '@/api/api';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';
import { useAppStore } from '@/stores/app';
import { QuestionFilled } from '@element-plus/icons-vue';

const router = useRouter();
const props = defineProps(['type', 'editFormData']);
const { type, editFormData } = toRefs(props);
const emits = defineEmits(['closeDialog']);
const formRef = ref(null);
const submitLoading = ref(false);
const projectInfo = useAppStore();

const formData = ref({
  projectName: '',
  productId: '',
  projectId: '',
  isCve: '0',
  isRelease: '0',
  isHwProject: '0',
  hwProjectId: '',
  ak: '',
  sk: '',
  accountName: '',
  userName: '',
  region: '',
  isHaveCommonAccount: '0', // 是否对接代码托管平台
  syncProjectUser: '0', // 是否同步项目成员
  isDockGitee: '0', // 是否对接Gitee
  giteeType: '', // Gitee类型
  giteeOrganizationName: '', // Gitee组织名称
  giteeEnterpriseName: '', // Gitee企业名称
  giteeLogin: '',
  giteeToken: '',
  isDockGitcode: '0', // 是否对接Gitcode
  gitcodeOrganizationName: '', // Gitcode组织名称
  gitcodeLogin: '',
  gitcodeToken: '',
  isDockGithub: '0',
  githubOrganizationName: '',
  githubLogin: '',
  githubToken: '',
});

const formRules = ref({
  projectName: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  productId: [{ required: true, message: '请选择组织', trigger: 'change' }],
  hwProjectId: [
    { required: true, message: '请输入华为云项目ID', trigger: 'blur' },
  ],
  ak: [{ required: true, message: '请输入华为云项目AK', trigger: 'blur' }],
  sk: [{ required: true, message: '请输入华为云项目SK', trigger: 'blur' }],
  accountName: [
    { required: true, message: '请输入华为云租户名称', trigger: 'blur' },
  ],
  region: [{ required: true, message: '请选择项目区域', trigger: 'select' }],
  giteeLogin: [
    { required: true, message: '请输入Gitee公共账号Login', trigger: 'blur' },
  ],
  giteeToken: [
    { required: true, message: '请输入Gitee公共账号令牌', trigger: 'blur' },
  ],
  gitcodeLogin: [
    { required: true, message: '请输入GitCode公共账号Login', trigger: 'blur' },
  ],
  gitcodeToken: [
    { required: true, message: '请输入GitCode公共账号令牌', trigger: 'blur' },
  ],
  giteeEnterpriseName: [
    { required: true, message: '请输入Gitee企业名称', trigger: 'blur' },
  ],
  giteeOrganizationName: [
    { required: true, message: '请输入Gitee组织名称', trigger: 'blur' },
  ],
  gitcodeOrganizationName: [
    { required: true, message: '请输入Gitcode组织名称', trigger: 'blur' },
  ],
  githubOrganizationName: [
    { required: true, message: '请输入GitHub组织名称', trigger: 'blur' },
  ],
  githubLogin: [
    { required: true, message: '请输入GitHub公共账号Login', trigger: 'blur' },
  ],
  githubToken: [
    { required: true, message: '请输入GitHub公共账号令牌', trigger: 'blur' },
  ],
});

const handleChangeDockGitee = (val) => {
  formData.value.giteeType = '';
  formData.value.giteeOrganizationName = '';
  formData.value.giteeEnterpriseName = '';
  formData.value.giteeLogin = '';
  formData.value.giteeToken = '';
};

const handleChangeDockGitcode = (val) => {
  formData.value.gitcodeOrganizationName = '';
  formData.value.gitcodeLogin = '';
  formData.value.gitcodeToken = '';
};

const akInput = ref(false);
const skInput = ref(false);
const giteeInput = ref(false);
const gitCodeInput = ref(false);
const githubInput = ref(false);

const regionOptions = ref([]);

const getRegionData = () => {
  getRegion().then((res) => {
    if (res.code === 200) {
      regionOptions.value = res.data;
    }
  });
};

const spaceSelectData = ref([]);

const getSpaceSelect = async () => {
  const { data } = await getSpaceSelectApi();

  spaceSelectData.value = data;
};

const productOptions = computed(() => {
  let tempData = [];
  spaceSelectData.value.forEach((item) => {
    tempData.push({
      label: item.productName,
      value: item.productId,
      ...item,
    });
  });
  return tempData;
});

const projectOptions = computed(() => {
  let tempData = [];
  spaceSelectData.value.forEach((item) => {
    if (item.productId === formData.value.productId) {
      tempData = item.projectInfos;
    }
  });
  return tempData;
});

const cascaderProps = {
  label: 'projectName',
  value: 'projectId',
  checkStrictly: true, // 父子节点不互相关联
};

const changeProduct = () => {
  formData.value.projectId = '';
};

const resetFormData = () => {
  if (formRef.value) {
    formRef.value.resetFields();
  }
};

const clearValidate = (value, type) => {
  if (!value) {
    formRef.value.clearValidate(type);
  }
};

// 新建项目
const addProjectSubmit = () => {
  submitLoading.value = true;
  let data = {
    projectName: formData.value.projectName,
    productId: formData.value.productId,
    isCve: formData.value.isCve,
    isRelease: formData.value.isRelease,
    isHwProject: formData.value.isHwProject,
    isHaveCommonAccount: formData.value.isHaveCommonAccount,
    syncProjectUser: formData.value.syncProjectUser,
    giteeType: formData.value.giteeType,
    giteeOrganizationName: formData.value.giteeOrganizationName,
    giteeEnterpriseName: formData.value.giteeEnterpriseName,
    gitcodeOrganizationName: formData.value.gitcodeOrganizationName,
    githubOrganizationName: formData.value.githubOrganizationName,
  };
  if (formData.value.projectId) {
    data.parentId =
      formData.value.projectId[formData.value.projectId.length - 1];
  }

  if (formData.value.isHwProject === '1') {
    data.hwProjectDTO = {
      hwProjectId: formData.value.hwProjectId,
      ak: formData.value.ak,
      sk: formData.value.sk,
      accountName: formData.value.accountName,
      userName: formData.value.userName,
      region: formData.value.region,
    };
  }

  if (formData.value.isHaveCommonAccount === '1') {
    data.projectCommonAccountInfoDTO = {
      giteeLogin: formData.value.giteeLogin,
      giteeToken: formData.value.giteeToken,
      gitcodeLogin: formData.value.gitcodeLogin,
      gitcodeToken: formData.value.gitcodeToken,
      githubLogin: formData.value.githubLogin,
      githubToken: formData.value.githubToken,
    };
  }

  addProject({
    data,
  })
    .then(() => {
      ElMessage({
        type: 'success',
        message: '添加成功',
      });
      projectInfo.setAddProjectStatus(true);
      router.push({ name: 'project' });
    })
    .finally(() => {
      resetFormData();
      emits('closeDialog', true);
      submitLoading.value = false;
    });
};

// 更新项目
const updateProjectSubmit = () => {
  submitLoading.value = true;

  let data = {
    projectId: formData.value.projectId,
    isCve: formData.value.isCve,
    isRelease: formData.value.isRelease,
    isHwProject: formData.value.isHwProject,
    isHaveCommonAccount: formData.value.isHaveCommonAccount,
    syncProjectUser: formData.value.syncProjectUser,
    giteeType: formData.value.giteeType,
    giteeOrganizationName: formData.value.giteeOrganizationName,
    giteeEnterpriseName: formData.value.giteeEnterpriseName,
    gitcodeOrganizationName: formData.value.gitcodeOrganizationName,
    githubOrganizationName: formData.value.githubOrganizationName,
  };

  if (formData.value.isHwProject === '1') {
    data.hwProjectDTO = {
      hwProjectId: formData.value.hwProjectId,
      ak: formData.value.ak,
      sk: formData.value.sk,
      accountName: formData.value.accountName,
      userName: formData.value.userName,
      region: formData.value.region,
    };
  }
  if (formData.value.isHaveCommonAccount === '1') {
    data.projectCommonAccountInfoDTO = {
      giteeLogin: formData.value.giteeLogin,
      giteeToken: formData.value.giteeToken,
      gitcodeLogin: formData.value.gitcodeLogin,
      gitcodeToken: formData.value.gitcodeToken,
      githubLogin: formData.value.githubLogin,
      githubToken: formData.value.githubToken,
    };
  }
  updateProject({
    data,
  })
    .then(() => {
      emits('closeDialog', true);
      ElMessage({
        type: 'success',
        message: '修改成功',
      });
    })
    .catch(() => {
      emits('closeDialog');
    })
    .finally(() => {
      resetFormData();
      submitLoading.value = false;
    });
};

const submit = () => {
  if (!formRef.value) {
    return;
  }
  formRef.value.validate((valid) => {
    if (valid) {
      if (type.value === 'create') {
        addProjectSubmit();
      } else {
        updateProjectSubmit();
      }
    }
  });
};

const cancle = () => {
  resetFormData();
  emits('closeDialog');
};

onMounted(() => {
  getSpaceSelect();
  getRegionData();
  if (type.value === 'edit') {
    formData.value = {
      ...formData.value,
      ...editFormData.value,
      ...editFormData.value?.hwProjectEntity,
      ...editFormData.value?.projectCommonAccountInfoEntity,
    };
    formData.value.isDockGitee =
      !!formData.value.giteeType || !!formData.value.giteeLogin ? '1' : '0';
    formData.value.isDockGitcode =
      !!formData.value.gitcodeOrganizationName || !!formData.value.gitcodeLogin
        ? '1'
        : '0';
    formData.value.isDockGithub =
      !!formData.value.githubOrganizationName || !!formData.value.githubLogin
        ? '1'
        : '0';
  }
});
</script>

<style lang="less">
.dropDownPanel {
  .el-cascader-panel .el-cascader-menu .el-radio {
    position: absolute;
    width: 100%;
    opacity: 0;

    .el-radio__input {
      opacity: 0;
    }

    .el-radio__input.is-checked {
      opacity: 0;
    }
  }
}
</style>

<style lang="less" scoped>
.m-flex-center {
  display: flex;
  align-items: center;
}

:deep(.project-form) {
  .el-form-item {
    align-items: center;
    margin-bottom: 15px;
    padding: 0 20px;
  }
}

.footer-btn {
  text-align: center;
  width: 100%;
}
</style>
