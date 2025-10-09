<template>
  <div class="platformReleaseTable-container">
    <el-table
      :data="tableData"
      style="width: 100%"
      :row-key="rowKey"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      :default-expand-all="false"
      :lazy="lazy"
      :load="load"
      :border="hasBorder"
      :ref="refName"
      @selection-change="handleSelectionChange"
      @select="handleSelectSingle"
      @select-all="handleSelectAll"
    >
      <template #empty>
        <Empty />
      </template>
      <el-table-column v-if="multiple" type="selection" width="55">
      </el-table-column>
      <template v-for="(item, index) in columns">
        <el-table-column
          v-if="formatAuth(item.auth)"
          :key="index"
          :type="item.type"
          :prop="item.prop"
          :label="$t(item.label)"
          :width="item.width"
          :show-overflow-tooltip="item.showToolTip"
          :minWidth="item.minWidth"
        >
          <template v-if="item.children && item.children.length">
            <el-table-column
              v-for="(i, ix) in item.children"
              :key="ix"
              :fixed="i.fixed"
              :min-width="i.minWidth"
              :show-overflow-tooltip="i.showToolTip"
            >
              <template #header>
                <template v-if="i.filterAble">
                  <filter-dropdown
                    @change="filter"
                    :type="i.filterType"
                    :prop="i.prop"
                    :name="i.name || i.prop"
                    :label="$t(i.label)"
                    :options="i.filters"
                    style="color:#000;cursor:pointer"
                    @getOptions="getFilterOptions"
                    :ref="'dropdown' + i.prop"
                  />
                </template>
                <span v-else-if="i.tip" style="line-height:16px">
                  {{ $t(i.label) }}
                  <el-tooltip placement="top">
                  <template #content>
                    <div>{{ $t(i.tip) }}</div>
                  </template>
                    <el-icon :size="16"><QuestionFilled /></el-icon>
                  </el-tooltip>
                </span>
                <span v-else>{{ $t(i.label) }}</span>
              </template>
              <template #default="scope">
                <template v-if="i.icons && i.icons.length">
                  <template v-for="(icon, iconIndex) in i.icons">
                    <span
                      v-if="(!icon.auth || canHandle(icon.auth)) && hasReleaseAuth"
                      :key="iconIndex"
                    >
                      <el-tooltip
                        v-if="icon.type==='icon'"
                        effect="dark"
                        :content="$t(icon.label)"
                        placement="top"
                      >
                        <i :class="icon.icon" class="icon" @click="handleIconClck(icon, i, scope.row)"></i>
                      </el-tooltip>
                      <span
                        v-else
                        class="txtIcon"
                        @click="handleIconClck(icon, i, scope.row)"
                        >
                        {{ $t(icon.label) }}
                      </span>
                    </span>
                  </template>
                </template>
                <span
                  v-else
                  @click="handleCellClick(i, scope.row)"
                  :class="{ link: i.fnName && (scope.row[i.prop] || scope.row[i.prop] === 0) && hasClickAuth(i) }"
                >
                  {{
                    scope.row[i.prop] || scope.row[i.prop] === 0
                      ? scope.row[i.prop]
                      : '--'
                  }}
                </span>
              </template>
            </el-table-column>
          </template>
          <template #header>
            <template v-if="item.filterAble">
              <filter-dropdown
                @change="filter"
                :type="item.filterType"
                :prop="item.prop"
                :name="item.name || item.prop"
                :label="$t(item.label)"
                :options="item.filters"
                style="color:#000;cursor:pointer"
                @getOptions="getFilterOptions"
                :ref="'dropdown' + item.prop"
              />
            </template>
            <el-tooltip
              v-else-if="item.canDeleteAll"
              placement="top"
              class="deleteAll"
            >
              <template #content>
                <div>{{ $t('platformRelease.delete') }}</div>
              </template>
              <i class="iconfont icon-shanchu" @click="handleDeleteAll"></i>
            </el-tooltip>
            <span v-else>{{ $t(item.label) }}</span>
          </template>
          <template #default="scope" v-if="!item.children || !item.children.length">
            <template v-if="item.type">
              <span
                v-if="item.type === 'txtColored' && scope.row[item.prop]"
                class="txtColor"
                :class="[
                  scope.row[item.className],
                  {
                    canClick: item.fnName
                  }
                ]"
                @click="handleCellClick(item, scope.row)"
              >
                {{ scope.row[item.prop] }}
              </span>
              <span
                v-if="item.type === 'matchValue'"
                :class="['txtColor', matchValue(scope.row[item.prop], item.options).color]"
              >
                {{ scope.row[item.prop] ? matchValue(scope.row[item.prop], item.options).value : '--' }}
              </span>
            </template>
            <template v-else-if="item.showImg">
              <div
                class="img"
                :class="{ link: item.fnName && hasClickAuth(item) }"
                @click="handleCellClick(item, scope.row)"
              >
                <img
                  :src="scope.row.image || defaultImgUrl[item.defaultImg]"
                  alt=""
                  :class="{
                    avatar: item.defaultImg === 'avatar',
                    txt: item.defaultImg === 'txt'
                  }"
                />
                <span>{{ scope.row[item.prop] }}</span>
              </div>
            </template>
            <template v-else-if="item.icons && item.icons.length">
              <template v-for="(icon, iconIndex) in item.icons">
                <template
                  v-if="
                    (!icon.toggleProp || scope.row[icon.toggleProp]) &&
                      (!icon.auth || canHandle(icon.auth)) && hasReleaseAuth
                  "
                >
                  <template v-if="icon.hasPopover">
                      <CommentTable
                        :key="iconIndex"
                        :data="scope.row[item.prop]"
                        :reviewFieldInfo="reviewFieldInfo"
                        :reviewItemInfo="scope.row"
                        :label="icon.label"
                        :disabled="disabled"
                        :isMindspore="isMindspore"
                        :hasReleaseAuth="hasReleaseAuth"
                        @reviewItemChange="() => { $emit('refresh') }"
                        @rowInfoChange="(changValue) => { rowInfoChange(item, scope.row, changValue) }"
                      />
                  </template>
                  <template v-else>
                    <span
                      v-if="item.prop!=='operation' || (item.prop === 'operation' && (!icon.show || scope.row[icon.show]))"
                      :key="iconIndex"
                    >
                      <span
                        v-if="icon.type==='txt'"
                        @click="handleIconClck(icon,item,scope.row)"
                        class="txt"
                        :class="icon.icon"
                      >
                        {{ $t(icon.label) }}
                      </span>
                      <el-tooltip
                        v-else-if="icon.type==='icon'"
                        effect="dark"
                        :content="$t(icon.label)"
                        placement="top"
                      >
                        <i :class="icon.icon" class="icon" @click="handleIconClck(icon,item,scope.row)"></i>
                      </el-tooltip>
                      <span
                        v-else
                        class="txtIcon"
                        @click="handleIconClck(icon, item, scope.row)"
                        >
                        {{ $t(icon.label) }}
                      </span>
                    </span>
                  </template>
                </template>
              </template>
            </template>
            <span
              v-else
              @click="handleCellClick(item, scope.row)"
              :class="{ link: item.fnName && (scope.row[item.prop] || scope.row[item.prop] === 0) && hasClickAuth(item) }"
              >{{ (scope.row[item.prop] || scope.row[item.prop] === 0) ? scope.row[item.prop] : '--' }}</span
            >
          </template>
        </el-table-column>
      </template>
    </el-table>
    <div v-if="addRow" class="addRow" @click="handleAddRow">
      <el-icon><Plus /></el-icon> {{ $t('CVETable.add') }}
    </div>
    <div class="paginationContainer" v-if="showPagination">
      <el-pagination
        background
        @size-change="sizeChange"
        @current-change="pageChange"
        :current-page="pagination.currentPage"
        :page-sizes="pagination.pageSizes"
        :page-size="pagination.pageSize"
        :layout="pagination.layout"
        :total="pagination.total"
      >
      </el-pagination>
    </div>
  </div>
</template>

<script>
import filterDropdown from '@/components/filterDropdown.vue'
import CommentTable from './releaseComponents/commentTable.vue'
import Empty from '@/components/Empty.vue'
import defaultImg from '@/assets/images/release/defaultImg.png';
import filePlain from '@/assets/images/release/filePlain.png';
import file from '@/assets/images/release/file.png';
import { QuestionFilled, Plus } from '@element-plus/icons-vue';

export default {
  props: {
    tableData: {
      type: Array,
      default: () => {
        return []
      }
    },
    columns: {
      type: Array,
      default: () => {
        return []
      }
    },
    multiple: {
      type: Boolean,
      default: false
    },
    lazy: {
      type: Boolean,
      default: false
    },
    pagination: {
      type: Object,
      default: () => {
        return {
          currentPage: 1,
          pageSizes: [10, 20, 50, 100],
          pageSize: 10,
          layout: 'total, sizes, prev, pager, next, jumper',
          total: 0
        }
      }
    },
    showPagination: {
      type: Boolean,
      default: true
    },
    addRow: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    rowKey: {
      type: String,
      default: 'id'
    },
    projectId: {
      type: String,
      default: ''
    },
    isOpeneuler: {
      type: Boolean,
      default: false
    },
    isMindspore: {
      type: Boolean,
      default: false
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false
    },
    hasBorder: {
      type: Boolean,
      default: false
    },
    reviewFieldInfo: {
      type: Object,
      default: () => {
        return {}
      }
    },
    refName: {
      type: String,
      default: 'platformTable'
    }
  },
  data () {
    return {
      defaultImgUrl: {
        avatar: defaultImg,
        txt: filePlain,
        file: file
      }
    }
  },
  components: { filterDropdown, CommentTable, Empty },
  computed: {},
  mounted () {},
  methods: {
    handleSelectionChange (val) {
      this.$emit('selectionChange', val)
    },
    handleSelectSingle (selection, row) {
      this.$emit('select', selection, row)
    },
    handleSelectAll (val) {
      this.$emit('selectAll', val)
    },
    handleIconClck (icon, item, rowInfo) {
      const res = {
        prop: item.prop,
        data: rowInfo
      }
      this.$emit(icon.fnName, res)
    },
    rowInfoChange (item, rowInfo, value) {
      const res = {
        prop: item.prop,
        data: rowInfo,
        changeData: value
      }
      this.$emit('rowInfoChange', res)
    },
    sizeChange (val) {
      this.$emit('sizeChange', val)
    },
    pageChange (val) {
      this.$emit('currentPageChange', val)
    },
    load (row, treeNode, resolve) {
      this.$emit('load', row, treeNode, resolve)
    },
    formatAuth (auth) {
      let flag = false
      if (auth) {
        const auths = auth.split(';')
        auths.forEach(a => {
          flag = flag || ((this.canHandle(a)) && this.hasReleaseAuth)
        })
      } else {
        flag = true
      }
      return flag
    },
    hasClickAuth(item) {
      const { clickAuth } = item
      if(clickAuth && !this.canHandle(clickAuth)) {
        return false
      } else {
        return true
      }
    },
    handleCellClick (item, rowInfo) {
      const { clickAuth } = item
      if(!this.hasClickAuth(item)) {
        return
      }
      if (item.fnName && (rowInfo[item.prop] || rowInfo[item.prop] === 0)) {
        const res = {
          prop: item.prop,
          data: rowInfo
        }
        this.$emit(item.fnName, res)
      }
    },
    handleAddRow () {
      this.$emit('handleAddRow')
    },
    setOptions (data) {
      this.$refs[`dropdown${data.type}`].forEach(item => {
        item.setOptions(data)
      })
    },
    getFilterOptions (info) {
      this.$emit('getFilterOptions', info)
    },
    filter (filters) {
      this.$emit('filter', filters)
    },
    matchValue (value, options) {
      const tmp = options.find(opt => opt.value === value)
      return tmp
        ? {
          value: this.$t(tmp.label),
          color: tmp.color
        }
        : {
          value,
          color: ''
        }
    },
    handleToggleRowSelection(data, status) {
      const tmp = this.tableData.find(d => d[this.rowKey] === data[this.rowKey])
      if(tmp) {
        this.$refs[this.refName].toggleRowSelection(tmp, status)
      }
    },
    handleClearSelection() {
      this.$refs[this.refName].clearSelection()
    },
    handleDeleteAll() {
      if(!this.tableData || !this.tableData.length) return
      this.$emit('deleteAll')
    },
  }
}
</script>
<style lang="less" scoped>
.platformReleaseTable-container {
  .no-data {
    height: calc(100vh - 400px);
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    > p {
      font-size: 14px;
      color: #000000;
    }
  }
}
</style>

<style lang="less">
@import './common.less';
.platformReleaseTable-container {
  .el-table {
    max-height: calc(100vh - 400px);
    overflow: auto;
    th.is-leaf{
      border-bottom: none !important;
    }
    td {
      border-bottom: 1px solid #eef0f1;
    }
    .el-table__cell{
      padding: 0px;
    }
    th.el-table__cell > .cell,
    td > .cell {
      height: 48px;
      padding: 0px 20px;
      font-size: @elTableFontSize;
      font-weight: 500;
      display: flex;
      align-items: center;
      color: @elTableColor-td;
      .txt {
        color: #4971ff;
        cursor: pointer;
        margin-right: 25px;
      }
      .icon {
        cursor: pointer;
        margin-right: 25px;
        color: @elTableColor-icon;
        &:hover{
          color: #4971ff;
        }
      }
      .txtIcon {
        color: #4971ff;
        cursor: pointer;
        margin-right: 20px;
        i {
          color: #000000;
          margin-right: 5px;
        }
        &:last-child{
          color: #FF1414;
        margin-right: 0px;
        }
      }
      .img {
        display: flex;
        align-items: center;
        img{
          margin:auto 16px auto 0;
          height: 16px;
          width: 20px;
          &.avatar {
            height: 32px;
            width: 32px;
            border-radius: 50%;
          }
          &.txt {
            height: 25px;
          }
        }
      }
      .el-table__expand-icon {
        margin-right: 15px;
        transform: rotate(0deg);
        .el-icon-arrow-right:before {
          background: url('../../../assets/images/release/plus.png') no-repeat;
          content: '';
          display: block;
          width: 21px;
          height: 21px;
          font-size: 21px;
          background-size: 21px;
        }
        &.el-table__expand-icon--expanded {
          transform: rotate(0deg);
          .el-icon-arrow-right:before {
            background-image: url('../../../assets/images/release/reduce.png');
          }
        }
      }
      span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
    th.el-table__cell > .cell {
      font-weight: bold;
      color: @elTableColor-th;
      .deleteAll{
        font-weight: normal;
        cursor: pointer;
        i:hover{
          color: #4971FF;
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
      .has-gutter {
        tr {
          th {
            background-color: #F3F4FC;
            .cell{
              display: flex;
              justify-content: center;
            }
            &.is-leaf .cell{
              justify-content: flex-start;
            }
          }
        }
      }
    }
    .el-table__body-wrapper{
      border-left: 1px solid #eef0f1;
      border-right: 1px solid #eef0f1;
    }
    .el-table__body {
      tr.el-table__row {
        td {
          &:first-child {
            .cell {
              border-radius: 12px 0 0 12px;
            }
          }
          &:last-child {
            .cell {
              border-radius: 0 12px 12px 0;
            }
          }
        }
        &:hover {
          .cell {
            background-color: @elTableBgColor-hover;
          }
        }
        .cell img.txt {
          display: block;
        }
        .cell .el-table__expand-icon + .img img.txt {
          display: none;
        }
      }
    }
    .link {
      cursor: pointer;
      color: #4971ff;
    }
    .txtColor {
      padding: 3px 8px;
      border-radius: 25px;
      &.lightBlue {
        color: #38c9ff;
        background-color: rgba(56, 201, 255, 0.1);
      }
      &.darkBlue {
        color: #4971ff;
        background-color: rgba(73, 113, 255, 0.1);
      }
      &.red {
        color: #F06077;
        background-color: rgba(240, 96, 119, 0.1);
      }
      &.lightGreen {
        color: #41cf78;
        background-color: rgba(65, 207, 120, 0.1);
      }
      &.yellow {
        color: #fab623;
        background-color: rgba(250, 182, 35, 0.1);
      }
      &.orange {
        color: #fa6f23;
        background-color: rgba(250, 111, 35, 0.1);
      }
      &.lightGray {
        color: #8594A8;
        background-color: rgba(133, 148, 168, 0.2)
      }
      &.canClick {
        cursor: pointer;
      }
    }
  }
  .el-table--border .el-table__cell:first-child .cell{
    padding-left: 20px;
  }
  .paginationContainer {
    padding-top: 20px;
    display: flex;
    background-color: #ffffff;
    justify-content: flex-end;
  }
  .el-pagination {
    .btn-prev,
    .btn-next {
      background-color: #ffffff;
      height: 30px;
      line-height: 30px;
    }
    .el-pager {
      .number {
        height: 31px;
        // line-height: 30px;
        background-color: #f4f4f5;
        border: 2px solid #f5f6fa;
        border-radius: 4px;
        font-size: 14px;
        font-weight: 500;
        color: #333333;
        &:not(.disabled).active {
          background-color: #4971ff;
          color: #ffffff;
        }
      }
    }
    .el-input__wrapper{
      padding: 0;
      border-radius: 4px;
    }
    .el-input__inner {
      font-size: 14px;
      font-size: 14px;
      font-weight: 500;
      color: #333333;
    }
    .el-select .el-input.is-focus .el-input__inner {
      border-color: transparent;
    }
    .el-pagination__sizes {
      .el-select .el-input {
        width: 120px;
        .el-select__caret {
          color: #333333;
        }
      }
    }
    .el-pagination__sizes .el-input .el-input__inner:hover {
      border-color: transparent;
    }
    .el-pagination__jump {
      color: #333333;
      margin-left: 15px;
    }
  }
  .addRow{
    height: 50px;
    background-color: rgba(73, 113, 255, 0.1);
    border: 1px solid #eef0f1;
    line-height: 50px;
    text-align: center;
    font-size: 16px;
    color: #4971FF;
    cursor: pointer;
    border-top: none;
  }
}
.el-popover.platformTablePopover {
  background-color: #ffffff;
  box-shadow: 0px 5px 25px 5px rgba(78, 71, 71, 0.18);
  border-radius: 16px;
  padding: 18px;
  .el-popover__title {
    font-size: 14px;
    color: #666666;
  }
  .el-textarea.is-disabled {
    margin-bottom: 26px;
    .el-textarea__inner {
      background-color: #f5f6f8;
      border: 1px solid #eeeeee;
      border-radius: 8px;
      &::placeholder {
        color: #98a0a7;
        font-size: 14px;
      }
    }
  }
  .popoverBtns {
    padding-bottom: 16px;
    .el-button {
      padding: 12px 29px;
      &.cancel {
        margin-left: 10px;
      }
    }
  }
}
</style>
