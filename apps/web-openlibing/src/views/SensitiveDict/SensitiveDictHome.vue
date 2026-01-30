<template>
  <div class="box-card">
    <el-tabs
      class="box-card-tabs designed-segmented-tab"
      v-model="activeName"
      @tab-click="handleClick"
    >
      <el-tab-pane
        :label="$t('ruleConfigure.SensitiveWordSet')"
        name="sensitiveDict"
      ></el-tab-pane>
      <el-tab-pane
        :label="$t('ruleConfigure.Sensitive')"
        name="sensitiveWord"
      ></el-tab-pane>
    </el-tabs>
    <component v-if="currentCom" :is="currentCom"></component>
  </div>
</template>
<script>
import RulesList from './children/RulesList.vue';
import Rules from './children/Rules.vue';

const ROUTE_COMP_MAP = new Map([
  ['sensitiveDict', 'RulesList'],
  ['sensitiveWord', 'Rules'],
]);

export default {
  name: 'SensitiveDictHome',

  data() {
    return {
      activeName: 'sensitiveDict',
    };
  },
  components: {
    RulesList,
    Rules,
  },
  computed: {
    currentCom() {
      return ROUTE_COMP_MAP.get(this.activeName) || '';
    },
  },
  methods: {
    handleClick(tab) {
      let name = tab?.props?.name;
      this.$router.replace({ name });
    },
  },
  created() {
    this.activeName = this.$route.name || 'sensitiveDict';
  },
};
</script>
<style lang="less" scoped>
@import '#/assets/css/shared/designed/designed_segmented_tab.less';

.box-card {
  height: 100%;
  width: 100%;
  padding: 20px;
}

:deep(.box-card-tabs .el-tabs__header) {
  background-color: #fff;
  border-radius: 6px;
  padding: 0 20px;
  margin-bottom: 20px;
}
:deep(.box-card-tabs .el-tabs__item) {
  height: 60px;
  line-height: 60px;
  font-size: 16px;
}
</style>
