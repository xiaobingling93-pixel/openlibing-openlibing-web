<template>
  <div class="account-form-container">
    <el-form
      :model="formInfo"
      :rules="formRules"
      ref="addAccountFormRef"
      label-width="auto"
    >
      <el-form-item label="账号名称" prop="name">
        <el-input
          v-model="formInfo.name"
          placeholder="请输入账号名称"
        ></el-input>
      </el-form-item>
      <el-form-item label="租户名" prop="domainName">
        <el-input
          v-model="formInfo.domainName"
          :disabled="isEdit"
          placeholder="请输入租户名"
        ></el-input>
      </el-form-item>
      <el-form-item label="IAM用户名" prop="userName">
        <el-input
          v-model="formInfo.userName"
          :disabled="isEdit"
          placeholder="请输入IAM用户名"
        ></el-input>
      </el-form-item>
      <el-form-item
        v-if="isEdit && !editPassword"
        label="登陆密码"
      >
        <el-button
          type=""
          @click="editPassword = true"
        >
          修改登陆密码
        </el-button>
      </el-form-item>
      <el-form-item 
        v-else
        label="登陆密码"
        prop="password"
      >
        <el-input
          v-model="formInfo.password"
          show-password
          v-disable-copy
          placeholder="请输入登陆密码"
        ></el-input>
      </el-form-item>
      <el-form-item label="项目ID" prop="codeArtsProjectId">
        <el-input
          v-model="formInfo.codeArtsProjectId"
          placeholder="请输入项目ID"
        ></el-input>
      </el-form-item>
      <el-form-item label="项目区域" prop="endpoint">
        <el-select v-model="formInfo.endpoint" placeholder="请选择项目区域">
          <el-option
            v-for="(item, index) in regionOptions"
            :key="index"
            :label="item.label"
            :value="item.value" 
          />
        </el-select>
      </el-form-item>
      <el-form-item label="账号描述" prop="description">
        <el-input
          v-model="formInfo.description"
          type="textarea"
          :rows="5"
          placeholder="请输入账号描述"
        ></el-input>
      </el-form-item>
    </el-form>
    <div class="dialog-btns">
      <el-button
        type="primary"
        v-uem-record="{ operationModule: '添加账号' }"
        @click="saveInfo"
      >
        确定
      </el-button>
      <el-button
        v-uem-record="{ operationModule: '取消添加账号' }"
        @click="cancel"
      >
        取消
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, reactive, toRefs, onMounted } from 'vue';
import { useAppStore } from '@/stores/app';
const emit = defineEmits(['refresh', 'cancel']);
const props = defineProps([
  'accountInfor',
  'isEdit'
]);
const {
  accountInfor,
  isEdit
} = toRefs(props);
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
const app = useAppStore();
import { 
 addAccountData,
 updateAccountData,
 getRegion,
} from '@/api/api';

const addAccountFormRef = ref<FormInstance>();
const formRules = reactive<FormRules<any>>({
  name: [
    { required: true, message: '请输入', trigger: 'blur' }
  ],
  domainName: [
    { required: true, message: '请输入', trigger: 'blur' }
  ],
  userName: [
    { required: true, message: '请输入', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入', trigger: 'blur' }
  ],
  endpoint: [
    { required: true, message: '请输入', trigger: 'blur' }
  ],
});
const formInfo = ref({});
const editPassword = ref(false);

const regionOptions = ref([]);

const getRegionData = () => {
  getRegion().then(res => {
    if (res.code === 200) {
      regionOptions.value = res.data;
    }
  });
};

const saveInfo = () => {
  if (!addAccountFormRef.value) {
    return;
  }
  addAccountFormRef.value.validate((valid) => {
    if (valid) {
      if(isEdit.value) {
        handleUpdate();
      } else {
        handleAdd();
      }
    }
  })
};

const handleAdd = () => {
  addAccountData(
    {
      data: {
        projectId: app.projectInfo?.projectId,
        ...formInfo.value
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
};
const handleUpdate = () => {
  updateAccountData(
    {
      data: {
        projectId: app.projectInfo?.projectId,
        ...formInfo.value
      }
    },
  ).then(res => {
    if(res.code === 200) {
      ElMessage({
        type: 'success',
        message: '修改成功',
      });
      emit('refresh');
    }
  })
};

const cancel = () => {
  emit('cancel');
};

watch(
  () => accountInfor,
  () => {
    formInfo.value = isEdit.value ? {
      ...accountInfor.value
    } : {}
  },
  {
    immediate: true,
    deep: true
  },
);

onMounted(() => {
  getRegionData();
});

</script>

<style lang="less" scoped>
.account-form-container{
  .dialog-btns{
    text-align: center;
    margin-top: 30px;
  }
}
</style>
