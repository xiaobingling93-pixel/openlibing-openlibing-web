<template>
  <el-popover :placement="position"
  v-model="visible"
  :width="width" trigger="hover" popper-class="popover">
    <ul>
      <template v-for="item in list" >
        <li  :key="item.id"  v-if="!item.permissionsMark||!canHandle(item.permissionsMark)" @click="handleClick(item.command)">
          <img :src="item.icon" v-if="item.icon">
          <span :class="item.iconfont" v-if="item.iconfont"></span>
          <span>{{$t(item.name)}}</span>
        </li>
      </template>
    </ul>
    <div slot="reference">
      <slot></slot>
    </div>
  </el-popover>
</template>

<script>
export default {
  props: {
    position: {
      type: String,
      default: 'bottom'
    },
    width: {
      type: Number,
      default: 150
    },
    list: {
      type: Array,
      default: () => []
    },
    remoteOperation: Function
  },
  data () {
    return {
      visible: false
    };
  },

  components: {},

  computed: {
    hasItem () {
      return this.list.some(item => !this.canHandle(item.permissionsMark))
    }
  },

  mounted () {},

  methods: {
    handleClick (eventName) {
      this.visible = false
      this.remoteOperation && this.remoteOperation(eventName)
    }
  }
}

</script>
<style lang='less' scoped>
</style>
<style lang='less'>
.popover[x-placement^='bottom'] {
  top: 55px !important;
  background: #ffffff;
  border: 1px solid #dddde4;
  box-shadow: 0px 5px 16px 0px rgba(140, 140, 140, 0.25);
  border-radius: 16px;
}
.el-popper[x-placement^='bottom'].popover .popper__arrow::after {
  top: -4px;
  margin-left: -10px;
  border-top-width: 0;
  border-bottom-color: #ffffff;
}
.el-popper[x-placement^='bottom'].popover .popper__arrow::before {
  top: -6px;
  margin-left: -12px;
  border-top-width: 0;
  border-bottom-color: #dddde4;
}
.el-popper.popover .popper__arrow::after {
  border-width: 10px;
}
.el-popper.popover .popper__arrow::before {
  content: '';
  position: absolute;
  display: block;
  border-width: 12px;
  width: 0;
  height: 0;
  border-color: transparent;
  border-style: solid;
}
.popover.popover {
  padding: 0;
  ul {
    li {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      height: 42px;
      padding: 6px 15px;

      cursor: pointer;
      box-sizing: border-box;
      span {
        font-size: 14px;
        font-weight: 500;
        line-height: 24px;
        margin-left: 14px;
        color: #000000;
        &.iconfont{
          font-size: 17px;
          margin-left: 0px;
        }
      }
      &:hover {
        span{
          color: #4a70ff;
        }
        background-color: #F1F4FB;
      }
      &:first-child {
        margin-top: 15px;
      }
      &:last-child {
        margin-bottom: 15px;
      }
    }
  }
}
</style>
