<template>
<div class="basic-info-container">
  <div class="basic-info">
    <div class="cl-basic-item">
      <div class="cl-label"><span>组织</span></div>
      <div class="cl-input">
        <el-input
          :value="renameProjectName(taskParmas.taskName)"
          :disabled="true"
        ></el-input>
      </div>
    </div>
    <div class="cl-basic-item">
      <div class="cl-label"><span>仓库</span></div>
      <div class="cl-input">
        <el-input
          :value="taskParmas.repo"
          :disabled="true"
        ></el-input>
      </div>
    </div>
    <div class="cl-basic-item">
      <div class="cl-label"><span>分支</span></div>
      <div class="cl-input">
        <el-input
          :value="taskParmas.branch"
          :disabled="true"
        ></el-input>
      </div>
    </div>
  </div>
</div>

</template>

<script>
import { deletTask } from '@/majun/src/api/Inspection'
import { deleteTip } from '@/majun/src/utils/loading'
import { getRepoDetal } from '@/majun/src/api/antiPoisoning'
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
      return { ...this.$route.params, ...this.$route.query }
    }
  },

  async created () {
    const { result } = await getRepoDetal({ id: this.$route.params.repoId })
    this.repoDetal = result
  },

  methods: {
    handleDelete () {
      const  { project, repo, branch } = this.taskParmas
      deleteTip({
        id: {
          taskId: this.$route.params.taskId,
          projectName: project,
          branchName: branch,
          repoName: repo
        },
        tipMessage: '当前任务',
        deletTask
      })
    }
  }
}
</script>
<style lang="less" scoped>

</style>
