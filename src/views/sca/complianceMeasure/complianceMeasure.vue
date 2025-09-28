<template>
  <div class="app-wrapper">
    <scaCommunityRepoSelect @updateSelectData="updateSelectData"></scaCommunityRepoSelect>
    <el-row>
      <el-col :span="24">
        <div class="m-content">
          <h3 class="title">
            开源合规指数
            <span class="link-text">
              可在帮助中心，查看
              <span style="color: #4971ff; cursor: pointer" @click="jumpHelp"
                >“合规度量指数计分规则”</span
              >
            </span>
          </h3>
          <div class="subTitle">
            开源软件合规度量指标是用于评估组织在使用、开发或发布开源软件方面的合规性的度量标准
          </div>
          <div id="repoScore" class="echarts-box"></div>
        </div>
      </el-col>
    </el-row>
    <div v-if="showRepoEcharts">
      <el-row>
        <el-col :span="12">
          <div class="m-content">
            <h3 class="title">Repo级License缺失</h3>
            <div class="subTitle">Repo是否包含项目级的License</div>
            <div id="repoLicenseScore" class="echarts-box"></div>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="m-content">
            <h3 class="title">Repo License非OSI/FSF认证</h3>
            <div class="subTitle">Repo（项目/文件）是否含有非OSI/FSF认证的License</div>
            <div id="repoApproveScore" class="echarts-box"></div>
          </div>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <div class="m-content">
            <h3 class="title">Repo片段引用License合规</h3>
            <div class="subTitle">Repo是否含有非合规的片段引用代码</div>
            <div id="repoSenceLicenseScore" class="echarts-box"></div>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="m-content">
            <h3 class="title">Repo级Copyright缺失</h3>
            <div class="subTitle">Repo是否包含项目级的Copyright</div>
            <div id="repoCopyrightScore" class="echarts-box"></div>
          </div>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <div class="m-content">
            <h3 class="title">Repo片段引用Copyright合规</h3>
            <div class="subTitle">Repo是否含片段引用代码Copyright不合规</div>
            <div id="repoSenceCopyrightScore" class="echarts-box"></div>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="m-content">
            <h3 class="title">Repo级License兼容性</h3>
            <div class="subTitle">Repo是否存在License兼容性问题</div>
            <div id="repoCompatibleLicenseScore" class="echarts-box"></div>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts';
import softWareCompent from '@/api/scaApi/softWareCompent';
import ScaCommunityRepoSelect from '@/views/sca/component/communityRepoSelect/index.vue';

export default {
  name: 'complianceMeasure',
  components: { ScaCommunityRepoSelect },
  data() {
    return {
      chartEntity: {}, // 图表集合
      selectedData: {},
      repoEchartsList: [
        'repoScore',
        'repoLicenseScore',
        'repoApproveScore',
        'repoSenceLicenseScore',
        'repoCopyrightScore',
        'repoSenceCopyrightScore',
        'repoCompatibleLicenseScore',
      ],
    };
  },
  computed: {
    showRepoEcharts() {
      return !!this.selectedData.selectedRepo;
    },
  },
  methods: {
    initEchart(config) {
      let chartDom = document.getElementById(config.id);
      this.chartEntity[config.id] = echarts.init(chartDom);
      let option;

      option = {
        xAxis: {
          type: 'category',
          data: config.xData,
        },
        yAxis: {
          type: 'value',
        },
        series: [
          {
            data: config.yData || 0,
            type: 'line',
            smooth: true,
          },
        ],
        grid: {
          containLabel: true,
          left: 0,
          top: 60,
          right: 0,
          bottom: 0,
        },
        tooltip: {
          trigger: 'axis',
        },
      };

      option && this.chartEntity[config.id].setOption(option);
    },
    eChartAdaptive() {
      const keys = Object.keys(this.chartEntity);
      keys.forEach(item => {
        this.chartEntity[item] && this.chartEntity[item].resize();
      });
    },
    updateSelectData(data) {
      this.selectedData = data;
    },
    jumpHelp() {
      this.$router.push({
        path: '/helpCenter',
        query: {
          id: 61,
        },
      });
    },
  },
  watch: {
    selectedData(val) {
      if (!val.selectedRepo) {
        softWareCompent
          .getMeasureCommunity({
            data: {
              community: val.selectedCommunity,
              beginDate: val.dateRangeValue[0],
              endDate: val.dateRangeValue[1],
              platform: val.platform,
            },
          })
          .then(res => {
            let xData = [];
            let yData = [];
            if (res.code === 200) {
              res.data.list.forEach(item => {
                xData.push(item.data);
                yData.push(item.commScore);
              });
            }
            this.initEchart({
              id: 'repoScore',
              xData,
              yData,
            });
          });
      } else {
        softWareCompent
          .getMeasureRepo({
            data: {
              community: val.selectedCommunity,
              beginDate: val.dateRangeValue[0],
              endDate: val.dateRangeValue[1],
              repo: val.selectedRepo,
              platform: val.platform,
            },
          })
          .then(res => {
            let xData = [];
            let yData = {
              repoScore: [],
              repoLicenseScore: [],
              repoApproveScore: [],
              repoSenceLicenseScore: [],
              repoCopyrightScore: [],
              repoSenceCopyrightScore: [],
              repoCompatibleLicenseScore: [],
            };

            if (res.code === 200) {
              res.data.list.forEach(item => {
                xData.push(item.mouthYear);
                yData.repoScore.push(item.repoScore);
                yData.repoLicenseScore.push(item.repoLicenseScore);
                yData.repoApproveScore.push(item.repoApproveScore);
                yData.repoSenceLicenseScore.push(item.repoSenceLicenseScore);
                yData.repoCopyrightScore.push(item.repoCopyrightScore);
                yData.repoSenceCopyrightScore.push(item.repoSenceCopyrightScore);
                yData.repoCompatibleLicenseScore.push(item.repoCompatibleLicenseScore);
              });
            }

            this.$nextTick(() => {
              this.repoEchartsList.forEach(item => {
                this.initEchart({
                  id: item,
                  xData,
                  yData: yData[item],
                });
              });
            });
          });
      }
    },
  },
  mounted() {
    window.addEventListener('resize', this.eChartAdaptive);
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.eChartAdaptive);
  },
};
</script>

<style lang="less" scoped>
.app-wrapper {
  background: #fff;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  min-width: 1200px;
  overflow: auto;

  .m-content {
    padding: 20px;

    .title {
      .link-text {
        font-size: 14px;
        font-family: PingFang SC;
        font-weight: 500;
        color: #bbbfc8;
        padding-left: 30px;
        position: relative;
        bottom: -2px;
      }
    }

    .subTitle {
      font-size: 15px;
      color: #585858;
    }

    .echarts-box {
      width: 100%;
      height: 350px;
    }
  }
}
</style>
