<template>
  <div class="form-container">
    <el-form
      :rules="formRules"
      ref="formRef"
      :model="formData"
      label-width="160"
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
      <el-form-item v-if="type === 'create'" label="产品线" required prop="productlineId">
        <el-select
          v-model="formData.productlineId"
          placeholder="请选择产品线"
          @change="changeProductline"
        >
          <el-option v-for="item in productLineOptions" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item v-if="type === 'create'" label="产品" required prop="productId">
        <el-select v-model="formData.productId" placeholder="请选择产品" @change="changeProduct">
          <el-option v-for="item in productOptions" :label="item.label" :value="item.value" />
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
            是否对接华为云项目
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
        <el-form-item label="项目ID" :required="type === 'create'" prop="hwProjectId">
          <el-input v-model="formData.hwProjectId" placeholder="请输入华为云项目ID"></el-input>
        </el-form-item>
        <el-form-item label="AK" :required="type === 'create'" prop="ak">
          <template v-if="type === 'edit' && !akInput ">
            <el-button @click="akInput = true">修改AK</el-button>
          </template>
          <el-input v-else v-model="formData.ak" placeholder="请输入华为云项目AK" show-password></el-input>
        </el-form-item>
        <el-form-item label="SK" :required="type === 'create'" prop="sk">
          <template v-if="type === 'edit' && !skInput ">
            <el-button @click="skInput = true">修改SK</el-button>
          </template>
          <el-input v-else v-model="formData.sk" placeholder="请输入华为云项目SK" show-password></el-input>
        </el-form-item>
        <el-form-item label="租户名称" :required="type === 'create'" prop="accountName">
          <el-input v-model="formData.accountName" placeholder="请输入华为云租户名称"></el-input>
        </el-form-item>
        <el-form-item label="IAM用户名" :required="type === 'create'" prop="userName">
          <el-input v-model="formData.userName" placeholder="请输入华为云IAM用户名"></el-input>
        </el-form-item>
        <el-form-item label="项目区域" :required="type === 'create'" prop="region">
          <el-select v-model="formData.region" placeholder="请选择项目区域">
            <el-option v-for="item in regionOptions" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
      </div>
      <el-form-item label="是否维护平台公共账户">
        <el-radio-group v-model="formData.isHaveCommonAccount">
          <el-radio value="1" size="large">是</el-radio>
          <el-radio value="0" size="large">否</el-radio>
        </el-radio-group>
      </el-form-item>
      <template v-if="formData.isHaveCommonAccount === '1'">
        <el-form-item label="Gitee登录Login" prop="giteeLogin" :required="!!formData.giteeToken && type !== 'edit'">
          <el-input v-model="formData.giteeLogin" placeholder="请输入Gitee登录Login" @change="(value) => clearValidate(value,'giteeToken')"></el-input>
        </el-form-item>
        <el-form-item label="Gitee令牌Token" prop="giteeToken" :required="!!formData.giteeLogin && type !== 'edit'">
          <template v-if="type === 'edit' && !giteeInput ">
            <el-button @click="giteeInput = true">修改Gitee令牌Token</el-button>
          </template>
          <el-input v-else v-model="formData.giteeToken" placeholder="请输入Gitee令牌Token" @change="(value) => clearValidate(value,'giteeLogin')"></el-input>
        </el-form-item>
        <el-form-item label="gitcode登录Login" prop="gitcodeLogin" :required="!!formData.gitcodeLogin && type !== 'edit'">
          <el-input v-model="formData.gitcodeLogin" placeholder="请输入gitcode登录Login" @change="(value) => clearValidate(value,'gitcodeToken')"></el-input>
        </el-form-item>
        <el-form-item label="gitcode令牌Token" prop="gitcodeToken" :required="!!formData.gitcodeToken && type !== 'edit'">
          <template v-if="type === 'edit' && !gitCodeInput ">
            <el-button @click="gitCodeInput = true">修改GitCode令牌Token</el-button>
          </template>
          <el-input v-else v-model="formData.gitcodeToken" placeholder="请输入gitcode令牌Token" @change="(value) => clearValidate(value,'gitcodeLogin')"></el-input>
        </el-form-item>
        <el-form-item label="gitlab登录Login" prop="gitlabLogin" :required="!!formData.gitlabLogin && type !== 'edit'">
          <el-input v-model="formData.gitlabLogin" placeholder="请输入GitLab登录Login" @change="(value) => clearValidate(value,'gitlabToken')"></el-input>
        </el-form-item>
        <el-form-item label="gitlab令牌Token" prop="gitlabToken" :required="!!formData.gitlabToken && type !== 'edit'">
          <template v-if="type === 'edit' && !gitLabInput ">
            <el-button @click="gitLabInput = true">修改GitLab令牌Token</el-button>
          </template>
          <el-input v-else v-model="formData.gitlabToken" placeholder="请输入GitLab令牌Token" @change="(value) => clearValidate(value,'gitlabLogin')"></el-input>
        </el-form-item>
      </template>
      <el-form-item>
        <el-button v-uem-record="{ operationModule: '编辑项目' }" type="primary" @click="submit" :loading="submitLoading">确定</el-button>
        <el-button @click="cancle">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, toRefs } from 'vue';
import { getSpaceSelectApi, getRegion, addProject, updateProject } from '@/api/api';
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
  productlineId: '',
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
  isHaveCommonAccount: '0',
  giteeLogin: '',
  giteeToken: '',
  gitcodeLogin: '',
  gitcodeToken: '',
  gitlabLogin: '',
  gitlabToken: ''
});

const formRules = ref( {
  projectName: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  productlineId: [{ required: true, message: '请选择产品线', trigger: 'change' }],
  productId: [{ required: true, message: '请选择产品', trigger: 'change' }],
  hwProjectId: [{ required: true, message: '请输入华为云项目ID', trigger: 'blur' }],
  ak: [{ required: true, message: '请输入华为云项目AK', trigger: 'blur' }],
  sk: [{ required: true, message: '请输入华为云项目SK', trigger: 'blur' }],
  accountName: [{ required: true, message: '请输入华为云租户名称', trigger: 'blur' }],
  userName: [{ required: true, message: '请输入华为云IAM用户名', trigger: 'blur' }],
  region: [{ required: true, message: '请选择项目区域', trigger: 'select' }],
  giteeLogin: [{ required: true, message: '请输入Gitee登录Login', trigger: 'blur' }],
  giteeToken: [{ required: true, message: '请输入Gitee令牌Token', trigger: 'blur' }],
  gitcodeLogin: [{ required: true, message: '请输入GitCode登录Login', trigger: 'blur' }],
  gitcodeToken: [{ required: true, message: '请输入GitCode令牌Token', trigger: 'blur' }],
  gitlabLogin: [{ required: true, message: '请输入GitLab登录Login', trigger: 'blur' }],
  gitlabToken: [{ required: true, message: '请输入GitLab令牌Token', trigger: 'blur' }],
});

const akInput = ref(false)
const skInput = ref(false)
const giteeInput = ref(false)
const gitCodeInput = ref(false)
const gitLabInput = ref(false)

const regionOptions = ref([]);

const getRegionData = () => {
  getRegion().then(res => {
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

const productLineOptions = computed(() => {
  return spaceSelectData.value.map(item => {
    return {
      label: item.productlineName,
      value: item.productlineId,
      ...item,
    };
  });
});

const productOptions = computed(() => {
  let tempData = [];
  spaceSelectData.value.forEach(item => {
    if (item.productlineId === formData.value.productlineId) {
      tempData = item.productList.map(productItem => {
        return {
          label: productItem.productName,
          value: productItem.productId,
          ...productItem,
        };
      });
    }
  });
  return tempData;
});

const projectOptions = computed(() => {
  let tempData = [];
  spaceSelectData.value.forEach(item => {
    if (item.productlineId === formData.value.productlineId) {
      item.productList.forEach(item2 => {
        if (item2.productId === formData.value.productId) {
          tempData = item2.projectInfos;
        }
      });
    }
  });
  return tempData;
});

const cascaderProps = {
  label: 'projectName',
  value: 'projectId',
  checkStrictly: true, // 父子节点不互相关联
};

const changeProductline = () => {
  formData.value.productId = '';
  formData.value.projectId = '';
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
  if(!value) {
    formRef.value.clearValidate(type)
  }
}

const addProjectSubmit = () => {
  submitLoading.value = true;
  let data = {
    projectName: formData.value.projectName,
    productId: formData.value.productId,
    isCve: formData.value.isCve,
    isRelease: formData.value.isRelease,
    isHwProject: formData.value.isHwProject,
    isHaveCommonAccount: formData.value.isHaveCommonAccount,
  };
  if (formData.value.projectId) {
    data.parentId = formData.value.projectId[formData.value.projectId.length - 1];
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

  if(formData.value.isHaveCommonAccount === '1') {
    data.projectCommonAccountInfoDTO = {
      giteeLogin: formData.value.giteeLogin,
      giteeToken: formData.value.giteeToken,
      gitcodeLogin: formData.value.gitcodeLogin,
      gitcodeToken: formData.value.gitcodeToken,
      gitlabLogin: formData.value.gitlabLogin,
      gitlabToken: formData.value.gitlabToken,
    }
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

const updateProjectSubmit = () => {
  submitLoading.value = true;

  let data = {
    projectId: formData.value.projectId,
    isCve: formData.value.isCve,
    isRelease: formData.value.isRelease,
    isHwProject: formData.value.isHwProject,
    isHaveCommonAccount: formData.value.isHaveCommonAccount,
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
  if(formData.value.isHaveCommonAccount === '1') {
    data.projectCommonAccountInfoDTO = {
      giteeLogin: formData.value.giteeLogin,
      giteeToken: formData.value.giteeToken,
      gitcodeLogin: formData.value.gitcodeLogin,
      gitcodeToken: formData.value.gitcodeToken,
      gitlabLogin: formData.value.gitlabLogin,
      gitlabToken: formData.value.gitlabToken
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
  formRef.value.validate(valid => {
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
  }
}
</style>
