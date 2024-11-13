<template>
  <div>
    <div
      v-for="item in data"
      :key="item.tar"
    >
      <div
        :style="{width:parentWidth +'px'}"
        class="anchor-link-item"
        @click="goAnchor(item.tar)"
      >
        <a
          :title="item.title"
          :class="currentAnchor === item.tar ? 'active-a' : ''"
          href="javascript:void(0)"
        >
          {{ item.title }}
        </a>
      </div>
      <div
        v-if="item.children && item.children.length > 0"
        class="anchor-link-group"
      >
        <AnchorLink
          :data="item.children"
          @goAnchor="goAnchor"
          :currentAnchor="currentAnchor"
        ></AnchorLink>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  name: 'AnchorLink',
  props: {
    data: {
      type: Array,
      default: () => []
    },
    parentWidth: Number,
    currentAnchor: {
      type: String,
      default: ''
    }
  },
  methods: {
    goAnchor (tar) {
      this.$emit('goAnchor', tar)
    }
  }
}
</script>
<style lang="less" scoped>
a {
  color: black;
  text-decoration: none;
}
.active-a {
  color: #409eff;
}
.anchor-link-group {
  margin-left: 10px;
}
</style>
