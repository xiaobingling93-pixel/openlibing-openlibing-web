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
  /* flex: 1; */
  overflow: auto;
  padding: 0 20px;
}
.fixed-header + .app-main {
  padding-top: 50px;
}
</style>

<style lang="less">
.el-popup-parent--hidden {
  .fixed-header {
    padding-right: 15px;
  }
}
</style>
