<template>
  <div class="version-issue-container">
    <div class="version-top">
      <div class="tabs">
        <div
          v-for="tab in tabs"
          :key="tab.prop"
          :class="{ active: domain === tab.prop }"
          @click="tabClick(tab)"
          class="tab-item"
        >
          {{ $t(tab.label) }}
        </div>
      </div>
      <el-button
        :loading="exportLoading"
        text
        @click="exportList"
        class="has-icon"
      >
        <span class="iconfont icon-daochu"></span>
        {{ $t('platformRelease.exportList') }}
      </el-button>
    </div>
    <div class="version-items">
      <div
        v-for="item in config"
        :key="item.prop"
        class="rate-item"
        :class="{ active: priority === item.name }"
        @click="itemClick(item)"
      >
        <div class="rate">
          <div class="label">{{ $t(item.label) }}</div>
          <div class="num">{{ rateInfo[item.prop].rate }}</div>
        </div>
        <div class="progress">
          <el-progress
            :stroke-width="18"
            :percentage="getPercentage(rateInfo[item.prop].rate)"
            :format="
              (val) => {
                return `${rateInfo[item.prop].complete}/${rateInfo[item.prop].total}`;
              }
            "
            color="#67c23a"
          >
          </el-progress>
          <div class="num-list">
            <div class="num-item">
              <span class="txt">{{ $t('CVETable.total') }}：</span>
              <span>{{ rateInfo[item.prop].total }}</span>
            </div>
            <div class="num-item">
              <span class="txt"
                >{{ $t('staticCheck.detail.question.handled') }}：</span
              >
              <span>{{ rateInfo[item.prop].complete }}</span>
            </div>
            <div class="num-item">
              <span class="txt">{{ $t('platformRelease.surplus') }}：</span>
              <span>{{ rateInfo[item.prop].incomplete }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="version-table">
      <platform-table
        hasBorder
        :tableData="tableData"
        :columns="columns"
        :pagination="pagination"
        @sizeChange="sizeChange"
        @currentPageChange="currentPageChange"
        @goPath="goPath"
        @getFilterOptions="getFilterOptions"
        @filter="filter"
        ref="problemSolveTable"
      />
    </div>
  </div>
</template>

<script>
const tabs = [
  { label: 'staticCheck.AllQuestions', prop: '' },
  { label: 'platformRelease.domesticIssues', prop: '内部' },
  { label: 'platformRelease.externalIssues', prop: '外部' },
];

const config = [
  { label: 'platformRelease.totalRate', prop: 'all', name: '' },
  { label: 'platformRelease.seriousRate', prop: 'severity', name: '严重' },
  { label: 'platformRelease.mainRate', prop: 'main', name: '主要' },
  { label: 'platformRelease.secondaryRate', prop: 'secondary', name: '次要' },
];

function defaultPagination() {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'sizes, total, prev, pager, next',
    total: 0,
  };
}

const statusColors = {
  待办的: 'yellow',
  进行中: 'darkBlue',
  已完成: 'lightGray',
  已拒绝: 'red',
  已确认: 'yellow',
  设计中: 'darkBlue',
  开发中: 'lightBlue',
  已验收: 'lightGreen',
  修复中: 'darkBlue',
  已取消: 'red',
  已挂起: 'lightGray',
  新建: 'orange',
  已接纳: 'lightGreen',
};

const priorityColors = {
  严重: 'red',
  主要: 'yellow',
  次要: 'darkBlue',
  不重要: 'lightGreen',
  无优先级: 'lightGray',
  不指定: 'lightGray',
};

import PlatformTable from '@/views/Publish/platformRelease/updateComponents/platformTable.vue';
import { versionIssueColumn } from '@/views/Publish/platformRelease/ltsComponents/columns.js';
import {
  getProblemSolveSum,
  getProblemSolveList,
  exportProblemSolveList,
  getProblemSolveListHeaderOptions,
} from '@/api/PlatformRelease/api';
import { goToNotice } from '@/utils/until.js';
import { exportFile } from '../../../updateComponents/columns.js';
import { ElMessage, ElMessageBox } from 'element-plus';
let timestap;

export default {
  name: 'versionIssueRate',
  props: {
    roundId: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      pagination: defaultPagination(),
      config,
      tabs,
      tableData: [],
      columns: versionIssueColumn,
      rateInfo: {
        all: {},
        severity: {},
        main: {},
        secondary: {},
      },
      priority: '',
      domain: '',
      exportLoading: false,
      tableFilters: {},
    };
  },
  components: {
    PlatformTable,
  },
  computed: {},
  mounted() {
    this.getProblemSolveRate();
    this.searchTableData();
  },
  created() {},
  watch: {},
  methods: {
    getPercentage(percent) {
      return percent ? parseFloat(percent.replace('%', '')) : 0;
    },
    getProblemSolveRate() {
      getProblemSolveSum({
        params: {
          roundId: this.roundId,
          domain: this.domain,
        },
      })
        .then((res) => {
          const { code, result } = res;
          if (code === 200) {
            this.rateInfo = {
              ...this.rateInfo,
              ...result,
            };
          } else {
            this.rateInfo = {
              all: {},
              severity: {},
              main: {},
              secondary: {},
            };
          }
        })
        .catch(() => {
          this.rateInfo = {
            all: {},
            severity: {},
            main: {},
            secondary: {},
          };
        });
    },
    searchTableData() {
      this.pagination.currentPage = 1;
      this.getTableData();
    },
    getTableData() {
      const data = {
        currentPage: this.pagination.currentPage,
        pageSize: this.pagination.pageSize,
        roundId: this.roundId,
        domain: this.domain,
        priority: this.priority,
        filterModel: {
          ...this.tableFilters,
        },
      };
      getProblemSolveList({
        data,
      }).then((res) => {
        if (res.code === 200) {
          const { totalNumber, list } = res.result;
          list.forEach((item) => {
            item.statusColor = statusColors[item.issue_state];
            item.priorityColor = priorityColors[item.priority];
          });
          this.pagination.total = totalNumber;
          this.tableData = list;
        }
      });
    },
    sizeChange(val) {
      this.pagination.pageSize = val;
      this.searchTableData();
    },
    currentPageChange(val) {
      this.pagination.currentPage = val;
      this.getTableData();
    },
    goPath({ data }) {
      if (data.link) {
        goToNotice(data.link);
      }
    },
    tabClick(tab) {
      this.domain = tab.prop;
      this.priority = '';
      this.getProblemSolveRate();
      this.searchTableData();
    },
    itemClick(item) {
      this.priority = item.name;
      this.searchTableData();
    },
    exportList() {
      ElMessageBox.confirm('是否确定导出转测信息_版本问题解决率报表？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(() => {
          this.exportLoading = true;
          const data = {
            roundId: this.roundId,
            domain: this.domain,
            priority: this.priority,
            filterModel: {
              ...this.tableFilters,
            },
          };
          exportProblemSolveList(
            {
              data,
              responseType: 'blob',
            },
            {
              disabledLoading: true,
            },
          )
          .then((res) => {
            if (res) {
              exportFile(res, '转测信息_版本问题解决率报表.xlsx');
            }
            this.exportLoading = false;
          })
          .catch(() => {
            this.exportLoading = false;
          });
        })
        .catch(() => {
          ElMessage({
            type: 'info',
            message: '已取消',
          });
        });
    },
    getFilterOptions(info) {
      const currentTimestap = Date.now();
      timestap = currentTimestap;
      const { pageNum, pageSize, queryField, searchInfo } = info;
      const data = {
        currentPage: pageNum,
        pageSize,
        roundId: this.roundId,
        domain: this.domain,
        priority: this.priority,
        headerType: queryField,
        headerName: searchInfo,
      };
      getProblemSolveListHeaderOptions(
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
            this.$refs['problemSolveTable'].setOptions(data);
          }
        }
      });
    },
    filter({ name, data }) {
      const Arr = data.map((item) => item.value);
      this.tableFilters[name] = Arr.join(',');
      this.searchTableData();
    },
  },
};
</script>
<style lang="less" scoped>
.version-issue-container {
  .version-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    .tabs {
      display: flex;
      align-items: center;
      .tab-item {
        padding: 10px 20px;
        background-color: #f8f8f8;
        border-radius: 4px;
        font-weight: bold;
        font-size: 14px;
        color: #333333;
        margin-right: 12px;
        cursor: pointer;
        &.active {
          background-color: #f2f4fc;
          color: #4971ff;
        }
      }
    }
  }
  .version-items {
    display: flex;
    justify-content: space-between;
    .rate-item {
      width: calc(25% - 10px);
      box-shadow: 0px 3px 8px 0px rgba(140, 140, 140, 0.2);
      border-radius: 8px;
      padding: 15px;
      cursor: pointer;
      .rate {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15px;
        .num {
          font-weight: 800;
          font-size: 28px;
          color: #333663;
        }
        .label {
          margin-top: 6px;
          font-size: 14px;
          color: #666666;
        }
      }
      .progress {
        width: 100%;
        .el-progress {
          display: flex;
          align-items: center;
          /deep/.el-progress__text {
            font-size: 14px !important;
            margin-left: 15px;
          }
        }
        .num-list {
          margin-top: 10px;
          display: flex;
          align-items: center;
          .num-item {
            margin-right: 15px;
            color: #333663;
            .txt {
              color: #666666;
            }
          }
        }
      }
      &.active {
        background: linear-gradient(-270deg, #edfcff 0%, #d6f5ff 99%);
      }
    }
  }
  .version-table {
    margin-top: 20px;
  }
}
</style>
