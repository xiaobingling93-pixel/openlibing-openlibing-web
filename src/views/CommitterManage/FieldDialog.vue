<template>
  <el-dialog
    v-if="visible"
    v-model="visible"
    :close-on-click-modal="false"
    :title="dialogTitle"
    width="600px"
    @close="closeDialog(false)"
  >
    <el-form ref="form" :model="formData" label-width="120px" :rules="rules">
      <el-form-item label="sig组名称" prop="fieldName">
        <el-input v-model="formData.fieldName" placeholder="请输入sig组名称"></el-input>
      </el-form-item>
      <el-form-item v-if="departmentData.platform === 'gitcode'" label="sig组链接" prop="sigUrl">
        <el-input v-model="formData.sigUrl" :disabled="!!fieldRowData?.fieldId"></el-input>
      </el-form-item>
      <el-form-item label="代码库类型" prop="platform">
        <el-select size="default" v-model="formData.platform" disabled @change="queryRepoList('')">
          <el-option value="gitcode" label="gitcode"></el-option>
          <el-option value="gitee" label="gitee"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item
        v-if="departmentData.platform === 'gitee'"
        label="代码库"
        prop="repoIdList"
        :required="departmentData.platform === 'gitee'"
      >
        <el-select
          size="default"
          v-model="formData.repoIdList"
          multiple
          filterable
          placeholder="请选择代码仓"
          no-data-text="暂无代码仓数据"
          collapse-tags
          collapse-tags-tooltip
          :max-collapse-tags="2"
        >
          <el-option
            v-for="item in repoList"
            :key="item.repoId"
            :value="item.repoId"
            :label="getFieldLabel(item)"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="描述" prop="description">
        <el-input v-model="formData.description"></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="confirm">保存</el-button>
        <el-tooltip
          v-if="fieldRowData?.fieldId && validateRepoChange()"
          :show-after="300"
          content="保存数据变动并同步至代码仓"
          trigger="hover"
        >
          <el-button type="primary" @click="saveAndIssued">保存并下发</el-button>
        </el-tooltip>
        <el-button @click="closeDialog(false)">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import { computed, onMounted, ref, toRefs } from 'vue';
import { addField, queryCmcAllRepo, updateField } from '@/api/api';
import { ElMessage } from 'element-plus';
const emits = defineEmits(['close', 'issued']);
const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  fieldRowData: {
    type: Object,
  },
  departmentData: {
    type: Object,
  },
});
const { visible, fieldRowData, departmentData } = toRefs(props);
const formData = ref({
  fieldName: '',
  fieldId: '',
  platform: departmentData.value.platform,
  sigUrl: '',
  repoIdList: [],
  description: '',
});

const rules = ref({
  fieldName: [{ required: true, message: '请输入sig组名称', trigger: 'blur' }],
  repoIdList: [{ validator: validateRepo, trigger: 'blur' }],
  platform: [{ required: true, message: '请选择sig组代码库类型', trigger: 'blur' }],
  sigUrl: [{ required: true, message: '请输入sig组对应的sig文件地址', trigger: 'blur' }],
});

const dialogTitle = computed(() => {
  return fieldRowData?.value?.fieldId ? '修改sig组' : '新建sig组';
});

const repoList = ref([]);
const form = ref();

function validateRepo(rule, value, callback) {
  if (departmentData.value.platform === 'gitee' && (!value || value.length === 0)) {
    callback(new Error('请选择代码库'));
  } else {
    callback();
  }
}
function queryRepoList(value) {
  if (!formData.value.platform) {
    ElMessage.warning('请先选择代码库类型');
    return;
  }
  repoList.value = [];
  const param = {
    repoName: value,
    platform: formData.value.platform,
    cmcId: departmentData.value.cmcId,
  };
  queryCmcAllRepo({
    params: { ...param },
  }).then(res => {
    if (res.code === 200) {
      repoList.value = res?.data?.list || [];
    }
  });
}

async function confirm() {
  await form.value.validate();
  const result = await saveChange();
  if (!result) {
    return;
  }
  const message = fieldRowData?.value?.fieldId ? '更新sig组信息成功' : '新增sig组成功';
  ElMessage.success(message);
  closeDialog(true);
}

async function saveChange() {
  const api = fieldRowData?.value?.fieldId ? updateField : addField;
  const param = {
    ...formData.value,
    cmcId: departmentData.value.cmcId,
    departmentId: departmentData.value.departmentId,
    level: departmentData.value.level,
  };
  const res = await api({
    data: { ...param },
  });
  return res.code === 200;
}

function closeDialog(refresh) {
  emits('close', refresh);
}

function getFieldLabel(item) {
  let result = item.repoName;
  if (item.fieldName) {
    result = `${item.repoName}（${item.fieldName}）`;
  }
  return result;
}

function validateRepoChange() {
  const oldFieldList = fieldRowData.value?.repos?.map(item => item.repoId) || [];
  if (oldFieldList.length !== formData.value.repoIdList.length) {
    return true;
  }
  return !oldFieldList.every(item => formData.value.repoIdList.includes(item));
}

async function saveAndIssued() {
  await form.value.validate();
  const result = await saveChange();
  if (!result) {
    return;
  }
  emits('issued', fieldRowData.value);
  closeDialog(true);
}

onMounted(() => {
  formData.value = {
    ...formData.value,
    ...fieldRowData.value,
  };
  if (fieldRowData?.value?.fieldId) {
    formData.value.repoIdList = fieldRowData.value?.repos?.map(item => item.repoId) || [];
  }
  queryRepoList('');
});
</script>

<style scoped lang="less">
.dialog-footer {
  text-align: center;
}
</style>
