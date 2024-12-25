<template>
  <div class="rule-table">
    <el-table
      :row-class-name="handleRowClassName"
      :data="tableData.tableDatas"
      style="width: 100%"
    >
      <template slot="empty">
        <Empty />
      </template>
       <el-table-column width="300">
        <template slot="header">
          {{ formatLg(tableData.language) }}
          <span class="countBtn" v-if="tableData.count || tableData.count === 0">{{ tableData.count }}</span>
        </template>
        <template slot-scope="scope">
          <span @click="handleOption('query', scope.row)" class="cl-title-link">
            {{ scope.row.templateName }}
          </span>
          <span
            v-if="(isSystemOrDefault(scope.row) === '0' ||
                  isSystemOrDefault(scope.row) === '2')
            "
            class="sysBtn system"
          >
            {{
              isSystemOrDefault(scope.row)
                | formatStatus({
                  '0': $t('ruleConfigure.system'),
                  '2': $t('ruleConfigure.system')
                })
            }}
          </span>
          <span
            v-if="
                (isSystemOrDefault(scope.row) === '0' ||
                  isSystemOrDefault(scope.row) === '1')
            "
            class="sysBtn default"
          >
            {{
              isSystemOrDefault(scope.row)
                | formatStatus({
                  '0': $t('ruleConfigure.default'),
                  '1': $t('ruleConfigure.default')
                })
            }}
          </span>
        </template>
      </el-table-column>
      <el-table-column
        v-for="(item, index) in staticHeader"
        :key="index"
        :label="$t(item.label)"
        :prop="item.property"
        :min-width="item.width"
      >
        <template slot-scope="scope">
          <!-- <span
            :class="[scope.column.property === 'ruleCount' ? 'cl-span' : '']"
            style="margin-right: 20px"
          >
            <span> {{ scope.row[scope.column.property] }}</span>
          </span> -->
          <span> {{ scope.row[scope.column.property] }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('ruleConfigure.createTime')"
        prop="templateCreateTime"
      >
        <template slot-scope="scope">
          <span>
            {{ scope.row.templateCreateTime | formatTime }}
          </span>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('ruleConfigure.useStatus')"
        prop="isUsed"
        width="180px"
      >
        <template slot-scope="scope">
          <div class="center" v-if="scope.row.isUsed || scope.row.isUsed === 0">
            <!-- <i
              class="icon-image"
              :class="handleStatusIcon(scope.row.isUsed)"
            ></i> -->
            <span
              class="icon-btn"
              :class="handleStatusIcon(scope.row.isUsed)">{{
              scope.row.isUsed
                | formatStatus({
                  '0': $t('ruleConfigure.free'),
                  '1': $t('ruleConfigure.use')
                })
            }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column :label="$t('common.operated')" width="100">
        <template slot-scope="scope">
          <el-popover
            :ref="scope.row.templateId"
            popper-class="rule-popover"
            placement="bottom-end"
            trigger="click"
          >
            <div style="margin: 0">
              <ul>
                <li
                  @click="handleOption('config', scope.row)"
                  :class="isOption('config', scope.row)"
                >
                  <i class="icbg el-icon-setting"></i>
                  <span>{{ $t('common.configuration') }}</span>
                </li>
                <li @click="handleOption('copy', scope.row)">
                  <i class="icbg iconfont icon-fuzhi"></i>
                  <span>{{ $t('ruleConfigure.copy') }}</span>
                </li>
                <li
                  @click="handleOption('delete', scope.row)"
                  :class="isOption('delete', scope.row)"
                >
                  <i class="icbg iconfont icon-shanchu_o"></i>
                  <span>{{ $t('common.deleted') }}</span>
                </li>
                <li @click="setDefaultRuleSet(scope.row)">
                  <i class="icbg el-icon-document-checked"></i>
                  <span>{{ $t('common.default') }}</span>
                </li>
                <li @click="exportRuleSet(scope.row)">
                  <i class="icbg iconfont icon-download1641806197857"></i>
                  <span>{{ $t('common.exportRuleSet') }}</span>
                </li>
                <li
                  @click="changeCreator(scope.row)"
                  :class="[scope.row.userLogin === 'System' ? 'isdelete' : '']"
                >
                  <i class="icbg el-icon-edit"></i>
                  <span>{{ $t('ruleConfigure.changeCreator') }}</span>
                </li>
              </ul>
            </div>
            <i slot="reference" class="iconfont icon-gengduo-shuxiang"></i>
          </el-popover>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import Empty from '@/majun/src/components/Empty.vue'
import { formatLanguage } from '@/majun/src/utils/common'
export default {
  props: {
    tableData: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data () {
    return {
      staticHeader: [
        {
          label: 'ruleConfigure.ruleCount',
          property: 'ruleCount',
          width: '100px'
        },
        {
          label: 'ruleConfigure.tenant',
          property: 'creatorName',
          width: '100px'
        },
        {
          label: 'ruleConfigure.createUser',
          property: 'userLogin',
          width: '100px'
        }
      ]
    }
  },
  components: { Empty },

  computed: {},

  mounted () {},

  methods: {
    setDefaultRuleSet (raw) {
      let { templateId, language, account, templateName } = raw
      this.$emit('defaultRuleSet', {
        templateId,
        language,
        projectName: account,
        templateName
      })
      this.$refs[templateId].doClose()
    },
    exportRuleSet (data) {
      let { templateId, templateName, account, language } = data
      this.$refs[templateId].doClose()
      this.$emit('exportRuleSets', {
        templateId,
        templateName,
        projectName: account,
        language
      })
    },
    handleHeader () {
      const dynamic = {
        label: `${
          this.tableData.language === 'cpp' ? 'C++' : this.tableData.language
        }(${this.tableData.count})`,
        property: 'templateName',
        width: '180px'
      }
      this.staticHeader = [dynamic, ...this.staticHeader]
    },
    handleStatusIcon (value) {
      return value === '1' ? 'use-bg' : 'not-use-bg'
    },
    handleRowClassName ({ row, rowIndex }) {
      if (rowIndex % 2 === 1) {
        return 'table-cell-bg'
      }
    },
    handleOption (option, raw) {
      let result = this.isSystemOrDefault(raw)
      const type = this.isOption(option, raw)
      let options = { option, raw, isDisabled: type === 'isdelete' }
      if (option === 'delete') {
        if (raw.isUsed !== '1' || result === '3') {
          this.$emit('option', options)
        }
        return
      }
      if (option === 'config') {
        if (result == '1' || result === '3') {
          this.$emit('option', options)
        }
        return
      }
      this.$emit('option', options)
    },
    changeCreator (raw) {
      if (raw.userLogin === 'System') return
      this.$emit('changeCreator', raw)
      this.$refs[raw.templateId].doClose()
    },

    /**
     * 0:系统，默认  规则集; 不能删，不能改
     * 1:非系统，默认 规则集; 不能删  能改
     * 2:系统,非默认 规则集； 不能删，不能改
     * 3非系统 非默认 规则集； 能删能改
     */

    isSystemOrDefault (row) {
      let { isDefault, isDefaultTemplate, isDevcloudProjectDefault } = row
      if (isDefaultTemplate === '1') {
        if (isDevcloudProjectDefault === '1') {
          return '0'
        } else {
          return this.isSystemDefault(row)
        }
      } else {
        if (isDevcloudProjectDefault === '1') {
          return '1'
        } else {
          return '3'
        }
      }
    },
    // 查找isDevcloudProjectDefault！=1情况下的默认规则集
    isSystemDefault (row) {
      let { isDefault, isDevcloudProjectDefault } = row
      try {
        let tempList = JSON.parse(JSON.stringify(this.tableData))
        let isExitDefault = tempList.tableDatas.findIndex(
          item => item.isDevcloudProjectDefault === '1'
        )
        if (isExitDefault < 0) {
          if (isDefault === '1') {
            return '0'
          } else {
            return '2'
          }
        } else {
          return '2'
        }
      } catch (error) {
        throw new Error(error.message)
      }
    },
    isOption (option, row) {
      let result = this.isSystemOrDefault(row)
      if (option === 'config') {
        if (result === '0' || result === '2') {
          return 'isdelete'
        } else {
          return ''
        }
      } else if (option === 'delete') {
        if (result !== '3' || row.isUsed === '1') {
          return 'isdelete'
        } else {
          return ''
        }
      } else {
        return ''
      }
    },
    formatLg (lg) {
      return formatLanguage(lg)
    }
  }
}
</script>
<style lang="less" scoped>
.rule-table {
  box-sizing: border-box;
  &:not(:first-child) {
    margin-top: 28px;
  }
  &:not(:last-child) {
    padding-bottom: 28px;
    border-bottom: 2px dashed #CFD5E3;
  }
  .cl-title-link {
    margin-right: 5px;
    cursor: pointer;
    &:hover {
      color: #5e7ce0;
    }
  }

  .cl-span {
    display: inline-block;
    width: 65px;
    height: 35px;
    text-align: center;
    line-height: 35px;
    border-radius: 5px;
    border: 1px solid #ccc;

    &:hover {
      color: #5e7ce0;
      box-shadow: 0px 0px 5px #ccc;
      border: 1px solid #5e7ce0;
      cursor: pointer;
    }
  }

  .center {
    display: flex;
    align-items: center;
    justify-content: flex-start;
  }

  .icon-image {
    display: inline-block;
    margin-right: 5px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
  }
  .icon-btn{
    padding: 2px 7px;
    font-size: 14px;
    border-radius: 12px;
    color: #fff;
    &.use-bg{
      background-color: #6ECC82;
    }
    &.not-use-bg{
      background-color: #BFC4D3;
    }
  }
  .use-bg {
    background-color: #5e7ce0;
  }

  .not-use-bg {
    background-color: #9faad7;
  }
}
</style>

<style lang="less">

.rule-popover {
  min-width: 100px !important;
  padding: 0;
}

.rule-popover ul li {
  list-style: none;
  height: 35px;
  line-height: 35px;
  padding: 0 10px;
  box-sizing: border-box;
  font-size: 12px;
}

.rule-popover ul li:hover {
  background-color: #f2f5fc;
  color: #526ecc;
  cursor: pointer;
}

.icbg {
  margin-right: 5px;
  display: inline-block;
  width: 14px;
  height: 15px;
  line-height: 15px;
  font-size: 14px;
}

.rule-table .el-table .cell {
  .countBtn{
    background-color: #D95162;
    border-radius: 8px;
    color: #FFFFFF;
    font-size: 12px;
    padding: 1px 8px;
    height: 16px;
    line-height: 16px;
    margin-left: 6px;
  }
  .sysBtn{
    height: 20px;
    line-height: 18px;
    border-radius: 2px;
    font-size: 12px;
    padding: 0 4px;
    margin-left: 5px;
    &.system{
      background-color: rgba(149,168,255,0.2);
      border: 1px solid #95A8FF;
      color: #95A8FF;
    }
    &.default{
      background-color: rgba(191,196,211,0.2);
      border: 1px solid #BFC4D3;
      color: #BFC4D3;
    }
  }
}
.isdelete {
  cursor: not-allowed;
  color: #ccc;
}
.rule-popover ul li.isdelete:hover {
  background-color: #fff;
  cursor: not-allowed;
  color: #ccc;
}
</style>
