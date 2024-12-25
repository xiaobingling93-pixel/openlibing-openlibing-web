<template>
  <div class='tab-bar'>
    <el-tabs v-model="activeName" @tab-click="handleTabClick">
        <el-tab-pane v-for="item in tabList" :key="item" :label="item" :name="item"></el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
export default {
  name: 'TabBox',
  props: {
    tabList: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data () {
    return {
      activeName: ''
    }
  },

  components: {},

  computed: {},
  mounted () {
    this.activeName = this.tabList[0]
  },

  methods: {
    handleTabClick (tab) {
      this.$emit('getCommunity', tab.name)
    }
  }
}

</script>
<style lang='less' scoped>
</style>
