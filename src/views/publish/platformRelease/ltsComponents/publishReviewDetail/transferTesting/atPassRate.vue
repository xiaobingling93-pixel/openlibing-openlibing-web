<template>
  <div class="atPassRate-container">
    <el-table
      border
      :data="tableData"
      style="width: 100%"
    >
      <template #empty>
        <Empty />
      </template>
      <el-table-column
        v-for="item in columns"
        :key="item.prop"
        :label="item.label"
      >
        <template #header>
          <span v-if="item.prop === 'testSuiteName'">{{ item.label }}</span>
          <div class="header-dropdown" v-else>
            {{ item.label }}
            <el-dropdown
              trigger="click"
              placement="bottom"
            >
              <el-tooltip placement="top">
                <template #content>
                  <div>{{ $t('cve.selectAll') }}</div>
                </template>
                <i class="iconfont icon-quanxuan" style="font-size:16px"></i>
              </el-tooltip>
              
              <template #dropdown>
                <el-dropdown-menu class="platformDropdown">
                  <el-dropdown-item
                    v-for="(dropdown, key) in dropdownOption"
                    :key="key"
                  >
                    <div @click="handleChangeAll(key, item.prop, item.flagProp)">
                      {{ $t(dropdown) }}
                    </div>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </template>
        <template #default="{ row }">
          <span v-if="item.prop === 'testSuiteName'">{{ row.testSuiteName }}</span>
          <template v-if="row[item.flagProp] === '1'">
            <el-dropdown
              trigger="click"
              placement="bottom"
            >
              <span>
                <span
                  v-if="row[item.prop] === 'fail'"
                  class="txtColor red"
                >
                  {{ $t(dropdownOption[row[item.prop]]) }}
                </span>
                <span
                  v-else-if="row[item.prop] === 'pass'"
                  class="txtColor lightGreen"
                >
                  {{ $t(dropdownOption[row[item.prop]]) }}
                </span>
                <span v-else style="cursor: pointer">--</span>
              </span>
              <template #dropdown>
                <el-dropdown-menu class="platformDropdown">
                  <el-dropdown-item
                    v-for="(dropdown, key) in dropdownOption"
                    :key="key"
                  >
                    <div @click="() => { row[item.prop] = key }">
                      {{ $t(dropdown) }}
                    </div>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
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
import { atPassRateColumn } from '@/views/Publish/platformRelease/ltsComponents/columns.js'
import Empty from '@/components/Empty.vue'
import {
  getAtPassRate,
  saveAtPassRate
} from '@/api/PlatformRelease/api'

const dropdownOption = {
  'pass': 'home.pass',
  'fail': 'platformRelease.fail',
}

export default {
  name: 'atPassRate',
  props: {
    roundId: {
      type: String,
      default: ''
    }
  },
  data () {
    return {
      tableData: [],
      columns: atPassRateColumn,
      dropdownOption,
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
    handleChangeAll(value, prop, flagProp) {
      this.tableData.forEach(item => {
        if(item[flagProp] === '1') {
          item[prop] = value
        }
      })
    },
    getTableData() {
      getAtPassRate(
        {
          params: {
            roundId: this.roundId
          }
        }
      ).then(res => {
        if(res.code === 200) {
          const { result } = res
          this.tableData = result || []
          this.tableOldData = result ? JSON.parse(JSON.stringify(result)) : []
        } else {
          this.$message.error(res.message)
        }
      }).catch(error => {
        this.$message.error(error.message)
      })
    },
    saveTableData() {
      const data = {
        roundId: this.roundId,
        atTestResultModels: this.tableData.map(item => {
          return {
            testSuiteId: item.id,
            arrch64Status: item.arrch64Status,
            x8664Status: item.x8664Status
          }
        })
      }
      saveAtPassRate(
        {
          data
        }
      ).then(res => {
        if(res.code === 200) {
          this.$message.success(res.message)
        } else {
          this.$message.error(res.message)
        }
      }).catch(error => {
        this.$message.error(error.message)
      })
    }
  }
}
</script>
<style lang="less">
@import '../../../updateComponents/common.less';
.atPassRate-container{
  .el-table{
    th.el-table__cell{
      padding: 0;
    }
    th.el-table__cell > .cell,
    td > .cell {
      height: 48px;
      padding: 0px 20px;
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
        padding: 3px 8px;
        border-radius: 25px;
        cursor: pointer;
        &.lightGreen {
          color: #41cf78;
          background-color: rgba(65, 207, 120, 0.1);
        }
        &.red {
          color: #F06077;
          background-color: rgba(240, 96, 119, 0.1);
        }
      }
    }
    th.el-table__cell > .cell {
      font-weight: bold;
      color: @elTableColor-td;
      .el-tooltip{
        margin-left: 5px;
        cursor: pointer;
      }
      .header-dropdown{
        display: flex;
        align-items: center;
        .el-dropdown{
          margin-left: 6px;
        }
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
    .el-table__body-wrapper{
      max-height: calc(100vh - 450px);
      overflow: auto;
    }
  }
  .btns{
    margin-top: 30px;
    text-align: center;
  }
}
</style>
