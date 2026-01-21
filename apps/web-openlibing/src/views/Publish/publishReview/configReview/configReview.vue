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
      <div class="more-form-item">
        <el-form-item label="发布内容" prop="softwareDownloadType">
          <el-radio-group
            v-model="formInfo.softwareDownloadType"
            @change="changeDownloadType"
          >
            <el-radio :value="1">制品包</el-radio>
            <el-radio :value="2">源码包</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          v-if="formInfo.softwareDownloadType === 1"
          props="obsBucketName"
          label="华为云obs桶名称"
          class="form-item-more"
          :required="formInfo.softwareDownloadType === 1"
        >
          <el-select
            v-model="formInfo.obsBucketName"
            filterable
            placeholder="请选择obs桶"
          >
            <el-option
              v-for="(item, index) in obsBucketList"
              :key="index"
              :label="item.bucketName"
              :value="item.bucketName"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          v-else
          props="repoId"
          label="代码仓地址"
          class="form-item-more"
          :required="formInfo.softwareDownloadType === 2"
        >
          <el-select
            v-model="formInfo.repoId"
            filterable
            placeholder="请选择代码仓地址"
          >
            <el-option
              v-for="(item, index) in repoList"
              :key="index"
              :label="item.repoUrl"
              :value="item.repoId"
            />
          </el-select>
        </el-form-item>
      </div>
      <template v-if="formInfo.softwareDownloadType === 1">
        <el-checkbox-group
          v-model="formInfo.releaseMethodList"
          class="vertical-check-group"
          @change="releaseMethodChange"
        >
          <div class="check-row">
            <el-checkbox value="1">
              <span>自定义发布方式(华为云流水线)</span>
            </el-checkbox>
            <div class="check-row-content">
              <el-form-item
                prop="pipeline"
                label-position="left"
                label-width="100px"
                label="流水线"
                class="inline-form-item"
                :required="formInfo.releaseMethodList.includes('1')"
              >
                <ConfigCloudPipelineSelect
                  v-model="formInfo.pipeline"
                  :disabled="!formInfo.releaseMethodList.includes('1')"
                />
              </el-form-item>
            </div>
          </div>
          <div class="check-row">
            <el-checkbox value="2">
              <span>代码仓发行版</span>
            </el-checkbox>
            <div class="check-row-content">
              <el-form-item
                label-position="left"
                label-width="100px"
                label="代码仓地址"
                class="inline-form-item"
                :required="formInfo.releaseMethodList.includes('2')"
              >
                <el-select
                  v-model="formInfo.repoId"
                  filterable
                  placeholder="请选择代码仓地址"
                  :disabled="!formInfo.releaseMethodList.includes('2')"
                >
                  <el-option
                    v-for="(item, index) in repoList"
                    :key="index"
                    :label="item.repoUrl"
                    :value="item.repoId"
                  />
                </el-select>
              </el-form-item>
            </div>
          </div>
          <div class="check-row">
            <el-checkbox value="3">
              <span>PYPI</span>
            </el-checkbox>
          </div>
        </el-checkbox-group>
      </template>
      <el-form-item label="质量信息" class="row">
        <el-checkbox-group v-model="formInfo.qualityInfo" disabled>
          <el-checkbox value="virusScan" name="virusScan">
            病毒扫描（开源引擎）
          </el-checkbox>
        </el-checkbox-group>
      </el-form-item>
      <el-form-item label="评审方式" prop="haveReview">
        <el-radio-group v-model="formInfo.haveReview">
          <el-radio :value="1">线上评审</el-radio>
          <el-radio :value="2">线下评审</el-radio>
        </el-radio-group>
      </el-form-item>
      <reviewField
        v-if="formInfo.haveReview === 1"
        :expert-list="userList"
        :current-review-template-id="currentReview.id"
        @select-change="fieldSeleceChange"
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
import type { FormInstance, FormRules } from 'element-plus';

import { ref, toRefs, reactive, onMounted } from 'vue';
import { useRoute } from 'vue-router';

import {
  addConfigTemplate,
  getPublishReviewConfigRepoList,
  getPublishReviewConfigUserList,
  obsInfoQueryBucketAxios,
  updateConfigTemplate,
} from '@/api/api';
import { useAppStore } from '@/stores/app';
import { ElMessage } from 'element-plus';

import reviewField from './reviewField.vue';
import ConfigCloudPipelineSelect from '../components/ConfigCloudPipelineSelect.vue';

const props = defineProps(['currentReview', 'currentGroup']);
const emit = defineEmits(['refresh', 'cancel']);
const { currentReview, currentGroup } = toRefs(props);

const app = useAppStore();
const route = useRoute();

const formInfo = ref({
  id: '',
  qualityInfo: ['virusScan'],
  softwareDownloadType: 1,
  obsBucketName: '',
  pipeline: undefined,
  templateName: '',
  haveReview: 1,
  repoId: '',
  releaseMethodList: ['1'],
});
const configReviewFormRef = ref<FormInstance>();
const formRules = reactive<FormRules<any>>({
  templateName: [{ required: true, message: '请输入', trigger: 'blur' }],
  softwareDownloadType: [
    { required: true, message: '请选择', trigger: 'change' },
  ],
  obsBucketName: [{ required: true, message: '请选择', trigger: 'change' }],
  pipeline: [{ required: true, message: '请选择', trigger: 'change' }],
  haveReview: [{ required: true, message: '请选择', trigger: 'change' }],
  releaseMethod: [{ required: true, message: '请选择', trigger: 'change' }],
});
const repoList = ref([]);
const userList = ref([]);
const fieldData = ref([]);
const obsBucketList = ref([]);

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
      userList.value = code === 200 ? data : [];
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

const changeDownloadType = () => {
  formInfo.value.releaseMethodList =
    formInfo.value.softwareDownloadType === 1 ? ['1'] : [];
};

const getParams = () => {
  let data = {};
  const {
    templateName,
    softwareDownloadType,
    obsBucketName,
    haveReview,
    pipeline,
    releaseMethodList,
    repoId,
  } = formInfo.value;
  if (softwareDownloadType === 1) {
    data = {
      obsBucketName,
    };
  }
  const fieldList = JSON.parse(JSON.stringify(fieldData.value));

  return {
    haveVirusScan: 1,
    softwareDownloadType,
    templateName,
    haveReview,
    pipelineId: releaseMethodList.includes('1') ? pipeline?.value : '',
    pipelineName: releaseMethodList.includes('1') ? pipeline?.label : '',
    releaseMethod: releaseMethodList.join(',') || '',
    fieldVoList: fieldList,
    repoId,
    ...data,
  };
};

const fieldSeleceChange = (data) => {
  fieldData.value = data;
};

const queryObsBucket = () => {
  obsBucketList.value = [];
  const param = {
    pageNum: 1,
    pageSize: 100,
    projectId: app.projectInfo.projectId,
  };
  obsInfoQueryBucketAxios(
    {
      data: { ...param },
    },
    {
      disabledLoading: true,
    },
  ).then((res) => {
    if (res.code === 200) {
      obsBucketList.value = res?.data?.data || [];
    }
  });
};

function releaseMethodChange(data) {
  if (!data.includes('1')) {
    // 取消勾选流水线时，清空右侧下拉，并重置流水线表单验证
    formInfo.value.pipeline = undefined;
    configReviewFormRef.value?.clearValidate('pipeline');
  }
}

onMounted(() => {
  getUserOptions();
  getRepoOptions();
  queryObsBucket();
  const { haveVirusScan } = currentReview.value;
  if (haveVirusScan && haveVirusScan === 1) {
    formInfo.value.qualityInfo.push('virusScan');
  }
  let pipeline;
  if (currentReview.value.pipelineId) {
    pipeline = {
      value: currentReview.value.pipelineId,
      label: currentReview.value.pipelineName || currentReview.value.pipelineId,
    };
  }
  formInfo.value = {
    ...formInfo.value,
    ...currentReview.value,
    pipeline,
  };
});
</script>
<style lang="less" scoped>
.vertical-check-group {
  width: 100%;
  display: flex;
  flex-direction: column;
  margin-bottom: 10px;
  .check-row {
    width: 100%;
    display: flex;
    .el-checkbox {
      width: 230px;
    }
    .check-row-content {
      width: calc(100% - 230px);
      margin-left: 50px;
    }
  }
}
.inline-form-item {
  width: 81% !important;
  display: flex;
}

.more-form-item {
  display: flex;
  align-items: center;
  width: 100%;
  .form-item-more {
    width: calc(100% - 230px);
    .el-select {
      width: 80%;
    }
  }
}
</style>
