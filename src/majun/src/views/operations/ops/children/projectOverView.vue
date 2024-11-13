<template>
  <div class="e-module cve-container">
    <div>
      <div
        style="border: 1px solid #EBEBEB;border-radius: 12px;  padding: 20px;"
      >
        <div class="sub-title">
          <span>{{ $t('communityPanel.communityCodeWarehouse') }}</span>
          <div class="queryList">
            <el-form
              :model="queryList"
              label-position="right"
              label-width="auto"
            >
              <el-form-item label="所属年份">
                <el-date-picker
                  v-model="queryList.year"
                  type="year"
                  value-format="yyyy"
                  placeholder="选择年"
                  clearable
                >
                </el-date-picker>
              </el-form-item>
              <el-form-item label="是否目标仓库">
                <el-select v-model="queryList.isTarget" clearable>
                  <el-option label="是" :value="true"></el-option>
                  <el-option label="否" :value="false"></el-option>
                </el-select>
              </el-form-item>
            </el-form>
            <div class="btn" v-debounce.click="handleExportTable">{{ $t('common.exportRuleSet') }}</div>
          </div>
        </div>
        <project-table ref="ability" :queryList="queryList" />
      </div>
    </div>
    <div style="margin-top:20px">
      <div
        style="border: 1px solid #EBEBEB;border-radius: 12px;  padding: 20px;"
      >
        <div class="sub-title">
          <span>语言规则统计分析</span>
          <div>
            <span>规则属性:</span>
            <el-select
              v-model="rulePropValue"
              @change="handleRulrPropChange"
              size="small"
              style="width:150px;margin-right:20px"
            >
              <el-option label="华为" value="HuaWei"></el-option>
              <el-option label="其他" value="Others"></el-option>
              <el-option label="全部" value="All"></el-option>
            </el-select>
            <el-button
              type="primary"
              size="small"
              v-debounce.click="handleGetRuleScanning"
              v-if="!canHandle('codecheck_rule_runstatus:add')"
              >快照</el-button
            >
          </div>
        </div>
        <div class="rule-chart">
          <div class="chart" style="height:350px"></div>
        </div>
        <my-table
          :dataList="ruleTabelData"
          @sizeChange="handleSizeChange"
          @pageChange="handlePageChange"
          :pagination="pagination"
        >
          <template>
            <el-table-column
              v-for="item in ruleTable"
              :key="item.prop"
              :fixed="item.fixed"
              :label="item.label"
              :width="item.minWidth"
            >
              <template slot-scope="{ row }">
                <div>
                  <span>{{ row[item.prop] || "--" }}</span>
                  <span
                    v-if="item.change && row[item.change]"
                    class="table-cell"
                  >
                    <i
                      :class="[
                        row[item.change] < 0 ? 'el-icon-bottom' : 'el-icon-top'
                      ]"
                    ></i>
                    <span
                      :style="
                        row[item.change] < 0
                          ? { color: '#f06077' }
                          : { color: '#41cf79' }
                      "
                      >{{ Math.abs(row[item.change]) }}</span
                    >
                  </span>
                </div>
              </template>
            </el-table-column>
            <el-table-column fixed="right" label="操作" width="100">
              <template slot-scope="scope">
                <!-- <el-button
                  @click="exportChangeRule(scope.row)"
                  :disabled="canHandle('codecheck_rule_runstatus:upload')"
                  type="primary"
                  size="small"
                  >导出</el-button
                >
                <el-button
                  @click="isDeleted(scope.row)"
                  type="danger"
                  size="small"
                  :disabled="canHandle('codecheck_rule_runstatus:dele')"
                  >删除</el-button
                > -->
                <el-tooltip
                  v-if="!canHandle('codecheck_rule_runstatus:upload')"
                  effect="dark"
                  content="导出"
                  placement="top"
                >
                  <i class="iconfont icon-download1641806197857 primary"
                    @click="exportChangeRule(scope.row)"
                  ></i>
                </el-tooltip>
                <el-tooltip
                  v-if="!canHandle('codecheck_rule_runstatus:dele')"
                  effect="dark"
                  content="删除"
                  placement="top"
                >
                  <i class="iconfont icon-shanchu danger"
                    @click="isDeleted(scope.row)"
                  ></i>
                </el-tooltip>
              </template>
            </el-table-column>
          </template>
        </my-table>
      </div>
    </div>
    <tip-message-box
      :deleteKey="deleteKey"
      :dialogVisible.sync="dialogVisible"
      :type="'danger'"
      @submit="deleteChangeRule"
    >
      <span>是否删除此快照</span>
    </tip-message-box>
  </div>
</template>

<script>
import ProjectTable from './projectTable.vue'
import TipMessageBox from '@/majun/src/components/TipMessageBox.vue'
import {
  getRuleScanning,
  getRuleScanningQuery,
  getRuleScanningLine,
  exportChangeRule,
  deleteChangeRule,
  getPassRate
} from '@/majun/src/api/monthlyReport'
import { ruleTable, generateChartOption, scaTable } from '../opsConfig'
import { mergeTableRowMethod } from '@/majun/src/utils/until.js'
import dayjs from 'dayjs'
import { exportData, formatLanguage } from '@/majun/src/utils/common'
import { init } from 'echarts'
export default {
  data () {
    return {
      ruleLine: null,
      pagination: {
        currentPage: 1,
        pageSizes: [10, 15, 20],
        pageSize: 10,
        layout: 'total,  sizes, prev, pager, next, jumper',
        total: 1
      },
      rulePropValue: 'All',
      ruleTable,
      ruleTabelData: [],
      deleteKey: '',
      dialogVisible: false,
      filterTime: '',
      scaTable,
      scaTableList: [],
      queryList: {
        year: '',
        isTarget: null
      }
    }
  },

  components: { ProjectTable, TipMessageBox },

  computed: {},

  mounted () {
    this.getRuleScanning()
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy () {
    window.removeEventListener('resize', this.handleResize)
  },
  methods: {
    // 合并表格
    handleSpanMethod ({ row, column }) {
      const span = column['property'] + '-expand'
      if (row[span]) {
        return row[span]
      }
    },
    drawRuleBarChart (xAxis, series) {
      if (this.ruleLine) {
        this.ruleLine.dispose()
        this.ruleLine = null
      }
      let ruleDom = document.querySelector('.chart')
      this.ruleLine = init(ruleDom)
      let option = generateChartOption(xAxis, series, [
        '#4971ff',
        '#41cf79',
        '#fcd232',
        '#f06077'
      ])
      this.ruleLine.setOption(option)
    },
    handleResize () {
      this.ruleLine && this.ruleLine.resize()
    },
    // 工程能力表格导出
    handleExportTable () {
      this.$refs.ability.exportTable()
    },
    handlePageChange (page) {
      this.pagination.currentPage = page
      this.getRuleScanning()
    },
    handleSizeChange (size) {
      this.pagination.currentPage = 1
      this.pagination.pageSize = size
      this.getRuleScanning()
    },
    handleRulrPropChange (value) {
      this.rulePropValue = value

      this.getRuleScanning()
    },
    // 规则统计表
    async getRuleScanning () {
      try {
        this.ruleTabelData = []
        let { code, result: { line, table } } = await getRuleScanningQuery(
          this.pagination.pageSize,
          this.pagination.currentPage,
          this.rulePropValue
        )
        this.pagination.total = table.count || 0
        if (code === 200 && table) {
          this.getRuleScanningLine(line)
          const recombineResult = this.formatRuleRunData(table.ruleRunStatuses)
          let recombineArr = Object.keys(recombineResult).sort((a, b) => {
            return new Date(b) - new Date(a)
          })
          recombineArr.forEach((item, index) => {
            let preItem = recombineResult[item]
            preItem['total'] = 0
            let nextItem = index === recombineArr.length - 1
              ? JSON.parse(JSON.stringify(preItem))
              : recombineResult[recombineArr[index + 1]]
            nextItem['total'] = 0
            const keys = Object.keys(preItem)
            keys.forEach(k => {
              if (k !== 'total') {
                !preItem[k] && (preItem[k] = 0)
                !nextItem[k] && (nextItem[k] = 0)
                preItem['total'] += preItem[k]
                nextItem['total'] += nextItem[k]
                preItem[`${k}ChangeCount`] = preItem[k] - nextItem[k] || 0
              } else {
                preItem[`${k}ChangeCount`] = preItem[k] - nextItem[k] || 0
              }
            })
            preItem.nextTime = index === recombineArr.length - 1 ? '' : recombineArr[index + 1]
          })
          const recoKeys = Object.keys(recombineResult)
          recoKeys.forEach(k => {
            let item = { createDate: k, ...recombineResult[k] }
            this.ruleTabelData.push(item)
          })
          this.ruleTabelData = this.ruleTabelData.sort((a, b) => {
            return new Date(b.createDate) - new Date(a.createDate)
          })
        }
      } catch (error) {
        throw new Error(error.message)
      }
    },
    formatRuleRunData (data) {
      const keys = Object.keys(data)
      keys && keys.forEach(key => {
        const subKeys = Object.keys(data[key])
        let item = {}
        subKeys.forEach(k => {
          const prop = formatLanguage(k)
          item[prop] = data[key][k]
        })
        data[key] = { ...item }
      })
      return data
    },
    // 生成规则快照
    async handleGetRuleScanning () {
      try {
        await getRuleScanning(this.rulePropValue)
        this.getRuleScanning()

        this.addLogGlobal({
          operationModule: '运营运维',
          tableName: 'operationOverViews_log',
          operation: '规则快照',
          remark: '',
          projectName: '',
          repoName: '',
          branchName: ''
        })
      } catch (error) {
        throw new Error(error.message)
      }
    },
    // 规则折线图
    async getRuleScanningLine (line) {
      const result = this.formatRuleRunData(line.ruleRunStatuses)
      let xAxis = []
      let series = []
      let lgMap = {
        Java: [],
        'C/C++': [],
        Go: [],
        Python: []
      }
      xAxis =
        result &&
        Object.keys(result).sort((a, b) => {
          return new Date(a) - new Date(b)
        })
      const keys = Object.keys(lgMap)
      xAxis.forEach(item => {
        keys.forEach(i => {
          lgMap[i].push(result[item][i])
        })
      })
      keys.forEach(i => {
        let item = {
          name: i,
          data: lgMap[i]
        }
        series.push(item)
      })
      this.$nextTick(() => {
        this.drawRuleBarChart(xAxis, series)
      })
    },
    async exportChangeRule (row) {
      let data = {
        type: this.rulePropValue === 'All' ? '' : this.rulePropValue,
        createTime: row.createDate
      }

      if (row.totalChangeCount !== 0) {
        delete data.createTime;

        data = {
          ...data,
          startTime: row.nextTime,
          endTime: row.createDate,
          language: []
        }
      }

      for (let k in row) {
        if (k.includes('ChangeCount') && row[k] !== 0 && !k.includes('total')) {
          let arr = k.split('ChangeCount')
          data.language.push(arr[0])
        }
      }
      let res = await exportChangeRule(data)
      exportData(res, `${row.createDate}_规则变化详情.xlsx`)
      this.addLogGlobal({
        operationModule: '运营运维',
        tableName: 'operationOverViews_log',
        operation: '规则变化详情导出',
        remark: '',
        projectName: '',
        repoName: '',
        branchName: ''
      })
    },
    isDeleted (row) {
      this.deleteKey = row.createDate
      this.dialogVisible = true
    },
    deleteChangeRule (key) {
      deleteChangeRule(key).then(res => {
        if (res.code === 200) {
          this.getRuleScanning()

          this.addLogGlobal({
            operationModule: '运营运维',
            tableName: 'operationOverViews_log',
            operation: '规则变化详情删除',
            remark: '',
            projectName: '',
            repoName: '',
            branchName: ''
          })
          this.$message({
            type: 'success',
            message: 'success'
          })
        }
      })
    }
  }
}
</script>
<style lang="less" scoped>
.e-module {
  .title {
    margin-bottom: 10px;
    position: relative;
    display: flex;
    justify-content: space-between;
    align-items: center;
    span {
      padding: 6px 10px 6px 0;
      border-radius: 0 20px 20px 0;
      background: #4971ff;
      span {
        background: #2300ce;
        padding: 8px 15px;
        border-radius: 0 20px 20px 0;
        color: #fff;
        font-weight: 600;
        font-size: 15px;
      }
    }
    > div.btn {
      width: 60px;
      height: 37px;
      border-radius: 12px;
      background: #4971ff;
      margin-right: 20px;
      color: #fff;
      text-align: center;
      line-height: 37px;
      cursor: pointer;
    }

    .radio-minx();
  }
  .sub-title {
    margin-bottom: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    > span {
      font-size: 16px;
      font-weight: bold;
      line-height: 24px;
      color: #191A35;
    }
    .queryList {
      display: flex;
      .el-form {
        display: flex;
        .el-form-item {
          margin-right: 20px;
          margin-bottom: 0px;
        }
      }
    }
    .el-button {
      border-radius: 4px;
      background: #333662;
      border-color: #333662;
    }
    .btn {
      height: 36px;
      width: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      background: #4971ff;
      color: #fff;
      cursor: pointer;
    }
    .sca-pr-v {
      .el-date-editor {
        /deep/ .el-icon-time {
          color: #4971ff;
        }
        /deep/ .el-range-separator {
          width: 8%;
        }
      }
    }
  }
  .rule-chart {
    margin-bottom: 20px;
    border: 1px solid #ebebeb;
    border-radius: 12px;
    padding: 20px 0;
  }
  .radio-minx() {
    .title-btn {
      margin-right: 20px;
      .el-radio-group {
        /deep/ .el-radio-button__orig-radio:checked + .el-radio-button__inner {
          background-color: #333662;
          border-color: #333662;
        }
        /deep/.el-radio-button:first-child .el-radio-button__inner {
          border-radius: 8px 0 0 8px;
        }
        /deep/.el-radio-button:last-child .el-radio-button__inner {
          border-radius: 0 8px 8px 0;
        }
      }
    }
  }
}
</style>
<style lang="less">
.e-module.cve-container .cve-table .el-table__body-wrapper,
.e-module.cve-container .cve-table .el-table__fixed-body-wrapper{
  max-height: inherit;
}
</style>
