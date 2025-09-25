<template>
  <div class="requirement-list-container">
    <platform-table
      hasBorder
      :tableData="tableData"
      :columns="columns"
      :pagination="pagination"
      @sizeChange="sizeChange"
      @currentPageChange="currentPageChange"
      @goPath="goPath"
    />
  </div>
</template>

<script>

function defaultPagination () {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'total, sizes, prev, pager, next, jumper',
    total: 0
  }
}

import PlatformTable from '@/views/Publish/platformRelease/updateComponents/platformTable.vue';
import { requirementListColumn } from '@/views/Publish/platformRelease/ltsComponents/columns.js';
import {
  getRequirementList
} from '@/api/PlatformRelease/api';
import { goToNotice } from '@/utils/until.js';

export default {
  name: 'requirementList',
  props: {
    reviewId: {
      type: String,
      default: ''
    }
  },
  data () {
    return {
      pagination: defaultPagination(),
      tableData: [],
      columns: requirementListColumn,
    }
  },
  components: {
    PlatformTable
  },
  computed: {},
  mounted () {
    this.getTableData();
  },
  created () {},
  watch: {},
  methods: {
    getTableData() {
      const data = {
        currentPage: this.pagination.currentPage,
        pageSize: this.pagination.pageSize,
        reviewId: this.reviewId
      };
      getRequirementList(
        {
          data
        }
      ).then(res => {
        if(res.code === 200) {
          const { totalNumber, featureList } = res.result;
          this.pagination.total = totalNumber;
          this.tableData = featureList;
        } else {
          this.$message.error(res.message);
        }
      }).catch(error => {
        this.$message.error(error.message);
      })
    },
    sizeChange(val) {
      this.pagination.pageSize = val;
      this.pagination.currentPage = 1;
      this.getTableData();
    },
    currentPageChange(val) {
      this.pagination.currentPage = val;
      this.getTableData();
    },
    goPath({ prop, data }) {
      const { issueLink, ownerLink } = data;
      let url = '';
      if(prop === 'issue') {
        url = issueLink;
      } else if(prop === 'owner') {
        url = ownerLink;
      }
      if (url) {
        goToNotice(url);
      }
    }
  }
}
</script>
<style lang="less" scoped>
</style>
