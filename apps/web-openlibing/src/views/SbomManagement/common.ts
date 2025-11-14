import * as echarts from 'echarts';

const color: Array<string> = [
  '#FF0000',
  '#FF9126',
  '#EFCE18',
  '#67D68C',
  '#B5E1FF',
  '#9402ff',
  '#BDBFD1',
]
const licenseColor: Array<string> = [
  '#67D68C',
  '#FF0000'
]
const pieColors: Array<string> = [
  '#1330A0',
  '#466BEB',
  '#5A94F8',
  '#6DBFF9',
  '#C2C4DE',
]

function hexToRgba(hex:any, opacity:number){
  let rgbaColor = "";
  const reg = /^#[\da-f]{6}$/i;
  if (reg.test(hex)) {
    rgbaColor = `rgba(${parseInt("0x" + hex.slice(1, 3))},${parseInt(
      "0x" + hex.slice(3, 5)
    )},${parseInt("0x" + hex.slice(5, 7))},${opacity})`;
  }
  return rgbaColor;
}
export function getRich(index:any, width:any){
  const colorList = index < 3 ? licenseColor : color
  const richList: Record<string, any> = {}
  for(let i = 0; i< colorList.length;i ++) {
    richList['a' + i] = {
      backgroundColor: colorList[i],
      margin: 20,
      color: '#fff',
      height: 20,
      width,
      fontSize:12,
      verticalAlign: 'middle',
      align: 'center'
    }
  }
  return richList
}

export function lineAreaStyle(index: number) {
  return new echarts.graphic.LinearGradient(
    0, 0, 0, 1,
    [{
      offset: 0,
      color: hexToRgba(color[index], 0.3)
    },
      {
        offset: 1,
        color: hexToRgba(color[0], 0)
      }
    ],
    false
  )
}

export function NoAssertionFormat(row: any, colum: any, cellValue: string, index: any): string {
  if (!cellValue) {
    return cellValue;
  }

  if (cellValue.toUpperCase() === 'NOASSERTION' || cellValue.toUpperCase() === 'NONE') {
    return ''
  }
  return cellValue;
}

export function formatVulSeverity(param:string) {
  let val = ''
  if(param) {
    const tmp = vulSeverityList.find(item => item.label.includes(param))
    if(tmp) {
      val = tmp.prop
    }
  }
  return val
}

const options= {
  bar: {
    grid: {
      left: '15%',
      right: 50
    },
    color: '#5A94F8',
    xAxis: {
      type: 'category',
      axisTick: {
        show: false
      },
      axisLine: {
        lineStyle: {
          color: '#E5E5E5'
        }
      },
      axisLabel: {
        // rich: getRich()
      },
      data: []
    },
    yAxis: {
      type: 'value',
      name: '',
      nameTextStyle: {
        align: 'right'
      },
      splitLine: {
        show: false
      },
      axisLabel: {
        color: '#999999',
        fontSize: 14
      }
    },
    seriesItem: {
      barWidth: 42,
      type: 'bar',
      label: {
        show: true,
        position: 'top',
      }
    }
  },
  pie: {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      top: '20%',
      bottom: '40%',
      right: '1%',
      orient: 'vertical',
      textStyle: {
        width: 100,
        overflow: 'truncate'
      }
    },
    color: pieColors,
    seriesItem: {
      name: '',
      type: 'pie',
      radius: ['35%', '65%'],
      center: ['33%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 6,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: {
        show: true,
        position: 'outside',
        formatter: '{b}：{d}%',
        width: 150,
        overflow: 'break'
      },
      labelLine: {
        show: true,
        normal: {
          length: 20,
          length2: 30,
          lineStyle: {
            width: 1
          }
        }
      }
    },
    series: []
  },
  line: {
    tooltip: {
      show: true,
      trigger: 'axis'
    },
    color: color,
    legend: {
      data: [],
      bottom: 20,
      itemWidth: 20,
      itemHeight: 10,
      itemGap: 100,
      padding: 10,
      icon: 'roundRect'
    },
    grid: {
      left: 50,
      right: 50,
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      axisTick: {
        show: false
      },
      axisLine: {
        lineStyle: {
          color: '#E5E5E5'
        }
      },
      axisLabel: {
        color: '#333333'
      },
      data: []
    },
    yAxis: {
      type: 'value',
      name: '问题数：个数',
      splitLine: {
        show: false
      },
    },
    series: []
  },
}


const vulSeverityList = [
  { label: '不涉及', prop: 'NA' },
  { label: '未知漏洞', prop: 'UNKNOWN' },
  { label: '无风险漏洞', prop: 'NONE' },
  { label: '低危漏洞', prop: 'LOW' },
  { label: '中危漏洞', prop: 'MEDIUM' },
  { label: '高危漏洞', prop: 'HIGH' },
  { label: '致命漏洞', prop: 'CRITICAL' },
]

const vluProps =  [
  { label: '致命', prop: 'criticalVulCount' },
  { label: '高', prop: 'highVulCount' },
  { label: '中', prop: 'mediumVulCount' },
  { label: '低', prop: 'lowVulCount' },
  { label: '无风险', prop: 'noneVulCount' },
  { label: '未知', prop: 'unknownVulCount' },
]

const licenseList = [
  { label: '多license', prop: 'multiLicense' },
  { label: '无license', prop: 'noLicense' },
  { label: 'OSI/FSF认证license', prop: 'legalLicense' },
  { label: '非OSI/FSF认证license', prop: 'ilegalLicense' },
]


export { vulSeverityList, vluProps, licenseList, options }
