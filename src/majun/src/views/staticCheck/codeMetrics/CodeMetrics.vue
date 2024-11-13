<template>
  <div class="code-metrics" ref="metrics">
    <div class="mertics-nav">
      <el-radio-group v-model="radio" @change="handleChange" size="small">
        <el-radio-button
          plain
          v-for="(item, index) in codeMetricsType"
          :key="index"
          :label="item.typeEnName"
          >{{ item.type }}({{ item.count }})</el-radio-button
        >
      </el-radio-group>
    </div>
    <div class="batch">
      <el-button @click="handleCommand" size="small">{{ $t('staticCheck.BatchBlocking') }}</el-button>
    </div>
    <div class="metrics-main">
      <my-table
        ref="mytable"
        :dataList="metricsList"
        :columns="formatTable(tableName)"
        :showPagination="true"
        :pagination="pagination"
        @putCodeStatus="putCodeStatus"
        @sizeChange="handleSize"
        @pageChange="handlePage"
        :key="`${radio}-${defectStatus}`"
      />
    </div>
  </div>
</template>

<script>
import { typeItemList, tableConfig } from './codemetrice'
import {
  getCmetricsReport,
  getCmetricsDetail,
  getCmetricsIncReport,
  getCmetricsIncDetail
} from '@/majun/src/api/home'
const pagination = {
  currentPage: 1,
  pageSizes: [10, 20, 30, 40],
  pageSize: 10,
  layout: 'total, sizes, prev, pager, next, jumper',
  total: 0
}
export default {
  props: {
    defectStatus: {
      type: String,
      default: '0'
    },
    isIncrement: {
      type: Boolean,
      default: false // 增量:true,全量：false
    },
    filterLine: {
      type: Object
    }
  },
  data () {
    return {
      metricsList: [],
      tableName: '',
      pagination,
      radio: '',
      loading: false,
      codeMetricsType: JSON.parse(JSON.stringify(typeItemList))
    }
  },
  components: {},
  computed: {},

  mounted () {
    this.init()
  },

  methods: {
    formatTable (list) {
      let data = []
      if (this.filterLine.defectStatus === '0') {
        data = list
      } else {
        data = list.slice(1, -1)
      }
      return data
    },
    switch (type) {
      this.$emit('switch', type)
    },
    init () {
      this.getCodeMetricsTypeCount()
    },
    refresh () {
      this.queryList()
      this.getCmetricsReport()
    },
    handleSize (pageSize) {
      this.pagination.currentPage = 1
      this.pagination.pageSize = pageSize
      this.queryList()
    },
    handlePage (pageNum) {
      this.pagination.currentPage = pageNum
      this.queryList()
    },
    handleCommand () {
      this.$nextTick(() => {
        let selection = this.$refs['mytable'].selection
        if (!selection || !selection.length) {
          this.$message({ type: 'warning', message: '请选择需处理的文件!!!' })
          return
        }
        let data = {}
        if (
          this.radio === 'redundant_code' ||
          this.radio === 'warning_suppression'
        ) {
          data.filePaths = selection.map(item => item.defectId)
        } else {
          data.defectIds = selection.map(item => item.defectId)
        }

        this.$emit('handlleStatus', { data: selection, radio: this.radio })
      })
    },
    putCodeStatus (option) {
      let {
        row: { defectId, filePath }
      } = option
      let data = { filePath }
      if (
        this.radio === 'redundant_code' ||
        this.radio === 'warning_suppression'
      ) {
        data.filePath = [defectId]
      } else {
        data.defectIds = [defectId]
      }
      this.$emit('handlleStatus', { data: [option.row], radio: this.radio })
    },
    handleChange (value) {
      this.tableName = tableConfig[value]
      this.switch(this.radio)
      this.queryList()
    },
    async getCmetricsReport () {
      let defectNameReport = {}
      if (this.isIncrement) {
        // 增量查询
        const { result, code } = await getCmetricsIncReport(
          { ruleSystemTags: 'cmetrics' },
          this.$route.params.uuid,
          this.$route.params.taskid
        )
        defectNameReport = (result && result.defectCheckerNames) || {}
      } else {
        const { result, code } = await getCmetricsReport({
          ruleSystemTags: 'cmetrics',
          summaryId: this.$route.params.id,
          filePath: this.filterLine.filePath,
          fileName: this.filterLine.fileName,
          defectStatus: this.filterLine.defectStatus
        })
        defectNameReport = (result && result.defectCheckerNames) || {}
      }
      this.codeMetricsType.forEach(item => (item.count = '0'))
      Object.keys(defectNameReport).forEach(key => {
        this.codeMetricsType.forEach(item => {
          if (key.includes(item.typeEnName)) {
            item.count = defectNameReport[key]
          }
        })
      })
    },
    async getCodeMetricsTypeCount () {
      try {
        this.codeMetricsType = JSON.parse(JSON.stringify(typeItemList))
        // 获取代码度量分类类别数量 typeItemList
        await this.getCmetricsReport()
        // 默认选中第一个count不为0的分类
        let notZero = this.codeMetricsType.find(item => item.count !== '0')
        notZero
          ? (this.radio = notZero.typeEnName)
          : (this.radio = this.codeMetricsType[0].typeEnName)
        this.tableName = tableConfig[this.radio]
        this.queryList()
      } catch (error) {
        this.radio = 'unsafe_function'
        this.tableName = tableConfig['unsafe_function']
        throw new Error(error.message)
      }
      this.switch(this.radio)
    },
    queryList () {
      this.metricsList = []
      this.isIncrement
        ? this.getCodeMetricsIncList()
        : this.getCodeMetricsList()
    },
    formatData (data) {
      return data.map(item => {
        return item
      })
    },
    // 全量查询度量类型接口
    async getCodeMetricsList () {
      try {
        let data = {
          ruleSystemTags: 'cmetrics',
          // summaryId: '61e31ae9c39051609ff14048',
          summaryId: this.$route.params.id,
          defectCheckerName: this.radio,
          pageSize: this.pagination.pageSize,
          pageNum: this.pagination.currentPage,
          filePath: this.filterLine.filePath,
          fileName: this.filterLine.fileName,
          defectStatus: this.filterLine.defectStatus
        }
        // let { result } = await getCmetricsDetail(data, '61e31ae9c39051609ff14048');
        let { result } = await getCmetricsDetail(data, this.$route.params.id)
        result && (this.pagination.total = result.total)
        result &&
          result.metrics &&
          (this.metricsList = this.formatData(result.metrics))
      } catch (error) {
        throw new Error(error.message)
      }
    },

    // 增量查询度量类型接口
    async getCodeMetricsIncList () {
      try {
        let data = {
          ruleSystemTags: 'cmetrics',
          defectCheckerName: this.radio,
          pageSize: this.pagination.pageSize,
          pageNum: this.pagination.currentPage,
          filePath: this.filterLine.filePath,
          fileName: this.filterLine.fileName,
          defectStatus: this.filterLine.defectStatus
        }
        let { result } = await getCmetricsIncDetail(
          data,
          this.$route.params.uuid,
          this.$route.params.taskid
        )
        result && (this.pagination.total = result.total)
        result &&
          result.metrics &&
          (this.metricsList = this.formatData(result.metrics))
      } catch (error) {
        throw new Error(error.message)
      }
    }
  }
}
</script>
<style lang="less" scoped>
.code-metrics {
  width: 100%;
  height: 100%;
  .batch {
    margin: 10px 0;
    // text-align: right;
    .el-dropdown-link {
      cursor: pointer;
      color: #409eff;
    }
    .el-icon-arrow-down {
      font-size: 12px;
    }
  }
  .metrics-main {
    height: calc(100% - 180px);
    overflow-y: auto;
  }
}
</style>
