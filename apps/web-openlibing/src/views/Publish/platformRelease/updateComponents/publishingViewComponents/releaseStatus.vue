<template>
  <div class="tab-content">
    <div class="part">
      <div class="tab-content-top">
        <div class="tab-content-query">
          <div class="title">
            <div class="icons">
              <span class="blue"></span>
              <span class="black"></span>
            </div>
            {{ $t('platformRelease.cveReleasesStatistics') }}
          </div>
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
        </div>
        <div class="tab-content-btn">
          <el-button
            :loading="exportLoading"
            text
            class="has-icon"
            @click="downloadExcel"
          >
            <span class="iconfont icon-daochu"></span>
            {{ $t('common.exportRuleSet') }}
          </el-button>
        </div>
      </div>
      <PlatformTable
        v-loading="loading.cve"
        :tableData="cveDataList"
        :columns="cveColumns"
        :showPagination="false"
        hasBorder
      />
    </div>
    <div class="part">
      <div class="tab-content-top">
        <div class="title">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          {{ $t('platformRelease.bugfixReleasesStatistics') }}
        </div>
      </div>
      <PlatformTable
        v-loading="loading.bugfix"
        :tableData="bugfixDataList"
        :columns="bugfixColumns"
        :showPagination="false"
      />
    </div>
  </div>
</template>
<script>
import PlatformTable from '../platformTable';
import dayjs from 'dayjs';
import { exportFile } from '../columns.js';
import { defaultDateRange, diffInMonths } from './columns.js';

import {
  getCveAndBugfixReleasesStatistics,
  exportCveAndBugfixReleasesStatistics,
} from '@/api/PlatformRelease/api';
import { ElMessage, ElMessageBox } from 'element-plus';
function paginationSetting() {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'sizes, total, prev, pager, next',
    total: 0,
  };
}

const commonCol = [
  {
    label: 'platformRelease.updateVersion',
    prop: 'updateDateName',
  },
];

export default {
  name: 'releaseStatus',
  props: {},
  components: {
    PlatformTable,
  },
  data() {
    return {
      pagination: paginationSetting(),
      cveColumns: commonCol,
      cveDataList: [],
      bugfixColumns: commonCol,
      bugfixDataList: [],
      loading: {
        cve: false,
        bugfix: false,
      },
      exportLoading: false,
      queryList: {},
      dateRange: defaultDateRange,
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now();
        },
      },
    };
  },
  watch: {},
  methods: {
    getDataList(queryType) {
      if (!diffInMonths(this.dateRange)) {
        this.$message.warning('查询时间范围不能超过两个月！');
        return;
      }
      this.loading[queryType] = true;
      if (queryType === 'cve') {
        this.cveColumns = commonCol;
        this.cveDataList = [];
      } else {
        this.bugfixColumns = commonCol;
        this.bugfixDataList = [];
      }
      const data = {
        queryType,
        createTimeStart: this.dateRange[0],
        createTimeEnd: this.dateRange[1],
      };
      getCveAndBugfixReleasesStatistics(
        {
          data,
        },
        {
          disabledLoading: true,
        },
      )
        .then((res) => {
          const { code, result, message } = res;
          if (code == 200) {
            const { header, rows } = result;
            const columns =
              header && header.length
                ? header.map((h, index) => {
                    return {
                      prop: `prop_${index}`,
                      label: h,
                    };
                  })
                : [];
            let tableData = [];
            if (rows && rows.length) {
              rows.forEach((item) => {
                let tmpRow = {};
                item.values.map((r, index) => {
                  tmpRow[`prop_${index}`] = r;
                });
                tableData.push({
                  ...tmpRow,
                  updateDateName: item.updateDateName,
                });
              });
            }
            if (queryType === 'cve') {
              this.cveColumns = commonCol.concat(columns);
              this.cveDataList = tableData;
            } else {
              this.bugfixColumns = commonCol.concat(columns);
              this.bugfixDataList = tableData;
            }
          }
          this.loading[queryType] = false;
        })
        .catch(() => {
          this.loading[queryType] = false;
        });
    },
    search() {
      this.getDataList('cve');
      this.getDataList('bugfix');
    },
    downloadExcel() {
      ElMessageBox.confirm('是否确定导出发布情况概览报表？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(() => {
          if (!diffInMonths(this.dateRange)) {
            this.$message.warning('查询时间范围不能超过两个月！');
            return;
          }
          this.exportLoading = true;
          const data = {
            createTimeStart: this.dateRange[0],
            createTimeEnd: this.dateRange[1],
          };
          exportCveAndBugfixReleasesStatistics(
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
                exportFile(
                  res,
                  `发布情况概览报表${dayjs().format('YYYYMMDDHHmmss')}.xlsx`,
                );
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
  },
  computed: {},
  mounted() {
    this.search();
  },
};
</script>
<style scoped lang="less">
.part {
  margin-bottom: 30px;
}
</style>
