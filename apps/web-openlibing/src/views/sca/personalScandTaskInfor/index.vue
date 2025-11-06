<template>
  <div class="personal-scand-task-infor">
    <analysiseTabList
      v-loading="getInforLoading"
      :only-detail="onlyDetail"
      :type="type"
      :choose-scand="chooseScand"
    />
  </div>
</template>
<script>
import softWareCompent from '@/api/scaApi/softWareCompent';
import analysiseTabList from './analysisTable';

export default {
  name: 'PersonalScandTask',
  components: {
    analysiseTabList,
  },
  data() {
    return {
      getInforLoading: true,
      chooseScand: {},
      type: 'person',
      onlyDetail: true, // 只显示扫描结果信息
    };
  },
  mounted() {
    this.init();
  },
  methods: {
    init() {
      let scanId = '';
      if (this.$route) {
        if (this.$route.query && this.$route.query.scanId) {
          scanId = this.$route.query && this.$route.query.scanId;
          this.type = (this.$route.query && this.$route.query.type) || 'person';
          this.$router.replace({
            name: this.$route.name,
            params: { scanId: scanId, type: this.type },
          });
        } else if (this.$route.params && this.$route.params.scanId) {
          scanId = this.$route.params && this.$route.params.scanId;
          this.type = this.$route.params && this.$route.params.type;
        }
      }
      if (!scanId) {
        this.$router.push({ name: 'componentAnalysis' });
      }
      this.getInforLoading = true;
      if (this.type === 'person') {
        softWareCompent
          .queryPersonalScandInfor({ params: { scanId: scanId } })
          .then((res) => {
            this.getInforLoading = false;
            this.chooseScand = (res && res.data) || {};
          });
      } else {
        // 查询版本的代码仓信息
        softWareCompent
          .queryVersionBranch({ params: { scanId: scanId } })
          .then((res) => {
            this.getInforLoading = false;
            this.chooseScand = (res && res.data) || {};
            this.chooseScand.id = scanId;
          });
      }
    },
    beforeDestroy() {},
  },
  beforeCreate() {
    // 只在生产环境引入  注册漏洞视图UEM
    const env = import.meta.env.MODE;
    if (env === 'production') {
      window.hwa('trackPageView', 'P22029B36A75AD7', {
        appId: 'efd1d519912b4f16334e1d5f2b792884',
      });
    }
  },
};
</script>

<style lang="less" scoped>
.personal-scand-task-infor {
  height: 100%;
  padding: 20px;
}
</style>
