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
      <el-tab-pane v-if="checkShow('community_sca')" label="项目合规" name="projectCompliance">
        <project-compliance v-if="activeName === 'projectCompliance'" />
      </el-tab-pane>
    </el-tabs>
    <PRScanDetail v-else />
  </div>
</template>

<script>
import openSourceCompliance from './components/openSourceCompliance/index.vue'
import projectCompliance from './components/projectCompliance/index.vue'
import PRScanDetail from './components/PRScanDetail.vue'
import util from '@/sca/src/utils/UtilCompent'

export default {
  name: 'PRComponentAnalysis',
  components: {
    openSourceCompliance,
    projectCompliance,
    PRScanDetail
  },
  mixins: [],
  data() {
    return {
      activeName: 'openSourceCompliance'
    }
  },
  computed: {},
  watch: {},
  mounted() {
    if (!util.isEmptyValue(this.$route.query)) {
      if (util.getQueryVariable('thirdParty') === '1') {
        this.activeName = this.$route.query.tabName || 'openSourceCompliance'
      }
    }
  },
  methods: {
    checkShow: function (name) {
      return this.$store.state.user.allPermission.find(i => i === name)
    }
  }
}
</script>

<style lang="scss" scoped>
@import '@/sca/src/styles/mixin.scss';
@import '@/sca/src/styles/variables.scss';
.PRAnalysis-container {
  background-color: #ffffff;
  height: 100%;
}
</style>
<style lang="scss">
.el-tabs.PRAnalysis {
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
