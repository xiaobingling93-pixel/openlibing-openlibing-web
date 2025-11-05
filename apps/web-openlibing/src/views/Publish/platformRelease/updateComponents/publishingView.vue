<template>
  <div class="publishingView-container">
    <el-tabs tab-position="top" type="card" v-model="activeName">
      <el-tab-pane
        :label="$t('platformRelease.releaseOverview')"
        name="releaseStatus"
      >
        <release-status />
      </el-tab-pane>
      <el-tab-pane
        :label="$t('platformRelease.highRiskOverview')"
        name="highRisk"
      >
        <high-risk-vuln />
      </el-tab-pane>
      <el-tab-pane
        :label="$t('platformRelease.sigOverview')"
        name="sigProportion"
      >
        <sig-proportion />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import releaseStatus from './publishingViewComponents/releaseStatus.vue';
import highRiskVuln from './publishingViewComponents/highRiskVuln.vue';
import sigProportion from './publishingViewComponents/sigProportion.vue';

export default {
  name: 'publishingView',
  props: {},
  data() {
    return {
      activeName: 'releaseStatus',
    };
  },
  components: {
    releaseStatus,
    highRiskVuln,
    sigProportion,
  },
  computed: {},
  mounted() {},
  created() {},
  watch: {},
  methods: {},
};
</script>
<style lang="less" scoped>
@import './common.less';
</style>
