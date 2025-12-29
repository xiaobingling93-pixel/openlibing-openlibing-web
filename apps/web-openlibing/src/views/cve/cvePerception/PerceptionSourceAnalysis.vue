<template>
  <div class="tabContent">
    <div
      class="tabTopPart"
      v-if="canHandle('loophole_perception_month_trend:query')"
    >
      <div class="tableTop">
        <div class="title">
          {{ $t('cve.perceptualStatistics') }}
        </div>
        <div class="iconBtns">
          <div
            :class="{ activeTab: activeTab === 'chart' }"
            class="iconBtn"
            @click="activeTab = 'chart'"
          >
            <i class="iconfont icon-justify-bottom1641972593855"></i>
            {{ $t('cve.chart') }}
          </div>
          <div
            :class="{ activeTab: activeTab === 'table' }"
            @click="activeTab = 'table'"
            class="iconBtn"
          >
            <i class="iconfont icon-form1641972671576"></i>
            {{ $t('cve.table') }}
          </div>
        </div>
        <div class="setting-btns">
          <el-button
            v-if="canHandle('loophole_perception_month_trend:download')"
            text
            class="has-icon"
            @click="downloadStatistics"
          >
            <span class="iconfont icon-daochu"></span>
            {{ $t('common.exportRuleSet') }}
          </el-button>
        </div>
      </div>
      <div class="tab-pane-root">
        <div
          class="tab-pane-ch"
          :style="{
            visibility: activeTab === 'chart' ? 'visible' : 'hidden',
            marginLeft: activeTab === 'chart' ? '0' : '100%',
          }"
        >
          <my-chart
            v-loading="vtopiaStatisticsLoading"
            style="height: 480px"
            height="480px"
            :chartId="'vtopiaStatisticsBar_' + componentType"
            :option="vtopiaStatisticsBarOption"
          />
        </div>
        <div
          class="tab-pane-ch"
          :style="{
            visibility: activeTab === 'table' ? 'visible' : 'hidden',
            marginLeft: activeTab === 'table' ? '-200%' : '0',
          }"
        >
          <my-table
            v-loading="vtopiaStatisticsLoading"
            :dataList="vtopiaStatisticsList"
            :columns="vtopiaStatisticsColumns"
            :showPagination="false"
            border
            @exportData="downloadStatistics"
            height="480px"
          />
        </div>
      </div>
    </div>
    <div class="tabBottomPart" style="display: flex">
      <my-chart
        v-loading="vtopiaStatisticsLoading"
        :chartId="'vtopiaStatisticsPie' + componentType"
        :option="vtopiaStatisticsPieOption"
        class="myChart"
      />
      <my-chart
        v-loading="vtopiaStatisticsLoading"
        :chartId="'vtopiaStatisticsPie1' + componentType"
        :option="vtopiaFlawStatisticsPieOption"
        class="myChart"
      />
    </div>
  </div>
</template>
<script>
import {
  VTOPIA_STATISTICS_COLUMNS,
  MAJUN_STATISTICS_COLUMNS,
  formatSeriesTime,
} from '../columns.js';
import { generateOption, generatePieOption } from '../echartOption.ts';
import myChart from '@/components/myEchart.vue';
import myTable from '@/components/myTable.vue';
import { exportExcelData } from '../exportMethods';
import { apiClientInstant } from '@/api/api.ts';
import { vulnerabilityView } from '@/views/cve/constant.ts';

export default {
  name: 'PerceptionSourceAnalysis',
  props: {
    formInline: {
      type: Object,
      required: true,
    },
    active: String,
    cveActive: String,
    componentType: String,
  },
  components: {
    myChart,
    myTable,
  },
  data() {
    return {
      activeTab: 'chart',
      vtopiaStatisticsList: [],
      vtopiaStatisticsBarOption: null,
      vtopiaStatisticsPieOption: null,
      vtopiaFlawStatisticsPieOption: null,
      vtopiaStatisticsColumns: [],
      vtopiaStatisticsLoading: false,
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
    cveActive: function (newVal) {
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
        (this.cveActive === 'vtopiaStatistics' &&
          this.componentType === 'Vtopia') ||
        (this.cveActive === 'majunSourceStatistics' &&
          this.componentType === 'Majun');
      return this.active === 'awareness' && flag;
    },
    initData() {
      this.getVtopiaStatistics();
      this.changeScreen = false;
    },
    getVtopiaStatistics() {
      this.vtopiaStatisticsLoading = true;
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-recognize/details`,
          {
            data: {
              seriesTime: formatSeriesTime(this.formInline.year),
              repositoryType: this.formInline.repository,
              personLabel: this.formInline.maintenance,
              branchesName: this.formInline.version,
              organization: this.formInline.community,
              userLogin:
                this.componentType === 'Majun' ? 'majun-bot' : 'ci-bot',
            },
          },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            res.result.data.sort((a, b) => {
                return b.year_month.localeCompare(a.year_month)
            });
            this.vtopiaStatisticsList = res.result.data;
            const pieData = [];
            if (this.componentType === 'Majun' && res.result.ratio.otherCount) {
              pieData.push({
                name: 'openLiBing',
                value: res.result.ratio.majunCount,
              });
            }
            if (res.result.ratio.vtopiaCount) {
              pieData.push({
                name: '棱镜七彩',
                value: res.result.ratio.vtopiaCount,
              });
            }
            if (res.result.ratio.otherCount) {
              pieData.push({
                name: 'Other',
                value: res.result.ratio.otherCount,
              });
            }
            this.vtopiaStatisticsPieOption = generatePieOption(
              this.$t('cve.proportionPerceptual'),
              pieData,
              true,
              true,
              this.componentType === 'Majun'
                ? ['#4971FF', '#41CF79', '#FCD132']
                : null,
              null,
              {
                orient: 'vertical',
                top: 'middle',
              }
            );
            this.getFlawPieData(res.result.stateRatio);
            this.getVtopiaStatisticsBarOption(res.result.data);
          } else {
            this.vtopiaStatisticsList = [];
            this.vtopiaStatisticsPieOption = null;
            this.$message.error(res.message);
          }
          this.vtopiaStatisticsLoading = false;
        })
        .catch(() => {
          this.vtopiaStatisticsLoading = false;
        });
    },
    getFlawPieData(stateRatio) {
      const flawPieData = [];
      if (stateRatio) {
        const keys = Object.keys(stateRatio);
        if (keys && keys.length) {
          keys.forEach((key) => {
            if (key !== 'total') {
              flawPieData.push({
                name:
                  this.$t('cve.' + key) === 'cve.' + key
                    ? key
                    : this.$t('cve.' + key),
                value: stateRatio[key],
              });
            }
          });
        }
      }
      this.vtopiaFlawStatisticsPieOption = generatePieOption(
        this.componentType === 'Majun'
          ? this.$t('cve.majunAnalysis')
          : this.$t('cve.vtopiaAnalysis'),
        flawPieData,
        true,
        true,
        null,
        null,
        {
          orient: 'vertical',
          top: 'middle',
        }
      );
    },
    getVtopiaStatisticsBarOption(dataList) {
      const [vtopiaData, otherData, majunData, xAxis] = [[], [], [], []];
      for (const item of dataList) {
        vtopiaData.push(item.vtopia);
        majunData.push(item.majun);
        otherData.push(item.others);
        xAxis.push(item.year_month);
      }
      this.vtopiaStatisticsBarOption = generateOption(
        this.$t('cve.perceptualStatistics'),
        xAxis,
        this.componentType === 'Majun'
          ? [
              { name: 'openLiBing', data: majunData, type: 'bar' },
              { name: '棱镜七彩', data: vtopiaData, type: 'bar' },
              { name: 'Other', data: otherData, type: 'bar' },
            ]
          : [
              { name: '棱镜七彩', data: vtopiaData, type: 'bar' },
              { name: 'Other', data: otherData, type: 'bar' },
            ],
        true,
        false,
        ['#4971FF', '#6DCC81', '#FCD132'],
        this.$t('cve.acount'),
      );
    },
    downloadStatistics() {
      if (this.vtopiaStatisticsList.length) {
        const options = {
          seriesTime: formatSeriesTime(this.formInline.year),
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          branchesName: this.formInline.version,
          organization: this.formInline.community,
          userLogin: this.componentType === 'Majun' ? 'majun-bot' : 'ci-bot',
        };
        exportExcelData(
          'cveRecognize/exportCveSource',
          options,
          `${this.componentType === 'Majun' ? 'openLiBing' : '棱镜七彩'}月度趋势分析报表`,
        );
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty'),
        });
      }
    },
  },
  computed: {},
  mounted() {
    this.vtopiaStatisticsColumns =
      this.componentType === 'Majun'
        ? MAJUN_STATISTICS_COLUMNS
        : VTOPIA_STATISTICS_COLUMNS;
  },
};
</script>
<style scoped lang="less">
.tabContent {
  padding: 15px 10px;
  .tabTopPart {
    padding: 10px;
    border: 1px solid #ebebeb;
    border-radius: 12px;
  }
  .tabBottomPart {
    display: flex;
    justify-content: space-between;
    border: 1px solid #ebebeb;
    border-radius: 12px;
    margin-top: 15px;
    height: 300px;
    padding: 16px 0;
    .myChart {
      width: 50%;
      padding: 0 20px;
      height: 100%;
      &:first-child {
        border-right: 1px dashed #d2d2d2;
      }
    }
  }
  .tab-pane-root {
    width: 100%;
    height: 480px;
    overflow: hidden;
    display: flex;

    .tab-pane-ch {
      width: 100%;
      height: 100%;
      flex-shrink: 0;
      flex-grow: 0;
    }
  }
}
</style>
