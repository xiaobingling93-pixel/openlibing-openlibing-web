<template>
  <div class="issueMain-container">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane :label="$t('common.issueTrack')" name="issue">
      </el-tab-pane>
      <el-tab-pane :label="$t('common.commentDetail')" name="comment">
      </el-tab-pane>
    </el-tabs>
    <router-view></router-view>
  </div>
</template>

<script>
export default {
  data () {
    return {
      // activeName: 'issue',
    }
  },
  components: {},

  computed: {
    activeName: {
      get () {
        return this.$route.path.includes('comment') ? 'comment' : 'issue'
      },
      set () {
        return this.$route.path.includes('comment') ? 'comment' : 'issue'
      }
    }
  },

  mounted () {},

  methods: {
    handleClick (tab) {
      const { paneName } = tab
      this.$router.push(`/management/feedback/${paneName}`)
    }
  }
}
</script>
<style lang="less" scoped>
.issueMain-container {
  min-width: 1500px;
}
</style>
