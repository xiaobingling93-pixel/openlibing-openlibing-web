<script setup lang="ts">
import { reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { QuestionFilled } from '@element-plus/icons-vue';
import { SCA_SCANOSS_SHIELD_ADD } from '@/api/url';
import { apiClientInstant } from '@/api/api';

const shieldRules = {
  vendor: [{ required: true, message: '请输入供应商', trigger: 'blur' }],
  component: [{ required: true, message: '请输入组件名称', trigger: 'blur' }],
  platform: [{ required: true, message: '请输入供应商平台', trigger: 'blur' }],
};

const rootParams = {
  communityName: '',
  repository: '',
};
let needRefresh = false;

const emit = defineEmits(['refresh']);

const loading = ref(false);
const dialogVisible = ref(false);

const ruleFromRef = ref();
const ruleForm = reactive({
  vendor: '',
  component: '',
  platform: '',
});

async function submitForm() {
  if (loading.value) {
    return;
  }
  if (!ruleFromRef.value) {
    return;
  }
  if (!await ruleFromRef.value.validate().catch(() => false)) {
    return;
  }
  loading.value = true;
  const res = await apiClientInstant.post(
    SCA_SCANOSS_SHIELD_ADD,
    {
      data: {
        ...rootParams,
        ...ruleForm,
      },
    },
    {
      disabledLoading: true,
      enabledErrorMsg: false,
    },
  ).catch(e => {
    // 请求失败在后面判断
    return e;
  });
  loading.value = false;
  if (res?.code === 200) {
    ElMessage.success('添加成功');
    needRefresh = true;
    ruleFromRef.value?.resetFields();
  } else {
    ElMessage.error(res?.data || res?.message || '添加失败');
  }
}

const beforeDialogClose = done => {
  if (loading.value) {
    return;
  }
  ruleFromRef.value?.resetFields();
  if (needRefresh) {
    emit('refresh');
    needRefresh = false;
  }
  done();
};

defineExpose({
  openDialog(params: { communityName: string, repository: string }) {
    if (!params.communityName || !params.repository) {
      return;
    }
    rootParams.communityName = params.communityName;
    rootParams.repository = params.repository;
    dialogVisible.value = true;
  }
});
</script>

<template>
  <el-dialog
    title="添加SCANOSS规则"
    v-model="dialogVisible"
    width="30%"
    class="dialog-common"
    destroy-on-close
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :before-close="beforeDialogClose"
  >
    <el-form
      ref="ruleFromRef"
      :model="ruleForm"
      :rules="shieldRules"
      label-width="auto"
      label-position="top"
      class="rule-form form-common"
      :disabled="loading"
    >
      <el-form-item prop="vendor" class="row">
        <template #label>
          <div>
            供应商
            <el-tooltip placement="top">
              <template #content>
                <div>完全匹配</div>
              </template>
              <el-icon class="el-icon-question"><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
        </template>
        <el-input v-model="ruleForm.vendor" />
      </el-form-item>
      <el-form-item prop="platform" class="row">
        <template #label>
          <div>
            供应商平台
            <el-tooltip placement="top">
              <template #content>
                <div>例如gitee、gitcode、github等</div>
              </template>
              <el-icon class="el-icon-question"><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
        </template>
        <el-input v-model="ruleForm.platform" />
      </el-form-item>
      <el-form-item prop="component" class="row">
        <template #label>
          <div>
            组件名称
            <el-tooltip placement="top">
              <template #content>
                <div>完全匹配</div>
              </template>
              <el-icon class="el-icon-question"><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
        </template>
        <el-input v-model="ruleForm.component" />
      </el-form-item>

    </el-form>
    <div class="dialog-btns">
      <el-button
        type="primary"
        @click="submitForm"
        :loading="loading"
      >
        确定
      </el-button>
      <el-button
        @click="beforeDialogClose(() => {dialogVisible = false})"
        :disabled="loading"
      >
        取消
      </el-button>
    </div>
  </el-dialog>
</template>

<style scoped lang="less"></style>
