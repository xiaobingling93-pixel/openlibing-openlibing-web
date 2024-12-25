<template>
  <div>
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane :label="$t('ruleConfigure.CodeRepositoryManagement')" name="reposApply">
        <transition name="fadeo">
          <repos-apply
            :switchForm.sync="switchForm"
            ref="apply"
            @handleRowEditor="handleEdited"
          />
        </transition>
      </el-tab-pane>
      <el-tab-pane :label="$t('ruleConfigure.AllApplications')" name="allReposApply">
        <all-repos-apply ref="allApply" />
      </el-tab-pane>
    </el-tabs>
    <el-dialog
      v-if="switchForm"
      :visible.sync="switchForm"
      :title="$t('ruleConfigure.WarehouseInformationEntry')"
      width="70%"
      custom-class="backendDialog"
      @close="closeDialog"
    >
      <repos-apply-form
        :switchForm.sync="switchForm"
        :formData="formData"
        :disabled="formDisabled"
        @upDatedApplyList="upDatedApplyList"
      />
    </el-dialog>
  </div>
</template>

<script>
import ReposApply from './children/ReposApply.vue'
import ReposApplyForm from './children/ReposApplyForm.vue'
import AllReposApply from './children/AllReposApply.vue'

export default {
  data () {
    return {
      activeName: 'reposApply',
      switchForm: false,
      formData: {},
      formDisabled: false
    }
  },
  components: {
    ReposApply,
    ReposApplyForm,
    AllReposApply
  },
  watch: {
    $route: {
      immediate: true,
      deep: true,
      handler (route) {
        let { name } = route.query
        name ? (this.activeName = name) : (this.activeName = 'reposApply')
      }
    }
  },
  computed: {},

  mounted () {
    this.$nextTick(() => {
      this.isAllApply()
    })
  },

  methods: {
    handleClick (tab) {
      let { name } = tab
      this.$router.push({ path: this.$route.path, query: { name } })
      this.switchForm = false
      this.isAllApply()
    },
    handleEdited (row, type) {
      this.formData = row
      this.formDisabled = type === 'view'
    },
    upDatedApplyList () {
      this.formData = {}
      this.$refs['apply'] && this.$refs['apply'].reposApplyInfo()
    },
    isAllApply () {
      try {
        if (this.activeName === 'allReposApply') {
          this.$refs['allApply'].reposApplyInfo()
        } else if (this.activeName === 'reposApply') {
          this.$refs['apply'].reposApplyInfo()
        }
      } catch (error) {
        throw new Error(error)
      }
    },
    closeDialog () {
      this.switchForm = false
      this.formDisabled = false
    }
  }
}
</script>
<style lang="less" scoped>

</style>
<style lang="less">
.fadeo-enter-active {
  transition: all 1s;
}

.fadeo-enter {
  transform: translateX(10px);
  opacity: 0;
}
</style>
