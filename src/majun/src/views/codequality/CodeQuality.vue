<template>
  <div class="code-quality">
    <div class="title">
      <div class="icons">
        <span class="blue"></span>
        <span class="black"></span>
      </div>
      {{ $t('board.codeQualityOverview') }}
    </div>
    <div>
      <el-table
        :data="codeQualityList"
        :spanMethod="handleSpanTable"
        border
        style="width: 100%"
        class="committerTabel"
      >
        <template slot="empty">
          <Empty />
        </template>
        <el-table-column
          v-for="(item, index) in codequality"
          :prop="item.prop"
          :label="$t(item.label)"
          :min-width="item.minWidth || 150"
          :key="index"
        >
          <template slot-scope="scope">
            <span
              class="link"
              v-if="item.prop === 'projectName'"
              @click.stop="handleClick(scope.row)"
              >{{ scope.row[item.prop] }}</span
            >
            <span v-else>{{ scope.row[item.prop] || '--' }}</span>
          </template>
          <template v-if="item.children">
            <el-table-column
              v-for="(element, indey) in item.children"
              :key="indey"
              :label="$t(element.label)"
              :prop="element.prop"
              :min-width="item.minWidth || 150"
            >
              <template slot-scope="{ row }">
                <div>
                  <span v-if="row[element.prop]">
                    <span
                      :style="
                        ~~row[element.prop].split('/')[0] <=
                        ~~row[element.prop].split('/')[1]
                          ? { color: '#41cf78' }
                          : { color: '#fa2222' }
                      "
                    >
                      {{ row[element.prop].split('/')[0] }}
                    </span>
                    <span>/</span>
                    <span>{{ row[element.prop].split('/')[1] }}</span>
                  </span>
                  <span v-else>--</span>
                </div>
              </template>
            </el-table-column>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
import { mapState } from 'pinia'
import { codequality } from './column'
import { getCodeQualityOverview } from '@/majun/src/api/home'
import { mergeTableRowMethod } from '@/majun/src/utils/until'
import dayjs from 'dayjs'
import Empty from '@/majun/src/components/Empty.vue'

const defaultThresholdConfig = {
  'lines_per_file': 300,
  'code_duplication_ratio': 5,
  'lines_per_method': 30,
  'file_duplication_ratio': 10,
  'cyclomatic_complexity_per_method': 5,
  'redundant_code_kloc': 0,
  'unsafe_functions_total': 0,
  'huge_folder_ratio': 0,
  'huge_non_headerfile_ratio': 5,
  'warning_suppression_kloc': 5
}
export default {
  data () {
    return {
      codequality,
      codeQualityList: []
    }
  },

  components: { Empty },

  computed: {},

  mounted () {
    this.getCodeQualityOverview()
  },

  methods: {
    ...mapState(['setCommunity']),
    handleSpanTable (option) {
      let { column, row } = option
      const span = column['property'] + '-expand'
      if (row[span]) {
        return row[span]
      }
    },
    handleClick (row) {
      this.setCommunity([row.domain, row.projectName])
      this.$router.push('/management/quality/codeQuality/detail')
    },
    getCodeQualityOverview () {
      this.codeQualityList = []
      let data = {
        startTime: dayjs().format('YYYY-MM-DD'),
        endTime: dayjs().format('YYYY-MM-DD')
      }
      getCodeQualityOverview(data).then(res => {
        if (res.result) {
          const keys = Object.keys(res.result)
          keys.forEach(k => {
            res.result[k].forEach(item => {
              let metricInfo =
                item.metric_info && this.handleMetricInfo(item.metric_info)
              this.codeQualityList.push({
                domain: k,
                projectName: item.projectName,
                repoNameEn: item.repoNameEn,
                gitBranch: item.git_branch,
                codeLine: item.code_line,
                issueCount: item.issue_count,
                ...metricInfo
              })
            })
          })
        }
        this.codeQualityList = mergeTableRowMethod(this.codeQualityList, [
          'domain',
          'projectName'
        ])
      })
    },
    handleMetricInfo (metricInfo) {
      let item = {}
      const keys = Object.keys(defaultThresholdConfig)
      keys.forEach(k => {
        if (metricInfo[k] && !metricInfo[k].includes('/')) {
          item[k] = metricInfo[k] + '/' + defaultThresholdConfig[k]
        } else {
          item[k] = metricInfo[k]
        }
      })
      return item
    },

    setCell ({ columnIndex }) {
      if (columnIndex >= 4) {
        return 'border-rnone'
      }
    },
    setHeader ({ rowIndex, columnIndex }) {
      if (rowIndex === 0 && columnIndex >= 4) {
        return 'border-dashed'
      }
      if (rowIndex === 1) {
        return 'border-rnone'
      }
    }
  }
}
</script>
<style lang="less" scoped>
.code-quality {
  padding: 20px 16px;
  box-sizing: border-box;
  background-color: #fff;
  height: 100%;
  overflow-y: auto;
  .code-form {
    margin-bottom: 20px;
    text-align: right;
    .el-input {
      width: 20%;
    }
  }
  .link {
    color: #409eff;
    cursor: pointer;
  }
  .title {
    font-size: 16px;
    font-weight: bold;
    color: #191A35;
    margin-bottom: 16px;
    .icons{
      display: inline-block;
      span{
        display: inline-block;
        height: 14px;
        width: 14px;
        border-radius: 50%;
        &.blue{
          background-color: #4971FF;
        }
        &.black{
          background-color: #021457;
          margin-left: -10px;
        }
      }
    }
  }
  .el-table {
    border-radius: 12px;
    /deep/ .border-rnone {
      border-right: none;
    }
    /deep/ .border-dashed {
      border-bottom: 1px dashed #eee;
    }
  }
}
</style>
