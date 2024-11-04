<template>
  <div class="personal-scand-task-infor">
    <analysiseTabList
      v-loading="getInforLoading"
      :only-detail="onlyDetail"
      :type="type"
      :choose-scand="chooseScand"
    />
  </div>
</template>
<script>
import softWareCompent from '@/sca/src/api/softWareCompent'
import analysiseTabList from '@/sca/src/views/PRComponentAnalysis/components/analysisTable'
export default {
  name: 'PersonalScandTask',
  components: {
    analysiseTabList
  },
  data() {
    return {
      getInforLoading: true,
      chooseScand: {},
      type: 'person',
      onlyDetail: true // 只显示扫描结果信息
    }
  },
  mounted() {
    this.init()
  },
  methods: {
    init() {
      let scanId = ''
      if (this.$route) {
        if (this.$route.query && this.$route.query.scanId) {
          scanId = this.$route.query && this.$route.query.scanId
          this.type = this.$route.query && this.$route.query.type || 'person'
          this.$router.replace({ name: this.$route.name, params: { scanId: scanId, type: this.type }})
        } else if (this.$route.params && this.$route.params.scanId) {
          scanId = this.$route.params && this.$route.params.scanId
          this.type = this.$route.params && this.$route.params.type
        }
      }
      if (!scanId) {
        this.$router.push({ path: '/componentAnalysis' })
      }
      this.getInforLoading = true
      if (this.type === 'person') {
        softWareCompent.queryPersonalScandInfor({ scanId: scanId }).then(res => {
          this.getInforLoading = false
          this.chooseScand = res && res.data || {}
        })
      } else {
        // 查询版本的代码仓信息
        softWareCompent.queryVersionBranch({ scanId: scanId }).then(res => {
          this.getInforLoading = false
          this.chooseScand = res && res.data || {}
          if (this.chooseScand) {
            this.chooseScand.id = scanId
          }
        })
      }
    },
    beforeDestroy() {
    }
  }
}
</script>
<style lang="scss" scoped>
.personal-scand-task-infor {
  height: 100%;
}
</style>

