export default {
  data() {
    return {
      windowInnerHeight: window.innerHeight,
    };
  },
  mounted() {
    // 浏览器窗口变化后，高度需重新计算
    window.onresize = () => {
      this.windowInnerHeight = window.innerHeight;
    };
  },
  computed: {
    broadcastInfo() {
      return {};
    },

    /**
     *   will change
     *   备注：现阶段，只在英文情况下，显示广播信息，因此添加对语言限制，控制界面弹框高度问题
     */
    italmContentHeight() {
      // 33 为广播条高度， 55 为顶部导航条高度
      const top =
        (this.broadcastShow && this.$i18n.locale === 'en' ? 33 : 0) + 55;
      const height = this.windowInnerHeight - top;
      return height + 'px';
    },
    italmContentOffsetTop() {
      // 33 为广播条高度， 55 为顶部导航条高度
      return (
        (this.broadcastShow && this.$i18n.locale === 'en' ? 33 : 0) + 55 + 'px'
      );
    },
  },
};
