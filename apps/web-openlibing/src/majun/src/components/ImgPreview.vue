<template>
  <div class="img-preview">
    <el-image-viewer
      v-if="show"
      :on-close="close"
      :url-list="[url]"
    ></el-image-viewer>
  </div>
</template>

<script>
import ElImageViewer from 'element-plus/packages/image/src/image-viewer';
export default {
  name: 'ImgPreview',
  props: {
    url: String,
    show: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {};
  },

  components: {
    ElImageViewer,
  },

  computed: {},

  mounted() {},

  methods: {
    close() {
      this.$emit('update:show', false);
    },
  },
};
</script>
<style lang="less" scoped>
.img-preview {
  width: 100%;
  height: 100%;
}
.el-image-viewer__wrapper {
  z-index: 9999 !important;
  /deep/.el-icon-close {
    color: #fff;
  }
}
</style>
