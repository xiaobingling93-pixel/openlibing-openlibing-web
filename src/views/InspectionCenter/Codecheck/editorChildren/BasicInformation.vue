<template>
  <div class="basic-info-container">
    <div class="cl-basic-item">
      <div class="cl-label"><span>{{ $t('vulnerabilityScanning.task') }}</span></div>
      <div class="cl-input">
        <el-input v-model="taskParams.taskName" disabled />
      </div>
    </div>
    <div class="cl-basic-item">
      <div class="cl-label"><span>{{ $t('common.project') }}</span></div>
      <div class="cl-input">
        <el-input v-model="taskParams.project" disabled />
      </div>
    </div>
    <div class="cl-basic-item">
      <div class="cl-label"><span>{{ $t('common.repo') }}</span></div>
      <div class="cl-input">
        <el-input v-model="taskParams.repo" disabled />
      </div>
    </div>
    <div class="cl-basic-item">
      <div class="cl-label"><span>{{ $t('common.branch') }}</span></div>
      <div class="cl-input">
        <el-input v-model="taskParams.branch" disabled />
      </div>
    </div>

    <div v-if="!isPoison" class="basic-info-bottom" style="margin-top: 20px">
      <div class="cl-delete-task">
        <div class="isDelete">{{ $t('ruleConfigure.isDeleteTask') }}</div>
        <div class="delete-tip">{{ $t('ruleConfigure.deleteTaskTip') }}</div>
      </div>
      <el-button type="danger" @click="handleDelete">{{ $t('ruleConfigure.deleteTask') }}</el-button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const isPoison = computed(() => route.path.includes('inspection-editor'))
const taskParams = computed(() => ({ ...route.params, ...route.query }))

function handleDelete () {
  const { codecheckTaskId, project, repo, branch } = taskParams.value
  deleteTip({
    id: {
      taskId: codecheckTaskId,
      projectName: project,
      branchName: branch,
      repoName: repo
    },
    tipMessage: t('ruleConfigure.CurrentTask'),
    deleteCb: deletTask
  }).then(code => {
    if (code === 200) router.replace({name: 'inspection'})
  })
}
</script>

<style lang="less" scoped>
.cl-basic-item {
  margin-top: 10px;
  display: flex;
  flex-direction: row;
  align-items: center;
  .cl-label {
    width: 150px;
  }
  .cl-input {
    margin-left: 20px;
    width: 300px;
  }
}
</style>
