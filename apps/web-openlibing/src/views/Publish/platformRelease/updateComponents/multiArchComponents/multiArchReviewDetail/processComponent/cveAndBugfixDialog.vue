<template>
  <el-dialog
    v-if="showDialog"
    v-model="showDialog"
    :title="$t('platformRelease.cveAndBugfixList')"
    width="90%"
    class="dialog-common"
    :close-on-click-modal="false"
    append-to-body
    @close="showDialog = false"
  >
    <div class="multiArch-query">
      <div class="label">{{ $t('platformRelease.versionNum') }}</div>
      <el-select
        v-model="reviewIdList"
        multiple
        collapse-tags
        :multiple-limit="10"
        popper-class="platformSelectOption"
        @change="getDataList"
      >
        <div class="input">
          <el-input
            v-model="searchInput"
            clearable
            :placeholder="$t('platformRelease.keyword')"
            @input="getFilterReviewData"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
        <div class="option-box" v-infinite-scroll="loadMore">
          <el-option
            v-for="(review, index) in reviewList"
            :key="index"
            :label="review.versionNum"
            :value="review.id"
          >
          </el-option>
          <el-option
            v-if="selectLoading"
            disabled
            :label="$t('common.loading')"
            value="加载中..."
            style="text-align: center; color: #000; cursor: default"
          ></el-option>
        </div>
      </el-select>
    </div>
    <div class="multiArch-cveBugfix">
      <div class="part">
        <div class="title">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          {{ $t('platformRelease.toBeSelectedList') }}
        </div>
        <PlatformTable
          multiple
          hasBorder
          :tableData="dataList"
          :columns="cveAndBugfixDialogColumns"
          :showPagination="false"
          :hasReleaseAuth="hasReleaseAuth"
          rowKey="cveAndBugfixId"
          refName="multiArchCveAndBugfix"
          @select="selectionChange"
          @selectAll="selectAll"
          @filter="filter"
          @getFilterOptions="getFilterOptions"
          @goIssueUrl="goIssueUrl"
          ref="multiArchCveAndBugfixTableAll"
        />
      </div>
      <div class="part">
        <div class="title">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          {{ $t('platformRelease.selectedList') }}
        </div>
        <PlatformTable
          hasBorder
          :tableData="checkedDataList"
          :columns="cveAndBugfixCheckedColumns"
          :showPagination="false"
          :hasReleaseAuth="hasReleaseAuth"
          @deleteAll="deleteAll"
          @goIssueUrl="goIssueUrl"
          @handleDeleteCheckedData="handleDeleteCheckedData"
          ref="multiArchCveAndBugfixTableChecked"
        />
      </div>
    </div>

    <div class="dialog-btns">
      <el-button type="primary" @click="confirm">{{
        $t('platformRelease.confirm')
      }}</el-button>
      <el-button type="" class="cancel" @click="cancel">{{
        $t('platformRelease.cancel')
      }}</el-button>
    </div>
  </el-dialog>
</template>

<script>
import {
  getPlatformReleaseReviews,
  getCveAndBugfixDatas,
  saveCveAndBugfixDatas,
  getCveAndBugfixOptions,
} from '@/api/PlatformRelease/api';
import PlatformTable from '@/views/Publish/platformRelease/updateComponents/platformTable.vue';
import { goToNotice } from '@/utils/until.js';
import { Search } from '@element-plus/icons-vue';
import { cveAndBugfixColumns } from '../../columns.js';
import {
  statusColor,
  noticeStatusColors,
  cveBugfixHeaderType,
} from './config.js';
let timestap;

export default {
  name: 'multiArchPublishcveBugfixDialog',
  props: {
    projectId: {
      type: String,
      default: '',
    },
    manyFrameworkReviewId: {
      type: String,
      default: '',
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      showDialog: false,
      cveAndBugfixColumns,
      keyword: '',
      dataList: [],
      checkedDataList: [],
      reviewList: [],
      selectLoading: false,
      reviewPagination: {
        pageSize: 10,
        currentPage: 1,
      },
      reviewIdList: [],
      reviewTotalNum: 0,
      cveAndBugfixFilters: {},
      searchInput: '',
    };
  },
  components: {
    PlatformTable,
  },
  computed: {
    cveAndBugfixDialogColumns() {
      let newArr = JSON.parse(JSON.stringify(this.cveAndBugfixColumns));
      newArr.push({
        label: 'platformRelease.announcementStatus',
        prop: 'noticeStatus',
        type: 'txtColored',
        className: 'noticeStatusColor',
        filterAble: true,
        minWidth: '120',
      });
      return newArr;
    },
    cveAndBugfixCheckedColumns() {
      let newArr = JSON.parse(JSON.stringify(this.cveAndBugfixColumns));
      newArr.forEach((item) => (item.filterAble = false));
      newArr.unshift({
        label: '',
        prop: 'operation',
        width: '55px',
        canDeleteAll: true,
        icons: [
          {
            label: 'platformRelease.delete',
            icon: 'iconfont icon-shanchu',
            fnName: 'handleDeleteCheckedData',
            type: 'icon',
          },
        ],
      });
      return newArr;
    },
  },
  watch: {},
  mounted() {},
  methods: {
    async openDialog(data, reviewName) {
      this.showDialog = true;
      this.reviewIdList = [];
      this.searchInput = reviewName ? reviewName.split('_')[0] : '';
      this.checkedDataList = this.formatTableData(data);
      this.getFilterReviewData();
    },
    getFilterReviewData() {
      this.reviewTotalNum = 0;
      this.reviewList = [];
      this.reviewPagination.currentPage = 1;
      this.getReviews();
    },
    loadMore() {
      const { currentPage, pageSize } = this.reviewPagination;
      if (currentPage * pageSize < this.reviewTotalNum) {
        this.reviewPagination.currentPage++;
        this.getReviews();
      }
    },
    getReviews() {
      this.selectLoading = true;
      const data = {
        mainReviewer: '',
        projectId: this.projectId,
        status: '',
        versionNum: this.searchInput,
        ...this.reviewPagination,
      };
      getPlatformReleaseReviews(
        {
          data,
        },
        {
          disabledLoading: true,
        },
      ).then((res) => {
        const { code, result } = res;
        if (code === 200) {
          const { totalNumber, reviews } = result;
          this.reviewTotalNum = totalNumber;
          this.reviewList = this.reviewList.concat(reviews || []);
          if (!this.reviewIdList.length && this.reviewList.length) {
            this.reviewIdList = [this.reviewList[0].id];
            this.getDataList();
          }
        }
        this.selectLoading = false;
      });
    },
    getDataList() {
      const data = {
        reviewId: this.reviewIdList.join(','),
        ...this.cveAndBugfixFilters,
        sourceCodeTestName:
          this.cveAndBugfixFilters.sourceCodeTestName || 'notNull',
      };
      getCveAndBugfixDatas({
        data,
      }).then((res) => {
        const { code, result } = res;
        if (code === 200) {
          const { list } = result;
          this.dataList = this.formatTableData(list);
          if (this.checkedDataList && this.checkedDataList.length) {
            this.$nextTick(() => {
              this.checkedDataList.forEach((d) => {
                this.$refs.multiArchCveAndBugfixTableAll.handleToggleRowSelection(
                  d,
                  true,
                );
              });
            });
          }
        } else {
          this.dataList = [];
        }
      });
    },
    formatTableData(data) {
      if (data && data.length) {
        return data.map((item) => {
          return {
            ...item,
            cveAndBugfixId: item.cveAndBugfixId || item.id,
            statusColor: statusColor[item.status] || 'lightBlue',
            noticeStatus: item.noticeStatus || '未发布',
            noticeStatusColor:
              noticeStatusColors[item.noticeStatus] || 'lightBlue',
          };
        });
      } else {
        return [];
      }
    },
    selectionChange(selection, row) {
      const index = this.checkedDataList.findIndex(
        (d) => d.cveAndBugfixId === row.cveAndBugfixId,
      );
      if (index > -1) {
        this.checkedDataList.splice(index, 1);
      } else if (selection && selection.length) {
        this.checkedDataList.splice(this.checkedDataList.length, 0, row);
      }
    },
    selectAll(rows) {
      if (!rows || !rows.length) {
        const newArr = this.checkedDataList.filter(
          (checked) =>
            !this.dataList.some(
              (data) => checked.cveAndBugfixId === data.cveAndBugfixId,
            ),
        );
        this.checkedDataList = newArr;
      } else {
        let arr = [...this.checkedDataList].concat(rows);
        arr = arr.filter((item, index) => item && arr.indexOf(item) === index);
        this.checkedDataList = [...arr];
      }
    },
    getFilterOptions(info) {
      const currentTimestap = Date.now();
      timestap = currentTimestap;
      const { pageNum, pageSize, queryField, searchInfo } = info;
      const data = {
        currentPage: pageNum,
        pageSize,
        headerType: cveBugfixHeaderType[queryField],
        headerName: searchInfo,
        reviewId: this.reviewIdList.join(','),
      };
      getCveAndBugfixOptions(
        {
          data,
        },
        {
          disabledLoading: true,
        },
      ).then((res) => {
        const { code, result } = res;
        if (code === 200) {
          const data = {
            type: queryField,
            count: result.totalNumber || 0,
            data: result.list || [],
          };
          // 判断是否最新请求
          if (timestap === currentTimestap) {
            this.$refs['multiArchCveAndBugfixTableAll'].setOptions(data);
          }
        }
      });
    },
    filter({ name, data }) {
      const prop = name;
      const Arr = data.map((item) => item.value);
      this.cveAndBugfixFilters[prop] = Arr.join(',');
      this.getDataList();
    },
    getCheckedData(info, status) {
      if (status) {
        this.checkedDataList.splice(this.checkedDataList.length, 0, info);
      } else {
        const index = this.checkedDataList.findIndex(
          (d) => d.cveAndBugfixId === info.cveAndBugfixId,
        );
        this.checkedDataList.splice(index, 1);
      }
    },
    handleDeleteCheckedData({ data }) {
      const index = this.checkedDataList.findIndex(
        (d) => d.cveAndBugfixId === data.cveAndBugfixId,
      );
      if (index > -1) {
        this.checkedDataList.splice(index, 1);
      }
      this.$refs.multiArchCveAndBugfixTableAll.handleToggleRowSelection(
        data,
        false,
      );
    },
    deleteAll() {
      this.checkedDataList = [];
      this.$refs.multiArchCveAndBugfixTableAll.handleClearSelection();
    },
    goIssueUrl(rowInfo) {
      if (rowInfo.data.issueUrl) {
        goToNotice(rowInfo.data.issueUrl);
      }
    },
    confirm() {
      const data = {
        manyFrameworkReviewId: this.manyFrameworkReviewId,
        cveAndBugfixModelList: this.checkedDataList,
      };
      saveCveAndBugfixDatas({
        data,
      }).then((res) => {
        const { code, message } = res;
        if (code === 200) {
          this.$message.success(message);
          this.$emit('refresh');
          this.showDialog = false;
        }
      });
    },
    cancel() {
      this.showDialog = false;
    },
  },
};
</script>
<style lang="less" scoped>
@import '../../../common.less';
.multiArch-query {
  display: flex;
  margin-bottom: 20px;
  align-items: center;
  .label {
    color: #000;
    margin-right: 15px;
  }
  .el-select {
    width: 30%;
    /deep/.el-select__tags {
      .el-tag.el-tag--info {
        background-color: #ffffff;
        color: @elFormColor;
      }
      .el-select__input {
        color: @elFormColor;
        &::placeholder {
          color: @placeholderColor;
          font-size: @elFormFontSize;
        }
      }
    }
  }
}
.multiArch-cveBugfix {
  display: flex;
  justify-content: space-between;
  .part {
    width: calc(50% - 8px);
    .title {
      font-size: 16px;
      font-weight: bold;
      color: #191a35;
      margin-bottom: 20px;
      .icons {
        display: inline-block;
        margin-right: 5px;
        span {
          display: inline-block;
          height: 14px;
          width: 14px;
          border-radius: 50%;
          &.blue {
            background-color: #4971ff;
          }
          &.black {
            background-color: #aab8ff;
            margin-left: -7px;
          }
        }
      }
    }
    &:first-child {
      padding-right: 16px;
      border-right: 2px dashed #d9e0ed;
    }
    /deep/.el-table {
      height: calc(100vh - 410px) !important;
      .el-table__body-wrapper {
        height: calc(100% - 50px);
        overflow: auto;
      }
    }
  }
}
</style>
<style lang="less">
.el-select-dropdown.platformSelectOption {
  .input {
    padding: 0 20px;
    margin-bottom: 10px;
  }
  .option-box {
    max-height: 200px;
    overflow: auto;
  }
}
</style>
