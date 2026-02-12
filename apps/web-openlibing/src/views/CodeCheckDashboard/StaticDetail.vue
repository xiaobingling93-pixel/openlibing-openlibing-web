<template>
  <div style="height: 100%;">
    <div class="static-detail-container" v-if="permission">
      <DetailHeader
        :isIncrement="isIncrement"
        :getCodeCheckDetail="getCodeCheckDetail.reportVo || {}"
        :codeCheckTaskIncVo="{ mrUrl: prUrl, prId: prId }"
      />
      <div class="main">
        <section class="metrics">
          <div
            class="metrics-item"
            v-for="item in defectSet.metrics"
            :key="item.key"
          >
            <div>
              <div class="metrics-title">
                <p>{{ $t(item.title) }}</p>
                <el-tooltip
                  v-if="item.desc"
                  effect="dark"
                  placement="bottom-start"
                >
                  <template #content>
                    <div
                      class="tip-content"
                      style="max-width: 300px"
                      v-html="xssFilter($t(item.desc))"
                    />
                  </template>
                  <template #default>
                    <img
                      style="
                        height: 18px;
                        margin-left: 5px;
                        vertical-align: top;
                      "
                      src="@/assets/images/release/question.png"
                    />
                  </template>
                </el-tooltip>
              </div>
              <p class="count">
                {{ item.count }}
              </p>
            </div>
            <img :src="getMetricsImg(item.key)" alt="" />
          </div>
        </section>
        <section class="question">
          <div class="question-count">
            <div class="question-count-title">
              {{ $t('staticCheck.ProblemSolvingStatistics') }}
            </div>
            <div class="question-list">
              <div
                v-for="item in defectSet.questions"
                :class="['question-item', item.key]"
                :key="item.key"
              >
                <p class="question-item-title">{{ $t(item.title) }}</p>
                <p class="question-item-count">{{ item.count }}</p>
                <p class="question-item-desc">{{ $t(item.desc) }}</p>
              </div>
            </div>
          </div>
          <div class="question-chart">
            <div class="question-chart-title">
              <span>{{ $t('staticCheck.unresolvedChart') }}</span>
            </div>
            <div v-if="getBefore"></div>
            <div v-if="echartsShow" class="question-pin-echart"></div>
            <div v-else class="no-data txt">
              <div>
                <img src="@/assets/images/common/no-data.png" alt="no data" />
              </div>
              <p>{{ $t('common.empty') }}</p>
            </div>
          </div>
        </section>
        <section class="question">
          <div class="question-count">
            <div class="question-count-title">
              {{ $t('staticCheck.SensitiveSolvingStatistics') }}
            </div>
            <div class="question-list">
              <div
                v-for="item in defectSet.sensitives"
                :class="['question-item', item.key]"
                :key="item.key"
              >
                <p class="question-item-title">{{ $t(item.title) }}</p>
                <p class="question-item-count">{{ item.count }}</p>
                <p class="question-item-desc">{{ $t(item.desc) }}</p>
              </div>
            </div>
          </div>
          <div class="question-chart">
            <div class="question-chart-title">
              <span>{{ $t('staticCheck.sensitiveUnresolvedChart') }}</span>
            </div>
            <div v-if="getBefore"></div>
            <div v-if="sensitiveEchartsShow" class="sensitive-pin-echart"></div>
            <div v-else class="no-data txt">
              <div>
                <img src="@/assets/images/common/no-data.png" alt="no data" />
              </div>
              <p>{{ $t('common.empty') }}</p>
            </div>
          </div>
        </section>
        <section class="code-trend" v-if="isTemlateMode">
          <div class="code-trend-title">{{ $t('staticCheck.trendChart') }}</div>
          <div class="code-trend-echart"></div>
        </section>
        <section class="rule-set">
          <div class="rule-set-header">
            <div class="rule-set-title">代码检查规则集</div>
            <el-button
              v-if="ruleSetInfo.length > 0"
              type="primary"
              size="small"
              @click="openExportRuleSetDialog"
            >
              导出
            </el-button>
          </div>
          <div v-if="ruleSetInfo.length > 0" class="rule-set-table">
            <el-table
              :data="ruleSetInfo"
              max-height="400px"
              fit
              size="small"
              style="width: 100%"
            >
              <el-table-column prop="language" label="语言" />
              <el-table-column prop="template_name" label="规则集名称">
                <template #default="{ row }">
                  <span
                    @click="goRulePage(row.template_id)"
                    class="rule-set-column"
                    >{{ row.template_name }}</span
                  >
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div v-else class="no-data txt">
            <div>
              <img src="@/assets/images/common/no-data.png" alt="no data" />
            </div>
            <p>{{ $t('common.empty') }}</p>
          </div>
        </section>
        <!-- 导出规则集弹窗 -->
        <el-dialog
          v-model="exportRuleSetDialogVisible"
          title="导出规则集"
          width="680px"
          class="dialog-common"
          destroy-on-close
          @close="closeExportRuleSetDialog"
        >
          <div class="export-rule-set-dialog-body">
            <el-alert
              type="info"
              :closable="false"
              class="export-rule-set-alert"
            >
              <p class="export-rule-set-desc">
                选择规则集汇总导出，可通过
                <a
                  href="https://bbs.huaweicloud.com/blogs/381498"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="export-rule-set-link"
                >
                  CodeArts Check
                </a>
                插件配置导入，便于在本地 IDE 中同步门禁检查规则。
              </p>
            </el-alert>
            <el-table
              ref="exportRuleSetTableRef"
              :data="ruleSetInfo"
              max-height="360px"
              size="small"
              style="width: 100%"
              @selection-change="handleExportRuleSetSelectionChange"
            >
              <el-table-column type="selection" width="48" />
              <el-table-column prop="language" label="语言" />
              <el-table-column prop="template_name" label="规则集名称" />
            </el-table>
          </div>
          <template #footer>
            <span class="dialog-footer">
              <el-button @click="closeExportRuleSetDialog">取消</el-button>
              <el-button
                type="primary"
                :disabled="exportRuleSetSelection.length === 0"
                :loading="exportRuleSetLoading"
                @click="confirmExportRuleSet"
              >
                导出
              </el-button>
            </span>
          </template>
        </el-dialog>
        <section class="rule-distribution">
          <div class="rule-distribution-title">
            {{ $t('staticCheck.chekcRuleIssues') }}
          </div>
          <div v-if="getBefore"></div>
          <div v-else-if="lineShow" class="rule-distribution-echart"></div>
          <div v-else class="no-data txt">
            <div>
              <img src="@/assets/images/common/no-data.png" alt="no data" />
            </div>
            <p>{{ $t('common.empty') }}</p>
          </div>
        </section>
      </div>
    </div>
    <NoPermission v-else></NoPermission>
  </div>
</template>

<script>
import { useCodecheckStore, useVersionCheckStore } from '@/stores/codecheck.ts';
import { useAppStore } from '@/stores/app';
import { exportMrRuleSet } from '@/api/ruleSetAndInspection/api';
import { init } from 'echarts';
import DetailHeader from './DetailHeader';
import NoPermission from '@/views/Apps/NoPermission.vue';
import { getReport, getTrend, getINCReport } from './staticCheck.js';
import {
  severityOptConstructor,
  TrendOptions,
  StatisticItems,
  getDays,
} from './staticCheck.echarts.config';
import complexityImg from '@/assets/images/staticCheck/bars_blue.png';
import duplicationRatioImg from '@/assets/images/staticCheck/bars_red.png';
import codeLineImg from '@/assets/images/staticCheck/bars_orange.png';
import codeLineTotalImg from '@/assets/images/staticCheck/bars_grey.png';
import { xssFilter } from '@/utils/until.js';
import { useUrlProjectWatcher } from './useUrlProjectWatcher.ts';
import { download, formatTime } from '@/majun/src/utils/common';

const SUMMARY_ROUTE_NAMES = ['entryCheckDash', 'versionCheckDash'];

const lineOptions = {
  tooltip: {
    type: 'axis',
  },
  grid: {
    left: '50',
    right: '50',
    top: 50,
    bottom: 80,
  },
  yAxis: {
    type: 'value',
    position: 'top',
    minInterval: 1,
    splitLine: {
      show: true,
      lineStyle: {
        type: 'dashed',
      },
    },
  },
  color: ['#0065ff'],
  xAxis: {
    type: 'category',
    data: [],
    axisLabel: {
      rotate: 20,
      width: 100,
      overflow: 'truncate',
      //   formatter: value => {
      //     if (value.length > 10) {
      //       return `${value.slice(0, 10)}...`
      //     }
      //     return value
      //   }
    },
  },
  series: [
    {
      label: {
        show: true,
        position: 'top',
      },
      type: 'bar',
      barMinWidth: 20,
      barMaxWidth: 30,
      data: [],
    },
  ],
  dataZoom: [
    {
      bottom: 5,
      type: 'slider',
      zoomLock: false,
      brushSelect: false,
      show: true,
      xAxisIndex: 0,
      start: 0,
      end: 50,
      // maxValueSpan: 15,
      height: 12,
      fillerColor: '#4971ff',
      borderWidth: 4,
      backgroundColor: '#e7e7e7',
      borderColor: 'white',
      showDetail: false,
      handleIcon:
        'path://M30.9,53.2C16.8,53.2,5.3,41.7,5.3,27.6S16.8,2,30.9,2C45,2,56.4,13.5,56.4,27.6S45,53.2,30.9,53.2z M30.9,3.5M36.9,35.8h-1.3z M27.8,35.8 h-1.3H27L27.8,35.8L27.8,35.8z', // 画一个圆形
    },
    {
      type: 'inside',
      yAxisIndex: 0,
      zoomOnMouseWheel: false, // 滚轮是否触发缩放
      moveOnMouseMove: true, // 鼠标滚轮触发滚动
      moveOnMouseWheel: true,
    },
  ],
};

export default {
  name: 'StaticDetail',
  components: {
    DetailHeader,
    NoPermission,
  },
  setup() {
    useUrlProjectWatcher();
    return {
      codeCheckStore: useCodecheckStore(),
      versionStore: useVersionCheckStore(),
      appStore: useAppStore(),
      xssFilter,
    };
  },
  data() {
    return {
      permission: true,
      getBefore: false,
      severityInstance: null,
      sensitiveInstance: null,
      statisticItems: StatisticItems,
      trendInstance: null,
      echartsShow: false,
      sensitiveEchartsShow: false,
      trendOptions: JSON.parse(JSON.stringify(TrendOptions)),
      severityOptions: severityOptConstructor(true),
      sensitiveOptions: severityOptConstructor(true),
      prUrl: '',
      prId: '',
      getCodeCheckDetail: {},
      lineShow: false,
      showData: '',
      lineOptions,
      ruleSetInfo: [],
      exportRuleSetDialogVisible: false,
      exportRuleSetSelection: [],
      exportRuleSetLoading: false,
      lineData: [],
      lineInstance: null,
      data: {
        pageNum: 1,
        pageSize: 20,
        date: '',
        defectLevel: '',
        filePath: '',
        fileName: '',
        defectStatus: '',
        checkType: '',
        rule: '',
        trigger: '',
      },
      defectNameReport: [],
      isTemlateMode: true,
    };
  },
  props: {
    // 不知道为啥这个是prop，查看原仓库代码里这个组件只作为了路由页面，放data去了
    // isTemlateMode: {
    //   type: Boolean,
    //   default: true
    // }
  },
  computed: {
    isIncrement() {
      return this.$route.meta?.pathType === 'increment';
    },
    ckStore() {
      return this.isIncrement ? this.codeCheckStore : this.versionStore;
    },
    defectSet() {
      let paramsReport = {};
      Object.keys(this.statisticItems).forEach((key) => {
        this.statisticItems[key].forEach((element) => {
          let prop = '';
          if (key === 'letfCenter' || key === 'rightCenter') {
            prop = 'key';
            paramsReport = this.getCodeCheckDetail['reportVo'].metricInfo || {};
          } else if (key === 'metrics') {
            prop = 'key';
            paramsReport = this.getCodeCheckDetail['reportVo'];
          } else {
            prop = 'prop';
            paramsReport = this.getCodeCheckDetail[key];
          }
          element.count = 0;
          paramsReport &&
            Object.keys(paramsReport).forEach((i) => {
              if (element[prop] === i) {
                element.count = paramsReport[i] || 0;
              }
              if (element.sub) {
                element.sub.value = paramsReport['codeLineTotal'] || 0;
              }
            });
        });
      });
      return {
        ...this.statisticItems,
      };
    },
  },
  watch: {
    '$i18n.locale': {
      handler() {
        this.$nextTick(async () => {
          this.severityOptions = severityOptConstructor(true);
          this.sensitiveOptions = severityOptConstructor(true);
          this.trendOptions = JSON.parse(JSON.stringify(TrendOptions));
          this.setEchartsName();
          let {
            meta: { pathType },
          } = this.$route;
          if (pathType === 'fulltask') {
            this.isTemlateMode = true;
            // 1--代码问题，2--敏感词问题
            await this.getTrendRes('1');
            await this.getTrendRes('2');
          } else {
            this.isTemlateMode = false;
            await this.getINCReport(this.data, '1');
            await this.getINCReport(this.data, '2');
          }
        });
      },
      immediate: true,
      deep: true,
    },
  },
  methods: {
    getMetricsImg(key) {
      const imgs = {
        cyclomatic_complexity_per_file: complexityImg,
        duplication_ratio: duplicationRatioImg,
        code_line: codeLineImg,
        code_line_total: codeLineTotalImg,
      };
      return imgs[key];
    },
    goRulePage(templateId) {
      this.$router.push({
        path: '/apps/protectiveNet/ruleset/customConfig/config',
        query: {
          templateId,
          projectName: this.appStore.projectInfo.projectName,
          type: 'inspection',
        },
      });
    },
    openExportRuleSetDialog() {
      this.exportRuleSetDialogVisible = true;
      this.exportRuleSetSelection = [];
      this.$nextTick(() => {
        this.$refs.exportRuleSetTableRef?.clearSelection();
      });
    },
    closeExportRuleSetDialog() {
      this.exportRuleSetDialogVisible = false;
      this.exportRuleSetSelection = [];
      this.exportRuleSetLoading = false;
    },
    handleExportRuleSetSelectionChange(selection) {
      this.exportRuleSetSelection = selection;
    },
    async confirmExportRuleSet() {
      if (this.exportRuleSetSelection.length === 0) return;
      this.exportRuleSetLoading = true;
      try {
        const exportContext = this.exportRuleSetSelection.map((row) => ({
          templateId: row.template_id,
          templateName: row.template_name,
          language: row.language,
        }));
        const res = await exportMrRuleSet({
          data: {
            projectName: this.appStore.projectInfo.projectName,
            projectId: this.appStore.projectInfo.projectId,
            exportContext,
          },
          responseType: 'blob',
        });
        const fileName = `mr_ruleset_${formatTime()}.xlsx`;
        const blob = new Blob([res]);
        const url = URL.createObjectURL(blob);
        download(url, fileName);
        URL.revokeObjectURL(url);
        this.closeExportRuleSetDialog();
      } catch (error) {
        this.$message.error(error?.message || '导出失败');
      } finally {
        this.exportRuleSetLoading = false;
      }
    },
    formatChartLegend(legendData) {
      Object.keys(legendData).forEach((i) => {
        legendData[i] = this.$t(legendData[i]);
      });
      return legendData;
    },
    setEchartsName(flag) {
      this.severityOptions.legend.data = this.formatChartLegend(
        this.severityOptions.legend.data,
      );
      this.sensitiveOptions.legend.data = this.formatChartLegend(
        this.sensitiveOptions.legend.data,
      );
      const pieData = [
        {
          value: 0,
          name: this.$t('staticCheck.detail.question.terminal'),
          type: 0,
          level: 'criticalCount',
        },
        {
          value: 0,
          name: this.$t('staticCheck.detail.question.serious'),
          type: 1,
          level: 'majorCount',
        },
        {
          value: 0,
          name: this.$t('staticCheck.detail.question.normal'),
          type: 2,
          level: 'minorCount',
        },
        {
          value: 0,
          name: this.$t('staticCheck.detail.question.hint'),
          type: 3,
          level: 'suggestionCount',
        },
      ];
      if (flag === '1') {
        this.severityOptions.series[0].data = JSON.parse(
          JSON.stringify(pieData),
        );
      } else if (flag === '2') {
        this.sensitiveOptions.series[0].data = JSON.parse(
          JSON.stringify(pieData),
        );
      }
      this.trendOptions.legend.data = this.trendOptions.legend.data.map((i) => {
        return this.$t(i);
      });
      this.trendOptions.series.forEach((k) => {
        k.name = this.$t(k.name);
      });
      this.trendOptions.yAxis.name = this.$t(this.trendOptions.yAxis.name);
    },
    async getReport(data, flag) {
      this.showData = this.$t('common.loading');
      this.setEchartsName(flag);
      const { result, code } = await getReport(this.$route.params.id, {
        ...data,
        flag,
      });
      // if (code === 403) {
      //   this.permission = false
      //   return true
      // }
      await this.handleMarge(result, flag);
    },
    async getINCReport(data, flag) {
      this.setEchartsName(flag);
      const { result, code } = await getINCReport(
        this.$route.params.uuid,
        this.$route.params.taskid,
        {
          ...data,
          flag,
        },
      );
      // if (code === 403) {
      //   this.permission = false
      //   return true
      // }
      this.prId = result?.reportVo && result.reportVo.prId;
      this.prUrl = result?.reportVo && result.reportVo.mrUrl;
      await this.handleMarge(result || {}, flag);
    },
    handleMarge(result, flag) {
      this.getCodeCheckDetail = {
        ...this.getCodeCheckDetail,
        ...result,
      };
      const { statusReport, levelReport, defectNameReport, reportVo } = result;
      this.ruleSetInfo = JSON.parse(reportVo?.task_rule_info ?? '[]');
      const levelKeys = levelReport ? Object.keys(levelReport) : [];
      if (flag === '1') {
        levelKeys.forEach((i) => {
          this.severityOptions.series[0].data.forEach((k) => {
            if (k.type === +i) {
              k.value = levelReport[i];
            }
          });
        });
        this.getCodeCheckDetail.questions = { ...statusReport };
      } else if (flag === '2') {
        levelKeys.forEach((i) => {
          this.sensitiveOptions.series[0].data.forEach((k) => {
            if (k.type === +i) {
              k.value = levelReport[i];
            }
          });
        });
        this.getCodeCheckDetail.sensitives = statusReport
          ? { ...statusReport }
          : {};
      }
      const keys = defectNameReport ? Object.keys(defectNameReport) : [];
      if (!keys.length) {
        if (flag === '1') {
          this.echartsShow = false;
        } else if (flag === '2') {
          this.sensitiveEchartsShow = false;
        }
        this.$nextTick(() => {
          this.initEcharts();
          this.drawEcharts();
        });
        return;
      }
      this.getBefore = false;
      if (flag === '1') {
        this.echartsShow = true;
      } else if (flag === '2') {
        this.sensitiveEchartsShow = true;
      }
      const typeFlagSuffix = flag === '2' ? 'Sens' : 'Code';
      this.defectNameReport = [
        ...this.defectNameReport,
        ...keys.map((k) => ({
          key: k,
          value: defectNameReport[k],
          typeFlagSuffix,
        })),
      ];
      this.lineData = [];
      if (this.defectNameReport.length) {
        this.lineShow = true;
        this.setLineChart();
      } else {
        this.showData = this.$t('common.empty');
      }
      this.$nextTick(() => {
        this.initEcharts();
        this.drawEcharts();
      });
    },
    setLineChart() {
      this.defectNameReport.forEach((item, index) => {
        this.lineData.push({
          toolName: item.key,
          index,
          ruleName: item.key,
          total: item.value,
          typeFlagSuffix: item.typeFlagSuffix,
        });
      });
      this.lineData.sort((a, b) => {
        return b.total - a.total;
      });
      this.lineOptions.series[0].data = [];
      this.lineOptions.xAxis.data = [];
      this.lineData.forEach((item) => {
        this.lineOptions.series[0].data.push({
          value: item.total,
          typeFlagSuffix: item.typeFlagSuffix,
        });
        this.lineOptions.xAxis.data.push(item.ruleName);
      });
      if (this.lineData.length <= 15) {
        this.lineOptions.dataZoom[0].end = 100;
        this.lineOptions.dataZoom[0].show = false;
      } else {
        this.lineOptions.dataZoom[0].end = 1500 / this.lineData.length;
      }
    },
    // 获取近7天数据
    async getTrendRes(flag) {
      const criticalArr = [0, 0, 0, 0, 0, 0, 0];
      const majorArr = [0, 0, 0, 0, 0, 0, 0];
      const minorArr = [0, 0, 0, 0, 0, 0, 0];
      const suggestionArr = [0, 0, 0, 0, 0, 0, 0];

      this.trendOptions.xAxis.data = [...getDays()];

      getTrend(this.$route.params.taskid)
        .then((res) => {
          let valueData = [criticalArr, majorArr, minorArr, suggestionArr];
          if (res && res.result && Object.keys(res.result).length > 0) {
            const xData = Object.keys(res.result);
            for (let i = 0; i < xData.length; i++) {
              // 兼容旧数据
              if (res.result[xData[i]] instanceof Array) {
                valueData = this.formatValueData(res, xData, i, valueData);
              } else {
                const {
                  critical_count,
                  criticalCount,
                  major_count,
                  majorCount,
                  minor_count,
                  minorCount,
                  suggestion_count,
                  suggestionCount,
                } = res.result[xData[i]];
                criticalArr[i] = critical_count || criticalCount || 0;
                majorArr[i] = major_count || majorCount || 0;
                minorArr[i] = minor_count || minorCount || 0;
                suggestionArr[i] = suggestion_count || suggestionCount || 0;
              }
            }
            this.trendOptions.series.forEach((i) => {
              valueData.forEach((k, index) => {
                if (i.value === index) {
                  i.data = [...valueData[index]];
                }
              });
            });
          }
          this.getReport(this.data, flag);
        })
        .catch(() => {
          this.getReport(this.data, flag);
        });
    },
    formatValueData(res, xData, i, valueData) {
      for (let j = 0; j < res.result[xData[i]].length; j++) {
        for (let k = 0; k < valueData.length; k++) {
          if (res.result[xData[i]][j].level === k) {
            valueData[k][i] = res.result[xData[i]][j].count;
          }
        }
      }
      return valueData;
    },
    initPieEcharts(className, prop, isCodeOrSens) {
      if (this[prop]) {
        this[prop].dispose(); // 释放图表实例
        this[prop] = null;
      }
      const severityDom = document.querySelector(className);
      this[prop] = init(severityDom);
      this[prop].on('click', (params) => {
        this.ckStore.setLineParams({});
        const dashSuffix = isCodeOrSens ? 'Code' : 'Sens';
        if (this.isIncrement) {
          this.$router.push({
            // StaticSeverity.vue
            path: `/apps/entryCheckDash${dashSuffix}/${this.$route.params.taskid}/${this.$route.params.uuid}`,
            query: {
              serverity: params.dataIndex,
            },
          });
        } else {
          this.$router.push({
            // StaticSeverity.vue
            path: `/apps/versionCheckDash${dashSuffix}/${this.$route.params.id}/${this.$route.params.taskid}`,
            query: {
              serverity: params.dataIndex,
            },
          });
        }
      });
    },
    initTrendEcharts() {
      if (this.trendInstance) {
        this.trendInstance.dispose();
        this.trendInstance = null;
      }
      const trendDom = document.querySelector('.code-trend-echart');
      this.trendInstance = init(trendDom);
    },
    initLine() {
      if (!this.lineShow) {
        return false;
      }
      if (this.lineInstance) {
        this.lineInstance.dispose();
        this.lineInstance = null;
      }
      this.lineInstance = init(
        document.querySelector('.rule-distribution-echart'),
      );
      return true;
    },
    renderLineEcharts() {
      if (!this.lineShow) {
        return false;
      }
      this.lineInstance.setOption(this.lineOptions);
      this.lineInstance.on('click', (params) => {
        this.ckStore.setLineParams(
          Object.assign(this.lineData[params.dataIndex], {
            type: this.isIncrement ? 'inc' : 'dailycheck',
          }),
        );
        const dashSuffix = params.data?.typeFlagSuffix || 'Code';
        if (this.isIncrement) {
          this.$router.push({
            // StaticSeverity.vue
            path: `/apps/entryCheckDash${dashSuffix}/${this.$route.params.taskid}/${this.$route.params.uuid}`,
            query: {
              ruleName: params.name,
            },
          });
        } else {
          this.$router.push({
            // StaticSeverity.vue
            path: `/apps/versionCheckDash${dashSuffix}/${this.$route.params.id}/${this.$route.params.taskid}`,
            query: {
              ruleName: params.name,
            },
          });
        }
      });
      return true;
    },
    renderSeverityEcharts() {
      this.severityInstance.setOption(this.severityOptions);
    },
    renderSensitiveEcharts() {
      this.sensitiveInstance.setOption(this.sensitiveOptions);
    },
    renderTrendEcharts() {
      this.trendInstance.setOption(this.trendOptions);
    },
    initEcharts() {
      this.initLine();
      this.echartsShow &&
        this.initPieEcharts('.question-pin-echart', 'severityInstance', true);
      this.sensitiveEchartsShow &&
        this.initPieEcharts(
          '.sensitive-pin-echart',
          'sensitiveInstance',
          false,
        );
      this.isTemlateMode && this.initTrendEcharts();
    },
    drawEcharts() {
      this.$nextTick(() => {
        this.echartsShow && this.renderSeverityEcharts();
        this.sensitiveEchartsShow && this.renderSensitiveEcharts();
        this.isTemlateMode && this.renderTrendEcharts();
        this.renderLineEcharts();
      });
    },
    resizeEcharts() {
      if (SUMMARY_ROUTE_NAMES.includes(this.$route.name)) {
        this.initEcharts();
        this.drawEcharts();
      }
    },
  },
  mounted() {
    window.addEventListener('resize', this.resizeEcharts);
  },
  beforeUnmount() {
    this.severityInstance && this.severityInstance.dispose();
    this.sensitiveInstance && this.sensitiveInstance.dispose();
    this.trendInstance && this.trendInstance.dispose();
    window.removeEventListener('resize', this.resizeEcharts);
  },
};
</script>
<style scoped lang="less">
.static-detail-container {
  height: 100%;
  padding: 20px;
  background: #f3f6f8;

  .main {
    margin-top: 16px;
    height: calc(100% - 146px);
    overflow-y: auto;
  }
  .metrics {
    width: 100%;
    margin-top: 0;
    border-radius: 12px;
    display: flex;
    justify-content: space-between;
    .metrics-item {
      background: white;
      border-radius: 12px;
      padding: 20px;
      width: calc(25% - 12px);
      display: flex;
      justify-content: space-between;
      > div {
        .metrics-title {
          display: flex;
          align-items: center;
          margin-bottom: 30px;
          font-size: 16px;
          .tip-content {
            max-width: 300px;
          }
        }
        .count {
          font-size: 34px;
          color: #22244e;
          font-weight: bold;
          font-family: Lato;
        }
      }
      > img {
        width: 40%;
      }
    }
  }
  .question {
    display: flex;
    justify-content: space-between;
    width: 100%;
    .question-count {
      background: white;
      border-radius: 12px;
      padding: 20px;
      width: calc(50% - 7px);
      .question-count-title {
        font-size: 16px;
        font-weight: bold;
        padding-bottom: 20px;
      }
      .question-list {
        display: flex;
        justify-content: space-between;
        .question-item {
          width: calc(50% - 7px);
          // border: 1px dashed #ccc;
          height: 260px;
          text-align: center;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          background-position: center;
          background-size: cover;
          .question-item-title {
            width: 90px;
            line-height: 90px;
            font-size: 20px;
            color: white;
            border-radius: 50%;
          }
          .question-item-count {
            font-size: 34px;
            line-height: 34px;
            font-weight: bold;
            margin: 30px 0 15px;
            color: #22244e;
            font-family: Lato;
          }
          .question-item-desc {
            background: white;
            border-radius: 15px;
            padding: 0 12px;
            font-size: 16px;
            line-height: 30px;
          }
          &.issue_count {
            background-image: url('../../assets/images/staticCheck/issueCount-back.png');
            .question-item-title {
              background: #feb854;
            }
          }
          &.solveCount {
            background-image: url('../../assets/images/staticCheck/solveCount-back.png');
            .question-item-title {
              background: #41cf79;
            }
          }
          &.ignoreCount {
            background-image: url('../../assets/images/staticCheck/ignoreCount-back.png');
            .question-item-title {
              background: #7380f8;
            }
          }
        }
      }
    }
    .question-chart {
      background: white;
      border-radius: 12px;
      width: calc(50% - 12px);
      padding: 20px;
      .question-chart-title {
        font-size: 16px;
        font-weight: bold;
        padding-bottom: 20px;
        .not-solve {
          color: #feb854;
        }
      }
      .question-pin-echart,
      .sensitive-pin-echart {
        width: 100%;
        height: 260px;
        background: #effaf2;
        // background-image: url('../../assets/images/staticCheck/solveCount-back.png');
        background-position: center;
      }
    }
  }
  .code-trend {
    background: white;
    border-radius: 12px;
    width: 100%;
    padding: 20px;
    .code-trend-title {
      font-size: 16px;
      font-weight: bold;
      padding-bottom: 20px;
    }
    .code-trend-echart {
      width: 100%;
      height: 400px;
    }
  }
  .rule-set {
    background: white;
    border-radius: 12px;
    width: 100%;
    padding: 20px;
    .rule-set-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 20px;
    }
    .rule-set-title {
      font-size: 16px;
      font-weight: bold;
    }
    .no-data {
      height: 300px;
    }
    .rule-set-table {
      width: 100%;
      height: 400px;
      :deep(.el-table__header thead th) {
        background: #f8f8fa !important;
      }
      .rule-set-column {
        cursor: pointer;
        &:hover {
          text-decoration: underline;
        }
      }
    }
  }
  .export-rule-set-dialog-body {
    .export-rule-set-alert {
      margin-bottom: 16px;
    }
    .export-rule-set-desc {
      margin: 0;
      font-size: 13px;
      line-height: 1.5;
    }
    .export-rule-set-link {
      color: var(--el-color-primary);
      text-decoration: none;
      &:hover {
        text-decoration: underline;
      }
    }
  }
  .rule-distribution {
    background: white;
    border-radius: 12px;
    width: 100%;
    padding: 20px;
    .rule-distribution-title {
      font-size: 16px;
      font-weight: bold;
      padding-bottom: 20px;
    }
    .no-data {
      height: 300px;
    }
    .rule-distribution-echart {
      width: 100%;
      height: 400px;
    }
  }
  .no-data {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
  }
  section {
    margin-top: 15px;
  }

  @media screen and (max-width: 1000px) {
    section.code-analysis-report {
      grid-template-columns: repeat(1, 100%);
      grid-row-gap: 20px;
      div.center {
        margin-right: 0px !important;
      }
    }
  }
}
</style>
