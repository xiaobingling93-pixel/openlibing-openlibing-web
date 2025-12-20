<template>
  <div class="text-tooltip">
    <el-tooltip
      class="item"
      effect="dark"
      :disabled="isShowTooltip"
      :content="content"
      placement="top"
    >
      <div
        class="over-flow"
        :style="{ width: computeWidth, maxWidth: computeMaxWidth }"
        @mouseover="onMouseOver(refName)"
      >
        <span :ref="refName">{{ content || '--' }}</span>
      </div>
    </el-tooltip>
  </div>
</template>

<script>
export default {
  name: 'TextTooltip',
  props: {
    // 显示的文字内容
    content: {
      type: String,
      default: () => {
        return '';
      },
    },
    width: {
      type: String,
      default: () => {
        return '';
      },
    },
    maxWidth: {
      type: String,
      default: () => {
        return '';
      },
    },
    // 页面文字标识
    refName: {
      type: String,
      default: () => {
        return '';
      },
    },
  },
  data() {
    return {
      isShowTooltip: true,
    };
  },
  computed: {
    computeWidth() {
      return this.width;
    },
    computeMaxWidth() {
      return this.maxWidth;
    },
  },
  methods: {
    onMouseOver(str) {
      const parentWidth = this.$refs[str].parentNode.offsetWidth;
      const contentWidth = this.$refs[str].offsetWidth;

      // 判断是否开启tooltip功能
      if (contentWidth > parentWidth) {
        this.isShowTooltip = false;
      } else {
        this.isShowTooltip = true;
      }
    },
  },
};
</script>

<style lang="less" scoped>
.text-tooltip {
  display: flex;
  align-items: center;
}

.over-flow {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  display: inline-block;
}
</style>
