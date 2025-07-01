<template>
  <el-dialog v-if="visible" v-model="visible" :close-on-click-modal="false"
             title="分配Committer" width="800px" @close="closeDialog(false)">
    <el-transfer v-model="checkedList" :data="committers" class="field-transfer"
                 filterable filter-placeholder="请输入用户名信息" :titles="['待选择Committer','已选择Committer']">
      <template #default="{ option }">
        <el-tooltip :content="option.label" trigger="hover" effect="light"
                    :show-after="200" placement="top">
          <span>{{ option.label }}</span>
        </el-tooltip>
      </template>
    </el-transfer>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="confirm">保存</el-button>
        <el-tooltip :show-after="300" content="保存数据变动并同步至代码仓" trigger="hover">
          <el-button type="primary" @click="saveAndIssued">保存并下发</el-button>
        </el-tooltip>
        <el-button @click="closeDialog(false)">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, onMounted, ref, toRefs } from 'vue';
import { fieldAssociateCommitter, queryCmcAllCommitter } from '@/api/api';
import { ElMessage } from 'element-plus';

const emits = defineEmits(['close', 'issued']);
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  fieldRowData: {
    type: Object
  },
  departmentData: {
    type: Object
  },
})
const { visible, fieldRowData, departmentData } = toRefs(props)
const committers = ref([])
const checkedList = ref([])

const checkedCommitterList = computed(() => {
  return committers.value.filter(item => checkedList.value.includes(item.committerId))
})

function queryCommitterAll() {
  queryCmcAllCommitter(
    {
      params: {
        cmcId: departmentData.value.cmcId
      }
    }
  ).then(res => {
    if (res.code === 200) {
      committers.value = res?.data?.list?.map(item => {
        return {
          ...item,
          key: item.committerId,
          label: item.userName + (item.name ? `（${item.name}）` : '')
        }
      })
    }
  })
}

async function confirm() {
  const result = await saveChange()
  if (!result) {
    return
  }
  ElMessage.success({
    message: '关联Committer成功',
    duration: 500
  })
  closeDialog(true)
}

async function saveChange() {
  if (!validateFieldPlatForm()) {
    return false
  }
  const param = {
    fieldId: fieldRowData.value.fieldId,
    committerIds: checkedList.value
  }
  const res = await fieldAssociateCommitter({
    data: { ...param }
  })
  return res.code === 200;
}

function closeDialog(refresh) {
  emits('close', refresh)
}

function validateFieldPlatForm() {
  const noPlatformList = checkedCommitterList.value.filter(item => !item?.userPlatform?.includes(fieldRowData.value.platform))
  if (noPlatformList && noPlatformList.length > 0) {
    const noPlatformIdList = noPlatformList.map(item => item.userName).slice(0,3).join(',')
    ElMessage.warning(`${noPlatformIdList}等Committer未绑定${fieldRowData.value.platform}三方账号，无法分配该责任田`)
    return false
  }
  return true
}

async function saveAndIssued() {
  const result = await saveChange()
  if (!result) {
    return
  }
  emits('issued', fieldRowData.value)
  closeDialog(true)
}

onMounted(async () => {
  await queryCommitterAll()
  checkedList.value = fieldRowData.value?.committers?.map(committer => committer.committerId) || []
})
</script>

<style scoped lang="less">
.field-transfer {
  text-align: center;
  :deep(.el-transfer-panel) {
    width: auto;
    max-width: 290px;
  }
}
.dialog-footer {
  text-align: center;
}
</style>