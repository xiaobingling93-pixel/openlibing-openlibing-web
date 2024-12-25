<template>
  <div class="anti-poisoning">
    <div class="header-menu">
      <!-- <el-menu
        class="menu"
        :default-active="
          $route.path.includes('codeQuality')
            ? '/quality/codeQuality'
            : $route.path
        "
        mode="horizontal"
        @select="handleSelect"
        router
      >
        <el-menu-item index="/code/dailychecks">CodeCheck</el-menu-item>
        <el-menu-item index="/antipoisoning/poisoningdetail"
          >AntiPoison</el-menu-item
        >
      </el-menu> -->
      <HeaderMenu
        :defaultActive="
        $route.path.includes('/compileresult')
            ? '/code/dailychecks'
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
import { mapGetters } from 'pinia'
import storage from '@/majun/src/judge/storage'
export default {
  computed: {
    activeName () {
      return this.$route.path.includes('repo') ? 'repo' : 'poisoning'
    },
    ...mapGetters([
      'getCommunity'
    ])
  },
  watch: {},
  data () {
    return {
      menus: [
        {
          label: 'CodeCheck',
          index: '/code/dailychecks'
        },
        {
          label: 'AntiPoison',
          index: '/antipoisoning/poisoningdetail'
        }
      ]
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
    },
    handleSourceClean () {
      if (this.getCommunity && this.getCommunity[1] === 'openeuler') {
        this.menus[2].hide = false
      } else {
        if (this.$route.path === '/sourceClean/index') {
          this.$router.replace('/antipoisoning/poisoningdetail')
        }
      }
    }
  },
  mounted () {
    if (this.$route.fullPath === '/antipoisoning') {
      this.$router.replace('/antipoisoning/poisoningdetail')
    }
    if (storage.isProductEnvironment()) {
      this.menus[0] = {
        label: 'CodeCheck',
        index: '/code/dailychecks'
      }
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
