<template>
  <div class="config-review-container">
    <el-form
      ref="configReviewFormRef"
      style="max-width: 600px"
      :model="formInfo"
      :rules="formRules"
      label-width="auto"
      class="demo-ruleForm"
      status-icon
    >
      <el-form-item label="仓库" prop="repoIdSet">
        <configRepoSelect
          @change="getRepoValue"
        />
      </el-form-item>
      <el-form-item label="质量信息">
        <el-checkbox-group v-model="formInfo.qualityInfo">
          <el-checkbox value="virusScan" name="virusScan">病毒扫描</el-checkbox>
        </el-checkbox-group>
      </el-form-item>
      <div v-if="formInfo.qualityInfo && formInfo.qualityInfo.includes('virusScan')">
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
      <el-form-item label="发布决策人" prop="decisionUserId">
        <configUserSelect
          @change="getDecisionUserInfo"
        />
      </el-form-item>
      <el-form-item label="发布流水线名称" prop="pipelineId">
        <el-input v-model="formInfo.pipelineId" placeholder="请输入" />
      </el-form-item>
      <el-form-item>
        <div class="buttons">
          <el-button type="primary" @click="saveInfo">
            确定
          </el-button>
          <el-button @click="cancel">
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
const props = defineProps(['currentReview']);
const { currentReview } = toRefs(props);
const emit = defineEmits(['refresh', 'cancel']);
import { configPublishReview } from '@/api/api';
import configRepoSelect from './components/configRepoSelect.vue';
import configUserSelect from './components/configUserSelect.vue';
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
const app = useAppStore();

const formInfo = ref({
  decisionUserName: '',
  decisionUserId: '',
  repoIdSet: [],
  qualityInfo: ['virusScan'],
  softwareDownloadType: 1,
  obsEndpoint: '',
  obsBucketName: '',
  pipelineId: '',
});
const configReviewFormRef = ref<FormInstance>();
const formRules = reactive<FormRules<any>>({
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
  decisionUserId: [
    { required: true, message: '请选择', trigger: 'change' }
  ],
  pipelineId: [
    { required: true, message: '请输入', trigger: 'blur' }
  ],
});

const cancel = () => {
  emit('cancel');
};

const getRepoValue = (value) => {
  formInfo.value.repoIdSet = value;
};

const getDecisionUserInfo = (value, label) => {
  formInfo.value.decisionUserId = value;
  formInfo.value.decisionUserName = label;
};

const saveInfo = () => {
  if (!configReviewFormRef.value) {
    return;
  }
  configReviewFormRef.value.validate((valid) => {
    if (valid) {
      const { id } = currentReview.value;
      const {
        decisionUserId,
        decisionUserName,
        repoIdSet,
        qualityInfo,
        softwareDownloadType,
        obsEndpoint,
        obsBucketName,
        pipelineId
      } = formInfo.value;
      let data = {};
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
      configPublishReview(
        {
          params: {
            projectId: app.projectInfo?.projectId,
          },
          data: {
            id,
            decisionUserId,
            decisionUserName,
            repoIdSet,
            haveReview: 1,
            pipelineId,
            ...data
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
    }
  })
};

onMounted(() => {
  const { haveVirusScan } = currentReview.value;
  if(haveVirusScan && haveVirusScan === 1) {
    formInfo.value.qualityInfo.push('virusScan');
  }
  formInfo.value = {
    ...formInfo.value,
    ...currentReview.value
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