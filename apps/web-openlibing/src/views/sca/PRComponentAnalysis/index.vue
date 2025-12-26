<template>
  <div class="PRAnalysis-container">
    <el-tabs
      v-if="(checkShow('pr_scanoss') || checkShow('community_sca')) && !isDetail"
      v-model="activeName"
      type="card"
      class="PRAnalysis"
    >
      <el-tab-pane
        v-if="checkShow('pr_scanoss')"
        name="openSourceCompliance"
      >
        <template #label>
          <div class="label">开源片段引用合规</div>
        </template>
      </el-tab-pane>
    </el-tabs>
    <open-source-compliance
      v-if="activeName === 'openSourceCompliance'"
      :isDetail="isDetail"
      @toogleDetail="toogleDetail"
    />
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
      isDetail: false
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
    toogleDetail(val) {
      this.isDetail = val;
    },
  },
};
</script>

<style lang="less" scoped>
.PRAnalysis-container {
  height: 100%;
}
</style>

<style lang="less">
.el-tabs.PRAnalysis {
  --el-tabs-header-height: initial;

  .el-tabs__header {
    margin-bottom: 0px;
    background-color: #f6f6f8ff;
    border-radius: 4px 4px 0 0;
    box-shadow: inset 0px -1px 0px rgba(238,240,245,1);
    border: none;
  }
  .el-tabs__nav{
    border: none;
  }
  .el-tabs__item {
    height: 36px;
    line-height: 34px;
    padding: 0 20px;
    font-size: 14px;
    color: #252b3a;
    text-align: center;
    border: none;
    .label{
      border-bottom: 2px solid transparent;
    }
    &.is-active {
      color: #71757f;
      background-color: #ffffff;
      .label{
        border-color:#409eff;
      }
    }
  }
  .el-tabs.PRAnalysisDetail {
    .el-tabs__item {
      border-top: none;
    }
  }
}
</style>
