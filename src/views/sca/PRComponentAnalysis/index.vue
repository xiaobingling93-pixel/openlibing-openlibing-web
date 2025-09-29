<template>
  <div class="PRAnalysis-container">
    <el-tabs
      v-if="checkShow('pr_scanoss') || checkShow('community_sca')"
      v-model="activeName"
      type="card"
      class="PRAnalysis"
    >
      <el-tab-pane
        v-if="checkShow('pr_scanoss')"
        label="开源片段引用合规"
        name="openSourceCompliance"
      >
        <open-source-compliance v-if="activeName === 'openSourceCompliance'" />
      </el-tab-pane>
    </el-tabs>
    <PRScanDetail v-else />
  </div>
</template>

<script>
import openSourceCompliance from './components/openSourceCompliance/index.vue';
import PRScanDetail from './components/PRScanDetail.vue';

export default {
  name: 'PRComponentAnalysis',
  components: {
    openSourceCompliance,
    PRScanDetail,
  },
  data() {
    return {
      activeName: 'openSourceCompliance',
    };
  },
  computed: {},
  watch: {},
  mounted() {},
  methods: {
    checkShow: function (name) {
      return true;
      // return this.$store.state.user.allPermission.find(i => i === name);
    },
  },
};
</script>

<style lang="less" scoped>
.PRAnalysis-container {
  background-color: #ffffff;
  height: 100%;
}
</style>

<style lang="less">
.el-tabs.PRAnalysis {
  --el-tabs-header-height: initial;

  .el-tabs__header {
    margin-bottom: 20px;
  }
  .el-tabs__item {
    height: 50px;
    line-height: 48px;
    padding: 0 25px;
    font-size: 14px;
    font-weight: bold;
    color: #000000;
    border-color: #eef0f1;
    border-top: 3px solid #fff;
    min-width: 150px;
    text-align: center;
    &.is-active {
      border-top: 3px solid #4971ff;
      color: #4971ff;
    }
  }
  .el-tabs.PRAnalysisDetail {
    .el-tabs__item {
      border-top: none;
    }
  }
}
</style>
