<template>
  <el-dialog v-model="visible" :title="title" width="600px" @close="closeDialog">
    <el-form :model="formData" class="dialog-form" label-width="auto">
      <el-form-item label="产品/项目" prop="departmentName">
        <el-input v-model="formData.departmentName" disabled></el-input>
      </el-form-item>
      <el-form-item label="CMC名称" prop="CMCName">
        <el-input v-model="formData.CMCName" placeholder="请输入CMC名称"></el-input>
      </el-form-item>
      <el-form-item label="描述" prop="remark">
        <el-input v-model="formData.description" placeholder="请输入描述内容"></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary">确定</el-button>
        <el-button @click="closeDialog">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>

import { computed, onMounted, reactive, toRefs } from 'vue';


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

let formData = reactive({
  departmentId: '',
  departmentName: '',
  CMCName: '',
  description: '',
  level: '',
  productId: ''
})


function closeDialog() {
  emits('close')
}

onMounted(() => {
  formData = {
    ...departmentData.value
  }
})
</script>

<style scoped lang="less">
.dialog-form {
  padding: 0 20px;
}
</style>