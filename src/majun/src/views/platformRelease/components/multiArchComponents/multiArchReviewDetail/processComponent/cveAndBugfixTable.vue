<template>
  <div class="table">
    <div class="tableTitle">
      <div class="txt">
        <img :src="iconImgSrc" alt="" />
        <span>{{ $t("platformRelease.requirementBaseline") }}</span>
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
        multiple
        :tableData="cveAndBugfixData"
        :columns="cveAndBugfixCols"
        :showPagination="false"
        :hasReleaseAuth="hasReleaseAuth"
        @filter="filter"
        @getFilterOptions="getFilterOptions"
        @goIssueUrl="goIssueUrl"
        ref="mutilCveAndBugfixPlatformTable"
      />
    </div>
  </div>
</template>

<script>
import PlatformTable from '@/majun/src/views/platformRelease/components/platformTable.vue';
import { windowOpenNewTab } from "@/majun/src/utils/until";

import {
  getMultiArchCveAndBugfixOptions,
  getMultiArchCveAndBugfixData
} from '@/majun/src/api/platformRelease.ts';

import {
  cveAndBugfixColumns
} from '../../columns.js';

import {
  statusColor,
  cveBugfixHeaderType
} from './config.js';

let timestap;

export default {
  name: 'multiArchPublishcveBugfixTable',
  props: {
    tableData: {
      type: Array,
      default: () => {
        return []
      }
    },
    manyFrameworkReviewId: {
      type: String,
      default: "",
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      iconImgSrc: require('@/majun/src/assets/images/release/titleIcon.png'),
      isHiddenPart: false,
      cveAndBugfixCols: cveAndBugfixColumns,
      cveAndBugfixData: [],
      cveAndBugfixFilters: {}
    };
  },
  components: {
    PlatformTable
  },
  computed: {},
  watch: {
    tableData: {
      deep: true,
      handler: function(newVal) {
        this.getCveAndBugfixData(newVal)
      }
    }
  },
  mounted() {},
  methods: {
    toggleTableShow() {
      this.isHiddenPart = !this.isHiddenPart
    },
    getCveAndBugfixData(data) {
      this.cveAndBugfixData = data.map((item) => {
        return {
          ...item,
          statusColor: statusColor[item.status] || "lightBlue",
        };
      });
    },
    getFilterOptions(info) {
      const currentTimestap = Date.now()
      timestap = currentTimestap
      const { pageNum, pageSize, queryField, searchInfo } = info
      const data = {
        currentPage: pageNum,
        pageSize,
        headerType: cveBugfixHeaderType[queryField],
        headerName: searchInfo,
        manyFrameworkReviewId: this.manyFrameworkReviewId
      }
      getMultiArchCveAndBugfixOptions(data).then((res) => {
        const { code, result } = res
        if (code === 200) {
          const data = {
            type: queryField,
            count: result.totalNumber || 0,
            data: result.list || []
          };
          // 判断是否最新请求
          if (timestap === currentTimestap) {
            this.$refs["mutilCveAndBugfixPlatformTable"].setOptions(data);
          }
        }
      });
    },
    filter({ name, data }) {
      const prop = name;
      const Arr = data.map((item) => item.value);
      this.cveAndBugfixFilters[prop] = Arr.join(',');
      this.getCveAndBugfixFilters();
    },
    getCveAndBugfixFilters() {
      const data = {
        manyFrameworkReviewId: this.manyFrameworkReviewId,
        ...this.cveAndBugfixFilters
      }
      getMultiArchCveAndBugfixData(data).then(res => {
        const { code, result } = res
        if(code == 200) {
          this.getCveAndBugfixData(result.list)
        }
      })
    },
    goIssueUrl(rowInfo) {
      if (rowInfo.data.issueUrl) {
        windowOpenNewTab(rowInfo.data.issueUrl);
      }
    },
   
  },
};
</script>
<style lang="less" scoped>
@import "../../../common.less";
</style>

