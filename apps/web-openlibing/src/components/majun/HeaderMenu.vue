<template>
  <el-menu
    class="majun-component-header-menu"
    :default-active="defaultActive"
    mode="horizontal"
    @select="handleSelect"
    router
  >
    <template v-for="item in menus" :key="item.label">
      <template v-if="!item.hide">
        <el-sub-menu v-if="item.children" :index="item.index">
          <template #title>{{ item.label }}</template>
          <template v-for="route in item.children" :key="route.label">
            <el-menu-item :index="route.index">{{ route.label }}</el-menu-item>
          </template>
        </el-sub-menu>
        <el-menu-item v-else :index="item.index">{{ item.label }}</el-menu-item>
      </template>
    </template>
  </el-menu>
</template>

<script>
export default {
  name: 'HeaderMenu',
  components: {},
  props: {
    defaultActive: {
      type: String,
    },
    router: {
      type: Boolean,
      default: true,
    },
    menus: {
      type: Array,
    },
  },
  methods: {
    handleSelect() {
      this.$emit('handleSelect');
    },
  },
};
</script>

<style lang="less">
.el-menu--horizontal {
  .el-menu--popup {
    min-width: 160px !important;
  }
  .el-menu-item {
    text-align: center;
    &.is-active {
      color: #4971ff !important;
    }
  }
}
.majun-component-header-menu {
  .el-submenu__title {
    font-size: 16px;
    &.is-active {
      color: #4971ff !important;
    }
    &:hover {
      color: #4971ff;
    }
  }
  .el-submenu {
    &.is-active {
      color: #4971ff !important;
      font-weight: bold;
      .el-submenu__title {
        color: #4971ff !important;
      }
    }
    &:hover {
      color: #4971ff;
    }
  }
  .el-menu-item {
    font-size: 16px;
    // padding: 0;
    // margin: 0 20px;
    color: #191a35;
    &.is-active {
      color: #4971ff !important;
      font-weight: bold;
    }
    &:hover {
      color: #4971ff;
    }
  }
}
</style>
