<template>
  <el-menu
    :default-active="routePath"
    background-color="#ffffff"
    text-color="#191A35"
    active-text-color="#4971FF"
    class="back-el-menu"
    :collapse="getCollapse"
    router
  >
    <div @click="linkHome" class="logoName">
      <!-- <i class="iconfont icon-logo"></i>
      <span v-if="!getCollapse">MAJUN</span> -->
      <img
        v-if="!getCollapse"
        src="@/majun/src/assets/images/management/logo.png"
        alt="logo"
      />
      <img
        v-else
        style="width:41px;margin-left:10px;margin-top: 10px;"
        src="@/majun/src/assets/images/management/logo_close.png"
        alt="logo"
      />
    </div>
    <menu-tree :data-list="getAsideMenu" :is-pre="false" popperClass="back-menu-tooltip"/>
  </el-menu>
</template>

<script>
import { asideMenu } from '@/majun/src/mock/data'
import { mapGetters, mapState } from 'pinia'
export default {
  data () {
    return {
      asideMenu
    }
  },
  components: {},
  computed: {
    routePath () {
      switch (true) {
        case this.$route.path === '/management/addreleasenote':
          return '/management/releasenote'
        case this.$route.path.includes('/management/updatereleasenote'):
          return '/management/releasenote'
        case this.$route.path.includes('/management/ruleconfigure'):
          return '/management/ruleconfigure'
        case this.$route.path.includes('/management/ruleset/customConfig'):
          return '/management/ruleconfigure'
        case this.$route.path.includes('/management/poisoningRuleset/customConfig'):
          return '/management/poisoningRuleconfigure'
        case this.$route.path.includes('/management/feedback'):
          return '/management/feedback/issue'
        case this.$route.path.includes('/management/swr'):
          return '/management/swr'
        case this.$route.path.includes('/management/sensitive'):
          return '/management/sensitiveConfigure'
        case this.$route.path.includes('/management/quality'):
          return '/management/quality/committerver'
        default:
          return this.$route.path
      }
    },
    ...mapGetters(['getCollapse', 'getAsideMenu'])
  },
  watch: {
    '$route': {
      deep: true,
      immediate: true,
      handler (newVal, oldVal) {
        if (
          (newVal && newVal.path === '/management') &&
            (oldVal && !oldVal.path.includes('management'))
        ) {
          this.defaltRoute()
        }
      }
    }
  },
  methods: {
    ...mapState(['changeAMenu']),
    linkHome () {
      this.$router.push('/')
    },
    changeMenu (tag) {
      this.changeAMenu(tag)
    },
    fomartMenu () {
      this.asideMenu.forEach(item => {
        if (item.children) {
          item.children = item.children.filter(element => {
            if (element.auth) {
              return true
            } else {
              return true
            }
          })
        }
      })
      this.asideMenu = this.asideMenu.filter(item => {
        if (item.auth) {
          return true
        } else {
          if (item.children) {
            return item.children.length
          }
          return true
        }
      })
    },
    defaltRoute () {
      if (this.getAsideMenu[0].children) {
        this.changeMenu(this.getAsideMenu[0].children[0])
        this.$router.replace(this.getAsideMenu[0].children[0].path)
      } else {
        this.changeMenu(this.getAsideMenu[0])
        this.$router.replace(this.getAsideMenu[0].path)
      }
    }
  },

  created () {
    if (this.$route.path === '/management' && this.getAsideMenu[0]) {
      this.defaltRoute()
    }
  }
}
</script>
<style lang="less" scoped>
.logoName {
  display: flex;
  align-items: center;
  height: 68px;
  cursor: pointer;
  background-color: #3357DF;
  margin-top: -8px;
}
.el-aside .el-menu {
  height: 100%;
  border: 0;
  border-right: none;
}
</style>

<style lang="less">
.back-el-menu {
  min-height: 100vh;
  .el-menu-item-group__title {
    padding: 0 !important;
  }
}
.back-el-menu:not(.el-menu--collapse) {
  width: 230px;
}
.back-el-menu,
.back-menu-tooltip.el-menu--vertical{
  .el-menu-item {
    // background-color: #ffffff !important;
    display: flex;
    align-items: center;
    padding: 0;
    color: #191A35;
    &::before{
      content: '';
      display: block;
      width: 5px;
      height: 5px;
      background-color: #191A35;
      border-radius: 50%;
      margin-left: 15px;
      margin-right: 10px;
    }
    .title{
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
  .el-submenu__title span{
    margin-left: 15px;
    font-size: 16px;
    color: #000000;
  }
  .el-submenu__title:focus,
  .el-submenu__title:hover {
    outline: 0 !important;
    background: #EDF0FF !important;
  }
  .el-menu-item:hover,
  .el-menu-item.is-active {
    outline: 0 !important;
    background-color: #EDF0FF !important;
    &::before{
      background-color: #4971FF
    }
  }
}
</style>
