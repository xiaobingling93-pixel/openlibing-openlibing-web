<template>
  <div class="config-review-container">
    <el-form
      ref="configReviewFormRef"
      :model="formInfo"
      :rules="formRules"
      label-width="auto"
      status-icon
      label-position="top"
      class="form-common"
    >
      <el-form-item label="模板名称" prop="templateName" class="row">
        <el-input v-model="formInfo.templateName" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="发布路径" prop="releaseMethod">
        <el-radio-group v-model="formInfo.releaseMethod">
          <el-radio :value="1">华为云流水线</el-radio>
          <el-radio :value="2">代码仓发行版</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item
        v-if="formInfo.releaseMethod === 1"
        label="流水线id"
        prop="pipelineId"
      >
        <el-input v-model="formInfo.pipelineId" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="质量信息" class="row">
        <el-checkbox-group v-model="formInfo.qualityInfo" disabled>
          <el-checkbox value="virusScan" name="virusScan">病毒扫描（开源引擎）</el-checkbox>
        </el-checkbox-group>
      </el-form-item>
      <template
        v-if="
          (formInfo.qualityInfo &&
            formInfo.qualityInfo.includes('virusScan'))
        "
      >
        <el-form-item
          label="软件包下载途径"
          prop="softwareDownloadType"
          class="row"
        >
          <el-radio-group v-model="formInfo.softwareDownloadType">
            <el-radio :value="1">华为云OBS</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="桶名称" prop="obsBucketName" class="row">
          <el-input v-model="formInfo.obsBucketName" placeholder="请输入" />
        </el-form-item>
      </template>
      <el-form-item label="评审方式" prop="haveReview">
        <el-radio-group
          v-model="formInfo.haveReview"
        >
          <el-radio :value="1">线上评审</el-radio>
          <el-radio :value="2">线下评审</el-radio>
        </el-radio-group>
      </el-form-item>
      <reviewField
        v-if="formInfo.haveReview === 1"
        :expertList="userList"
        :currentReviewTemplateId="currentReview.id"
        @selectChange="fieldSeleceChange"
      />
    </el-form>
    <div class="dialog-btns">
      <el-button
        type="primary"
        v-uem-record="{
          operationModule: currentReview.id ? '配置发布模版' : '新建发布模板',
        }"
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
  </div>
</template>

<script setup lang="ts">
import { ref, toRefs, reactive, onMounted } from 'vue';
import { useAppStore } from '@/stores/app';
import { useRoute } from 'vue-router';
const props = defineProps(['currentReview', 'currentGroup']);
const { currentReview, currentGroup } = toRefs(props);
const emit = defineEmits(['refresh', 'cancel']);
import {
  updateConfigTemplate,
  getPublishReviewConfigRepoList,
  getPublishReviewConfigUserList,
  addConfigTemplate,
} from '@/api/api';
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import reviewField from './reviewField.vue';
const app = useAppStore();
const route = useRoute();

const formInfo = ref({
  id: '',
  qualityInfo: ['virusScan'],
  softwareDownloadType: 1,
  obsBucketName: '',
  pipelineId: '',
  templateName: '',
  haveReview: 1,
  releaseMethod: 1,
});
const configReviewFormRef = ref<FormInstance>();
const formRules = reactive<FormRules<any>>({
  templateName: [{ required: true, message: '请输入', trigger: 'blur' }],
  softwareDownloadType: [
    { required: true, message: '请选择', trigger: 'change' },
  ],
  obsBucketName: [{ required: true, message: '请输入', trigger: 'blur' }],
  pipelineId: [{ required: true, message: '请输入', trigger: 'blur' }],
  haveReview: [{ required: true, message: '请选择', trigger: 'change' }],
  releaseMethod: [{ required: true, message: '请选择', trigger: 'change' }],
});
const repoList = ref([]);
const userList = ref([]);
const fieldData = ref([]);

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
      disabledLoading: true,
    },
  )
    .then((res) => {
      const { code, data } = res;
      if (code === 200) {
        repoList.value = data;
      } else {
        repoList.value = [];
      }
    })
    .catch(() => {
      repoList.value = [];
    });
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
      disabledLoading: true,
    },
  )
    .then((res) => {
      const { code, data } = res;
      if (code === 200) {
        userList.value = data;
      } else {
        userList.value = [];
      }
    })
    .catch(() => {
      userList.value = [];
    });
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
      if (currentReview.value.id) {
        handleUpdateConfig();
      } else {
        handleAddConfig();
      }
    }
  });
};

const handleUpdateConfig = () => {
  const data = getParams();
  updateConfigTemplate({
    params: {
      projectId: app.projectInfo?.projectId,
    },
    data: {
      ...data,
      id: currentReview.value.id,
    },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage({
        type: 'success',
        message: '配置成功',
      });
      emit('refresh');
    }
  });
};

const handleAddConfig = () => {
  const data = getParams();
  addConfigTemplate({
    params: {
      projectId: app.projectInfo?.projectId,
    },
    data: {
      ...data,
      groupId: route.query.groupId || '',
    },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage({
        type: 'success',
        message: '配置成功',
      });
      emit('refresh');
    }
  });
};

const getParams = () => {
  let data = {};
  const {
    templateName,
    qualityInfo,
    softwareDownloadType,
    obsBucketName,
    haveReview,
    pipelineId,
    releaseMethod,
  } = formInfo.value;
  if (
    (qualityInfo && qualityInfo.includes('virusScan')) ||
    releaseMethod === 2
  ) {
    data = {
      haveVirusScan: 1,
      softwareDownloadType,
      obsBucketName,
    };
  } else {
    data = {
      haveVirusScan: 0,
    };
  }
  const fieldList = JSON.parse(JSON.stringify(fieldData.value));

  return {
    templateName,
    haveReview,
    pipelineId: releaseMethod === 2 ? '' : pipelineId,
    releaseMethod,
    fieldVoList: fieldList,
    ...data,
  };
};

const fieldSeleceChange = (data) => {
  fieldData.value = data;
};

onMounted(() => {
  getUserOptions();
  const { haveVirusScan } = currentReview.value;
  if (haveVirusScan && haveVirusScan === 1) {
    formInfo.value.qualityInfo.push('virusScan');
  }
  formInfo.value = {
    ...formInfo.value,
    ...currentReview.value,
  };
});
</script>
