<template>
  <div class="anti-poisoning">
    <el-tabs
      class="designed-segmented-tab"
      v-model="activeName"
    >
      <el-tab-pane label="CodeCheck" name="codecheck" />
      <el-tab-pane label="AntiPoison" name="antipoison" />
    </el-tabs>
    <div class="poisoning-content">
      <template v-if="activeName === 'codecheck'">
        <GatingCheck v-if="isInc" />

        <VersionCheck v-else />
      </template>
      <PoisoningDetail v-if="activeName === 'antipoison'" />
    </div>
  </div>
</template>

<script>
import PoisoningDetail from '@/views/AntiPoisoning/PoisoningDetail.vue';
import GatingCheck from '@/views/CodeCheckPages/GatingCheck/GatingCheck.vue';
import VersionCheck from '@/views/CodeCheckPages/VersionCheck/StaticCheck.vue';

export default {
  computed: {
    isInc() {
      return this.$route.path.includes('entryCheckNew');
    },
  },
  watch: {},
  components: {
    GatingCheck,
    VersionCheck,
    PoisoningDetail,
  },
  data() {
    return {
      activeName: 'codecheck',
    };
  },
  methods: {},
  mounted() {
    let qName = this.$route.query?.activeName;
    if (qName) {
      this.$router.replace({ query: {} });
    }
    qName = qName || 'codecheck';
    this.activeName = qName.toLowerCase();
  },
};
</script>

<style lang="less" scoped>
@import '#/assets/css/shared/designed/designed_segmented_tab.less';

.anti-poisoning {
  height: 100%;
  padding: 20px;
  overflow-y: auto;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;

  .poisoning-content {
    flex: 1;
    overflow-y: auto;
    border-radius: 6px;
  }
}
</style>
