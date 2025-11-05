<template>
  <div class="tabContent">
    <div class="tableTop">
      <div class="queryList">
        <div class="title">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          {{ $t('CVETable.averagePerception') }}
        </div>
        <el-form label-width="auto">
          <el-form-item :label="$t('cve.type')" class="formQueryItem">
            <el-select
              v-model="type"
              :placeholder="$t('cve.selectType')"
              @change="getAvg"
              clearable
            >
              <template v-for="item in typeOtions">
                <el-option
                  v-if="
                    !item.type || (item.type && item.type === componentType)
                  "
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </template>
            </el-select>
          </el-form-item>
        </el-form>
      </div>
    </div>
    <my-chart
      v-loading="vulnerabilitiesStatisticsLoading"
      style="flex: 7"
      height="450px"
      :width="contentWidth + 'px'"
      :chartId="'vulnerabilitiesStatistics_' + componentType"
      :option="vulnerabilitiesStatisticsOption"
    />
    <template v-if="canHandle('loophole_perception_time:query')">
      <div class="tableTop">
        <div class="queryList">
          <div class="title">
            <div class="icons">
              <span class="blue"></span>
              <span class="black"></span>
            </div>
            {{ $t('cve.monthPerceived') }}
          </div>
        </div>
        <div class="setting-btns">
          <el-button
            v-if="canHandle('loophole_perception_time:download')"
            text
            class="has-icon"
            @click="downloadVulnerability"
          >
            <span class="iconfont icon-daochu"></span>
            {{ $t('common.exportRuleSet') }}
          </el-button>
        </div>
      </div>
      <my-table
        v-loading="vulnerabilitiesStatisticsLoading"
        :dataList="vulnerabilitiesStatisticsList"
        :columns="vulnerabilitiesStatisticsColumns"
        :showPagination="false"
        border
        @exportData="downloadVulnerability"
        height="calc(100vh - 445px)"
      />
    </template>
  </div>
</template>
<script>
import {
  VULNERABILITIES_STATISTICS_COLUMNS,
  formatSeriesTime,
} from '../columns.js';
import { generateOption } from '../echartOption.ts';
import myChart from '@/components/myEchart.vue';
import myTable from '@/components/myTable.vue';
import { exportExcelData } from '../exportMethods';
import { downloadFile } from '../exportMethods';
import { apiClientInstant } from '@/api/api.ts';
import { vulnerabilityView } from '@/views/cve/constant.ts';

export default {
  name: 'MonthlyStatistics',
  props: {
    formInline: {
      type: Object,
      required: true,
    },
    active: String,
    contentWidth: Number,
    cveActive: String,
    componentType: String,
  },
  components: {
    myChart,
    myTable,
  },
  data() {
    return {
      typeOtions: [
        { value: 'majun-bot', label: 'openLiBing', type: 'Majun' },
        { value: 'ci-bot', label: 'Vtopia' },
        { value: 'other', label: 'other' },
      ],
      type: '',
      vulnerabilitiesStatisticsLoading: false,
      vulnerabilitiesStatisticsList: [],
      vulnerabilitiesStatisticsOption: null,
      vulnerabilitiesStatisticsColumns: VULNERABILITIES_STATISTICS_COLUMNS,
      changeScreen: true,
    };
  },
  watch: {
    formInline: {
      handler: function () {
        if (this.canRefresh()) {
          this.initData();
        } else {
          this.changeScreen = true;
        }
      },
      deep: true,
    },
    cveActive: function () {
      if (this.changeScreen && this.canRefresh()) {
        this.initData();
      }
    },
    active: function () {
      if (this.changeScreen && this.canRefresh()) {
        this.initData();
      }
    },
  },
  methods: {
    canRefresh() {
      const flag =
        (this.cveActive === 'vulnerabilityStatistics' &&
          this.componentType === 'Vtopia') ||
        (this.cveActive === 'majunStatistics' &&
          this.componentType === 'Majun');
      return this.active === 'awareness' && flag;
    },
    initData() {
      this.getAvg();
      this.changeScreen = false;
    },
    getAvg() {
      this.vulnerabilitiesStatisticsLoading = true;
      const userLogin =
        this.type === 'other' && this.componentType === 'Majun'
          ? 'other-ex-majun'
          : this.type || 'all';
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-recognize/getCveAvg`,
          {
            data: {
              seriesTime: formatSeriesTime(this.formInline.year),
              repositoryType: this.formInline.repository,
              personLabel: this.formInline.maintenance,
              branchesName: this.formInline.version,
              organization: this.formInline.community,
              user_login: userLogin,
            },
          },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            this.setVulnerabilityList(res.result.data);
          } else {
            this.vulnerabilitiesStatisticsOption = null;
            this.$message.error(res.message);
            this.vulnerabilitiesStatisticsLoading = false;
          }
        })
        .catch(() => {
          this.vulnerabilitiesStatisticsLoading = false;
        });
    },
    setVulnerabilityList(data) {
      const { total, list } = data;
      this.vulnerabilitiesStatisticsList = list ? [...list] : [];
      if (total) {
        const totalRow = this.formatTotalRow(total);
        this.vulnerabilitiesStatisticsList.push(totalRow);
      }
      if (Array.isArray(list)) {
        const dataValue = [{ data: [], type: 'bar' }];
        dataValue[0].data = list.map((item) => {
          return item.avg;
        });
        const xAxis = list.map((item) => {
          return item.year_month;
        });
        this.vulnerabilitiesStatisticsOption = generateOption(
          this.$t('CVETable.averagePerception'),
          xAxis,
          dataValue,
          false,
          false,
          ['#6fbff8'],
          this.$t('cve.hour'),
        );
      } else {
        this.vulnerabilitiesStatisticsOption = null;
      }
      this.vulnerabilitiesStatisticsLoading = false;
    },
    formatTotalRow(total) {
      if (total) {
        let row = {};
        const keys = Object.keys(total);
        keys.forEach((key) => {
          if (key.includes('Total')) {
            const k = key.replace('Total', '');
            row[k] = total[key];
          }
        });
        row['year_month'] = '合计';
        return row;
      } else {
        return null;
      }
    },
    downloadVulnerability() {
      const userLogin =
        this.type === 'other' && this.componentType === 'Majun'
          ? 'other-ex-majun'
          : this.type || 'all';
      const options = {
        seriesTime: formatSeriesTime(this.formInline.year),
        repositoryType: this.formInline.repository,
        personLabel: this.formInline.maintenance,
        branchesName: this.formInline.version,
        organization: this.formInline.community,
        user_login: userLogin,
      };
      exportExcelData(
        `cveRecognize/export`,
        options,
        `月度感知时长报表-${this.formInline.year[0]}_${this.formInline.year[1]}`,
      );
    },
  },
  computed: {},
  mounted() {
    this.type = this.componentType === 'Majun' ? 'majun-bot' : 'ci-bot';
  },
};
</script>
<style scoped lang="less"></style>
