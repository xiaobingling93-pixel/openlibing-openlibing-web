<template>
  <div style="text-align: center">
    <div class="scaTabs">
      <div
        v-for="tab in tabs"
        :key="tab.key"
        class="tab"
        :class="{ active: aTab === tab.key }"
        @click="changeTab(tab)"
      >
        {{ tab.label }}
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Tabs',
  props: {
    tabs: {
      type: Array,
      default() {
        return [];
      },
    },
    activeTab: {
      type: String,
      default() {
        return '';
      },
    },
  },
  data() {
    return {
      aTab: '',
    };
  },
  computed: {},
  watch: {
    activeTab: {
      handler(val) {
        this.changeActive();
      },
      deep: true,
    },
  },
  mounted() {
    this.changeActive();
  },
  methods: {
    changeActive() {
      if (this.activeTab) {
        this.aTab = this.activeTab;
      } else if (this.tabs[0] && this.tabs[0].key) {
        this.aTab = this.tabs[0].key;
      }
    },
    changeTab(tab) {
      this.aTab = tab.key;
      this.$emit('changeTab', tab);
    },
  },
};
</script>
<style lang="scss" scoped></style>
