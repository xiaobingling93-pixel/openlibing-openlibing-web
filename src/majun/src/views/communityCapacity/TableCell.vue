<template>
  <div class="community-capacity-table-cell">
    <div class="line">
      <!-- <div :class="['level-light',colorList[level]]"></div> -->
      <div v-if="dsc === 'scaPrMap' || dsc === 'incPrMap'||dsc === 'poisonPr'">
        <a @click="openDetail(dsc)">{{ data || 0 }}</a>
      </div>
      <div v-else>{{ data || 0 }}</div>
    </div>
    <div class="editor" v-if="dsc === 'infrastructureStable'">
      <el-tooltip class="item" effect="dark" placement="top" v-if="note">
        <div slot="content">{{ note }}</div>
        <i
          class="iconfont icon-edit"
          style="color:#4971FF;"
          @click="openDilog"
        ></i>
      </el-tooltip>
      <i
        class="iconfont icon-edit"
        style="color:#4971FF;"
        @click="openDilog"
        v-else
      ></i>
    </div>
  </div>
</template>

<script>
const colorList = { 0: '', 1: 'green', 2: 'yellow', 3: 'red' }
export default {
  name: 'EditCell',
  props: {
    row: {
      type: Object,
      default: () => {
        return {}
      }
    },
    data: {
      type: String | Number
    },
    dsc: {
      type: String
    },
    level: {
      type: Number,
      default: 0
    },
    note: {
      type: String,
      default: ''
    }
  },

  data () {
    return {
      colorList
    }
  },
  mounted () {},

  methods: {
    openDilog () {
      const { data, row, dsc, type } = this
      this.$emit('openDialog', { data, row, dsc, type })
    },
    openDetail () {
      const { data, row, dsc, type } = this
      this.$emit('openDetail', { data, row, dsc, type })
    }
  }
}
</script>

<style lang="less" scoped>
.community-capacity-table-cell {
  display: flex;
  align-items: center;
  .line {
    flex: 1;
    display: flex;
    height: 40px;
    align-items: center;
    .level-light {
      height: 12px;
      width: 12px;
      border-radius: 6px;
      background: #c1c9da;
      margin-right: 12px;
      &.green {
        background: #6ecc81;
      }
      &.yellow {
        background: #f97c39;
      }
      &.red {
        background: #df6979;
      }
    }
  }
  .editor {
    width: 20px;
    cursor: pointer;
    font-size: 16px;
  }
}
</style>
