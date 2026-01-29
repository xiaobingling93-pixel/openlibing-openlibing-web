<template>
  <div class="platformRelease-container">
    <div class="tabs">
      <div
        v-if="canHandle('platform_release_update')"
        class="tab update"
        :class="{ active: activeName === 'update' }"
        @click="tabChange('update')"
      >
        Update
      </div>
      <div
        v-if="canHandle('platform_release_lts')"
        class="tab lts"
        :class="{ active: activeName === 'lts' }"
        @click="tabChange('lts')"
      >
        {{ $t('platformRelease.official') }}
      </div>
    </div>
    <updateVersion
      v-if="activeName === 'update' && canHandle('platform_release_update')"
    />
    <ltsVersion
      v-if="activeName === 'lts' && canHandle('platform_release_lts')"
    />
  </div>
</template>

<script>
import { mapState } from 'pinia';
import { useAppStore } from '@/stores/app';
import updateVersion from './updateVersion.vue';
import ltsVersion from './ltsVersion.vue';
export default {
  data() {
    return {
      activeName: '',
    };
  },
  components: {
    updateVersion,
    ltsVersion,
  },
  computed: {
    ...mapState(useAppStore, ['projectInfo']),
  },
  mounted() {
    const path = this.$route.path;
    const query = this.$route.query;
    if (
      path.includes('openeulerPublishReview/lts') ||
      (query && query.activeName === 'lts')
    ) {
      this.activeName = 'lts';
    } else {
      this.activeName = 'update';
    }
  },
  created() {},
  watch: {
    projectInfo: {
      handler: function (nv, ov) {
        if (!nv?.projectName || ov?.projectName === nv.projectName) {
          return;
        }
        const flag = this.$route.meta.isOpeneulerPublishPlatform;
        if (nv.projectName !== 'openEuler' && flag) {
          this.$router.push({ name: 'publishReview' });
        }
      },
      deep: true,
      immediate: true,
    },
  },
  methods: {
    tabChange(prop) {
      if (this.$route.query && this.$route.query.activeName) {
        this.$router.replace({ query: {} });
      }
      this.activeName = prop;
    },
  },
};
</script>
<style lang="less" scoped>
.platformRelease-container {
  height: 100%;
  padding: 20px;
  .tabs {
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 20px;
    padding-left: 20px;
    .tab {
      line-height: 40px;
      font-size: 16px;
      cursor: pointer;
      min-width: 55px;
      text-align: center;
      color: #71717a;
      background-color: transparent;
      border-bottom: 2px solid#e4e7edff;
      &.update{
        padding-right: 10px;
      }
      &.lts{
        padding-left: 10px;
      }
      &.active {
        color: #409eff;
        font-weight: bold;
        border-color: #409eff;
      }
    }
  }
}
</style>
