<template>
  <div class="anti-poisoning">
    <div class="header-menu">
      <HeaderMenu
        :defaultActive="
          $route.path.includes('codeQuality')
            ? '/management/quality/codeQuality'
            : $route.path
        "
        :menus="[
          {
            label: 'CodeCheck',
            index: '/code/incrementchecks'
          },
          {
            label: 'AntiPoison',
            index: '/increment/antipoisoning/poisoningdetail'
          }
        ]"
      ></HeaderMenu>
    </div>
    <div class="poisoning-content">
      <router-view> </router-view>
    </div>
  </div>
</template>

<script>
export default {
  computed: {
    activeName () {
      return this.$route.path.includes('repo') ? 'repo' : 'poisoning'
    }
  },
  methods: {
    handleClick ({ name }) {
      switch (name) {
        case 'repo':
          this.$router.push('/antipoisoning/repoconfig')
          break
        default:
          this.$router.push('/antipoisoning/poisoningdetail')
          this.$ebus.$emit('GO_BACK')
          break
      }
    }
  },
  mounted () {
    if (this.$route.fullPath === '/antipoisoning') {
      this.$router.replace('/antipoisoning/poisoningdetail')
    }
    this.setIssueCount({
      codeNum: 0,
      sensitiveNum: 0,
      fossNum: 0
    })
  }
}
</script>

<style lang="less" scoped>
.anti-poisoning {
  height: 100%;
  overflow-y: auto;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
  .header-menu {
    background: white;
    padding: 0 20px;
  }
  .poisoning-content {
    flex: 1;
    overflow-y: auto;
  }
  // height: calc(100vh - 120px);

  .tab {
    padding: 20px 20px 0;
  }
}
</style>
