<template>
  <div class="config-review-container">
    <el-form
      ref="configReviewFormRef"
      :model="formInfo"
      :rules="formRules"
      label-width="auto"
      class="demo-ruleForm"
      status-icon
    >
      <el-form-item label="模板名称" prop="templateName">
        <el-input v-model="formInfo.templateName" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="仓库" prop="repoIdSet">
        <el-select
          v-model="formInfo.repoIdSet"
          multiple
          filterable
          placeholder="请选择"
        >
          <el-option
            v-for="(item, index) in repoList"
            :key="index"
            :label="item.repoUrl"
            :value="item.repoId"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="质量信息">
        <el-checkbox-group v-model="formInfo.qualityInfo">
          <el-checkbox value="virusScan" name="virusScan">病毒扫描</el-checkbox>
        </el-checkbox-group>
      </el-form-item>
      <div v-if="(formInfo.qualityInfo && formInfo.qualityInfo.includes('virusScan') || formInfo.releaseMethod === 2)">
        <el-form-item label="软件包下载途径" prop="softwareDownloadType">
          <el-radio-group v-model="formInfo.softwareDownloadType">
            <el-radio :value="1">华为云OBS</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="终端节点" prop="obsEndpoint">
          <el-input v-model="formInfo.obsEndpoint" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="桶名称" prop="obsBucketName">
          <el-input v-model="formInfo.obsBucketName" placeholder="请输入" />
        </el-form-item>
      </div>
      <el-form-item label="启用自动评审" prop="autoReview">
        <el-radio-group v-model="formInfo.autoReview" @change="autoReviewChange">
          <el-radio :value="1">是</el-radio>
          <el-radio :value="0">否</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="启用多人评审" prop="haveReview">
        <el-radio-group v-model="formInfo.haveReview" @change="haveReviewChange">
          <el-radio :value="1">是</el-radio>
          <el-radio :value="0">否</el-radio>
        </el-radio-group>
      </el-form-item>
      <reviewField
        v-if="formInfo.haveReview === 1"
        :expertList="userList"
        :currentReview="currentReview"
        @seleceChange="fieldSeleceChange"
      />
      <el-form-item label="发布决策角色" prop="decisionUserIdList">
        <el-select
          v-model="formInfo.decisionUserIdList"
          filterable
          multiple
          placeholder="请选择"
        >
          <el-option
            v-for="item in roleList"
            :key="item.role"
            :label="item.roleName"
            :value="item.role"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="发布方式" prop="releaseMethod">
        <el-radio-group v-model="formInfo.releaseMethod">
          <el-radio :value="1">华为云流水线</el-radio>
          <el-radio :value="2">代码仓发行版</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item
        label="发布流水线编号"
        prop="pipelineId"
        :rules="formInfo.releaseMethod === 1
          ? [ { required: true, message: '请输入', trigger: 'blur' }]
            : [{ required: false }]"
      >
        <el-input v-model="formInfo.pipelineId" placeholder="请输入" />
      </el-form-item>
      <el-form-item>
        <div class="buttons">
          <el-button
            type="primary"
            v-uem-record="{ operationModule: currentReview.id ? '配置发布模版' : '新建发布模板'}"
            @click="saveInfo"
          >
            确定
          </el-button>
          <el-button
            v-uem-record="{ operationModule: '取消新建/配置发布模版' }"
            @click="cancel"
          >
            取消
          </el-button>
        </div>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, toRefs, reactive, onMounted } from 'vue';
import { useAppStore } from '@/stores/app';
const props = defineProps(['currentReview', 'currentGroup']);
const { currentReview, currentGroup } = toRefs(props);
const emit = defineEmits(['refresh', 'cancel']);
import {
  updateConfigTemplate,
  getPublishReviewConfigRepoList,
  getPublishReviewConfigUserList,
  getPublishReviewConfigRoleList,
  addConfigTemplate,
} from '@/api/api';
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import reviewField from './reviewField.vue';
const app = useAppStore();

const formInfo = ref({
  id: '',
  decisionUserIdList: [],
  repoIdSet: [],
  qualityInfo: [],
  softwareDownloadType: 1,
  obsEndpoint: '',
  obsBucketName: '',
  pipelineId: '',
  templateName: '',
  haveReview: 0,
  autoReview: 0,
  releaseMethod: 1
});
const configReviewFormRef = ref<FormInstance>();
const formRules = reactive<FormRules<any>>({
  templateName: [
    { required: true, message: '请输入', trigger: 'blur' }
  ],
  repoIdSet: [
    { required: true, message: '请选择', trigger: 'change' }
  ],
  softwareDownloadType: [
    { required: true, message: '请选择', trigger: 'change' }
  ],
  obsEndpoint: [
    { required: true, message: '请输入', trigger: 'blur' }
  ],
  obsBucketName: [
    { required: true, message: '请输入', trigger: 'blur' }
  ],
  decisionUserIdList: [
    { required: true, message: '请选择', trigger: 'change' }
  ],
  // pipelineId: [
  //   { required: true, message: '请输入', trigger: 'blur' }
  // ],
  haveReview: [
    { required: true, message: '请选择', trigger: 'change' }
  ],
  autoReview: [
    { required: true, message: '请选择', trigger: 'change' }
  ],
  releaseMethod: [
    { required: true, message: '请选择', trigger: 'change' }
  ],
});
const repoList = ref([]);
const userList = ref([]);
const roleList = ref([]);
const fieldData = ref([]);
const expertFlag = ref(false);

const getRepoOptions = () => {
  getPublishReviewConfigRepoList(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        repoUrl: '',
      },
    },
    {
      disabledLoading: true
    }
  ).then(res => {
    const { code, data } = res;
      if (code === 200) {
        repoList.value = data;
      } else {
        repoList.value = [];
      }
  })
    .catch(() => {
      repoList.value = [];
    })
};

const getUserOptions = () => {
  getPublishReviewConfigUserList(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        userName: '',
      },
    },
    {
      disabledLoading: true
    }
  ).then(res => {
    const { code, data } = res;
      if (code === 200) {
        userList.value = data;
      } else {
        userList.value = [];
      }
  })
    .catch(() => {
      userList.value = [];
    })
};

const getRoleOptions = () => {
  getPublishReviewConfigRoleList(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
    },
    {
      disabledLoading: true
    }
  ).then(res => {
    const { code, data } = res;
      if (code === 200) {
        roleList.value = data;
      } else {
        roleList.value = [];
      }
  })
    .catch(() => {
      roleList.value = [];
    })
};

const cancel = () => {
  emit('cancel');
};

const saveInfo = () => {
  if (!configReviewFormRef.value) {
    return;
  }
  configReviewFormRef.value.validate((valid) => {
    if (valid) {
      if(currentReview.value.id) {
        handleUpdateConfig();
      } else {
        handleAddConfig();
      }
    }
  })
};

const handleUpdateConfig = () => {
  const data = getParams();
  if(expertFlag.value) {
    ElMessage({
      type: 'warning',
      message: '请选择评审专家！',
    });
    expertFlag.value = false;
    return;
  }
  updateConfigTemplate(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        ...data,
        id: currentReview.value.id
      }
    },
  ).then(res => {
    if(res.code === 200) {
      ElMessage({
        type: 'success',
        message: '配置成功',
      });
      emit('refresh');
    }
  })
};

const handleAddConfig = () => {
  const data = getParams();
  if(expertFlag.value) {
    ElMessage({
      type: 'warning',
      message: '请选择评审专家！',
    });
    expertFlag.value = false;
    return;
  }
  addConfigTemplate(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        ...data,
        groupId: currentGroup.value.id
      }
    },
  ).then(res => {
    if(res.code === 200) {
      ElMessage({
        type: 'success',
        message: '配置成功',
      });
      emit('refresh');
    }
  })
};

const getParams = () => {
  let data = {};
  const {
    templateName,
    repoIdSet,
    qualityInfo,
    softwareDownloadType,
    obsEndpoint,
    obsBucketName,
    haveReview,
    pipelineId,
    autoReview,
    releaseMethod,
  } = formInfo.value;
  if(qualityInfo && qualityInfo.includes('virusScan')) {
    data = {
      haveVirusScan: 1,
      softwareDownloadType,
      obsEndpoint,
      obsBucketName
    };
  } else {
    data = {
      haveVirusScan: 0
    };
  }
  const fieldList = JSON.parse(JSON.stringify(fieldData.value));
  formatFieldExpert(fieldList);
  fieldList.forEach(item => {
    item.reviewerIds = item.reviewerIdList ? item.reviewerIdList.join(',') : '';
    delete item.reviewerIdList;
  })
  const roleInfoEntities = getRoleData();

  return {
    templateName,
    roleInfoEntities,
    repoIdSet,
    haveReview,
    pipelineId,
    autoReview,
    releaseMethod,
    fieldVoList: fieldList,
    ...data
  };
};

const getRoleData = () => {
  let arr = [];
  if(formInfo.value.decisionUserIdList) {
    formInfo.value.decisionUserIdList.forEach(role => {
      const tmp = roleList.value.find(item => item.role === role);
      if(tmp) {
        arr.push(tmp);
      }
    })
  }
  return arr;
};

const fieldSeleceChange = (data) => {
  fieldData.value = data;
};

const formatFieldExpert = (data) => {
  if(data && data.length) {
    data.forEach(field => {
      const { reviewerIdList, releaseFieldItemsList } = field;
      const tmp = releaseFieldItemsList.find(item => item.enableStatus === true);
      if(tmp && (!reviewerIdList || !reviewerIdList.length)) {
        expertFlag.value = true;
      }
    })
  }
};

const autoReviewChange = (val) => {
  if(val === 1) {
    formInfo.value.haveReview = 0;
  }
};

const haveReviewChange = (val) => {
  if(val === 1) {
    formInfo.value.autoReview = 0;
  }
};

onMounted(() => {
  getUserOptions();
  getRoleOptions();
  getRepoOptions();
  const { haveVirusScan, repoIdList, decisionUserId } = currentReview.value;
  if(haveVirusScan && haveVirusScan === 1) {
    formInfo.value.qualityInfo.push('virusScan');
  }
  formInfo.value = {
    ...formInfo.value,
    ...currentReview.value,
    repoIdSet: repoIdList,
    decisionUserIdList: decisionUserId ? decisionUserId.split(',') : []
  };
});

</script>

<style lang="less" scoped>
.config-review-container{
  .buttons{
    width: 100%;
    text-align: center;
    margin-top: 20px;
  }
}
</style>