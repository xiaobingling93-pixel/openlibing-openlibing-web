<template>
  <section class="app-main">
    <transition name="fade-transform" mode="out-in">
      <router-view />
    </transition>
  </section>
</template>

<script>
export default {
  name: 'AppMain',
  computed: {},
};
</script>

<style scoped>
.app-main {
  /*50 = navbar  */
  /* height: calc(100vh - 49px); */
  flex: 1;
  overflow: auto;
  /* width: 100%; */
  margin: 0 20px 20px;
}
.fixed-header + .app-main {
  padding-top: 50px;
}
</style>

<style lang="scss">
// fix css style bug in open el-dialog
.el-popup-parent--hidden {
  .fixed-header {
    padding-right: 15px;
  }
}
</style>
