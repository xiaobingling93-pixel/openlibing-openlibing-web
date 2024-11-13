<template>
  <div class="pin-echart">
    <div class="header">
      <p class="title">
        <span class="txt">{{ $t(title) }}</span>
        <span>({{ $t('board.average') }}：{{ avg ? avg.toFixed(2) : 0 }})</span>
      </p>
      <!-- <el-button
        type="primary"
        size="small"
        @click="exportFile"
        :disabled="exporting"
        >导出<i class="el-icon-loading" v-if="exporting"></i
      ></el-button> -->
    </div>
    <p class="unit">
      <span>{{ $t(unit) }}</span>
    </p>

    <div>
      <div ref="pin" id="pin"></div>
    </div>
  </div>
</template>

<script>
import { init } from 'echarts'
import {
  exportMrIncTime,
  exportMrCount,
  exportMrCommitterCount,
  exportMrTime,
  exportMrIssueCount,
  exportReviewerFirstTime,
  exportNotClosedTime
} from '@/majun/src/api/committer'
import { download } from '@/majun/src/utils/common'
export default {
  watch: {
    option: {
      deep: true,
      handler () {
        this.drawEcharts()
      }
    }
  },
  data () {
    return {
      example: null,
      exporting: false
    }
  },
  props: {
    option: {
      type: Object
    },
    avg: {
      type: String | Number
    },
    title: {
      type: String
    },
    unit: {
      type: String
    },
    type: {
      type: String
    },
    subType: {
      type: String
    },
    time: {
      type: Object
    }
  },
  methods: {
    initEcharts () {
      const element = this.$refs.pin
      element && (this.example = init(element))
    },
    drawEcharts () {
      this.disposeEcharts()
      this.initEcharts()
      if (this.option) {
        this.example.setOption(this.option)
        this.example.on('click', params => this.chartClick(params))
      }
    },
    chartClick (params) {
      this.$emit('dialogShow', {
        type: this.type,
        param: params.name,
        subType: this.subType
      })
    },
    disposeEcharts () {
      if (this.example) {
        this.example.dispose()
        this.example = null
      }
    },
    async getFile (data, params) {
      let result = null
      switch (this.type) {
        case 'prIncTime': {
          result = await exportMrIncTime(data, params)
          break
        }
        case 'prCount': {
          result = await exportMrCount(data, params)
          break
        }
        case 'prCommitterCount': {
          result = await exportMrCommitterCount(data, params)
          break
        }
        case 'prTime': {
          result = await exportMrTime(data, params)
          break
        }
        case 'prIssueCount': {
          result = await exportMrIssueCount(data, params)
          break
        }
        case 'reviewerFirstTime': {
          result = await exportReviewerFirstTime(data, params)
          break
        }
        case 'notClosedTime': {
          result = await exportNotClosedTime(data, params)
          break
        }
        case 'issueFirstTime': {
          result = ''
          break
        }
      }
      return result
    },
    async exportFile () {
      let tableName =
        this.type + new Date().toLocaleDateString().replace(/\//g, '')
      this.exporting = false
      try {
        let result = await this.getFile(this.time, { tableName })
        let blob = new Blob([result])
        let url = URL.createObjectURL(blob)
        url && download(url, `${tableName}.xlsx`)
        URL.revokeObjectURL(url)
        this.$message({
          message: '导出成功',
          type: 'success'
        })
        this.addLogGlobal({
          tableName: 'quality_log',
          operationModule: '质量看板',
          projectName: this.time.project,
          repoName: this.time.repo,
          branchName: this.time.branch,
          operation: '导出',
          remark: `导出${this.title}的数据`
        })
      } catch (err) {
        this.$message({
          message: '导出失败',
          type: 'error'
        })
      } finally {
        this.canExportTime = true
      }
    },
    resizeEcharts () {
      this.option && this.example.resize()
    }
  },
  mounted () {
    window.addEventListener('resize', this.resizeEcharts)
  },
  beforeDestroy () {
    this.disposeEcharts()
    window.removeEventListener('resize', this.resizeEcharts)
  }
}
</script>

<style scoped lang="less">
.pin-echart {
  background: white;
  border-radius: 12px;
  padding: 10px 10px 10px 0;
  margin: 5px 0;
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-left: 10px;
    .title {
      font-weight: bold;
      font-size: 16px;
      display: flex;
      width: 100%;
      span{
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        &.txt{
          max-width: 70%;
        }
      }
    }
  }
  .unit {
    margin-left: 5px;
    > span {
      font-weight: normal;
      font-size: 12px;
      color: #666666;
      border: 1px solid #dcdcdc;
      border-radius: 11px;
      padding: 1px 6px;
      margin-left: 2px;
      display: inline-block;
    }
  }
  #pin {
    height: 200px;
  }
}
</style>
