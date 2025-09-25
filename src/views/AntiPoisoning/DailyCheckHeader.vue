<template>
  <div class="anti-poisoning">
    <div class="header-menu">
      <HeaderMenu
        :defaultActive="
        $route.path.includes('/compileresult')
            ? '/apps/versionCheck/incrementchecks'
            : $route.path
        "
        :menus="menus"
      ></HeaderMenu>
    </div>
    <div class="poisoning-content">
      <router-view> </router-view>
    </div>
  </div>
</template>

<script>
import HeaderMenu from '@/components/HeaderMenu.vue';
export default {
  computed: {
    activeName () {
      return this.$route.path.includes('repo') ? 'repo' : 'poisoning'
    },
  },
  watch: {},
  components: {
    HeaderMenu
  },
  data () {
    return {
      menus: [
        {
          label: 'CodeCheck',
          index: '/apps/versionCheck/incrementchecks'
        },
        {
          label: 'AntiPoison',
          index: '/apps/versionCheck/antipoisoning'
        }
      ]
    }
  },
  methods: {

  },
  mounted () {
    if (this.$route.fullPath === '/antipoisoning') {
      this.$router.replace('/apps/versionCheck/antipoisoning')
    }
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
