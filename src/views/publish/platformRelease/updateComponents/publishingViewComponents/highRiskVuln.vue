<template>
  <div class="tab-content">
    <div class="tab-content-top">
      <div class="title">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('platformRelease.highRiskOverview') }}
      </div>
      <div class="tab-content-query">
        <el-form :inline="true" :model="queryList">
          <el-form-item :label="$t('platformRelease.createTime')">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
              :range-separator="$t('cve.to')"
              :start-placeholder="$t('daily.start')"
              :end-placeholder="$t('daily.end')"
              :picker-options="pickerOptions"
              :clearable="false"
              @change="search"
            >
            </el-date-picker>
          </el-form-item>
        </el-form>
        <div class="tab-content-btn">
          <el-button
            v-if="canHandle('publish:board')"
            :loading="exportLoading"
            type="primary"
            @click="downloadExcel"
          >
            {{ $t('common.exportRuleSet') }}
          </el-button>
        </div>
      </div>
    </div>
    <PlatformTable
      :tableData="dataList"
      :columns="columns"
      :pagination="pagination"
      @sizeChange="sizeChange"
      @currentPageChange="currentChange"
    />
  </div>
</template>
<script>
import PlatformTable from '../platformTable';
import { exportFile } from '../columns.js';
import {
  getHighRiskOverview,
  exportHighRiskOverview
} from '@/api/apiPlatformRelease';
import { highRiskOverviewColumns, defaultDateRange, diffInMonths } from './columns.js';
import dayjs from 'dayjs';

function paginationSetting () {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'total, sizes, prev, pager, next, jumper',
    total: 0
  }
}

export default {
  name: 'highRiskVuln',
  props: {},
  components: {
    PlatformTable
  },
  data () {
    return {
      pagination: paginationSetting(),
      columns: highRiskOverviewColumns,
      dataList: [],
      queryList: {},
      dateRange: defaultDateRange,
      exportLoading: false,
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now();
        }
      }
    }
  },
  watch: {},
  methods: {
    getDataList() {
      if(!diffInMonths(this.dateRange)) {
        this.$message.warning('查询时间范围不能超过两个月！');
        return;
      }
      const { currentPage, pageSize } = this.pagination;
      const data = {
        currentPage,
        pageSize,
        createTimeStart: this.dateRange[0],
        createTimeEnd: this.dateRange[1]
      };
      getHighRiskOverview(
        {
          data
        }
      ).then(res => {
        const { code, result, message } = res;
        if(code == 200) {
          const { list, totalNumber } = result;
          this.dataList = list;
          this.pagination.total = totalNumber;
        } else {
          this.$message.error(message);
          this.dataList = [];
          this.pagination.total = 0;
        }
      }).catch((error) => {
        this.$message.error(error.message);
        this.dataList = [];
        this.pagination.total = 0;
      })
    },
    search() {
      this.pagination.currentPage = 1;
      this.getDataList();
    },
    sizeChange(val) {
      this.pagination.pageSize = val;
      this.search();
    },
    currentChange(val) {
      this.pagination.currentPage = val;
      this.getDataList();
    },
    downloadExcel() {
      if(!diffInMonths(this.dateRange)) {
        this.$message.warning('查询时间范围不能超过两个月！');
        return;
      }
      this.exportLoading = true;
      const data = {
        createTimeStart: this.dateRange[0],
        createTimeEnd: this.dateRange[1]
      };
      exportHighRiskOverview(
        {
          data,
          responseType: 'blob',
        },
        {
          disabledLoading: true
        }
      ).then(res => {
        if (res) {
          exportFile(res, `高危漏洞修复概览报表${dayjs().format('YYYYMMDDHHmmss')}.xlsx`);
        }
        this.exportLoading = false;
      }).catch(error => {
          this.$message.error(error.response.data.message);
          this.exportLoading = false;
      })
    },
  },
  computed: {},
  mounted () {
    this.search()
  }
}
</script>
<style scoped lang="less"></style>
