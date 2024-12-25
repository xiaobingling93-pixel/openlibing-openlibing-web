<template>
  <div class="column-echart">
    <div class="header"></div>
    <Empty v-if="!data.length" />
    <div v-else>
      <div ref="column" id="column"></div>
    </div>
  </div>
</template>

<script>
import { init } from 'echarts'
import { download } from '@/majun/src/utils/common'
import Empty from '@/majun/src/components/Empty.vue'
export default {
  components: { Empty },
  watch: {
    option: {
      deep: true,
      handler () {
        if(this.data.length) {
          this.drawEcharts()
        }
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
    data: {
      type: Array,
      default: ()=>{
        return []
      }
    },
    title: {
      type: String
    },
    type: {
      type: String
    }
  },
  methods: {
    initEcharts () {
      this.$nextTick(() => {
        const element = this.$refs.column
        element && (this.example = init(element))
        if (this.option) {
          this.example.setOption(this.option)
          if (this.type === 'committerCountOption') {
            this.example.on('click', params => this.chartClick(params))
          }
        }
      })
    },
    drawEcharts () {
      this.disposeEcharts()
      this.initEcharts()
    },
    chartClick (params) {
      this.$emit('dialogShow', { type: this.type, param: params.name })
    },
    disposeEcharts () {
      if (this.example) {
        this.example.dispose()
        this.example = null
      }
    },
    async getFile (data, params) {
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
      } catch (err) {
        this.$message({
          message: '导出失败',
          type: 'error'
        })
      } finally {
        this.canExportTime = true
      }
    },
    resizeEchart () {
      this.option && this.example && this.example.resize()
    }
  },
  mounted () {
    window.addEventListener('resize', this.resizeEchart)
  },
  beforeDestroy () {
    this.disposeEcharts()
    window.removeEventListener('resize', this.resizeEchart)
  }
}
</script>

<style scoped lang="less">
.column-echart {
  background: white;
  border-radius: 6px;
  padding: 10px 10px 0 0;
  margin: 5px 10px 5px 0;
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-left: 10px;
    .title {
      font-weight: bold;
    }
  }
  #column {
    height: 300px;
  }
}
</style>
