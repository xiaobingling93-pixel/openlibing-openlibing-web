<template>
  <div class="advanced-options">
    <el-form label-position="top">
      <el-form-item :label="$t('ruleConfigure.CustomImage')">
        <el-input v-model="image" style="width: 50%; padding-right: 30px" size="small" :disabled="operation === 'read'"/>
        <el-button v-if="operation === 'read'" type="primary" @click="edit">
          {{ $t('cve.edit') }}
        </el-button>
        <el-button v-else size="medium" type="success" @click="save">
          {{ $t('CVETable.save') }}
        </el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getCustomImage, setCustomImage } from '@/api/Inspection'

const route = useRoute()

const image = ref('')
const operation = ref('read')

const taskParams = computed(() => ({
  ...route.params,
  ...route.query
}))

function edit () {
  operation.value = 'edit'
}

async function save () {
  await setCustomImage({
    taskId: taskParams.value.compileTaskId,
    value: image.value,
    key: 'customImage'
  })
  operation.value = 'read'
  ElMessage.success(t('ruleConfigure.ModifiedSuccessfully'))
}

async function getImage () {
  const res = await getCustomImage({ taskId: taskParams.value.compileTaskId })
  const item = res.result.info.find(i => i.key === 'customImage')
  image.value = item?.value || ''
}

onMounted(() => {
  getImage()
})
</script>

<style lang="less" scoped>
.advanced-options {
  padding: 15px;
}
</style>
