<template>
  <div class="verifySignatureDetail-container">
    <el-dialog
      v-if="showDialog"
      v-model="showDialog"
      :title="$t('platformRelease.VerifySignatureDetail')"
      width="1100px"
      class="releaseDialog"
      append-to-body
      @close="closeDialog"
    >
      <div style="padding-bottom: 25px">
        <PlatformTable
          :tableData="currentDataList"
          :columns="verifySignatureDetailColumns"
          :showPagination="true"
          :hasReleaseAuth="hasReleaseAuth"
          :pagination="verifySignaturePagination"
          @sizeChange="verifySignatureSizeChange"
          @currentPageChange="verifySignatureCurrentPageChange"
        />
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { mapState } from 'pinia'
import { useAppStore } from '@/stores/app'
import PlatformTable from "../platformTable";
import { verifySignatureDetailColumns } from "../columns.js";
import { releaseaJenkinsVerifySignatureResult } from "@/api/PlatformRelease/api";

const verifySignatureResultColor = {
  fail: "red",
  success: "lightGreen",
};

export default {
  name: "verifySignatureDetail",
  props: {
    reviewId: {
      type: String,
      default: "",
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false,
    },
  },
  watch: {},
  data() {
    return {
      showDialog: false,
      verifySignatureDetailColumns,
      dataList: [],
      verifySignaturePagination: {
        currentPage: 1,
        pageSizes: [10, 20, 50, 100],
        pageSize: 10,
        layout: "total, sizes, prev, pager, next, jumper",
        total: 0,
      },
    };
  },
  components: {
    PlatformTable,
  },
  computed: {
    ...mapState(useAppStore, ['user']),
    currentDataList() {
      const { currentPage, pageSize } = this.verifySignaturePagination;
      return this.dataList.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
      );
    },
  },
  mounted() {
    this.verifySignaturePagination.currentPage = 1;
    this.verifySignaturePagination.pageSize = 10;
    this.verifySignaturePagination.total = 0;
  },
  methods: {
    getTableData(prop) {
      const query = {
        reviewId: this.reviewId,
        userId: this.user.userId,
      };
      if (prop !== "total") {
        query.status = prop;
      }
      releaseaJenkinsVerifySignatureResult(
        {
          params: query
        }
      ).then((res) => {
        if (res && res.code === 200) {
          res.result.files.forEach((item, index) => {
            item.index = index + 1;
            item.verifyResultColor =
              verifySignatureResultColor[item.verifyResult] || "red";
          });
          this.verifySignaturePagination.total = res.result.files.length;
          this.dataList = res.result.files;
        } else {
          this.$message.error(res.message);
          this.dataList = [];
        }
      })
      .catch(() => {
        this.dataList = [];
      });
    },
    verifySignatureSizeChange(val) {
      this.verifySignaturePagination.pageSize = val;
      this.verifySignaturePagination.currentPage = 1;
    },
    verifySignatureCurrentPageChange(val) {
      this.verifySignaturePagination.currentPage = val;
    },
    closeDialog() {
      this.dataList = [];
      this.verifySignaturePagination.currentPage = 1;
      this.verifySignaturePagination.pageSize = 10;
      this.verifySignaturePagination.total = 0;
      this.showDialog = false;
    },
  },
};
</script>
<style lang="less" scoped>
.verifySignatureDetail-container {
}
</style>
