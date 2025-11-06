<template>
  <div :class="float ? 'cec-anchor_float' : 'cec-anchor'" :style="{ height }">
    <div :class="`anchor-header ${float ? getHeaderPosition : ''}`">
      <div class="anchor-trunk" :style="{ height: getAnchorLinkHeight }">
        <div class="anchor-icon" ref="anchor-icon">
          <div class="anchor-icon-white"></div>
        </div>
      </div>
      <div
        ref="anchorLinkItem"
        class="anchor-link"
        :style="{ height: getAnchorLinkHeight }"
      >
        <AnchorLink
          :data="data"
          :parentWidth="anchorLinkWidth"
          @goAnchor="goAnchor"
          :currentAnchor="currentAnchor"
        ></AnchorLink>
      </div>
    </div>
    <div
      ref="anchor-body"
      :class="`anchor-body ${direction}`"
      @scroll="scrollEvent($event)"
    >
      <slot></slot>
    </div>
  </div>
</template>
<script>
import AnchorLink from './AnchorLink.vue';
export default {
  name: 'Anchor',
  props: {
    float: Boolean,
    placement: {
      type: String,
      default: 'leftTop',
    },
    itemHeight: {
      type: Number,
      default: 30,
    },
    data: {
      type: Array,
      default: () => [],
    },
    height: {
      type: String,
      default: '600px',
    },
  },
  components: {
    AnchorLink,
  },
  computed: {
    // 获取所有锚点组合的锚点高度
    getAnchorLinkHeight() {
      let childrenHeight = 0;
      this.data.forEach((ele) => {
        if (ele.children && ele.children.length > 0) {
          childrenHeight += ele.children.length * 30;
        }
      });
      return childrenHeight + 30 * this.data.length - 20 + 'px';
    },
    direction() {
      return this.placement.indexOf('right') === -1
        ? 'body-left'
        : 'body-right';
    },
    // 获取所有锚点组合的位置
    getHeaderPosition() {
      switch (this.placement) {
        case 'leftTop':
          return 'placement-left-top';
        case 'leftCenter':
          return 'placement-left-center';
        case 'leftBottom':
          return 'placement-left-bottom';
        case 'rightTop':
          return 'placement-right-top';
        case 'rightCenter':
          return 'placement-right-center';
        case 'rightBottom':
          return 'placement-right-bottom';
        default:
          return '';
      }
    },
  },
  watch: {
    data: {
      handler(val) {
        if (val && val.length > 0) {
          this.allAnchor = this.getAllAnchor(val);
          // 偏差
          this.$nextTick(() => {
            const anchor = document.querySelector(val[0].tar);
            this.offset = anchor.offsetTop;
          });
        }
      },
      deep: true,
      immediate: true,
    },
  },
  data() {
    return {
      currentAnchor: '',
      oldHeight: 0,
      scorllTimer: null,
      allAnchor: [],
      offset: 0,
      anchorLinkWidth: 0,
    };
  },
  mounted() {
    this.scrollEvent();
    this.getAnchorLinkWidth();
  },
  methods: {
    getAnchorLinkWidth() {
      this.anchorLinkWidth = this.$refs.anchorLinkItem.clientWidth - 5;
    },
    // 递归获取所有锚点的值
    getAllAnchor(anchor) {
      const anchorTree = [];
      anchor.forEach((ele) => {
        anchorTree.push({ tar: ele.tar, title: ele.title });
        if (ele.children && ele.children.length > 0) {
          anchorTree.push(...this.getAllAnchor(ele.children));
        }
      });
      return anchorTree;
    },
    goAnchor(selector) {
      this.scorllClick = true;
      this.currentAnchor = selector;
      const anchor = document.querySelector(selector);
      this.$refs['anchor-body'].scrollTop = anchor.offsetTop;
      this.allAnchor.forEach((ele, i) => {
        if (ele.tar === selector) {
          this.$refs['anchor-icon'].style.display = 'block';
          this.$refs['anchor-icon'].style.top = i * 30 + 2 + 'px';
        }
      });
      this.scorllClick = false;
    },
    scrollEvent() {
      if (this.scorllClick) {
        return;
      }
      const scrollTop = this.$refs['anchor-body'].scrollTop;
      this.allAnchor.forEach((ele, i) => {
        const dom = document.querySelector(ele.tar);
        if (dom) {
          if (
            scrollTop > dom.offsetTop - 50 &&
            scrollTop <= dom.offsetTop + dom.offsetHeight / 3
          ) {
            this.currentAnchor = ele.tar;
            this.$refs['anchor-icon'].style.display = 'block';
            this.$refs['anchor-icon'].style.top = i * 30 + 2 + 'px';
          }
        }
      });
    },
  },
};
</script>
<style lang="less">
.cec-anchor {
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-content: flex-start;
  overflow: hidden;
  .anchor-header {
    padding: 10px;
    width: 10%;
    height: auto;
    overflow: auto;
    box-sizing: border-box;
  }
  .anchor-body {
    width: 90%;
    height: 100%;
    overflow: auto;
    box-sizing: border-box;
  }
}
.cec-anchor_float {
  position: relative;
  overflow: hidden;
  .anchor-header {
    position: absolute;
    padding: 10px;
    width: 10%;
    height: auto;
    box-sizing: border-box;
    display: flex;
    justify-content: center;
  }
  .anchor-body {
    width: 100%;
    height: 100%;
    overflow: auto;
    box-sizing: border-box;
  }
  .body-left {
    padding-left: 10%;
  }
  .body-right {
    padding-right: 10%;
  }
}
.anchor-header {
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-content: flex-start;
  font-size: 14px;
  .anchor-trunk {
    margin-top: 10px;
    width: 2px;
    border-radius: 1px;
    position: relative;
    background-color: lightgrey;
    .anchor-icon {
      position: absolute;
      width: 8px;
      height: 8px;
      border-radius: 5px;
      display: none;
      left: -3px;
      background-color: #409eff;
      .anchor-icon-white {
        width: 4px;
        height: 4px;
        border-radius: 2px;
        margin: 2px;
        background-color: white;
      }
    }
  }
  .anchor-link {
    padding-left: 5px;
    width: 100%;
    .anchor-link-item {
      height: 30px;
      line-height: 30px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
}
.placement-left-top {
  top: 10px;
  left: 10px;
}
.placement-left-center {
  top: 50%;
  left: 10px;
  transform: translateY(-50%);
}
.placement-left-bottom {
  left: 10px;
  bottom: 10px;
}
.placement-right-top {
  top: 10px;
  right: 10px;
}
.placement-right-center {
  top: 50%;
  right: 10px;
  transform: translateY(-50%);
}
.placement-right-bottom {
  bottom: 10px;
  right: 10px;
}
</style>
