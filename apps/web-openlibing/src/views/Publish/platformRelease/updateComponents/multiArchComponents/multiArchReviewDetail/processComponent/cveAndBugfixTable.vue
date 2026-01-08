<template>
  <div class="publish-table">
    <div class="tableTitle">
      <div class="txt">
        <img :src="iconImgSrc" alt="" />
        <span>{{ $t('platformRelease.requirementBaseline') }}</span>
      </div>
      <div class="buttons">
        <el-button
          v-for="(btn, index) in buttons"
          :key="index"
          type="info"
          :loading="btnLoading[btn.prop]"
          @click="handleClick(btn.prop)"
          >{{ $t(btn.label) }}</el-button
        >
        <div class="upDown" @click="toggleTableShow">
          <span
            class="iconfont icon-zhankai"
            :class="{ rotate: isHiddenPart }"
          ></span>
        </div>
      </div>
    </div>
    <div v-show="!isHiddenPart" class="platformCveTable">
      <PlatformTable
        multiple
        :tableData="cveAndBugfixData"
        :columns="cveAndBugfixCols"
        :showPagination="false"
        :hasReleaseAuth="hasReleaseAuth"
        @filter="filter"
        @getFilterOptions="getFilterOptions"
        @goIssueUrl="goIssueUrl"
        @selectionChange="selectionChange"
        ref="mutilCveAndBugfixPlatformTable"
      />
    </div>
  </div>
</template>

<script>
import PlatformTable from '@/views/Publish/platformRelease/updateComponents/platformTable.vue';
import { goToNotice } from '@/utils/until.js';

import {
  getMultiArchCveAndBugfixOptions,
  getMultiArchCveAndBugfixData,
  updateTransferTestingSourceCode,
  operateMultiArchTestingRepo,
  exportMultiArchCveBugfixList,
} from '@/api/PlatformRelease/api';

import { cveAndBugfixColumns } from '../../columns.js';
import { exportFile } from '../../../columns.js';

import { statusColor, cveBugfixHeaderType } from './config.js';
import titleIcon from '@/assets/images/release/titleIcon.png';
import { ElMessage, ElMessageBox } from 'element-plus';

let timestap;

const buttons = [
  {
    label: 'platformRelease.updateTransferTestSourceCode',
    prop: 'updateTransferTestSourceCode',
  },
  {
    label: 'platformRelease.DeleteRepoSource',
    prop: 'repoSource',
  },
  {
    label: 'platformRelease.exportList',
    prop: 'exportList',
  },
];

export default {
  name: 'multiArchPublishcveBugfixTable',
  props: {
    tableData: {
      type: Array,
      default: () => {
        return [];
      },
    },
    manyFrameworkReviewId: {
      type: String,
      default: '',
    },
    reviewName: {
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
      iconImgSrc: titleIcon,
      isHiddenPart: false,
      cveAndBugfixCols: cveAndBugfixColumns,
      cveAndBugfixData: [],
      cveAndBugfixFilters: {},
      selectedData: [],
      buttons,
      btnLoading: {
        updateTransferTestSourceCode: false,
        repoSource: false,
        exportList: false,
      },
    };
  },
  components: {
    PlatformTable,
  },
  computed: {},
  watch: {
    tableData: {
      deep: true,
      handler: function (newVal) {
        this.getCveAndBugfixData(newVal);
      },
    },
  },
  mounted() {},
  methods: {
    toggleTableShow() {
      this.isHiddenPart = !this.isHiddenPart;
    },
    getCveAndBugfixData(data) {
      this.cveAndBugfixData = data.map((item) => {
        return {
          ...item,
          statusColor: statusColor[item.status] || 'lightBlue',
        };
      });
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
        manyFrameworkReviewId: this.manyFrameworkReviewId,
      };
      getMultiArchCveAndBugfixOptions(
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
            this.$refs['mutilCveAndBugfixPlatformTable'].setOptions(data);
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
        ...this.cveAndBugfixFilters,
      };
      getMultiArchCveAndBugfixData({
        data,
      }).then((res) => {
        const { code, result } = res;
        if (code == 200) {
          this.getCveAndBugfixData(result.list);
        }
      });
    },
    goIssueUrl(rowInfo) {
      if (rowInfo.data.issueUrl) {
        goToNotice(rowInfo.data.issueUrl);
      }
    },
    selectionChange(val) {
      this.selectedData = val;
    },
    handleClick(type) {
      if (type === 'updateTransferTestSourceCode') {
        this.btnLoading[type] = true;
        this.handleUpdateTransferTestSourceCode(type);
      } else if (type === 'repoSource') {
        this.btnLoading[type] = true;
        this.operateRepoTask('delete', type);
      } else {
        this.exportList(type);
      }
    },
    handleUpdateTransferTestSourceCode(type) {
      updateTransferTestingSourceCode({
        params: {
          manyFrameworkReviewId: this.manyFrameworkReviewId,
        },
      })
        .then((res) => {
          const { code, message } = res;
          if (code === 200) {
            this.getCveAndBugfixFilters();
            this.$message.success(message);
          }
          this.btnLoading[type] = false;
        })
        .catch(() => {
          this.btnLoading[type] = false;
        });
    },
    operateRepoTask(action, type) {
      if (!this.selectedData || !this.selectedData.length) {
        this.$message.warning(this.$t('platformRelease.PleaseSelectData'));
        this.btnLoading[type] = false;
        return;
      }
      const data = {
        manyFrameworkReviewId: this.manyFrameworkReviewId,
        ids: this.selectedData.map((item) => item.id),
        action,
      };
      operateMultiArchTestingRepo({
        data,
      })
        .then((res) => {
          const { code } = res;
          if (code === 200) {
            this.$emit('getTestingRepoResult', res.result);
          }
          this.btnLoading[type] = false;
        })
        .catch(() => {
          this.btnLoading[type] = false;
        });
    },
    exportList(type) {
      ElMessageBox.confirm(`是否确定导出列表数据？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(() => {
          this.btnLoading[type] = true;
          exportMultiArchCveBugfixList(
            {
              params: {
                manyFrameworkReviewId: this.manyFrameworkReviewId,
              },
              responseType: 'blob',
            },
            {
              disabledLoading: true,
            },
          )
            .then((res) => {
              if (res) {
                exportFile(res, `${this.reviewName}.xlsx`);
              }
              this.btnLoading[type] = false;
            })
            .catch((error) => {
              this.$message.error(error.response.data.message);
              this.btnLoading[type] = false;
            });
        })
        .catch(() => {
          ElMessage({
            type: 'info',
            message: '已取消',
          });
        });
    },
  },
};
</script>
<style lang="less" scoped>
@import '../../../common.less';
</style>
