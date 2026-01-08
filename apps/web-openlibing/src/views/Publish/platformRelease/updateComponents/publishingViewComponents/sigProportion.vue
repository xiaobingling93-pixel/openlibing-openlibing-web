<template>
  <div class="tab-content">
    <div class="tab-content-top">
      <div class="tab-content-query">
        <div class="title">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          {{ $t('platformRelease.sigOverview') }}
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
              @change="getDataList"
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
      :tableData="dataList"
      :columns="columns"
      :showPagination="false"
      hasBorder
    />
  </div>
</template>
<script>
import PlatformTable from '../platformTable';
import { exportFile } from '../columns.js';
import { getSigOverview, exportSigOverview } from '@/api/PlatformRelease/api';
import { defaultDateRange, diffInMonths } from './columns.js';
import dayjs from 'dayjs';
import { ElMessage, ElMessageBox } from 'element-plus';

const commonCol = [
  {
    label: 'platformRelease.sig',
    prop: 'updateDateName',
  },
];

export default {
  name: 'sigProportion',
  props: {},
  components: {
    PlatformTable,
  },
  data() {
    return {
      columns: commonCol,
      dataList: [],
      queryList: {},
      dateRange: defaultDateRange,
      exportLoading: false,
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now();
        },
      },
    };
  },
  watch: {},
  methods: {
    getDataList() {
      if (!diffInMonths(this.dateRange)) {
        this.$message.warning('查询时间范围不能超过两个月！');
        return;
      }
      const data = {
        createTimeStart: this.dateRange[0],
        createTimeEnd: this.dateRange[1],
      };
      getSigOverview({
        data,
      }).then((res) => {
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
          this.columns = commonCol.concat(columns);
          this.dataList = tableData;
        } else {
          this.columns = commonCol;
          this.dataList = [];
        }
      });
    },
    downloadExcel() {
      ElMessageBox.confirm('是否确定导出缺陷修复各SIG占比概览报表？', '提示', {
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
          exportSigOverview(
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
                  `缺陷修复各SIG占比概览报表${dayjs().format('YYYYMMDDHHmmss')}.xlsx`,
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
    this.getDataList();
  },
};
</script>
<style scoped lang="less"></style>
