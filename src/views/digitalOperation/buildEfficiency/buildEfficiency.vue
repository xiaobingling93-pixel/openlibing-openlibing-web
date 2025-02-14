<template>
  <div class="container-build-efficiency">
    <div class="header">
      <el-form v-model="formData" :inline="true" label-width="100px" class="header-form">
        <el-form-item label="组织" prop="project">
          <el-select size="small" style="width: 200px" v-model="formData.project" @change="queryData">
            <el-option v-for="(item, index) in projectList" :label="item.name" :value="item.value" :key="index + item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="选择时间">
          <el-date-picker size="small" v-model="formData.times"
                          type="daterange"
                          range-separator="至"
                          start-placeholder=请选择开始时间
                          end-placeholder=请选择结束时间
                          :clearable="false"
                          :shortcuts="shortcuts"
                          @change="queryData" />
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
        <el-table class="statistic-table" max-height="400" :data="tableData" header-cell-class-name="center-cell" fit stripe>
          <template #empty>
            <Empty />
          </template>
          <el-table-column label="组织名称" show-overflow-tooltip align="center">
            <template #default="{ row }">
              <span>{{ row.pr.orgName }}</span>
            </template>
          </el-table-column>
          <el-table-column label="任务链接" prop="taskUrl" show-overflow-tooltip align="center">
            <template #default="{ row }">
              <el-link type="primary" @click="goToTask(row.taskUrl)" target="_blank">{{ row.pr.orgName }}/{{ row.pr.repoName }}-{{ row.prId }}</el-link>
            </template>
          </el-table-column>
          <el-table-column label="源分支" show-overflow-tooltip align="center">
            <template #default="{ row }">
              <span>{{ row.pr.sourceBranch }}</span>
            </template>
          </el-table-column>
          <el-table-column label="目标分支" show-overflow-tooltip align="center">
            <template #default="{ row }">
              <span>{{ row.pr.targetBranch }}</span>
            </template>
          </el-table-column>
          <el-table-column label="构建状态" show-overflow-tooltip align="center">
            <template #default="{ row }">
              <span>{{ statusMap[row.status] }}</span>
            </template>
          </el-table-column>
          <el-table-column label="构建时长" prop="duration" show-overflow-tooltip align="center"></el-table-column>
          <el-table-column label="启动时间" prop="startTime" show-overflow-tooltip align="center"></el-table-column>
          <el-table-column label="启动人" prop="execUser" show-overflow-tooltip align="center"></el-table-column>
          <el-table-column label="MR ID" prop="prId" show-overflow-tooltip align="center"></el-table-column>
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
import { useRouter } from 'vue-router';
import * as echarts from 'echarts';
import Empty from '@/components/Empty.vue';
import dayjs from 'dayjs';
import { getPrDetail, getPrDuration, getPrOrg } from '@/api/api';
import { ElMessage } from 'element-plus';
import { isExternalLink, safeOpen } from '@/utils/until.js';

const router = useRouter()
const formData = reactive({
  project: '',
  times: [dayjs().subtract(7,'day'), dayjs()],
  startTime: dayjs().subtract(7,'day').format('YYYY-MM-DD'),
  endTime:  dayjs().format('YYYY-MM-DD')
})
let chartsData = reactive({
  durationCounts: [], // MR级时长分布统计
  totalAvgDuration: 0, // 平均时长
  failCounts: [], // 工程失败统计
  avgDurationPoints: [], // 平均时长
  successRatePoints: [], // 成功率
})
const durationMap = {
  0:'0-5min',
  1:'5-15min',
  2:'15-30min',
  3:'30min-1h',
  4:'1h以上',
}
const statusMap = {
  'success': '成功',
  'failure': '失败',
  'running': '运行中'
}
const projectList = ref([])
const tableData = ref([])
const pageSize = ref(10)
const currentPage = ref(1)
const total = ref(0)


let durationCharts = null
let failedCharts = null
let averageCharts = null

const shortcuts = [
  {
    text: '最近一周',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
      return [start, end]
    },
  },
  {
    text: '最近一个月',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
      return [start, end]
    },
  },
  {
    text: '最近三个月',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
      return [start, end]
    },
  },
  {
    text: '最近半年',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 182)
      return [start, end]
    },
  },
  {
    text: '最近一年',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 365)
      return [start, end]
    },
  },
]

const queryData = async () => {
  const [startTime, endTime] = formData.times
  formData.startTime = dayjs(startTime).format('YYYY-MM-DD')
  formData.endTime = dayjs(endTime).format('YYYY-MM-DD')
  await queryPrDuration()
  queryTable()
  initCharts()
}

const initDuration = () => {
  durationCharts && durationCharts.clear()
  durationCharts = echarts.init(document.querySelector('#duration'))
  const data = chartsData.durationCounts.map((item, index) => {
    return {
      value: item,
      name: durationMap[index]
    }
  })
  const durationOptions = {
    title: {
      text: 'MR级时长统计',
      left: 'left',
    },
    tooltip: {
      trigger: 'item'
    },
    graphic: {
      left: 'center',
      type: 'text',
      top: 'center',
      style: {
        text: `平均时长\n\n${chartsData.totalAvgDuration}min`,
        textAlign: 'center',
        fill: '#333',
        fontSize: 20,
        fontWeight: 600
      }
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: '30',
      icon: 'circle',
      formatter: (name) => {
        return `${name}  ${data.find(item => item.name === name)?.value || 0}`
      }
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        label: {
          show: false
        },
        data: data
      }
    ]
  }
  durationCharts.setOption(durationOptions)
}
const initFailed = () => {
  failedCharts && failedCharts.clear()
  failedCharts = echarts.init(document.querySelector('#failed'))
  const data = chartsData.failCounts.map(item => {
    return {
      ...item,
      value: item.count,
    }
  })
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
      icon: 'circle',
      formatter: (name) => {
        return `${name}  ${data.find(item => item.name === name)?.value || 0}`
      }
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        label: {
          show: false
        },
        data: data,
      }
    ]
  }
  failedCharts.setOption(failedOptions)
}
const getDaysList = () => {
  const days = [];
  let current = dayjs(formData.startTime).clone()
  let end = dayjs(formData.endTime).subtract(1,'day').clone()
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
        data: chartsData.avgDurationPoints
      },
      {
        name: '成功率',
        top: '30',
        type: 'line',
        yAxisIndex: 1,
        data: chartsData.successRatePoints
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
  queryTable()
}
const handleCurrentChange = (val) => {
  currentPage.value = val
  queryTable()
}

const getProjectList = async () => {
  await getPrOrg().then(res => {
    const { code, data, msg } = res
    if(code === 200){
      projectList.value = (data || []).map(item => {
        return {
          name: item,
          value: item
        }
      })
      formData.project = data[0]
    } else {
      ElMessage({
        message: msg || '获取组织信息失败'
      })
    }
  })
}

const queryPrDuration = async () => {
  const param = {
    orgName: formData.project || '',
    startTime: formData.startTime,
    endTime: formData.endTime
  }
  await getPrDuration({params: {...param}}).then(res => {
    const { code, data, msg } = res
    if(code === 200){
      chartsData = {...data.data}
    }else {
      ElMessage({
        message: msg || '获取统计数据失败',
        type: 'error'
      })
    }
  })
}

const queryTable = () => {
  const param = {
    startTime: formData.startTime,
    endTime: formData.endTime,
    pageSize: pageSize.value,
    pageNumber: currentPage.value,
  }
  getPrDetail({data: {...param}, params: {orgName: formData.project}}).then(res => {
    const { code, data, msg } = res
    if(code === 200){
      tableData.value = data.list || []
      total.value = data.totalCount || 0
    }else {
      ElMessage({
        message: msg || '获取分布详情失败',
        type: 'error'
      })
    }
  })
}

const goToTask = url => {
  const resultUrl = router.resolve({
    path: '/jumpIntermediate',
    query: {
      url: encodeURIComponent(url)
    }
  })
  if (!isExternalLink(url)) {
    safeOpen(resultUrl.href)
  } else {
    safeOpen(url)
  }
}
onMounted(async () => {
  await getProjectList()
  await queryPrDuration()
  initCharts()
  queryTable()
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
        width: 45%;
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
      }
      :deep(.center-cell) {
        .cell {
          display: flex;
          justify-content: center;
        }
      }
    }
  }
}

</style>