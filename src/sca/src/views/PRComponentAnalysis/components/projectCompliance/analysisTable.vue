<template>
  <div class="analysis-table-list" :class="{ 'only-show-detail': onlyDetail }">
    <div class="queryForm">

      <el-form :model="queryForm" label-width="auto">
        <el-form-item
          v-for="item in queryList"
          :key="item.prop"
          :label="item.label"
          :prop="item.prop"
        >
          <el-select v-model="queryForm[item.prop]" placeholder="请选择" clearable @change="initData">
            <el-option :value="1" label="是" />
            <el-option :value="0" label="否" />
            <el-option v-if="item.prop === 'invalidSpecLicense' || item.prop === 'invalidCopyright'" :value="2" label="无" />
          </el-select>
        </el-form-item>
      </el-form>

      <div class="select-field-icon">
        <el-popover
          v-model="tebelHeaderSelectVisible"
          placement="bottom-end"
          width="450"
          popper-class="reporsMultiSelect"
          trigger="click"
          @show="updateSelectList"
        >
          <div class="repo-multiselect-title">
            <span>请选择表格标题内容</span>
            <i class="el-icon-close" @click="cancelUpdateTabelHeader" />
          </div>
          <el-row>
            <el-checkbox-group
              v-model="checkedList"
              @change="handleCheckedTabelChange"
            >
              <el-col v-for="_list in selectList" :key="_list.id" :span="8">
                <el-checkbox
                  class="repo-checkbox"
                  :label="_list.id"
                  :value="_list.id"
                  :disabled="_list.disabled"
                >
                  {{ _list.label }}
                </el-checkbox>
              </el-col>
            </el-checkbox-group>
          </el-row>
          <div class="check-all">
            <div class="check-all-box">
              <el-checkbox
                v-model="checkAll"
                class="check-all-box-button"
                :indeterminate="isIndeterminate"
                @change="handleCheckAllChange"
              >全选</el-checkbox>
            </div>
            <div>
              <el-button
                type="primary"
                size="small"
                @click="updateShowCulomList"
              >确认</el-button>
              <el-button
                size="small"
                @click="cancelUpdateTabelHeader"
              >取消</el-button>
            </div>
          </div>
          <template v-slot:reference>
<i
            
            style="
              display: inline-block;
              line-height: 30px;
              width: 32px;
              text-align: center;
              cursor: pointer;
              border: 1px solid #e8ecef;
              border-radius: 4px;
              margin-left: 10px;
            "
            class="el-icon-s-tools"
          />
</template>
        </el-popover>
      </div>
    </div>
    <div v-loading="reLoading" class="sca-table">
      <el-table
        ref="multipleTable"
        :data="tableData"
        height="auto"
        stripe
        :header-cell-style="{
          background: '#eff3f8',
          height: '48px',
        }"
        :row-style="{
          height: '48px',
          borderColor: '#DFE1E6',
        }"
      >
        <template v-slot:empty>
          <Empty />
        </template>
        <el-table-column
          v-for="column in columnList.filter((it) => it.show)"
          :key="column.id"
          :label="column.label"
          :width="column.width"
          :column-key="column.id"
          show-overflow-tooltip
        >
          <template v-slot:header>
            <span>{{ column.label }}</span>
          </template>
          <template v-slot="scope">
            <!--文件名-->
            <span
              v-if="column.id === 'prnum'"
              :class="[
                'file-table-item',
                'link',
                { link: !(scope.row.copyrightStatus === '0' || scope.row.licenseStatus === '0') }
              ]"
              @click="checkObjRecord(scope.row)"
            >
              <img
                v-if="!(scope.row.copyrightStatus === '0' || scope.row.licenseStatus === '0')"
                src="@/sca/src/assets/scan/文件图标.png"
                alt
              >
              <img v-else src="@/sca/src/assets/scan/fileNameGray.png" alt>
              <span class="ellipsis">{{ scope.row[column.id] || '--' }}</span>
            </span>
            <!-- <span v-else-if="column.id === 'prnum'">{{ scope.row[column.id] || '--' }}</span> -->
            <span v-else>{{ getValue(scope.row[column.id]) }}</span>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <sca-pagination
      :hidden="reLoading || pagesConfig.total < 10"
      v-model:page="pagesConfig.pageNo"
      v-model:limit="pagesConfig.pageSize"
      :total="pagesConfig.total"
      :page-sizes="pagesConfig.pageSizes"
      @pagination="fetchData"
    />
    <el-drawer
      v-if="operateDetailSts"
      title="详情"
      v-model:visible="operateDetailSts"
      class="detail-show-content"
      size="60%"
    >
      <div class="detail-tabs-content">
        <el-tabs v-model="activeDetailName" class="PRAnalysisDetail">
          <el-tab-pane v-for="tab in drawTabList" :key="tab.name" :name="tab.name">
            <template v-slot:label>
<div >
              <i
                :class="['dot', { green: isSuccess(tab) }]"
              />
              {{ tab.title }}
            </div>
</template>
            <div class="records-content">
              <div class="records-part">
                <div class="title">
                  <div class="icons"><span class="black" /><span class="blue" /></div>
                  {{ tab.title }}分析结果：
                  <img
                    :src="isSuccess(tab) ? passImg : failedImg"
                    class="icon-img"
                  >
                </div>
                <div class="part-box">
                  {{ tab.name === 'proLicense' ? checkShowObjInfor.licensePrRemark : checkShowObjInfor[tab.name].notice || '无' }}
                </div>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-drawer>
  </div>
</template>
<script>
import { windowOpenNewTab } from '@/sca/src/utils/open.js'
import { mapGetters } from 'pinia'
import softWareCompent from '@/sca/src/api/softWareCompent'
import mixinReqs from '@/sca/src/minixs/mixinReqs'
import util from '@/sca/src/utils/UtilCompent'
import Empty from '@/sca/src/components/Empty.vue'
import {
  projectComplianceDetailColumns,
  combinationCondition,
  headerDefaultFilter
} from '../analysisTable.config'

const data = {
  checkedList: [],
  checkAll: false,
  isIndeterminate: true,
  tebelHeaderSelectVisible: false,
  reLoading: false,
  condition: {},
  pagesConfig: {
    pageNo: 1,
    pageSize: 10,
    pageSizes: [10, 20, 30, 50, 100, 200, 500, 1000],
    total: 0
  },
  combinationCondition,
  headerDefaultFilter,
  operateDetailSts: false, // 是否展示详情
  checkShowObjInfor: {}, // 查看需要展示文件的信息记录
  selectRowData: {},
  activeDetailName: 'proLicense'
}

const drawTabList = [
  { name: 'proLicense', title: 'license合规', statusProp: 'invalidLicense' },
  { name: 'approveLicense', title: 'license准入', statusProp: 'invalidApproveLicense' },
  { name: 'specFileLicense', title: 'spec文件', statusProp: 'invalidSpecLicense' },
  { name: 'copyright', title: 'CopyRight', statusProp: 'invalidCopyright' }
]

const queryList = [
  { label: 'license合规', prop: 'invalidLicense' },
  { label: 'license准入', prop: 'invalidApproveLicense' },
  { label: 'spec文件合规', prop: 'invalidSpecLicense' },
  { label: 'copyRight合规', prop: 'invalidCopyright' }
]

export default {
  name: 'AnalysisListComponent',
  components: {
    Empty
  },
  mixins: [mixinReqs],
  props: {
    chooseParam: {
      type: Object,
      default: () => {
        return {}
      },
      require: true
    },
    onlyDetail: {
      // 是否只显示详情信息
      type: Boolean,
      default: false
    },
    type: {
      type: String,
      default: 'person'
    },
    chooseGitObject: {
      type: Object,
      default: () => {
        return {}
      },
      require: true
    }
  },
  data() {
    return {
      ...data,
      tableData: [],
      columnList: projectComplianceDetailColumns,
      passImg: require('@/sca/src/assets/scan/通过.png'),
      failedImg: require('@/sca/src/assets/scan/不通过.png'),
      drawTabList,
      queryList,
      queryForm: {
        invalidLicense: '',
        invalidApproveLicense: '',
        invalidSpecLicense: '',
        invalidCopyright: ''
      }
    }
  },
  computed: {

    selectList() {
      const _newListArray = []
      this.columnList.forEach((col) => {
        _newListArray.push(col)
      })
      return _newListArray
    }
  },

  watch: {
    chooseParam: {
      deep: true,
      handler: function() {
        this.formatChooseParam()
        this.initData()
      }
    }
  },
  created() {
    this.updateSelectList()
  },
  mounted() {
    this.formatChooseParam()
    this.initData()
  },
  methods: {
    formatChooseParam() {
      if (JSON.stringify(this.chooseParam) !== '{}') {
        this.queryForm[this.chooseParam.prop] = this.chooseParam.value
      } else {
        this.queryForm = {
          invalidLicense: '',
          invalidApproveLicense: '',
          invalidSpecLicense: '',
          invalidCopyright: ''
        }
      }
    },
    handleCheckedTabelChange(val) {
      const checkedCount = val.length
      this.checkAll = checkedCount === this.selectList.length
      this.isIndeterminate =
        checkedCount > 0 && checkedCount < this.selectList.length
    },
    handleCheckAllChange(val) {
      this.checkAll = val
      this.checkedList = val
        ? this.selectList.map((item) => item.id)
        : this.selectList
          .filter((item) => item.disabled)
          .map((item) => item.id)
      this.isIndeterminate = !val
    },

    initData() {
      this.pagesConfig.pageNo = 1
      this.getTableData()
    },

    initHeaderCondition(params) {
      const condition = params || this.condition || {}

      // 梳理数据的配制参数
      this.combinationCondition.forEach((list) => {
        if (['type', 'clarifyType', 'reviewStatus'].includes(list.key)) {
          this.headerDefaultFilter[list.key].filteredValue = util.isEmptyValue(
            condition[list.key]
          )
            ? []
            : condition[list.key]
          this.headerDefaultFilter[list.key].multiple = true
          list.valueList.forEach((lab) => {
            lab.text = lab.label
          })
          this.headerDefaultFilter[list.key].filters = list.valueList
        }
      })
    },
    updateSelectList() {
      this.checkedList = []

      // 判断sessionStorage是否有缓存数据
      const lts =
        (sessionStorage.getItem('projectComplianceColumns') &&
          sessionStorage.getItem('projectComplianceColumns').split(',')) ||
        []
      this.columnList.forEach((_list) => {
        if (util.isEmptyValue(lts)) {
          if (_list.show) {
            this.checkedList.push(_list.id)
          }
        } else {
          _list.show = false
          const checked = lts.find((it) => {
            return it === _list.id
          })
          if (!util.isEmptyValue(checked)) {
            _list.show = true
            this.checkedList.push(_list.id)
          }
        }
      })
    },
    updateShowCulomList() {
      const columnList = []
      this.columnList.forEach((item) => {
        const checkItem = this.checkedList.find((_val) => {
          return _val === item.id
        })
        if (!util.isEmptyValue(checkItem)) {
          item.show = true
        } else {
          item.show = false
        }
        if (item.show) {
          columnList.push(item.id)
        }
      })
      sessionStorage.setItem('projectComplianceColumns', columnList)
      this.tebelHeaderSelectVisible = false
    },
    cancelUpdateTabelHeader() {
      this.tebelHeaderSelectVisible = false
    },
    fetchData(state) {
      this.getTableData()
    },
    goUrl(url) {
      windowOpenNewTab(url)
    },

    // 查看文件的操作记录
    checkObjRecord(row) {
      const { fileName, copyrightStatus, licenseStatus } = row
      this.activeDetailName = 'proLicense'
      const { isApproveLicense, isCopyright, isProLicense, specLicense } = row
      this.checkShowObjInfor = {
        approveLicense: this.formatStr(isApproveLicense),
        copyright: this.formatStr(isCopyright),
        proLicense: this.formatStr(isProLicense),
        specFileLicense: this.formatStr(specLicense),
        ...row
      }
      this.operateDetailSts = true
      this.showContent(row)
    },
    formatStr(str) {
      const res = str.replace(/True/gi, 'true').replace(/False/gi, 'false').replace(/'/g, '"')
      return JSON.parse(res)
    },
    showContent(row) {
      this.selectRowData = row
      if (!row.fileHash) {
        return
      }
    },

    jumpToSourceUrl(url) {
      if (url && url.indexOf('http') > -1) {
        windowOpenNewTab(url)
      }
    },

    getTableData() {
      this.reLoading = true
      const data = {
        reponame: this.chooseGitObject.repo,
        repoorg: this.chooseGitObject.community,
        pageNo: this.pagesConfig.pageNo,
        pageSize: this.pagesConfig.pageSize,
        ...this.queryForm
      }
      softWareCompent.getProjectComplianceDetailData(data).then((res) => {
        if (res.code === 200) {
          const { list, total } = res.data
          this.tableData = list || []
          this.pagesConfig.total = total || 0
        } else {
          this.$message.error(res.message)
        }
        this.reLoading = false
      })
    },
    getValue(val) {
      if (val === 0 || val === '0') {
        return '否'
      } else if (val === 1 || val === '1') {
        return '是'
      } else if (val === 2 || val === '2') {
        return '无'
      } else {
        return val
      }
    },
    isSuccess(propData) {
      const prop = propData.statusProp
      const val = this.checkShowObjInfor[prop]
      const name = propData.name

      if (name === 'specFileLicense') {
        return (val === 2) || (val === 1)
      }

      return !!(val && val === 1)
    }
  }
}
</script>
<style lang="scss">

.select-field-icon {
  display: inline-block;
  line-height: 32px;
  text-align: center;
}

.drawer {
  .el-drawer__body {
    overflow: auto;
  }

  .content-line {
    padding: 1px 20px;
    display: table-caption;
    width: 100%;
    word-wrap: break-word;
    word-break: break-all;
  }

  .highLight {
    // color: #409eff;
    background-color: yellow;
  }

  pre {
    word-wrap: break-word;
    word-break: break-all;

    ::before {
      content: attr(data-lang);
      display: block;
    }
  }
}
.analysis-table-list {
  .queryForm{
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px 0;
    .el-form{
      display: flex;
      justify-content: flex-start;
      align-items: center;
      .el-form-item{
        margin-bottom: 0px;
        margin-right: 20px;
      }
    }
  }
}

</style>
<style lang="scss" scoped>
.repo-multiselect-title {
  font-size: 18px;
  font-family: PingFang SC;
  font-weight: bold;
  color: #191a36;
  line-height: 24px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;

  > i {
    cursor: pointer;
  }
}

.repo-checkbox {
  margin-top: 0 !important;
}

.check-all {
  display: flex;
  justify-content: space-between;
  padding-top: 10px;
  border-top: 1px solid #eef0f1;

  .check-all-box {
    display: flex;

    .check-all-box-button {
      margin: 0 10px !important;
    }
  }
}

.only-show-detail {
  padding: 20px;
}

.analysis-table-list {
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: auto;
  padding-right: 10px;

  .sca-table {
    // flex: 1;
    // flex-grow: 0.95;
    max-height: calc(100% - 100px);
    // overflow: auto;
  }

  .tips{
    position: absolute;
    top: 0;
    left: calc(50% - 200px);
    display: flex;
    align-items: center;
    line-height: 32px;
    background-color: #FEF8E9;
    border-radius: 4px;
    padding-left: 10px;
    padding-right: 10px;
    font-size: 12px;
    font-weight: 400;
    color: #FFA800;
    img{
      margin-right: 5px;
    }
  }

  .loading-content {
    height: 150px;
    width: 100%;
    line-height: 150px;
  }

  .card {
    margin-top: 10px;
    padding: 0 10px;
  }

  .title {
    font-size: 18px;
    font-weight: 700;
    margin-bottom: 20px;
    display: inline-block;
  }

  .update-time {
    float: right;
    margin-right: 10px;
    font-size: 14px;
  }

  .combination-condition {
    display: inline-block;
    width: 100%;
    margin-bottom: 15px;
  }

  .db-click-span {
    display: inline-block;
    cursor: pointer;
    width: 100%;
  }

  .icon-confrim {
    margin: 0 10px;
    color: #5ccbb1;
    font-weight: bold;
    font-size: 20px;
    cursor: pointer;
  }

  .icon-close {
    font-weight: bold;
    font-size: 20px;
    cursor: pointer;
  }

  .isClick,
  .link {
    cursor: pointer;
    color: #00f;
  }

  .file-table-item {
    display: flex;
    align-items: center;

    img {
      padding-right: 5px;
    }

    text-overflow: ellipsis;
    overflow: hidden;
    white-space: nowrap;
    color: #C0C0C0;
    &.link{
      color: #4971FF;
      cursor: pointer;
    }
  }
  .records-content {
    // height: 840px;
    height: auto;
    .records-part{
      padding-bottom: 20px;
      padding-top: 20px;
      border-bottom: 2px dashed #ACB7C3;
      &:first-child{
        padding-top: 0px;
      }
      &:last-child{
        border-bottom: none;
      }
      .title{
        font-size: 14px;
        font-weight: bold;
        color: #191A35;
        margin-bottom: 16px;
        display: flex;
        .icons{
          display: inline-block;
          margin-right: 8px;
          span{
            display: inline-block;
            height: 10px;
            width: 10px;
            border-radius: 50%;
            &.blue{
              background-color: #BBCAFF;
              margin-left: -4px;
            }
            &.black{
              background-color: #4971FF;
            }
          }
        }
      }
      .subTitle{
        font-size: 14px;
        color: #000000;
        display: flex;
        align-items: center;
        .icon-img{
          width: 16px;
          height: 16px;
        }
      }
      .part-box{
        margin-top: 10px;
        background-color: #F5F6F8;
        border: 1px solid #EEEEEE;
        border-radius: 8px;
        color: #979FA7;
        font-size: 14px;
        padding: 12px 10px;
        min-height: 68px;
        line-height: 27px;
      }
    }
  }

  .loading-content {
    height: 400px;
  }
}
</style>
