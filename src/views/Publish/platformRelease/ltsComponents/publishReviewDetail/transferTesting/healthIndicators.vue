<template>
  <div class="healthIndicators-container">
    <el-table
      border
      :data="tableData"
      style="width: 100%"
      :span-method="spanMethod"
      :header-cell-style="headerCellStyle"
    >
      <template #empty>
        <Empty />
      </template>
      <el-table-column
        v-for="item in columns"
        :key="item.prop"
        :label="$t(item.label)"
        :prop="item.prop"
        :minWidth="item.minWidth"
      >
        <template #header>
          <div v-if="item.prop === 'buildingResult'" class="header-dropdown">
            {{ $t('platformRelease.buildStatus') }}
            <el-dropdown
              trigger="click"
              placement="bottom"
            >
              <span style="cursor: pointer">
                <el-tooltip placement="top">
                  <template #content>
                    <div>{{ $t('cve.selectAll') }}</div>
                  </template>
                  <i class="iconfont icon-quanxuan" style="font-size:16px"></i>
                </el-tooltip>
              </span>
              <template #dropdown>
                <el-dropdown-menu class="platformDropdown">
                  <el-dropdown-item
                    v-for="(dropdown, key) in buildStatusOptions"
                    :key="key"
                  >
                    <div @click="handleChangeAll(key, item.prop)">
                      {{ $t(dropdown) }}
                    </div>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
          <span v-else>{{ $t(item.label) }}</span>
        </template>
        <template #default="{ row }">
          <el-dropdown
            v-if="item.prop === 'buildingResult'"
            trigger="click"
            placement="bottom"
          >
            <span>
              <span
                v-if="row[item.prop] === 'fail'"
                class="txtColor red"
              >
                {{ $t(buildStatusOptions[row[item.prop]]) }}
              </span>
              <span
                v-else-if="row[item.prop] === 'pass'"
                class="txtColor lightGreen"
              >
                {{ $t(buildStatusOptions[row[item.prop]]) }}
              </span>
              <span v-else style="cursor: pointer">--</span>
            </span>
              <template #dropdown>
                <el-dropdown-menu class="platformDropdown">
                  <el-dropdown-item
                    v-for="(dropdown, key) in buildStatusOptions"
                    :key="key"
                  >
                    <div @click="() => { row[item.prop] = key }">
                      {{ $t(dropdown) }}
                    </div>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
          </el-dropdown>
          <span v-else :class="{center: item.center}">{{ row[item.prop] }}</span>
        </template>
      </el-table-column>
    </el-table>
    <div class="btns" v-if="tableData && tableData.length">
      <el-button
        type="primary"
        :disabled="btnDisabled"
        @click="saveTableData"
      >
        {{ $t('CVETable.save') }}
      </el-button>
    </div>
  </div>
</template>

<script>
const buildStatusOptions = {
  'pass': 'home.success',
  'fail': 'home.failed',
}

import { healthIndicatorsColumn } from '@/views/Publish/platformRelease/ltsComponents/columns.js'
import Empty from '@/components/Empty.vue'
import {
  getHealthIndicators,
  saveHealthIndicators
} from '@/api/PlatformRelease/api'

export default {
  name: 'healthIndicators',
  props: {
    roundId: {
      type: String,
      default: ''
    }
  },
  data () {
    return {
      tableData: [],
      columns: healthIndicatorsColumn,
      buildStatusOptions,
      firstNameSpan: {},
      tableOldData: []
    }
  },
  components: {
    Empty
  },
  computed: {
    btnDisabled() {
      if (this.tableData.length !== this.tableOldData.length) {
        return false;
      }
      const array1 = this.tableData.map(obj => JSON.stringify(obj)).sort();
      const array2 = this.tableOldData.map(obj => JSON.stringify(obj)).sort();
      return JSON.stringify(array1) === JSON.stringify(array2);
    },
  },
  mounted () {
    this.getTableData()
  },
  created () {},
  watch: {
    '$i18n.locale': function () {
      window.location.reload()
    }
  },
  methods: {
    getTableData() {
      getHealthIndicators(
        {
          params: {
            roundId: this.roundId
          }
        }
      ).then(res => {
        if(res.code === 200) {
          res.result.forEach(item => {
            item.firstName = item.firstName || item.secondName
          })
          this.tableData = res.result || []
          this.formatTableData('firstName', 'firstSpan', '源码光盘', 'sourceIndex')
          this.formatTableData('firstName', '', '调试包', 'debugIndex')
          this.formatTableData('secondName', 'secondSpan')
          this.tableOldData = res.result ? JSON.parse(JSON.stringify(this.tableData)) : []
        }
      })
    },
    headerCellStyle({ row, column, rowIndex, columnIndex }) {
      if(rowIndex === 0) {
        if(row[columnIndex].property === 'firstName') {
          return { width: '200%', display: 'inline-block', 'text-align': 'center', 'z-index': 100 }
        } else if(row[columnIndex].property === 'secondName') {
          return { 'font-size': 0, width: '0px' }
        }
      }
      return {}
    },
    formatTableData(prop, rowspanProp, value, rowIndexProp) {
      let dataSource = [...this.tableData]
      for(let i = dataSource.length - 1; i > 0; i--) {
        // 处理合并行
        if(rowspanProp) {
          if(!dataSource[i][rowspanProp]) dataSource[i][rowspanProp] = 1
          if(dataSource[i][prop] === dataSource[i - 1][prop]) {
            dataSource[i - 1][rowspanProp] = dataSource[i][rowspanProp] + 1
            dataSource[i][rowspanProp] = 0
          }
        }
        // 处理合并列
        const val = dataSource[i - 1][prop]
        if(value && val === value) {
          dataSource[i - 1][rowIndexProp] = i - 1
          dataSource[i][rowIndexProp] = 0
        }
      }
      this.tableData = dataSource
    },
    spanMethod({ row, column, rowIndex, columnIndex }) {
      const val = row[column.property]
      if(columnIndex === 0) {
        if(val === '源码光盘' || val === '调试包') {
          let index = val === '源码光盘' ? row.sourceIndex : row.debugIndex
          if(rowIndex === index) {
            return {
              rowspan: row.firstSpan > 0 ? row.firstSpan : 0,
              colspan: 2
            }
          } else {
             return {
              rowspan: 0,
              colspan: 0
            }
          }
        } else {
          return {
            rowspan: row.firstSpan > 0 ? row.firstSpan : 0,
            colspan: row.firstSpan > 0 ? 1 : 0
          }
        }
      }
      if(columnIndex === 1) {
        if(val === '源码光盘' || val === '调试包') {
          return {
            rowspan: 0,
            colspan: 0
          }
        } else {
          return {
            rowspan: row.secondSpan > 0 ? row.secondSpan : 0,
            colspan: row.secondSpan > 0 ? 1 : 0
          }
        }
      }
      return { colspan: 1, rowspan: 1 }
    },
    
    handleChangeAll(value, prop) {
      this.tableData.forEach(item => {
        item[prop] = value
      })
    },

    saveTableData() {
      const data = this.tableData.map(item => {
        return {
          id: item.id,
          buildingResult: item.buildingResult
        }
      })
      saveHealthIndicators(
        {
          data
        }
      ).then(res => {
        if(res.code === 200) {
          this.$message.success(res.message)
        }
      })
    }
  }
}
</script>
<style lang="less">
@import '../../../updateComponents/common.less';
.healthIndicators-container{
  .el-table{
    .el-table__cell{
      padding: 0;
    }
    .center{
      text-align: center
    }
    th.el-table__cell > .cell,
    td > .cell {
      height: 48px;
      padding: 0px 20px !important;
      font-size: @elTableFontSize;
      font-weight: 500;
      line-height: 48px;
      color: @elTableColor-td;
      display: flex;
      justify-content: center;
      align-items: center;
      span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .txtColor {
        padding: 5px 9px;
        border-radius: 25px;
        cursor: pointer;
        display: inline-block;
        &.lightGreen {
          color: #41cf78;
          background-color: rgba(65, 207, 120, 0.1);
        }
        &.red {
          color: #F06077;
          background-color: rgba(240, 96, 119, 0.1);
        }
      }
      .header-dropdown{
        display: flex;
        align-items: center;
        .el-dropdown{
          margin-left: 6px;
        }
      }
    }
    th.el-table__cell > .cell {
      font-weight: bold;
      color: @elTableColor-th;
      .el-tooltip{
        margin-left: 5px;
        cursor: pointer;
      }
    }
    &::before {
      height: 0px;
    }
    .el-table__header-wrapper{
      border: 1px solid #eef0f1;
    }
    .el-table__header {
      .has-gutter tr th{
        background-color: #F3F4FC;
      }
    }
  }
  .btns{
    margin-top: 30px;
    text-align: center;
  }
}
</style>
