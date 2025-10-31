<template>
  <div
    class="publish-table"
    v-if="tableData && tableData.length"
  >
    <div class="tableTitle">
      <div class="txt">
        <img :src="iconImgSrc" alt="" />
        <span>{{ $t("platformRelease.TestRepoSource") }}</span>
      </div>
      <div class="buttons">
        <div class="upDown" @click="toggleTableShow">
          <span
            class="iconfont icon-zhankai"
            :class="{ rotate: isHiddenPart }"
          ></span>
        </div>
      </div>
    </div>
    <div
      v-show="!isHiddenPart"
      class="platformCveTable"
    >
      <PlatformTable
        :tableData="tableData"
        :columns="columns"
        :showPagination="false"
        @goPath="goPath"
      />
    </div>
  </div>
</template>

<script>
import PlatformTable from '@/views/Publish/platformRelease/updateComponents/platformTable.vue';
import { goToNotice } from '@/utils/until.js';

import {
  exportFile,
  pubishProcessRepoColumns
} from '../../../columns.js';
import titleIcon from '@/assets/images/release/titleIcon.png';

export default {
  name: 'multiArchTestingRepoTable',
  props: {
    tableData: {
      type: Array,
      default: () => {
        return []
      }
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      iconImgSrc: titleIcon,
      isHiddenPart: false,
      columns: pubishProcessRepoColumns
    };
  },
  components: {
    PlatformTable
  },
  computed: {},
  watch: {},
  mounted() {},
  methods: {
    toggleTableShow() {
      this.isHiddenPart = !this.isHiddenPart
    },
    goPath({ data }) {
      const { repoUrl } = data;
      if (repoUrl && repoUrl.trim().startsWith("http")) {
        goToNotice(repoUrl);
      }
    },
  },
};
</script>
<style lang="less" scoped>
@import "../../../common.less";
</style>

