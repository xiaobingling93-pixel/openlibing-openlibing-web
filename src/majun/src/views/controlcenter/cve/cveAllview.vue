<template>
  <el-tabs
    tab-position="top"
    type="card"
    v-model="cveActiveName"
  >
    <template v-if="!canHandle('cve_data:query')">
      <el-tab-pane label="CVE-DATA" name="cve">
        <cve-data
          :contentWidth="contentWidth"
          :formInline="formInline"
          :cveActive="cveActiveName"
          :active="active"
        />
      </el-tab-pane>
    </template>
    <template v-if="!canHandle('abnormal_data:query')">
      <el-tab-pane
        :label="$t('cve.abnormal')"
        name="abnormal"
      >
        <cve-abnormal
          :contentWidth="contentWidth"
          :formInline="formInline"
          :active="cveActiveName"
          @refresh="() => { $emit('refresh') }"
        />
      </el-tab-pane>
    </template>
    <template v-if="!canHandle('submit_issue_bills:query')">
      <el-tab-pane
        :label="$t('cve.submitIssueBills')"
        name="submitIssueBills"
      >
        <cve-submit-issue-bills
          :formInline="formInline"
          :cveActive="cveActiveName"
          :active="active"
        />
      </el-tab-pane>
    </template>
    <template v-if="!canHandle('stock_vulnerability:query')">
      <el-tab-pane
        :label="$t('cve.stockVulnerability')"
        name="stockVulnerability"
      >
        <cve-stock
          :formInline="formInline"
          :cveActive="cveActiveName"
          :active="active"
          @refresh="() => { $emit('refresh') }"
        />
      </el-tab-pane>
    </template>
  </el-tabs>
</template>
<script>
import cveData from './cveData.vue'
import cveAbnormal from './cveAbnormal.vue'
import cveSubmitIssueBills from './cveSubmitIssueBills.vue'
import cveStock from './cveStock.vue'
import { mapGetters } from 'pinia'
import cveOperationLog from './cveOperationLog.vue'
export default {
  props: {
    formInline: {
      type: Object,
      default: () => {
        return {}
      }
    },
    active: {
      type: String,
      default: ''
    },
    contentWidth: {
      type: Number,
      default: 0
    }
  },
  components: {
    cveData,
    cveAbnormal,
    cveSubmitIssueBills,
    cveStock
  },
  data () {
    return {
      cveActiveName: 'cve'
    }
  },
  watch: {

  },
  methods: {},
  computed: {
    ...mapGetters(['getCommunity', 'getUser'])
  },
  mounted () {
  }
}
</script>
<style scoped lang="less">

</style>
