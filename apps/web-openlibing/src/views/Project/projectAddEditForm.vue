<template>
  <div class="form-container">
    <el-form
      :rules="formRules"
      ref="formRef"
      :model="formData"
      label-width="auto"
      label-position="top"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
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
          popper-class="dropDownPanel-project-form-unscoped"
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
      <el-form-item class="w-100" label-position="left">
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
        <el-radio-group
          v-model="formData.isHwProject"
          @change="handleChangeIsHwProject"
        >
          <el-radio value="1" size="large">是</el-radio>
          <el-radio value="0" size="large">否</el-radio>
        </el-radio-group>
      </el-form-item>
      <template v-if="formData.isHwProject === '1'">
        <el-form-item
          label="项目ID"
          required
          prop="hwProjectId"
        >
          <el-input
            v-model="formData.hwProjectId"
            placeholder="请输入华为云项目ID"
          ></el-input>
        </el-form-item>
        <el-form-item label="AK" :required="type === 'create'" prop="ak">
          <template #label>
            <span
              v-if="type === 'edit'"
              class="project-form-fake-require"
            >*</span>AK
          </template>
          <template v-if="type === 'edit' && !akInput">
            <el-button @click="akInput = true">修改AK</el-button>
          </template>
          <div v-else class="project-form-item-with-btn">
            <el-input
              v-disable-copy
              v-model="formData.ak"
              placeholder="请输入华为云项目AK"
              show-password
            ></el-input>
            <el-button
              v-if="type === 'edit' && !!editFormData.hwProjectEntity"
              @click="() => {
                formData.ak = '';
                akInput = false;
                formRef.clearValidate('ak');
              }"
            >
              取消修改
            </el-button>
          </div>
        </el-form-item>
        <el-form-item label="SK" :required="type === 'create'" prop="sk">
          <template #label>
            <span
              v-if="type === 'edit'"
              class="project-form-fake-require"
            >*</span>SK
          </template>
          <template v-if="type === 'edit' && !!editFormData.hwProjectEntity && !skInput">
            <el-button @click="skInput = true">修改SK</el-button>
          </template>
          <div v-else class="project-form-item-with-btn">
            <el-input
              v-disable-copy
              v-model="formData.sk"
              placeholder="请输入华为云项目SK"
              show-password
            ></el-input>
            <el-button
              v-if="type === 'edit' && !!editFormData.hwProjectEntity"
              @click="() => {
                formData.sk = '';
                skInput = false;
                formRef.clearValidate('sk');
              }"
            >
              取消修改
            </el-button>
          </div>
        </el-form-item>
        <el-form-item
          label="租户名称"
          required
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
          required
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
      </template>
      <el-form-item label-position="left">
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
        <el-form-item label-position="left">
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
        <el-form-item />
        <el-form-item
          class="w-100"
          label="对接Gitee"
          prop="isDockGitee"
          label-position="left"
        >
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
            :required="formData.isDockGitee === '1'"
          >
            <el-input
              v-model="formData.giteeLogin"
              placeholder="请输入Gitee公共账号用户名"
            ></el-input>
          </el-form-item>
          <el-form-item
            label="Gitee公共账号令牌"
            prop="giteeToken"
            :required="formData.isDockGitee === '1' && type !== 'edit'"
          >
            <template #label>
              <span
                class="project-form-fake-require"
                v-show="formData.isDockGitee === '1' && type === 'edit'"
              >*</span>Gitee公共账号令牌
            </template>
            <template v-if="type === 'edit' && !giteeInput">
              <el-button @click="giteeInput = true"
                >修改Gitee公共账号令牌</el-button
              >
            </template>
            <div v-else class="project-form-item-with-btn">
              <el-input
                v-disable-copy
                v-model="formData.giteeToken"
                placeholder="请输入Gitee公共账号令牌"
                show-password
              ></el-input>
              <el-button
                v-if="
                  type === 'edit'
                  && !!editFormData.projectCommonAccountInfoEntity?.giteeLogin
                "
                @click="() => {
                  formData.giteeToken = '';
                  giteeInput = false;
                  formRef.validateField('giteeToken').catch(() => {});
                }"
              >
                取消修改
              </el-button>
            </div>
          </el-form-item>
        </template>
        <el-form-item
          class="w-100"
          label="对接Gitcode"
          prop="isDockGitcode"
          label-position="left"
        >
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
            :required="formData.isDockGitcode === '1'"
          >
            <el-input
              v-model="formData.gitcodeLogin"
              placeholder="请输入Gitcode公共账号用户名"
            ></el-input>
          </el-form-item>
          <el-form-item
            label="Gitcode公共账号令牌"
            prop="gitcodeToken"
            :required="formData.isDockGitcode === '1' && type !== 'edit'"
          >
            <template #label>
              <span
                class="project-form-fake-require"
                v-show="formData.isDockGitcode === '1' && type === 'edit'"
              >*</span>Gitcode公共账号令牌
            </template>
            <template v-if="type === 'edit' && !gitCodeInput">
              <el-button @click="gitCodeInput = true"
                >修改GitCode公共账号令牌</el-button
              >
            </template>
            <div v-else class="project-form-item-with-btn">
              <el-input
                v-disable-copy
                v-model="formData.gitcodeToken"
                placeholder="请输入Gitcode公共账号令牌"
                show-password
              ></el-input>
              <el-button
                v-if="
                  type === 'edit'
                  && !!editFormData.projectCommonAccountInfoEntity?.gitcodeLogin
                "
                @click="() => {
                  formData.gitcodeToken = '';
                  gitCodeInput = false;
                  formRef.validateField('gitcodeToken').catch(() => {});
                }"
              >
                取消修改
              </el-button>
            </div>
          </el-form-item>
        </template>
        <el-form-item
          class="w-100"
          prop="isDockGithub"
          label-position="left"
        >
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
            @change="handleChangeDockGithub"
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
            :required="formData.isDockGithub === '1'"
          >
            <el-input
              v-model="formData.githubLogin"
              placeholder="请输入GitHub公共账号用户名"
            ></el-input>
          </el-form-item>
          <el-form-item
            label="GitHub公共账号令牌"
            prop="githubToken"
            :required="formData.isDockGithub === '1' && type !== 'edit'"
          >
            <template #label>
              <span
                class="project-form-fake-require"
                v-show="formData.isDockGithub === '1' && type === 'edit'"
              >*</span>GitHub公共账号令牌
            </template>
            <template v-if="type === 'edit' && !githubInput">
              <el-button @click="githubInput = true">
                修改GitHub公共账号令牌
              </el-button>
            </template>
            <div v-else class="project-form-item-with-btn">
              <el-input
                v-disable-copy
                v-model="formData.githubToken"
                placeholder="请输入GitHub公共账号令牌"
                show-password
              ></el-input>
              <el-button
                v-if="
                  type === 'edit'
                  && !!editFormData.projectCommonAccountInfoEntity?.githubLogin
                "
                @click="() => {
                  formData.githubToken = '';
                  githubInput = false;
                  formRef.validateField('githubToken').catch(() => {});
                }"
              >
                取消修改
              </el-button>
            </div>
          </el-form-item>
        </template>
      </template>
      <el-form-item class="w-100">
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
  ak: [
    { required: true, message: '请输入华为云项目AK', trigger: 'blur' },
    {
      validator: (_, val, cb) => (
        (
          type.value === 'edit'
          && formData.value.isHwProject === '1'
          && (!formData.value.ak && (akInput.value))
        ) ? cb(new Error('请输入华为云项目AK')) : cb()
      ),
      trigger: 'blur'
    },
  ],
  sk: [
    { required: true, message: '请输入华为云项目SK', trigger: 'blur' },
    {
      validator: (_, val, cb) => (
        (
          type.value === 'edit'
          && formData.value.isHwProject === '1'
          && (!formData.value.sk && skInput.value)
        ) ? cb(new Error('请输入华为云项目SK')) : cb()
      ),
      trigger: 'blur'
    },
  ],
  accountName: [
    { required: true, message: '请输入华为云租户名称', trigger: 'blur' },
  ],
  region: [{ required: true, message: '请选择项目区域', trigger: 'change' }],
  giteeLogin: [
    { required: true, message: '请输入Gitee公共账号用户名', trigger: 'blur' },
  ],
  giteeToken: [
    { required: true, message: '请输入Gitee公共账号令牌', trigger: 'blur' },
    {
      validator: (_, val, cb) => (
        (
          type.value === 'edit'
          && formData.value.isDockGitee === '1'
          && (!formData.value.giteeToken && giteeInput.value)
        ) ? cb(new Error('请输入Gitee公共账号令牌')) : cb()
      ),
      trigger: 'blur'
    },
  ],
  gitcodeLogin: [
    { required: true, message: '请输入GitCode公共账号用户名', trigger: 'blur' },
  ],
  gitcodeToken: [
    { required: true, message: '请输入GitCode公共账号令牌', trigger: 'blur' },
    {
      validator: (_, val, cb) => (
        (
          type.value === 'edit'
          && formData.value.isDockGitcode === '1'
          && (!formData.value.gitcodeToken && gitCodeInput.value)
        ) ? cb(new Error('请输入GitCode公共账号令牌')) : cb()
      ),
      trigger: 'blur'
    },
  ],
  giteeEnterpriseName: [
    { required: true, message: '请输入Gitee企业名称', trigger: 'blur' },
  ],
  giteeOrganizationName: [
    { required: true, message: '请输入Gitee组织名称', trigger: 'blur' },
  ],
  githubLogin: [
    { required: true, message: '请输入GitHub公共账号用户名', trigger: 'blur' },
  ],
  githubToken: [
    { required: true, message: '请输入GitHub公共账号令牌', trigger: 'blur' },
    {
      validator: (_, val, cb) => (
        (
          type.value === 'edit'
          && formData.value.isDockGithub === '1'
          && (!formData.value.githubToken && githubInput.value)
        ) ? cb(new Error('请输入GitHub公共账号令牌')) : cb()
      ),
      trigger: 'blur'
    },
  ],
});

function handleChangeIsHwProject(val) {
  formData.value.hwProjectId = '';
  formData.value.accountName = '';
  formData.value.userName = '';
  formData.value.region = '';
  formData.value.ak = '';
  formData.value.sk = '';
  if (type.value === 'edit') {
    const hwProject = editFormData.value.hwProjectEntity;
    if (val === '1') {
      if (!hwProject) {
        akInput.value = true;
        skInput.value = true;
      } else {
        formData.value.hwProjectId = hwProject.hwProjectId || '';
        formData.value.accountName = hwProject.accountName || '';
        formData.value.userName = hwProject.userName || '';
        formData.value.region = hwProject.region || '';
      }
    }
    if (val === '0') {
      akInput.value = false;
      skInput.value = false;
    }
  }
}

const handleChangeDockGitee = (val) => {
  formData.value.giteeType = '';
  formData.value.giteeOrganizationName = '';
  formData.value.giteeEnterpriseName = '';
  formData.value.giteeLogin = '';
  formData.value.giteeToken = '';
  if (type.value === 'edit') {
    const accountInfoObj = editFormData.value.projectCommonAccountInfoEntity;
    if (val === '1') {
      if (!accountInfoObj?.giteeLogin) {
        giteeInput.value = true;
      } else {
        formData.value.giteeType = editFormData.value.giteeType || '';
        formData.value.giteeOrganizationName
          = editFormData.value.giteeOrganizationName || '';
        formData.value.giteeEnterpriseName
          = editFormData.value.giteeEnterpriseName || '';
        formData.value.giteeLogin = accountInfoObj.giteeLogin;
      }
    }
    if (val === '0') {
      giteeInput.value = false;
    }
  }
};

const handleChangeDockGitcode = (val) => {
  formData.value.gitcodeOrganizationName = '';
  formData.value.gitcodeLogin = '';
  formData.value.gitcodeToken = '';
  if (type.value === 'edit') {
    const accountInfoObj = editFormData.value.projectCommonAccountInfoEntity;
    if (val === '1') {
      if (!accountInfoObj?.gitcodeLogin) {
        gitCodeInput.value = true;
      } else {
        formData.value.gitcodeOrganizationName
          = editFormData.value.gitcodeOrganizationName || '';
        formData.value.gitcodeLogin = accountInfoObj.gitcodeLogin;
      }
    }
    if (val === '0') {
      gitCodeInput.value = false;
    }
  }
};

const handleChangeDockGithub = (val) => {
  formData.value.githubOrganizationName = '';
  formData.value.githubLogin = '';
  formData.value.githubToken = '';
  if (type.value === 'edit') {
    const accountInfoObj = editFormData.value.projectCommonAccountInfoEntity;
    if (val === '1') {
      if (!accountInfoObj?.githubLogin) {
        githubInput.value = true;
      } else {
        formData.value.githubOrganizationName
          = editFormData.value.githubOrganizationName || '';
        formData.value.githubLogin = accountInfoObj.githubLogin;
      }
    }
    if (val === '0') {
      githubInput.value = false;
    }
  }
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
    const obj = {
      giteeLogin: formData.value.giteeLogin,
      giteeToken: formData.value.giteeToken,
      gitcodeLogin: formData.value.gitcodeLogin,
      gitcodeToken: formData.value.gitcodeToken,
      githubLogin: formData.value.githubLogin,
      githubToken: formData.value.githubToken,
    };
    if (Object.keys(obj).some(k => !!obj[k])) {
      data.projectCommonAccountInfoDTO = obj;
    } else {
      data.isHaveCommonAccount = '0';
    }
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
.dropDownPanel-project-form-unscoped {
  .el-cascader-menu {
    min-width: 341px;
  }

  .el-cascader-node {
    padding: 0;
    .el-cascader-node__label {
      padding-left: 20px;
    }
  }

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
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  .el-form-item {
    width: calc(33% - 4px);
    margin-right: 0;
    margin-bottom: 12px;
    padding: 0;
    align-items: center;

    .el-cascader {
      .el-input__suffix i.icon-arrow-down:before {
        content: '';
      }
    }

    &.el-form-item--label-left {
      margin-bottom: 0;
    }

    &.w-100 {
      width: 100%;
    }
  }
  .el-form-item__label {
    margin-bottom: 2px;
  }
}

.footer-btn {
  text-align: center;
  width: 100%;
}

.project-form-fake-require {
  margin-right: 4px;
  color: var(--el-color-danger);
}

.project-form-item-with-btn {
  width: 100%;
  display: flex;
  .el-input {
    flex: 1;
  }
  .el-button {
    margin-left: 4px;
  }
}
</style>
