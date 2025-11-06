import * as echarts from 'echarts';
interface YAxis {
  name: string;
  data: Array<string | number>;
  stack?: string;
  type?: string;
}

interface Config {
  xData: Array<string | number>;
  yData: Array<string>;
  ySeries: Array<YAxis>;
}
interface FGrid {
  top?: string;
  left?: string;
  right?: string;
  bottom?: string;
}

const ColorList: Array<string> = [
  '#4971ff',
  '#fbb623',
  '#87efc3',
  '#c2f685',
  '#f9bd73',
  '#d297f1',
  '#0460ab',
  '#f56169',
  '#fed0f3',
  '#f99085',
  '#86f0c0',
];
function computedMax(arr: Array<YAxis>, isTime: boolean) {
  let max: Array<number> = [];
  arr.forEach((item) => {
    let data: Array<number> = item.data.map((k) => Number(k));
    let maxItem: number = Math.max(...data);
    if (isTime) {
      let maxItems: string = maxItem.toString();
      let firstNumber: number = ~~maxItems[0] + 1;
      max.push(firstNumber * 10 ** (maxItems.length - 1));
    } else {
      max.push(maxItem);
    }
  });
  return max;
}

export function trendLine(
  option: Config,
  isareaStyle: boolean,
  color: Array<string>,
  intervalValue: number = 10,
  isTime: boolean = true,
  isLegend: boolean = false,
  grid: FGrid,
) {
  let { xData, yData, ySeries } = option;

  let MaxNumber: Array<number> = computedMax(ySeries, isTime);
  const TrendOptions: any = {
    tooltip: {
      // 设置tip提示
      trigger: 'axis',
      confine: true,
    },
    legend: {
      icon: 'circle',
      data: [],
      bottom: '-1%',
      show: isLegend,
    },
    grid: grid
      ? grid
      : {
          // 设置图表距离顶部,左侧，右侧和底部的高度
          left: '5%',
          right: '5%',
          bottom: '8%',
        },
    xAxis: {
      // 设置x轴
      type: 'category',
      boundaryGap: false, // 坐标轴两边不留白
      data: xData,
      name: '', // X轴 name
      nameTextStyle: {
        // 坐标轴名称的文字样式
        color: '#999',
        fontSize: 16,
        padding: [0, 0, 0, 20],
      },
      axisLine: {
        // 坐标轴轴线相关设置。
        lineStyle: {
          color: '#999',
        },
      },
      axisLabel: {
        interval: Math.floor(xData.length / intervalValue),
        rotate: Math.floor(xData.length / intervalValue) > 10 ? 45 : 0, // 倾斜度 -90 至 90 默认为0
        margin: 10, //坐标轴与名称之间的距离
        fontWeight: 'normal',
        color: '#999',
      },
    },
  };
  TrendOptions.color = color ? color : ColorList;
  TrendOptions.legend.data =
    (ySeries.length >= 2 && ySeries.map((item) => item.name)) || [];
  TrendOptions.yAxis = yData.map((item, index) => {
    let yItem: any = {
      name: item,
      nameTextStyle: {
        color: '#999',
        fontSize: 12,
        padding: [0, 35, 10, 0],
      },
      offset: 10,
      axisLine: {
        lineStyle: {
          color: '#999',
        },
      },
      min: 0,
      splitLine: {
        lineStyle: {
          type: 'dashed',
          color: ['#eee'],
        },
      },
      type: 'value',
    };
    yItem.axisLabel = isTime
      ? { formatter: '{value}' }
      : { formatter: '{value}min' };
    if (yData.length >= 2) {
      yItem.max = MaxNumber[index];
    } else {
      if (isTime) {
        yItem.max = Math.ceil(Math.max(...MaxNumber));
      } else {
        yItem.max = Math.ceil(Math.max(...MaxNumber) / 60);
      }
    }
    yItem.interval =
      yData.length >= 2
        ? Math.ceil(MaxNumber[index] / 5)
        : Math.ceil(yItem.max / 5);
    return yItem;
  });
  TrendOptions.series = ySeries.map((item, index) => {
    let kItem: any = {
      name: item.name,
      data: isTime
        ? item.data
        : item.data.map((k: string | number) => (Number(k) / 60).toFixed(2)),
      type: item.type ? item.type : 'line',
      symbol: 'none', // 去掉折线图中的节点
      smooth: false, // true 为平滑曲线，false为直线
      rotate: 0, // 倾斜度 -90 至 90 默认为0
      lineStyle: {
        color: color ? color[index] : ColorList[index],
      },
    };
    isareaStyle
      ? (kItem.areaStyle = {
          opacity: 0.5,
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: color ? color[index] : ColorList[index],
            },
            {
              offset: 1,
              color: 'rgb(255, 255, 255)',
            },
          ]),
        })
      : '';
    yData.length === 1 ? '' : (kItem.yAxisIndex = index);
    return kItem;
  });
  return JSON.parse(JSON.stringify(TrendOptions));
}

export function repoBaranch(
  xData: Array<string | number>,
  yData: Array<string | number>,
  metricsData: Array<string | number>,
) {
  const qualityRepo: any = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
    },
    legend: {
      icon: 'circle',
      show: false,
    },
    color: ['#4971ff', '#fbb623'],
    xAxis: [
      {
        type: 'category',
        data: xData,
        axisTick: {
          alignWithLabel: false,
        },
        axisLabel: {
          overflow: 'truncate',
          width: 100,
          rotate: -20, // 倾斜度 -90 至 90 默认为0
          margin: 5,
          fontWeight: 'normal',
          color: '#999',
        },
      },
    ],
    yAxis: [
      {
        name: '问题数',
        nameTextStyle: {
          color: '#999',
          fontSize: 12,
          padding: [0, 0, 10, 0],
        },
        axisLine: {
          lineStyle: {
            color: '#999',
          },
        },
        type: 'value',
      },
    ],
    series: [
      {
        name: '通用规则数',
        type: 'bar',
        stack: 'count',
        barWidth: '25px',
        data: yData,
      },
      {
        name: '代码度量',
        type: 'bar',
        stack: 'count',
        barWidth: '25px',
        data: metricsData,
      },
    ],
  };
  const dataZoom = {
    start: 0,
    end: Math.floor(100 / xData.length) * 5,
    type: 'slider',
    show: true,
    borderColor: 'transparent',
    borderCap: 'round',
    xAxisIndex: [0],
    height: 15, //组件高度
    left: 20, //左边的距离
    right: 20, //右边的距离
    bottom: 0, //
    fillerColor: '#4971ff',
    handleIcon:
      'path://M30.9,53.2C16.8,53.2,5.3,41.7,5.3,27.6S16.8,2,30.9,2C45,2,56.4,13.5,56.4,27.6S45,53.2,30.9,53.2z M30.9,3.5M36.9,35.8h-1.3z M27.8,35.8 h-1.3H27L27.8,35.8L27.8,35.8z', // 画一个圆形
    handleSize: '100%',
    handleStyle: {
      color: '#fff',
      borderWidth: 0,
    },
    backgroundColor: '#ccc', //两边未选中的滑动条区域的颜色
    showDataShadow: false, //是否显示数据阴影 默认auto
    showDetail: false, //即拖拽时候是否显示详细数值信息 默认true
    filterMode: 'filter',
    brushSelect: false, //去掉hover
  };
  if (xData.length > 20) {
    qualityRepo.dataZoom = dataZoom;
  } else {
    qualityRepo.dataZoom = { show: false };
  }

  return qualityRepo;
}
//柱状图
export function barChart(
  xData: Array<string | number>,
  yData: Array<string | number>,
  ySeries: Array<YAxis>,
  color: Array<string>,
  isData: boolean,
) {
  const qualityRepo: any = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
    },
    grid: {
      // 设置图表距离顶部,左侧，右侧和底部的高度
      left: isData ? '8%' : '5%',
      right: '5%',
    },
    legend: {
      icon: 'circle',
      show: ySeries.length > 1,
      bottom: '5%',
    },
    color: color ? color : ['#4971ff', '#fbb623'],
    xAxis: [
      {
        type: 'category',
        data: xData,
        axisTick: {
          alignWithLabel: false,
        },
        axisLabel: {
          rotate: xData.length < 5 ? 0 : 20, // 倾斜度 -90 至 90 默认为0
          margin: 10,
          fontWeight: 'normal',
          color: '#999',
        },
      },
    ],
    yAxis: yData.map((item) => {
      return {
        name: item,
        nameTextStyle: {
          color: '#999',
          fontSize: 12,
          padding: [0, 0, 10, 0],
        },
        axisLine: {
          lineStyle: {
            color: '#999',
          },
        },
        axisLabel: {
          formatter: (params: any) => {
            return isData ? `${params}min` : params;
          },
        },
        splitLine: {
          lineStyle: {
            type: 'dashed',
            color: ['#eee'],
          },
        },
        type: 'value',
        minInterval: 1,
      };
    }),
    series: ySeries.map((item, index) => {
      let kItem: any = {
        name: item.name,
        data: item.data,
        type: item.type ? item.type : 'bar',
        rotate: 45, // 倾斜度 -90 至 90 默认为0
        lineStyle: {
          color: color ? color[index] : ColorList[index],
        },
        barWidth: 42,
      };
      isData ||
        (kItem.label = {
          show: true,
          formatter: (params: any) => {
            return params.value !== 0 ? params.value : '';
          },
        });
      item.stack && (kItem.stack = item.stack);
      yData.length === 1 ? '' : (kItem.yAxisIndex = index);
      if (isData) {
        kItem.markPoint = {
          data: [],
          label: {
            color: '#333',
          },
          itemStyle: {
            color: 'transparent',
          },
        };
        kItem.markPoint.data = xData.map((i, idx) => {
          return {
            name: i,
            value: item.data[idx] > 0 ? item.data[idx] : '',
            xAxis: idx,
            yAxis: item.data[idx] || '',
          };
        });
      } else {
        let markPointData: number[] = [];
        let filterResult = ySeries.filter((k) => k.stack === item.stack);
        for (let i = 0; i < filterResult[0].data.length; i++) {
          let total = 0;
          filterResult.forEach((item) => {
            total += item.data[i] as number;
          });
          markPointData.push(total);
        }
        //月报仓库叠柱状图最上层才显示 markPoint
        if (item.name.includes('新增仓')) {
          kItem.markPoint = {
            data: [],
            label: {
              color: '#fff',
              fontSize: '12px',
            },
            itemStyle: {
              color: '#333662',
            },
            symbolOffset: [0, '-20%'],
          };

          kItem.markPoint.data = xData.map((i, idx) => {
            return {
              name: i,
              value: markPointData[idx] || '',
              xAxis: idx,
              yAxis: markPointData[idx] || '',
            };
          });
        }
      }

      return kItem;
    }),
  };
  const dataZoom = {
    start: 0,
    end: Math.floor(100 / xData.length) * 5,
    type: 'slider',
    show: true,
    borderColor: 'transparent',
    borderCap: 'round',
    xAxisIndex: [0],
    height: 15, //组件高度
    left: 20, //左边的距离
    right: 20, //右边的距离
    bottom: 2, //
    fillerColor: '#4971ff',
    handleIcon:
      'path://M30.9,53.2C16.8,53.2,5.3,41.7,5.3,27.6S16.8,2,30.9,2C45,2,56.4,13.5,56.4,27.6S45,53.2,30.9,53.2z M30.9,3.5M36.9,35.8h-1.3z M27.8,35.8 h-1.3H27L27.8,35.8L27.8,35.8z', // 画一个圆形
    handleSize: '100%',
    handleStyle: {
      color: '#fff',
      borderWidth: 0,
    },
    backgroundColor: '#ccc', //两边未选中的滑动条区域的颜色
    showDataShadow: false, //是否显示数据阴影 默认auto
    showDetail: false, //即拖拽时候是否显示详细数值信息 默认true
    filterMode: 'filter',
    brushSelect: false, //去掉hover
  };
  if (xData.length > 5 && isData) {
    qualityRepo.dataZoom = dataZoom;
  } else {
    qualityRepo.dataZoom = { show: false };
  }

  return qualityRepo;
}
//饼图
export function pieChart(
  data: Array<{ value: string | number; name: string }>,
  text: string,
  isLegendDefault: boolean,
  color?: Array<string>,
) {
  const binChartOption: any = {
    tooltip: {
      trigger: 'item',
    },
    title: {
      text,
      top: '10%',
      left: 'left',
      textStyle: {
        color: '#acacac',
        fontWeight: 'normal',
        fontSize: 12,
      },
      borderWidth: 1,
      borderRadius: 10,
      padding: [5, 10],
    },
    color: color || ['#3aa1ff', '#2edada', '#41cf79', '#fcd132', '#f06178'],
    legend: {
      orient: 'vertical',
      top: '30%',
      left: 'left',
      icon: 'circle',
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '60%'],
        label: {
          alignTo: 'edge',
          formatter: (params: any) => {
            return `${params.name}\n${params.percent}%`;
          },
          minMargin: 5,
          edgeDistance: 180,
          lineHeight: 20,
          rich: {
            time: {
              fontSize: 10,
              color: '#999',
            },
          },
        },
        labelLine: {
          length: 15,
          length2: 0,
          maxSurfaceAngle: 80,
        },
        labelLayout: function (params: any) {
          const isLeft = params.labelRect.x < 768 / 2;
          const points = params.labelLinePoints;
          points[2][0] = isLeft
            ? params.labelRect.x
            : params.labelRect.x + params.labelRect.width;
          return {
            labelLinePoints: points,
          };
        },
        data: data,
      },
    ],
  };
  binChartOption.legend = isLegendDefault && {
    bottom: '-5',
    left: 'center',
    icon: 'circle',
  };
  return binChartOption;
}
//饼图
export function codeCheckStatusPie(
  data: Array<{ value: string | number; name: string }>,
  color: Array<string>,
) {
  const binChartOption: any = {
    tooltip: {
      trigger: 'item',
    },
    color,
    legend: {
      orient: 'vertical',
      top: '30%',
      left: 'left',
      icon: 'circle',
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '60%'],
        label: {
          alignTo: 'edge',
          formatter: (params: any) => {
            return `${params.name}\n${params.percent}%`;
          },
          minMargin: 5,
          edgeDistance: 210,
          lineHeight: 20,
          rich: {
            time: {
              fontSize: 10,
              color: '#999',
            },
          },
        },
        labelLine: {
          length: 15,
          length2: 0,
          maxSurfaceAngle: 80,
        },
        labelLayout: function (params: any) {
          const isLeft = params.labelRect.x < 768 / 2;
          const points = params.labelLinePoints;
          points[2][0] = isLeft
            ? params.labelRect.x
            : params.labelRect.x + params.labelRect.width;
          return {
            labelLinePoints: points,
          };
        },
        data: data,
      },
    ],
  };

  return binChartOption;
}

//月报PR统计柱状图
export function prStatisticalBar(
  x: Array<string>,
  y: Array<string>,
  series: Array<string | number>,
) {
  let option: any = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
    },
    grid: {
      // 设置图表距离顶部,左侧，右侧和底部的高度
      left: '50px',
      right: '20px',
    },
    legend: {
      icon: 'circle',
      show: false,
    },
    color: ['#4971ff'],
    xAxis: [
      {
        type: 'category',
        data: x,
        axisTick: {
          alignWithLabel: false,
        },
        axisLabel: {
          // overflow:'truncate',
          interval: 0,
          width: 50,
          rotate: 0, // 倾斜度 -90 至 90 默认为0
          margin: 5,
          fontWeight: 'normal',
          color: '#999',
        },
      },
    ],
    yAxis: y.map((item) => {
      return {
        name: item,
        nameTextStyle: {
          color: '#999',
          fontSize: 12,
          padding: [0, 0, 10, 0],
        },
        axisLine: {
          lineStyle: {
            color: '#999',
          },
        },
        splitLine: {
          lineStyle: {
            type: 'dashed',
            color: ['#eee'],
          },
        },
        type: 'value',
        minInterval: 1,
      };
    }),
    series: [
      {
        name: 'pr个数',
        data: series,
        type: 'bar',
        rotate: 45, // 倾斜度 -90 至 90 默认为0
        lineStyle: {
          color: ['#07b1ff'],
        },
        barWidth: 20,
        showBackground: true,
      },
    ],
  };
  return option;
}
//月报版本折现和柱状图混合
export function fullChart(
  option: Config,
  color: Array<string>,
  hasZoom: boolean,
) {
  let { xData, yData, ySeries } = option;

  const TrendOptions: any = {
    tooltip: {
      // 设置tip提示
      trigger: 'axis',
    },
    legend: {
      icon: 'circle',
      data: yData.map((item) => item.substring(0, item.length - 3)),
      show: true,
      bottom: '5%',
    },
    color,
    grid: {
      // 设置图表距离顶部,左侧，右侧和底部的高度
      left: '8%',
      right: '5%',
    },
    xAxis: {
      // 设置x轴
      type: 'category',
      boundaryGap: false, // 坐标轴两边不留白
      data: xData,
      nameTextStyle: {
        // 坐标轴名称的文字样式
        color: '#999',
        fontSize: 16,
        padding: [0, 0, 0, 20],
      },
      axisTick: {
        alignWithLabel: true,
      },
      axisLine: {
        // 坐标轴轴线相关设置。
        lineStyle: {
          color: '#999',
        },
      },
      axisLabel: {
        rotate: 0, // 倾斜度 -90 至 90 默认为0
        margin: 5,
        fontWeight: 'normal',
        color: '#999',
      },
    },
  };
  TrendOptions.yAxis = yData.map((item, index) => {
    let yItem: any = {
      name: item,
      nameTextStyle: {
        color: '#999',
        fontSize: 12,
        padding: [0, 0, 20, 0],
      },
      offset: 10,
      axisLine: {
        lineStyle: {
          color: '#999',
        },
      },
      splitLine: {
        lineStyle: {
          type: 'dashed',
          color: ['#eee'],
        },
      },
      type: 'value',
    };

    return yItem;
  });
  TrendOptions.series = ySeries.map((item, index) => {
    let kItem: any = {
      name: item.name,
      data: item.data,
      type: item.type ? item.type : 'line',
      symbol: 'none', // 去掉折线图中的节点
      smooth: false, // true 为平滑曲线，false为直线
      rotate: 0, // 倾斜度 -90 至 90 默认为0
      lineStyle: {
        color: color[index],
      },
    };
    item.type === 'bar' && (kItem.barWidth = 20);
    yData.length === 1 ? '' : (kItem.yAxisIndex = index);
    return kItem;
  });

  const dataZoom = {
    start: 0,
    end: Math.floor(100 / xData.length) * 8,
    type: 'slider',
    show: true,
    borderColor: 'transparent',
    borderCap: 'round',
    xAxisIndex: [0],
    height: 15, //组件高度
    left: '8%', //左边的距离
    right: '5%', //右边的距离
    bottom: 2, //
    fillerColor: '#4971ff',
    handleIcon:
      'path://M30.9,53.2C16.8,53.2,5.3,41.7,5.3,27.6S16.8,2,30.9,2C45,2,56.4,13.5,56.4,27.6S45,53.2,30.9,53.2z M30.9,3.5M36.9,35.8h-1.3z M27.8,35.8 h-1.3H27L27.8,35.8L27.8,35.8z', // 画一个圆形
    handleSize: '100%',
    handleStyle: {
      color: '#fff',
      borderWidth: 0,
    },
    backgroundColor: '#ccc', //两边未选中的滑动条区域的颜色
    showDataShadow: false, //是否显示数据阴影 默认auto
    showDetail: false, //即拖拽时候是否显示详细数值信息 默认true
    filterMode: 'filter',
    brushSelect: false, //去掉hover
  };
  if (xData.length > 10 && hasZoom) {
    TrendOptions.dataZoom = dataZoom;
  } else {
    TrendOptions.dataZoom = { show: false };
  }
  return JSON.parse(JSON.stringify(TrendOptions));
}

export function timeLineChart(
  data: Array<{ value: string | number | Array<string>; name: string }>,
  xData: Array<string>,
  color: Array<String>,
  chartType: String,
) {
  let options: any = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        animation: false,
      },
    },
    grid: {
      left: '5%',
      right: '5%',
      bottom: 40,
    },
    xAxis: {
      type: 'category',
      splitLine: {
        show: false,
      },
      data: xData,
    },
    color,
    yAxis: {
      name: '单位(个)',
      type: 'value',
      boundaryGap: [0, '100%'],
      splitLine: {
        lineStyle: {
          type: 'dashed',
          color: ['#eee'],
        },
      },
    },
    series: [
      {
        name: '数量',
        type: chartType,
        showSymbol: false,
        hoverAnimation: false,
        barMaxWidth: 40,
        lineStyle: {
          width: 1.5,
        },
        emphasis: {
          lineStyle: {
            width: 1.5,
          },
        },
        data: data,
      },
    ],
  };
  const dataZoom = {
    start: 0,
    end: 10,
    type: 'slider',
    show: true,
    borderColor: 'transparent',
    borderCap: 'round',
    xAxisIndex: [0],
    height: 15, //组件高度
    left: '8%', //左边的距离
    right: '5%', //右边的距离
    bottom: 2, //
    fillerColor: '#4971ff',
    handleIcon:
      'path://M30.9,53.2C16.8,53.2,5.3,41.7,5.3,27.6S16.8,2,30.9,2C45,2,56.4,13.5,56.4,27.6S45,53.2,30.9,53.2z M30.9,3.5M36.9,35.8h-1.3z M27.8,35.8 h-1.3H27L27.8,35.8L27.8,35.8z', // 画一个圆形
    handleSize: '100%',
    handleStyle: {
      color: '#fff',
      borderWidth: 0,
    },
    backgroundColor: '#ccc', //两边未选中的滑动条区域的颜色
    showDataShadow: false, //是否显示数据阴影 默认auto
    showDetail: false, //即拖拽时候是否显示详细数值信息 默认true
    filterMode: 'filter',
    brushSelect: false, //去掉hover
  };
  if (xData.length > 50) {
    options.dataZoom = dataZoom;
  } else {
    options.dataZoom = { show: false };
  }
  return options;
}
