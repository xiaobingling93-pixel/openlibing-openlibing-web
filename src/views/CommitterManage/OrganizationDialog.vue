<template>
  <el-dialog v-model="visible" :title="title" width="600px" @close="closeDialog(false)">
    <el-form :model="formData" class="dialog-form" label-width="auto">
      <el-form-item label="产品/项目" prop="departmentName">
        <el-input v-model="formData.departmentName" disabled></el-input>
      </el-form-item>
      <el-form-item label="CMC名称" prop="CMCName">
        <el-input v-model="formData.cmcName" placeholder="请输入CMC名称"></el-input>
      </el-form-item>
      <el-form-item label="描述" prop="remark">
        <el-input v-model="formData.description" placeholder="请输入描述内容"></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="submit">确定</el-button>
        <el-button @click="closeDialog(false)">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>

import { computed, onMounted, ref, toRefs } from 'vue';
import { addCmc, updateCmc } from '@/api/api';
import { ElMessage } from 'element-plus';


const emits = defineEmits(['close']);
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  dialogType: {
    type: String,
    default: 'init'
  },
  departmentData: {
    type: Object,
  },
})

const { visible, departmentData, dialogType } = toRefs(props)

const title = computed(() => {
  return dialogType.value === 'init' ? '初始化CMC' : '编辑CMC'
})

let formData = ref({
  departmentId: '',
  departmentName: '',
  cmcName: '',
  description: '',
  level: '',
  productId: '',
  cmcId: ''
})

async function submit() {
  let api = dialogType.value === 'init' ? addCmc : updateCmc
  let text = dialogType.value === 'init' ? '初始化CMC信息成功' : '更新CMC信息成功'
  const param = {
    departmentId: formData.value.departmentId,
    departmentName: formData.value.departmentName,
    cmcName: formData.value.cmcName,
    cmcId: formData.value.cmcId,
    description: formData.value.description,
    level: formData.value.level,
    productId: formData.value.productId,
  }
  await api({
    data: {...param}
  }).then(res => {
    const { code, data, msg } = res
    if(code === 200) {
      ElMessage.success(text)
      closeDialog(true)
    }
  })
}

function closeDialog(refresh) {
  emits('close', refresh)
}

onMounted(() => {
  formData.value = {
    ...departmentData.value
  }
})
</script>

<style scoped lang="less">
.dialog-form {
  padding: 0 20px;
}
.dialog-footer {
  text-align: center;
}
</style>