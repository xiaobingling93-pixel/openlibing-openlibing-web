<template>
  <div class="container-build-efficiency">
    <div class="header">
      <el-form v-model="formData" :inline="true" label-width="100px" class="header-form">
        <el-form-item label="组织" prop="project">
          <el-select size="small" style="width: 200px;line-height: 32px">
            <el-option v-for="(item, index) in projectList" :label="item.name" :value="item.value" :key="index + item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="选择时间">
          <el-date-picker size="small" v-model="formData.times"
                          type="daterange"
                          range-separator="至"
                          start-placeholder=请选择开始时间
                          end-placeholder=请选择结束时间
                          @change="changeTimes" />
        </el-form-item>
      </el-form>
    </div>
    <div class="content">
      <div class="charts-content">
        <div id="duration" class="duration-statistics"></div>
        <div id="failed" class="failed-statistics"></div>
        <div id="average" class="average-duration"></div>
      </div>
      <div class="table-content">
        <div class="table-title" >
          <span>MR级时长分布详情</span>
        </div>
        <el-table class="statistic-table" :data="tableData" fit stripe>
          <template #empty>
            <Empty />
          </template>
          <el-table-column label="模板名称"></el-table-column>
          <el-table-column label="任务链接"></el-table-column>
          <el-table-column label="源分支"></el-table-column>
          <el-table-column label="目标分支"></el-table-column>
          <el-table-column label="构建状态"></el-table-column>
          <el-table-column label="构建时长"></el-table-column>
          <el-table-column label="启动时间"></el-table-column>
          <el-table-column label="启动人"></el-table-column>
          <el-table-column label="MR ID"></el-table-column>
          <el-table-column label="备注"></el-table-column>
        </el-table>
        <el-pagination background style="margin-top: 20px; float: right;" :current-page="currentPage"
                       :page-size="pageSize" :page-sizes="[10, 20, 30, 50]"
                       layout="total, sizes, prev, pager, next, jumper" :total="total" @size-change="handleSizeChange"
                       @current-change="handleCurrentChange" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import * as echarts from 'echarts';
import Empty from '@/components/Empty.vue';
import dayjs from 'dayjs';

const formData = reactive({
  project: '',
  times: [dayjs().subtract(7,'day'), dayjs()],
  startTime: dayjs().subtract(7,'day'),
  endTime:  dayjs()
})
const projectList = ref([])
const tableData = ref([])
const pageSize = ref(10)
const currentPage = ref(1)
const total = ref(0)

let durationCharts = null
let failedCharts = null
let averageCharts = null

const changeTimes = () => {
  [formData.startTime, formData.endTime] = formData.times
  initAverage()
}

const initDuration = () => {
  durationCharts && durationCharts.clear()
  durationCharts = echarts.init(document.querySelector('#duration'))
  const durationOptions = {
    title: {
      text: 'MR级时长统计',
      left: 'left',
    },
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: '30',icon: 'circle'

    },
    series: [
      {
        left: '100',
        type: 'pie',
        radius: ['40%', '70%'],
        label: {
          show: false
        },
        data: [
          { value: 10, name: '0-5min', tooltip: { valueFormatter: (value) => value + ' 个' } },
          { value: 10, name: '5-15min', tooltip: { valueFormatter: (value) => value + ' 个'} },
          { value: 10, name: '15-30min', tooltip: { valueFormatter: (value) => value + ' 个'}  },
          { value: 10, name: '30min-1h', tooltip: { valueFormatter: (value) => value + ' 个'}  },
          { value: 10, name: '1h以上', tooltip: { valueFormatter: (value) => value + ' 个'}  }
        ],
        color: ['#5470c6','#91cc75','#ee6666','#73c0de','#9a60b4']
      }
    ]
  }
  durationCharts.setOption(durationOptions)
}
const initFailed = () => {
  failedCharts && failedCharts.clear()
  failedCharts = echarts.init(document.querySelector('#failed'))
  const failedOptions = {
    title: {
      text: '工程失败统计',
      left: 'left',
    },
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: '30',
      icon: 'circle'
    },
    series: [
      {
        left: '100',
        type: 'pie',
        radius: ['40%', '70%'],
        label: {
          show: false
        },
        data: [
          { value: 10, name: '未知问题', tooltip: { valueFormatter: (value) => value + ' 个'}  }
        ],
        color: ['#fac858']
      }
    ]
  }
  failedCharts.setOption(failedOptions)
}
function getDaysList() {
  const days = [];
  let current = dayjs(formData.startTime).clone()
  let end = dayjs(formData.endTime).clone()
  while (current.isBefore(end) || current.isSame(end, 'day')) {
    days.push(current.format('MM-DD'));
    current = current.add(1, 'day');
  }
  return days;
}
const initAverage = () => {
  const days = getDaysList()
  averageCharts && averageCharts.clear()
  averageCharts = echarts.init(document.querySelector('#average'))
  const averageOptions = {
    title: {
      text: 'MR级平均时长与成功率趋势图',
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['平均时长', '成功率'],
      top: '30'
    },
    xAxis: {
      type: 'category',
      data: days
    },
    yAxis: [
      {
        type: 'value',
        name: '平均时长',
        position: 'left',
        axisLabel: {
          formatter: '{value} min'
        },
        axisLine: {
          show: true
        },
      },
      {
        type: 'value',
        name: '成功率',
        position: 'right',
        axisLabel: {
          formatter: '{value} %'
        },
        axisLine: {
          show: true
        },
      }
    ],
    series: [
      {
        name: '平均时长',
        top: '30',
        type: 'line',
        yAxisIndex: 0,
        data: [120, 200, 150, 80, 70, 110, 130]
      },
      {
        name: '成功率',
        top: '30',
        type: 'line',
        yAxisIndex: 1,
        data: [0, 15, 35, 22, 67, 92, 34]
      }
    ]
  };
  averageCharts.setOption(averageOptions)
}
const initCharts = () => {
  initDuration()
  initFailed()
  initAverage()
}
const handleSizeChange = (val) => {
  pageSize.value = val
  currentPage.value = 1
}
const handleCurrentChange = (val) => {
  currentPage.value = val
}
onMounted(() => {
  initCharts()
  window.addEventListener('resize', () => {
    averageCharts && averageCharts.resize()
    failedCharts && failedCharts.resize()
    durationCharts && durationCharts.resize()
  })
})
</script>

<style scoped lang="less">
.container-build-efficiency {
  background: #f5f5f5;
  height: 100%;
  padding: 5px;
  .header{
    background: #fff;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    .header-form {
      margin-left: 20px;
      padding: 5px;
      :deep(.el-form-item){
        margin-bottom: 0;
      }
    }
  }
  .content {
    height: calc(100% - 65px);
    margin-top: 5px;
    background: #fff;
    padding: 20px;
    .charts-content {
      display: flex;
      flex-wrap: nowrap;
      align-items: center;
      flex-direction: row;
      width: 100%;
      justify-content: space-between;
      .duration-statistics, .failed-statistics {
        width: 25%;
        height: 400px;
      }
      .average-duration {
        width: 40%;
        height: 400px;
      }
    }
    .table-content {
      margin-top: 20px;
      .table-title {
        font-size: 16px;
        font-weight: 700;
      }
      .statistic-table {
        margin-top: 20px;
        max-height: 400px;
        min-height: 260px;
      }
    }
  }
}

</style>