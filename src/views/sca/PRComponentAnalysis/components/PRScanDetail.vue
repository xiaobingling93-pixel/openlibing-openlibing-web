<template>
  <div class="app-wrapper">
    <scaCommunityRepoSelect
      @updateSelectData="updateSelectData"
      :config="config"
    ></scaCommunityRepoSelect>
    <div>
      <open-source-detail
        :hide-header="true"
        :choosePlatformValue="this.selectedData.platform"
        :choose-git-object="chooseGitObject"
        :choose-prop="''"
      />
    </div>
  </div>
</template>

<script>
import openSourceDetail from './openSourceCompliance/openSourceDetail.vue';
import ScaCommunityRepoSelect from '@/views/sca/component/communityRepoSelect/index.vue';

export default {
  name: 'PRScanDetail',
  components: {
    openSourceDetail,
    ScaCommunityRepoSelect,
  },
  data() {
    return {
      selectedData: {},
      config: {
        communityParams: {
          repositoryType: 'person',
        },
        repoNotClear: true,
        hideDate: true,
      },
    };
  },
  computed: {
    chooseGitObject() {
      return {
        ...this.selectedData.chooseGitObject,
        repoId:
          this?.selectedData?.chooseGitObject?.repoId ||
          this?.selectedData?.chooseGitObject?.reposId,
      };
    },
  },
  methods: {
    updateSelectData(data) {
      this.selectedData = data;
    },
  },
  watch: {},
  mounted() {},
  beforeDestroy() {},
};
</script>

<style lang="less" scoped>
.app-wrapper {
  background: #fff;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  min-width: 1200px;
  overflow: auto;
}
</style>
