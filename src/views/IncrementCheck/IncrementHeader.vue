<template>
  <div class="anti-poisoning">
    <div class="header-menu">
      <HeaderMenu
        :defaultActive="$route.path"
        :menus="[
          {
            label: 'CodeCheck',
            index: '/apps/entryCheck/incrementchecks'
          },
          {
            label: 'AntiPoison',
            index: '/apps/entryCheck/antipoisoning'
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
import HeaderMenu from '@/components/HeaderMenu.vue';
export default {
  components: {
    HeaderMenu
  },
  computed: {
    activeName () {
      return this.$route.path.includes('repo') ? 'repo' : 'poisoning'
    }
  },
  methods: {},
  mounted () {
    if (this.$route.fullPath === '/antipoisoning') {
      this.$router.replace('/apps/entryCheck/antipoisoning')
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
