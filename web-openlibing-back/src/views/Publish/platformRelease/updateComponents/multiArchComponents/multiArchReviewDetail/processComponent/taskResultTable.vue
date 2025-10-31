<template>
  <div
    class="publish-table"
    v-if="tableData && tableData.length"
  >
    <div class="tableTitle">
      <div class="txt">
        <img :src="iconImgSrc" alt="" />
        <span>{{
          $t(tableConfig.title)
        }}</span>
      </div>
      <div
        class="upDown"
        @click="toggleTableShow"
      >
        <span
          class="iconfont icon-zhankai"
          :class="{ rotate: isHiddenPart }"
        ></span>
      </div>
    </div>
    <PlatformTable
      v-show="!isHiddenPart"
      :tableData="tableData"
      :columns="getTableColumns(tableConfig.columnsProp)"
      :showPagination="false"
      :hasReleaseAuth="hasReleaseAuth"
      @handleTaskResultTableFn="(val) => { handleTableFn(tableConfig.handleTableFnName, val) }"
    />
  </div>
</template>

<script>
import PlatformTable from '@/views/Publish/platformRelease/updateComponents/platformTable.vue';
import { goToNotice } from '@/utils/until.js';

import {
  publishWarehouseAddressColumns,
  publishAnnouncementColumns
} from '../../columns.js';
import titleIcon from '@/assets/images/release/titleIcon.png';

export default {
  name: 'multiArchTaskResultTable',
  props: {
    dataList: {
      type: Object,
      default: () => {
        return {}
      }
    },
    tableConfig: {
      type: Object,
      default: () => {
        return {}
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
      publishWarehouseAddressColumns,
      publishAnnouncementColumns,
      tableData: []
    };
  },
  components: {
    PlatformTable
  },
  computed: {},
  watch: {
    dataList: {
      deep: true,
      handler: function() {
        this.getTableData()
      }
    }
  },
  mounted() {},
  methods: {
    getTableData() {
      const { reviewsModel } = this.dataList
      const data = reviewsModel ? reviewsModel[this.tableConfig.dataProp] : ''
      this.tableData = data ? this.formatResult(
        JSON.parse(data)
      ) : [];
    },
    formatResult(data) {
      let result = [];
      for (const [key, value] of Object.entries(data)) {
        result.push({ label: key, url: value });
      }
      return result;
    },
    toggleTableShow() {
      this.isHiddenPart = !this.isHiddenPart
    },
    getTableColumns(prop) {
      return this[prop]
    },
    handleTableFn(prop, val) {
      this[prop](val)
    },
    goPath({ data }) {
      const { url } = data;
      if (url) {
        goToNotice(url);
      }
    },
  },
};
</script>
<style lang="less" scoped>
@import "../../../common.less";
</style>

