import * as echarts from 'echarts';
const color: Array<string> = [
  '#41CF79',
  '#FCD132',
  '#4971FF',
  '#F06077',
  '#3AA1FF',
  '#2EDADA',
];
const baseTitleStyle: Object = {
  textStyle: {
    color: '#191919',
    fontSize: 14,
    fontFamily: 'PingFang SC',
  },
};
function hexToRgba(hex: string, opacity: number) {
  let rgbaColor = '';
  let reg = /^#[\da-f]{6}$/i;
  if (reg.test(hex)) {
    rgbaColor = `rgba(${parseInt('0x' + hex.slice(1, 3))},${parseInt(
      '0x' + hex.slice(3, 5),
    )},${parseInt('0x' + hex.slice(5, 7))},${opacity})`;
  }
  return rgbaColor;
}
function generateOption(
  title: string,
  xAxis: Array<number | string>,
  data: Array<{ data: Array<number>; name?: string; type: string }>,
  isLegend: boolean = false,
  showTitle: boolean = true,
  diyColor: Array<string>,
  name: string,
  rotate: number,
) {
  const series: Array<{
    data: Array<number>;
    type: string;
    name?: string;
    barMaxWidth: string | number;
    label?: object | string;
    areaStyle?: object | string;
    lineStyle?: object | string;
    symbolSize: number;
    symbol: string;
  }> = [];
  const legendData: Array<string | undefined> = [];
  // for (const item of data) {
  for (let i = 0; i < data.length; i++) {
    const item = data[i];
    const colorList = diyColor || color;
    series.push({
      data: item.data || [],
      type: item.type,
      name: item.name,
      label:
        item.type === 'bar'
          ? {
              show: true,
              position: 'top',
            }
          : '',
      barMaxWidth: item.type === 'bar' ? 20 : '',
      areaStyle: {
        normal: {
          color: new echarts.graphic.LinearGradient(
            0,
            0,
            0,
            1,
            [
              {
                offset: 0,
                color: hexToRgba(colorList[i], 0.6),
              },
              {
                offset: 1,
                color: hexToRgba(colorList[i], 0),
              },
            ],
            false,
          ),
        },
      },
      lineStyle: {
        width: 1,
      },
      symbol: 'circle',
      symbolSize: 6,
    });
    if (isLegend) {
      legendData.push(item.name);
    }
  }
  return {
    color: diyColor || color,
    title: {
      show: showTitle,
      text: title,
      left: 'left',
    },
    grid: {
      left: '5%',
      right: 0,
    },
    tooltip: {
      show: true,
      trigger: 'axis',
    },
    legend: {
      data: isLegend ? legendData : '',
      bottom: 0,
      itemWidth: 20,
      itemHeight: 10,
      icon: 'roundRect',
    },
    xAxis: {
      type: 'category',
      data: xAxis,
      axisLabel: {
        rotate: rotate || 0,
        color: '#333333',
      },
    },
    yAxis: {
      type: 'value',
      name,
      splitLine: {
        lineStyle: {
          // type: "dashed",
          color: '#EEF0F1',
        },
      },
    },
    series: series,
  };
}
const pieSeries = {
  type: 'pie',
  radius: ['35%', '65%'],
  data: '',
  emphasis: {
    itemStyle: {
      shadowBlur: 10,
      shadowOffsetX: 0,
      shadowColor: 'rgba(0, 0, 0, 0.5)',
    },
  },
};
function generatePieOption(
  title: string,
  data: Array<{ value: number; name: string }>,
  isLegend: boolean = false,
  showTitle: boolean = true,
  diyColor: Array<string>,
  titleStyle: Object,
  legendStyle: object,
) {
  const legendData: Array<string> = [];
  const title_style = titleStyle || baseTitleStyle;
  for (const item of data) {
    legendData.push(item.name);
  }
  const [item, inner] = [
    JSON.parse(JSON.stringify(pieSeries)),
    JSON.parse(JSON.stringify(pieSeries)),
  ];
  item.data = data;
  item.label = {
    // formatter: '{b}:({d}%)'
    formatter: '{d}%',
  };
  inner.data = data;
  inner.label = {
    show: false,
    position: 'inner',
    textStyle: {
      fontWeight: 200,
      fontSize: 12,
      color: 'white',
    },
    // formatter: '{c}'
    formatter: function (param: any) {
      return param.data.value || '';
    },
  };
  const series = [item, inner];
  return {
    title: {
      text: title,
      left: 'left',
      show: showTitle,
      ...title_style,
    },
    color: diyColor || color,
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)',
    },
    legend: {
      data: isLegend ? legendData : '',
      right: 0,
      icon: 'circle',
      itemWidth: 10,
      orient: 'vertical',
      top: 'middle',
      ...legendStyle,
    },
    series,
  };
}

export { generateOption, generatePieOption };
