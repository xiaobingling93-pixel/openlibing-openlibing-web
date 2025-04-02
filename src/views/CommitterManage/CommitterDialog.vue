<template>
  <el-dialog v-model="visible" :title="dialogTitle"
             width="600" @close="closeDialog">
    <div class="dialog-form">
      <ContactInformation v-if="!committerData?.committerId" @getFormInfor="getFormInline"/>
      <el-form :model="formData" class="mt-10" label-width="auto" :rules="rules">
        <el-form-item label="账号名" prop="userName">
          <el-input v-model="formData.userName" disabled></el-input>
        </el-form-item>
        <el-form-item label="唯一标识" prop="userEmail">
          <el-input v-model="formData.userEmail" disabled></el-input>
        </el-form-item>
        <el-form-item label="真实姓名" prop="name">
          <el-input v-model="formData.name" placeholder="请输入真实姓名"></el-input>
        </el-form-item>
        <el-form-item label="工作语言" prop="language">
          <el-input v-model="formData.language" placeholder="请输入工作语言"></el-input>
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="formData.role" placeholder="请选择角色">
            <el-option value="CMC主任" label="CMC主任"></el-option>
            <el-option value="普通Committer" label="普通Committer"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="remark">
          <el-input v-model="formData.description" placeholder="请输入描述内容"></el-input>
        </el-form-item>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="confirm">确定</el-button>
        <el-button @click="closeDialog">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>

import { computed, reactive, ref, toRefs } from 'vue';
import ContactInformation from '@/components/ContactInformation.vue';

const emits = defineEmits(['close']);
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  committerData: {
    type: Object
  }
})

const { visible, committerData } = toRefs(props)

const dialogTitle = computed(() => {
  return committerData.value?.committerId ? '修改Committer' : '新增Committer'
})
const formData = reactive({
  userName: '',
  userEmail: '',
  name: '',
  language: '',
  role: '普通Committer',
  description: '',
  committerId: '',
  cmcId: '',
})
const rules = ref( {
  userName: [{ required: true, message: '请输入Committer用户账户名', trigger: 'blur' }],
  userEmail: [{ required: true, message: '请输入Committer用户标识', trigger: 'blur' }],
  language: [{ required: true, message: '请输入Committer工作语言', trigger: 'change' }],
  role: [{ required: true, message: '请选择Committer角色', trigger: 'change' }]
});
const userInfo = ref({
  userName: '',
  userEmail: '',
  name: '',
  userId: '',
})

function getFormInline(value) {
  const param = {
    ...formData
  }
}

function confirm() {

}

function closeDialog() {
  emits('close')
}
</script>

<style scoped lang="less">
.mt-10 {
  margin-top: 10px;
}
.dialog-form {
  padding: 0 20px;
}
</style>