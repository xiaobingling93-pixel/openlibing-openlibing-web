<template>
  <el-card class="bill">
    <div class="tab">
      <el-tabs v-model="activeName" @tab-click="handleClick">
        <el-tab-pane label="在线提单" name="apply"> </el-tab-pane>
        <el-tab-pane label="服务历史" name="servicerecord"></el-tab-pane>
      </el-tabs>
    </div>
    <router-view></router-view>
  </el-card>
</template>

<script>
import Apply from './Apply'
import ServiceRecord from './ServiceRecord'
export default {
  components: {
    Apply,
    ServiceRecord
  },
  computed: {
    activeName () {
      return this.$route.path.includes('apply') ? 'apply' : 'servicerecord'
    }
  },
  data () {
    return {
      // activeName: ''
    }
  },
  methods: {
    handleClick (node) {
      const { paneName } = node
      this.$router.push(`/management/bill/${paneName}`)
    }
  }
}
</script>

<style lang="less" scoped>
.bill {
  height: 100%;
  overflow-y: auto;
  .tab {
    text-align: center;
    margin: 20px;
  }
}
</style>
