<template>
  <div class="app-wrapper">
    <ztree-com class="sidebar-container" />
    <div class="main-container">
      <!-- <app-main /> -->
      <router-view />
    </div>
  </div>
</template>

<script>
import ResizeMixin from '@/sca/src/layout/mixin/ResizeHandler';
import ztreeCom from './ztreeCompent';
export default {
  name: 'Layout',
  components: {
    ztreeCom,
  },
  mixins: [ResizeMixin],
  computed: {
    classObj() {
      return {
        withoutAnimation: this.sidebar.withoutAnimation,
      };
    },
  },
  methods: {
    handleClickOutside() {},
  },
};
</script>

<style lang="scss" scoped>
@import '@/sca/src/styles/mixin.scss';
@import '@/sca/src/styles/variables.scss';

.app-wrapper {
  @include clearfix;
  position: relative;
  height: 100%;
  width: 100%;
  &.mobile.openSidebar {
    position: fixed;
    top: 0;
  }
}
.drawer-bg {
  background: #000;
  opacity: 0.3;
  width: 100%;
  top: 0;
  height: 100%;
  position: absolute;
  z-index: 999;
}

.fixed-header {
  position: fixed;
  top: 0;
  right: 0;
  z-index: 9;
  width: calc(100% - #{$sideBarWidth});
  transition: width 0.28s;
}

.hideSidebar .fixed-header {
  width: calc(100% - 54px);
}

.mobile .fixed-header {
  width: 100%;
}
</style>
