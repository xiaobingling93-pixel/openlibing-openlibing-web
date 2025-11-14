<template>
  <div class="SbomVulImpactChart-container">
    <div class="SbomVulImpactChart-main">
      <div class="header">
        <div class="header-title">{{ vulId }} 漏洞影响范围</div>
        <div class="switch">
          <el-switch
            v-model="isEchart"
            size="small"
            active-text="图"
            inactive-text="表"
            style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
          />
        </div>
      </div>

      <div class="graphChart">
        <div class="legendBox">
          <div
            v-for="(item, idx) in graphColors"
            :key="idx"
            class="item"
          >
            <i class="dot" :style="{ backgroundColor: item.color }" />
            {{ item.label }}
          </div>
        </div>

        <div class="chartTableBox">
          <div class="chart" v-show="isEchart">
            <SbomEchart
              chartId="sbomVulnerability"
              chartType="graph"
              :dataList="chartData"
              @echartsClick="echartsClick"
            />
          </div>

          <div class="table sbom-table" v-show="!isEchart">
            <el-select
              v-model="checked"
              placeholder="请选择"
              @change="handleSelect"
              style="margin-bottom: 10px"
            >
              <el-option label="全部" value="" />
              <el-option
                v-for="item in graphColors.filter(g => g.prop !== 'vulnerability')"
                :key="item.prop"
                :label="item.label"
                :value="item.prop"
              />
            </el-select>

            <el-table
              :data="chartTableData"
              stripe
              border
              highlight-current-row
              scrollbar-always-on
              max-height="calc(100vh - 280px)"
            >
              <template #empty>
                <Empty />
              </template>
              <el-table-column label="漏洞关联组件purl" show-overflow-tooltip>
                <template #default="scope">
                  <span
                    class="link"
                    @click="goDetailPath(scope.row.elementId, scope.row.nodeType)"
                  >
                    {{ scope.row.label }}
                  </span>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import SbomEchart from './SbomEchart.vue'
import Empty from "@/sca/src/components/Empty.vue";
import { useAppStore } from "@/stores/app";
import {queryVulImpact} from "@/api/sbom/api.js";

/* 路由 & 仓库 */
const route = useRoute()
const router = useRouter()
const app = useAppStore()
const productName = ref('')

/* 响应式数据 */
const vulId = ref('')
const isEchart = ref(true)
const checked = ref('')
const chartData = ref({})
const chartTableData = ref([])

const graphColors = [
  { label: '漏洞', prop: 'vulnerability', color: '#FF0000' },
  { label: '漏洞影响的组件', prop: 'dependency', color: '#0dcfcf' },
  { label: '漏洞影响的软件', prop: 'package', color: '#FF9126' },
  { label: '漏洞影响的传递性依赖', prop: 'transitiveDep', color: '#5A94F8' }
]

const colors = {
  vulnerability: '#FF0000',
  dependency: '#0dcfcf',
  package: '#FF9126',
  transitiveDep: '#5A94F8'
}

const dataList = ref({})

/* 方法 */
const initEchart = (vid) => {
  isEchart.value = true
  chartData.value = {}
  getChartData(vid)
}

const getChartData = async (vid) => {
  if (!productName.value || !vid) {
    return
  }
  try {
    const res = await queryVulImpact({
      params: {
        productName: productName.value,
        vulId: vid
      }
    })
    const data = res?.data
    const { nodes = [], edges = [] } = data

    const vTotal = nodes.filter(n => n.nodeType === 'vulnerability')
    const dTotal = nodes.filter(n => n.nodeType === 'dependency')
    const pTotal = nodes.filter(n => n.nodeType === 'package')
    const tTotal = nodes.filter(n => n.nodeType === 'transitiveDep')

    dataList.value = {
      vulnerability: vTotal,
      dependency: dTotal,
      package: pTotal,
      transitiveDep: tTotal
    }

    const format = (list, index, flag) => {
      if (!list.length) return []
      const yBase = index * 220
      list.sort((a, b) => a.y - b.y)
      list.forEach((node, i) => {
        node.color = colors[node.nodeType]
        node.x = node.x * 2.5
        node.y = node.y + yBase + (flag ? 220 * i : 0)
      })
      return list
    }

    chartData.value = {
      nodes: [
        ...format(vTotal, 0, true),
        ...format(dTotal, 1, true),
        ...format(pTotal, dTotal.length, true),
        ...format(tTotal, dTotal.length + pTotal.length, false)
      ],
      edges
    }

    checked.value = ''
    handleSelect('')
  } catch (e) {
    if (e.response?.status === 500) ElMessage.error(e.response.data)
    chartData.value = {}
  }
}

const handleSelect = (prop) => {
  const list = dataList.value
  if (prop) {
    chartTableData.value = list[prop] || []
  } else {
    chartTableData.value = []
    Object.keys(list).forEach(key => {
      if (key !== 'vulnerability') chartTableData.value.push(...list[key])
    })
  }
}

const goDetailPath = (elementId, nodeType) => {
  if (!elementId || !nodeType || nodeType === 'vulnerability') return

  const flag = productName.value
    ? productName.value.includes('openEuler')
    : (route.params.flag || false)

  router.push({
    name: 'sbomManageDetail',
    query: { packageId: elementId, flag: flag }
  })
}

const echartsClick = (_, params) => {
  const { nodeType, elementId } = params.value
  goDetailPath(elementId, nodeType)
}

/* 挂载 */
onMounted(() => {
  vulId.value = (route.query.vulId || '').toString()
  productName.value = (route.query.productName || '').toString()
  initEchart(vulId.value)
})
</script>

<style lang="less" scoped>
/* 与原文件完全一致，省略 */
</style>

<style lang="less" scoped>
.SbomVulImpactChart-container {
  padding: 20px;
  height: 100%;
  overflow: auto;
  .SbomVulImpactChart-main {
    border-radius: 6px;
    background-color: #fff;
    padding: 20px;
    height: 100%;
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      .header-title {
        font-size: 18px;
        font-weight: bold;
        color: #000000;
        padding-bottom: 20px;
      }
    }
    .graphChart{
      display: flex;
      justify-content: space-between;
      height: calc(100% - 40px);
      .legendBox{
        width: 380px;
        background-color: #f3f3f3;
        padding: 10px 20px;
        border-radius: 15px;
        .item{
          height: 40px;
          display: flex;
          align-items: center;
          .dot{
            display: inline-block;
            height: 12px;
            width: 12px;
            border-radius: 50%;
            margin-right: 10px;
          }
          font-size: 14px;
          color:#333;
        }
      }
      .chartTableBox{
        width: calc(100% - 400px);
        background-color: #f3f3f3;
        border-radius: 15px;
        height: 100%;
        .chart{
          width: 100%;
          height: 100%;
        }
        .table{
          margin: 20px;
          width: calc(100% - 40px);
          background-color: #f3f3f3;
          .el-table__body-wrapper{
            max-height: calc(100vh - 425px);
            overflow-y: auto;
          }
        }
      }
    }
  }
}
</style>
