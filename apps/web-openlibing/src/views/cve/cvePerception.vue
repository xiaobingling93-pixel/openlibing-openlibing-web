<template>
  <div>
    <el-tabs tab-position="top" v-model="activeName" type="card">
      <el-tab-pane
        v-if="canHandle('loophole_perception_daily_trends:query')"
        :label="$t('cve.dailyTrends')"
        name="dailyTrends"
      >
        <VulnerabilityTrends
          :contentWidth="contentWidth"
          :formInline="formInline"
          :active="active"
          :cveActive="activeName"
        />
      </el-tab-pane>
      <el-tab-pane
        v-if="canHandle('loophole_perception_time:query')"
        :label="$t('cve.vulnerabilityStatistics')"
        name="vulnerabilityStatistics"
      >
        <MonthlyStatistics
          :contentWidth="contentWidth"
          :formInline="formInline"
          :active="active"
          :cveActive="activeName"
          componentType="Vtopia"
        />
      </el-tab-pane>
      <el-tab-pane
        v-if="canHandle('loophole_perception_month_trend:query')"
        :label="$t('cve.vtopiaStatistics')"
        name="vtopiaStatistics"
      >
        <PerceptionSourceAnalysis
          :contentWidth="contentWidth"
          :formInline="formInline"
          :active="active"
          :cveActive="activeName"
          componentType="Vtopia"
        />
      </el-tab-pane>
      <el-tab-pane
        v-if="canHandle('loophole_perception_details:query')"
        :label="$t('cve.awarenessDetail')"
        name="awarenessDetail"
      >
        <PerceptionDetails
          :contentWidth="contentWidth"
          :formInline="formInline"
          :active="active"
          :cveActive="activeName"
          @refresh="
            () => {
              $emit('refresh');
            }
          "
        />
      </el-tab-pane>
      <el-tab-pane
        v-if="canHandle('loophole_majun_perception_time:query')"
        :label="$t('cve.majunStatistics')"
        name="majunStatistics"
      >
        <MonthlyStatistics
          :contentWidth="contentWidth"
          :formInline="formInline"
          :active="active"
          :cveActive="activeName"
          componentType="Majun"
        />
      </el-tab-pane>
      <el-tab-pane
        v-if="canHandle('loophole_majun_perception_month_trend:query')"
        :label="$t('cve.majunSourceStatistics')"
        name="majunSourceStatistics"
      >
        <PerceptionSourceAnalysis
          :contentWidth="contentWidth"
          :formInline="formInline"
          :active="active"
          :cveActive="activeName"
          componentType="Majun"
        />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script>
import VulnerabilityTrends from './cvePerception/VulnerabilityTrends.vue';
import MonthlyStatistics from './cvePerception/MonthlyStatistics.vue';
import PerceptionSourceAnalysis from './cvePerception/PerceptionSourceAnalysis.vue';
import PerceptionDetails from './cvePerception/PerceptionDetails.vue';

export default {
  props: {
    formInline: {
      type: Object,
      required: true,
    },
    active: String,
    contentWidth: Number,
  },
  components: {
    VulnerabilityTrends,
    MonthlyStatistics,
    PerceptionSourceAnalysis,
    PerceptionDetails,
  },
  data() {
    return {
      activeName: '',
    };
  },
  watch: {},
  computed: {},
  methods: {
    formatActiveName() {
      let name = '';
      if (this.canHandle('loophole_perception_daily_trends:query')) {
        name = 'dailyTrends';
      } else if (this.canHandle('loophole_perception_time:query')) {
        name = 'vulnerabilityStatistics';
      } else if (this.canHandle('loophole_perception_month_trend:query')) {
        name = 'vtopiaStatistics';
      } else if (this.canHandle('loophole_perception_details:query')) {
        name = 'awarenessDetail';
      } else if (this.canHandle('loophole_majun_perception_time:query')) {
        name = 'majunStatistics';
      } else if (
        this.canHandle('loophole_majun_perception_month_trend:query')
      ) {
        name = 'majunSourceStatistics';
      } else {
        name = '';
      }
      this.activeName = name;
    },
  },
  mounted() {
    this.formatActiveName();
  },
};
</script>
<style lang="less" scoped></style>
