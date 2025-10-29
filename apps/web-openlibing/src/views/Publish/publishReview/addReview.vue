<template>
  <div class="add-review-container">
    <el-form
      ref="addReviewFormRef"
      style="max-width: 600px"
      :model="formInfo"
      :rules="formRules"
      label-width="auto"
      status-icon
      label-position="top"
      class="form-common"
    >
      <el-form-item label="流水线编号" prop="runNumber">
        <el-input v-model="formInfo.runNumber" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="仓库" prop="repoId">
        <repoSelect
          className="repo-lazy-select"
          :currentReview="currentReview"
          :needLabel="true"
          @change="getRepoValue"
        />
      </el-form-item>
      <el-form-item label="分支" prop="targetBranch">
        <el-input v-model="formInfo.targetBranch" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="构建流水线编号" prop="cicdPipelineId">
        <el-input v-model="formInfo.cicdPipelineId" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="构建流水线运行编号" prop="cicdPipelineRunId">
        <el-input v-model="formInfo.cicdPipelineRunId" placeholder="请输入" />
      </el-form-item>
      <el-form-item>
        <div class="buttons">
          <el-button
            type="primary"
            v-uem-record="{ operationModule: '添加发布评审单' }"
            @click="saveInfo"
          >
            确定
          </el-button>
          <el-button
            v-uem-record="{ operationModule: '取消添加/修改发布评审单' }"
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
import { ref, toRefs, reactive } from 'vue';
import { useAppStore } from '@/stores/app';
const props = defineProps(['currentReview']);
const { currentReview } = toRefs(props);
const emit = defineEmits(['refresh', 'cancel']);
import { addPublishReview } from '@/api/api';
const app = useAppStore();
import repoSelect from './components/repoSelect.vue';
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';

const formInfo = ref({
  runNumber: '',
  repoName: '',
  targetBranch: '',
  repoId: '',
  cicdPipelineId: '',
  cicdPipelineRunId: ''
});
const addReviewFormRef = ref<FormInstance>();
const formRules = reactive<FormRules<any>>({
  runNumber: [
    { required: true, message: '请输入', trigger: 'blur' }
  ],
  repoId: [
    { required: true, message: '请选择', trigger: 'change' }
  ],
  targetBranch: [
    { required: true, message: '请输入', trigger: 'blur' }
  ],
});

const cancel = () => {
  emit('cancel');
};

const getRepoValue = (value, label) => {
  formInfo.value.repoId = value;
  formInfo.value.repoName = label;
};

const saveInfo = () => {
  if (!addReviewFormRef.value) {
    return;
  }
  addReviewFormRef.value.validate((valid) => {
    if (valid) {
      const { id } = currentReview.value;
      const { runNumber, targetBranch, repoId, repoName, cicdPipelineId, cicdPipelineRunId } = formInfo.value;
      addPublishReview(
        {
          params: {
            projectId: app.projectInfo?.projectId,
          },
          data: {
            templateId: id,
            runNumber,
            targetBranch,
            repoId,
            repoName,
            cicdPipelineId,
            cicdPipelineRunId
          }
        },
      ).then(res => {
        if(res.code === 200) {
          ElMessage({
            type: 'success',
            message: '添加成功',
          });
          emit('refresh');
        }
      })
    }
  })
};

</script>

<style lang="less" scoped>
.add-review-container{
  .buttons{
    width: 100%;
    text-align: center;
    margin-top: 20px;
  }
}
</style>