<template>
  <div class="quality">
    <div class="header-menu">
      <el-menu
        :default-active="$route.path.includes('codeQuality')?'/management/quality/codeQuality':$route.path"
        mode="horizontal"
        router
      >
        <el-menu-item index="/management/quality/committerver">{{$t('controlCenter.commit')}}</el-menu-item>
        <!-- <el-menu-item v-if="!canHandle('cmertric:query')"  index="/quality/codeQuality">{{$t('controlCenter.cmertric')}}</el-menu-item> -->
        <el-menu-item  index="/management/quality/codeQuality">{{$t('controlCenter.cmertric')}}</el-menu-item>
      </el-menu>
    </div>
    <div class="main">
      <router-view></router-view>
    </div>
  </div>
</template>

<script>
export default {
  beforeCreate () {
    if (this.$route.path === '/code/quality') {
      this.$router.replace('/code/quality/committerver')
    }
  }
}
</script>

<style lang='less' scoped>
.quality {
  height: 100%;
  width: 100%;
  overflow: hidden;
  background: #ffffff;
  border-radius: 12px;
  .header-menu {
    padding: 0 20px;
    background: white;
  }
  .main {
    height: calc(100% - 60px);
  }
}
</style>
<style lang="less">
.quality {
  .header-menu .el-menu .el-menu-item {
    font-size: 16px;
    color: #333333;
    &.is-active{
      color: #4971ff;
      font-weight: bold;
    }
  }
}
</style>
