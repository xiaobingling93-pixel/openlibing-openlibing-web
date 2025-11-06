<template>
  <div :id="'echart' + chartId" style="height: 100%; overflow: hidden">
    <div
      v-if="
        !option ||
        option.series.length === 0 ||
        option.series[0].data.length === 0
      "
      style="height: 100%"
    >
      <p class="chartTitle">
        {{
          !option
            ? ''
            : option.title && option.title.show
              ? option.title.text
              : ''
        }}
      </p>
      <div class="centerBox">
        <el-empty
          :image="emptyImg"
          :description="$t('common.empty')"
          style="text-align: center"
        >
        </el-empty>
      </div>
    </div>
  </div>
</template>
<script>
import { init } from 'echarts';
import emptyImg from '@/assets/images/common/no-data.png';

export default {
  name: 'MyEchart',
  props: {
    option: {
      type: [Object, null],
      default: () => {
        return {};
      },
      required: true,
    },
    chartId: {
      type: String,
      default: 'chart',
    },
    height: {
      type: String,
      default: '100%',
    },
    width: {
      type: String,
      default: '100%',
    },
  },
  data() {
    return {
      emptyImg,
      chart: null,
    };
  },
  methods: {
    createDom(id) {
      const div = document.createElement('div');
      div.id = id;
      div.style = `height:${this.height};width:${this.width}`;
      document.querySelector(`#echart${this.chartId}`).appendChild(div);
    },
    chartClick() {
      this.chart.getZr().on('click', (params) => {
        let val = '';
        let pointInPixel = [params.offsetX, params.offsetY];
        if (this.chart.containPixel('grid', pointInPixel)) {
          const xIndex = this.chart.convertFromPixel(
            { seriesIndex: 0 },
            pointInPixel,
          )[0];
          val = this.chart.getOption().xAxis[0].data[xIndex];
        }
        this.$emit('echartsClick', val);
      });
    },
  },
  watch: {
    option: {
      handler: function (newVal) {
        if (newVal) {
          if (this.option.series[0].data.length) {
            if (!document.querySelector(`#${this.chartId}`)) {
              this.createDom(this.chartId);
            }
            this.chart && this.chart.dispose();
            this.chart && this.chart.clear();
            const newChart = init(document.querySelector(`#${this.chartId}`));
            newChart?.setOption(newVal);
            this.chart = newChart;
            this.chartClick();
          } else {
            this.chart && this.chart.dispose();
          }
        } else {
          this.chart && this.chart.dispose();
        }
      },
      deep: true,
    },
  },
  mounted() {
    if (
      this.option &&
      this.option.series &&
      this.option.series[0] &&
      this.option.series[0].data &&
      this.option.series[0].data.length
    ) {
      if (!document.querySelector(`#${this.chartId}`)) {
        this.createDom(this.chartId);
      }
      this.chart && this.chart.clear();
      const newChart = init(document.querySelector(`#${this.chartId}`));
      newChart?.setOption(this.option);
      this.chart = newChart;
      this.chartClick();
    }
  },
};
</script>
<style scoped>
.chartTitle {
  font-size: 18px;
  font-weight: bolder;
}
.chartTitle {
  font-size: 18px;
  font-weight: bolder;
}
.centerBox {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
}
</style>
