<template>
  <fragment>
    <template v-for="(item, index) in dataList">
      <el-submenu
        v-if="item.children"
        :index="item.name"
        :key="index"
        :popper-class="popperClass"
      >
        <template slot="title">
          <i :class="[item.icon]" v-if="isPre"></i>
          <span class="empty" v-if="isPre && !item.icon"></span>
          <img
            :src="item.isExtend ? item.activeIcon : item.icon"
            alt=""
            v-else
          />
          <span>{{ $t(item.name) }}</span>
        </template>
        <el-menu-item-group>
          <menu-tree :data-list="item.children" :is-pre="isPre" />
        </el-menu-item-group>
      </el-submenu>
      <el-menu-item
        class="mj-menu-item"
        v-else
        :key="item.path"
        :index="item.path"
      >
        <i :class="[item.icon]" v-if="isPre"></i>
        <span class="empty" v-if="isPre && !item.icon"></span>
        <img :src="item.isExtend ? item.activeIcon : item.icon" alt="" v-else />
        <span slot="title" class="title">{{ $t(item.name) }}</span>
      </el-menu-item>
    </template>
  </fragment>
</template>

<script>
import { Fragment } from 'vue-fragment';
import { mapState } from 'pinia';
export default {
  name: 'MenuTree',
  props: {
    dataList: {
      type: Array,
      default: () => [],
    },
    isPre: {
      type: Boolean,
      default: true,
    },
    popperClass: {
      type: String,
      default: '',
    },
  },
  data() {
    return {};
  },

  components: { Fragment },

  computed: {},

  mounted() {},

  methods: {
    ...mapState(['changeAMenu']),
    changeMenu(tag) {
      this.changeAMenu(tag);
    },
  },
};
</script>
<style lang="less" scoped>
.empty {
  display: inline-block;
  width: 16px;
}
* {
  user-select: none;
}
</style>
