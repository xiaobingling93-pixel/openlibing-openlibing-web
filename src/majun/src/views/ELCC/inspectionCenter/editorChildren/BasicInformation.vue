<template>
  <div class="basic-info-container">
    <div class="basic-info">
      <div class="cl-basic-item">
        <div class="cl-label"><span>{{ $t('vulnerabilityScanning.task') }}</span></div>
        <div class="cl-input">
          <el-input :value="taskParmas.taskName" :disabled="true"></el-input>
        </div>
      </div>
      <div class="cl-basic-item">
        <div class="cl-label"><span>{{ $t('common.project') }}</span></div>
        <div class="cl-input">
          <el-input
            :value="renameProjectName(taskParmas.project)"
            :disabled="true"
          ></el-input>
        </div>
      </div>
      <div class="cl-basic-item">
        <div class="cl-label"><span>{{ $t('common.repo') }}</span></div>
        <div class="cl-input">
          <el-input :value="taskParmas.repo" :disabled="true"></el-input>
        </div>
      </div>
      <div class="cl-basic-item">
        <div class="cl-label"><span>{{ $t('common.branch') }}</span></div>
        <div class="cl-input">
          <el-input :value="taskParmas.branch" :disabled="true"></el-input>
        </div>
      </div>
    </div>
    <div class="basic-info-bottom" v-if="!isPoison">
      <div class="cl-delete-task">
        <div class="isDelete">{{ $t('ruleConfigure.isDeleteTask') }}</div>
        <div class="delete-tip">
          {{ $t('ruleConfigure.deleteTaskTip') }}
        </div>
      </div>
      <el-button type="danger" @click="handleDelete">{{ $t('ruleConfigure.deleteTask') }}</el-button>
    </div>
  </div>
</template>

<script>
import { deletTask } from '@/majun/src/api/Inspection'
import { deleteTip } from '@/majun/src/utils/loading'
export default {
  data () {
    return {
      repoDetal: {}
    }
  },

  components: {},

  computed: {
    isPoison () {
      return this.$route.path.includes('inspection-editor')
    },
    taskParmas () {
      if (this.isPoison) {
        return this.repoDetal
      } else {
        return { ...this.$route.params, ...this.$route.query }
      }
    }
  },

  async created () {
  },

  methods: {
    handleDelete () {
      const  { codecheckTaskId, project, repo, branch } = this.taskParmas
      deleteTip({
        id: {
          taskId: codecheckTaskId,
          projectName: project,
          branchName: branch,
          repoName: repo
        },
        tipMessage: this.$t('ruleConfigure.CurrentTask'),
        deleteCb: deletTask
      }).then(code => {
        if (code === 200) {
          this.$router.replace('/inspection')
        }
      })
    }
  }
}
</script>
<style lang="less" scoped>
</style>
