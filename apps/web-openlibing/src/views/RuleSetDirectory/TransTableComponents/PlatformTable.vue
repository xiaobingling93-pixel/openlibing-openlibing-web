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

      <el-table-column v-if="multiple" type="selection" width="55" />

      <template v-for="(item, index) in columns" :key="index">
        <el-table-column
          v-if="formatAuth(item.auth)"
          :type="item.type"
          :prop="item.prop"
          :label="$t(item.label)"
          :width="item.width"
          :show-overflow-tooltip="item.showToolTip"
          :min-width="item.minWidth"
        >
          <!-- 多级表头 -->
          <template v-if="item.children && item.children.length">
            <el-table-column
              v-for="(i, ix) in item.children"
              :key="ix"
              :fixed="i.fixed"
              :min-width="i.minWidth"
              :show-overflow-tooltip="i.showToolTip"
            >
              <template #header>
                <filter-dropdown
                  v-if="i.filterAble"
                  @change="filter"
                  :type="i.filterType"
                  :prop="i.prop"
                  :name="i.name || i.prop"
                  :label="$t(i.label)"
                  :options="i.filters"
                  style="color: #000; cursor: pointer"
                  @getOptions="getFilterOptions"
                  :ref="'dropdown' + i.prop"
                />
                <span v-else-if="i.tip" style="line-height: 16px">
                  {{ $t(i.label) }}
                  <el-tooltip placement="top">
                    <template #content>{{ $t(i.tip) }}</template>
                    <el-icon style="font-size: 16px"
                      ><QuestionFilled
                    /></el-icon>
                  </el-tooltip>
                </span>
                <span v-else>{{ $t(i.label) }}</span>
              </template>

              <template #default="scope">
                <template v-if="i.icons && i.icons.length">
                  <template
                    v-for="(icon, iconIndex) in i.icons"
                    :key="iconIndex"
                  >
                    <template
                      v-if="
                        !(icon.auth && canHandle(icon.auth)) && hasReleaseAuth
                      "
                    >
                      <el-tooltip
                        v-if="icon.type === 'icon'"
                        effect="dark"
                        :content="$t(icon.label)"
                        placement="top"
                      >
                        <el-icon
                          :class="icon.icon"
                          class="icon"
                          @click="handleIconClck(icon, i, scope.row)"
                        >
                          <component :is="icon.icon" />
                        </el-icon>
                      </el-tooltip>
                      <span
                        v-else
                        class="txtIcon"
                        @click="handleIconClck(icon, i, scope.row)"
                      >
                        {{ $t(icon.label) }}
                      </span>
                    </template>
                  </template>
                </template>

                <span
                  v-else
                  @click="handleCellClick(i, scope.row)"
                  :class="{
                    link:
                      i.fnName &&
                      (scope.row[i.prop] || scope.row[i.prop] === 0) &&
                      hasClickAuth(i),
                  }"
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

          <!-- 一级表头 -->
          <template #header>
            <filter-dropdown
              v-if="item.filterAble"
              @change="filter"
              :type="item.filterType"
              :prop="item.prop"
              :name="item.name || item.prop"
              :label="$t(item.label)"
              :options="item.filters"
              style="color: #000; cursor: pointer"
              @getOptions="getFilterOptions"
              :ref="'dropdown' + item.prop"
            />
            <el-tooltip
              v-else-if="item.canDeleteAll"
              placement="top"
              class="deleteAll"
            >
              <template #content>{{ $t('platformRelease.delete') }}</template>
              <el-icon class="iconfont icon-shanchu" @click="handleDeleteAll" />
            </el-tooltip>
            <span v-else>{{ $t(item.label) }}</span>
          </template>

          <template
            #default="scope"
            v-if="!item.children || !item.children.length"
          >
            <template v-if="item.type">
              <span
                v-if="item.type === 'txtColored' && scope.row[item.prop]"
                class="txtColor"
                :class="[scope.row[item.className], { canClick: item.fnName }]"
                @click="handleCellClick(item, scope.row)"
              >
                {{ scope.row[item.prop] }}
              </span>
              <span
                v-if="item.type === 'matchValue'"
                :class="[
                  'txtColor',
                  matchValue(scope.row[item.prop], item.options).color,
                ]"
              >
                {{
                  scope.row[item.prop]
                    ? matchValue(scope.row[item.prop], item.options).value
                    : '--'
                }}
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
                    txt: item.defaultImg === 'txt',
                  }"
                />
                <span>{{ scope.row[item.prop] }}</span>
              </div>
            </template>

            <template v-else-if="item.icons && item.icons.length">
              <template
                v-for="(icon, iconIndex) in item.icons"
                :key="iconIndex"
              >
                <template
                  v-if="
                    (!icon.toggleProp || scope.row[icon.toggleProp]) &&
                    !(icon.auth && canHandle(icon.auth)) &&
                    hasReleaseAuth
                  "
                >
                  <CommentTable
                    v-if="icon.hasPopover"
                    :data="scope.row[item.prop]"
                    :reviewFieldInfo="reviewFieldInfo"
                    :reviewItemInfo="scope.row"
                    :label="icon.label"
                    :disabled="disabled"
                    :isMindspore="isMindspore"
                    :hasReleaseAuth="hasReleaseAuth"
                    @reviewItemChange="() => $emit('refresh')"
                    @rowInfoChange="
                      (val) => rowInfoChange(item, scope.row, val)
                    "
                  />

                  <template v-else>
                    <template
                      v-if="
                        item.prop !== 'operation' ||
                        (item.prop === 'operation' &&
                          (!icon.show || scope.row[icon.show]))
                      "
                    >
                      <span
                        v-if="icon.type === 'txt'"
                        @click="handleIconClck(icon, item, scope.row)"
                        class="txt"
                        :class="icon.icon"
                      >
                        {{ $t(icon.label) }}
                      </span>
                      <el-tooltip
                        v-else-if="icon.type === 'icon'"
                        effect="dark"
                        :content="$t(icon.label)"
                        placement="top"
                      >
                        <el-icon
                          :class="icon.icon"
                          class="icon"
                          @click="handleIconClck(icon, item, scope.row)"
                        >
                          <component :is="icon.icon" />
                        </el-icon>
                      </el-tooltip>
                      <span
                        v-else
                        class="txtIcon"
                        @click="handleIconClck(icon, item, scope.row)"
                      >
                        {{ $t(icon.label) }}
                      </span>
                    </template>
                  </template>
                </template>
              </template>
            </template>

            <span
              v-else
              @click="handleCellClick(item, scope.row)"
              :class="{
                link:
                  item.fnName &&
                  (scope.row[item.prop] || scope.row[item.prop] === 0) &&
                  hasClickAuth(item),
              }"
            >
              {{
                scope.row[item.prop] || scope.row[item.prop] === 0
                  ? scope.row[item.prop]
                  : '--'
              }}
            </span>
          </template>
        </el-table-column>
      </template>
    </el-table>

    <div v-if="addRow" class="addRow" @click="handleAddRow">
      <el-icon>
        <Plus />
      </el-icon>
      {{ $t('CVETable.add') }}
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
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, nextTick } from 'vue';
import filterDropdown from '@/components/filterDropdown.vue';
import CommentTable from './CommentTable.vue';
import Empty from '@/components/Empty.vue';
import { QuestionFilled, Plus } from '@element-plus/icons-vue';
import avatarPng from '@/majun/src/assets/images/release/defaultImg.png';
import txtPng from '@/majun/src/assets/images/release/filePlain.png';
import filePng from '@/majun/src/assets/images/release/file.png';

/* props */
const props = defineProps({
  tableData: { type: Array, default: () => [] },
  columns: { type: Array, default: () => [] },
  multiple: { type: Boolean, default: false },
  lazy: { type: Boolean, default: false },
  pagination: {
    type: Object,
    default: () => ({
      currentPage: 1,
      pageSizes: [10, 20, 50, 100],
      pageSize: 10,
      layout: 'total, sizes, prev, pager, next, jumper',
      total: 0,
    }),
  },
  showPagination: { type: Boolean, default: true },
  addRow: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  rowKey: { type: String, default: 'id' },
  projectId: { type: String, default: '' },
  isOpeneuler: { type: Boolean, default: false },
  isMindspore: { type: Boolean, default: false },
  hasReleaseAuth: { type: Boolean, default: false },
  hasBorder: { type: Boolean, default: false },
  reviewFieldInfo: { type: Object, default: () => ({}) },
  refName: { type: String, default: 'platformTableRef' },
});

/* emit */
const emit = defineEmits([
  'selectionChange',
  'select',
  'selectAll',
  'refresh',
  'rowInfoChange',
  'sizeChange',
  'currentPageChange',
  'load',
  'getFilterOptions',
  'filter',
  'handleAddRow',
  'deleteAll',
]);

/* data */
const defaultImgUrl = reactive({
  avatar: avatarPng,
  txt: txtPng,
  file: filePng,
});

/* methods */
function handleSelectionChange(val) {
  emit('selectionChange', val);
}

function handleSelectSingle(selection, row) {
  emit('select', selection, row);
}

function handleSelectAll(val) {
  emit('selectAll', val);
}

function handleIconClck(icon, item, rowInfo) {
  emit(icon.fnName, { prop: item.prop, data: rowInfo });
}

function rowInfoChange(item, rowInfo, value) {
  emit('rowInfoChange', { prop: item.prop, data: rowInfo, changeData: value });
}

function sizeChange(val) {
  emit('sizeChange', val);
}

function pageChange(val) {
  emit('currentPageChange', val);
}

function load(row, treeNode, resolve) {
  emit('load', row, treeNode, resolve);
}

function formatAuth(auth) {
  if (!auth) return true;
  const auths = auth.split(';');
  let flag = false;
  auths.forEach((a) => {
    flag = flag || (!canHandle(a) && props.hasReleaseAuth);
  });
  return flag;
}

function hasClickAuth(item) {
  const { clickAuth } = item;
  if (clickAuth && canHandle(clickAuth)) return false;
  return true;
}

function handleCellClick(item, rowInfo) {
  if (!hasClickAuth(item)) return;
  if (item.fnName && (rowInfo[item.prop] || rowInfo[item.prop] === 0)) {
    emit(item.fnName, { prop: item.prop, data: rowInfo });
  }
}

function handleAddRow() {
  emit('handleAddRow');
}

function getFilterOptions(info) {
  emit('getFilterOptions', info);
}

function filter(filters) {
  emit('filter', filters);
}

function matchValue(value, options) {
  const tmp = options.find((opt) => opt.value === value);
  return tmp ? { value: tmp.label, color: tmp.color } : { value, color: '' };
}

function handleToggleRowSelection(data, status) {
  const tmp = props.tableData.find(
    (d) => d[props.rowKey] === data[props.rowKey],
  );
  if (tmp) {
    platformTableRef.value?.toggleRowSelection(tmp, status);
  }
}

function handleClearSelection() {
  nextTick(() => {
    platformTableRef.value?.clearSelection();
  });
}

function handleDeleteAll() {
  if (!props.tableData || !props.tableData.length) return;
  emit('deleteAll');
}

/* ref */
const platformTableRef = ref(null);

/* expose 供父组件调用 */
defineExpose({
  handleToggleRowSelection,
  handleClearSelection,
});
</script>

<style lang="less" scoped>
/* 仅把 deep 写法改为 Vue3 推荐语法，其余保持原 less 不变 */
.platformReleaseTable-container {
  :deep(.el-table) {
    max-height: calc(100vh - 325px);
    overflow: auto;

    th.is-leaf {
      border-bottom: none !important;
    }

    td {
      border-bottom: 1px solid #eef0f1;
    }

    th.el-table__cell > .cell,
    td > .cell {
      height: 48px;
      padding: 0 20px;
      font-size: 14px;
      font-weight: 500;
      display: flex;
      align-items: center;
      color: #000000;

      .txt {
        color: #4971ff;
        cursor: pointer;
        margin-right: 25px;
      }

      .icon {
        cursor: pointer;
        margin-right: 25px;
        color: #333662;

        &:hover {
          color: #4971ff;
        }
      }

      .txtIcon {
        color: #4971ff;
        cursor: pointer;
        margin-right: 20px;

        i {
          color: #000;
          margin-right: 5px;
        }

        &:last-child {
          color: #ff1414;
          margin-right: 0;
        }
      }

      .img {
        display: flex;
        align-items: center;

        img {
          margin: auto 16px auto 0;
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
          background: url('@/majun/src/assets/images/release/plus.png')
            no-repeat;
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
            background-image: url('@/majun/src/assets/images/release/reduce.png');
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
      color: #191a36;

      .deleteAll {
        font-weight: normal;
        cursor: pointer;

        i:hover {
          color: #4971ff;
        }
      }
    }

    &::before {
      height: 0;
    }

    .el-table__header-wrapper {
      border: 1px solid #eef0f1;
    }

    .el-table__header {
      .has-gutter {
        tr {
          th {
            background-color: #f3f4fc;

            .cell {
              display: flex;
              justify-content: center;
            }

            &.is-leaf .cell {
              justify-content: flex-start;
            }
          }
        }
      }
    }

    .el-table__body-wrapper {
      border-left: 1px solid #eef0f1;
      border-right: 1px solid #eef0f1;
    }

    .el-table__body {
      tr.el-table__row {
        td {
          &:first-child .cell {
            border-radius: 12px 0 0 12px;
          }

          &:last-child .cell {
            border-radius: 0 12px 12px 0;
          }
        }

        &:hover .cell {
          background-color: #f2f4fc;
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
        color: #f06077;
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
        color: #8594a8;
        background-color: rgba(133, 148, 168, 0.2);
      }

      &.canClick {
        cursor: pointer;
      }
    }
  }

  :deep(.el-table--border .el-table__cell:first-child .cell) {
    padding-left: 20px;
  }

  .paginationContainer {
    padding-top: 20px;
    text-align: right;
    background-color: #ffffff;
  }

  :deep(.el-pagination) {
    .btn-prev,
    .btn-next {
      background-color: #ffffff;
      height: 30px;
      line-height: 30px;
    }

    .el-pager .number {
      height: 31px;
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

    .el-input__inner {
      border: 2px solid #f5f6fa;
      border-radius: 4px;
      height: 30px;
      line-height: 30px;
      font-size: 14px;
      font-weight: 500;
      color: #333333;
    }

    .el-select .el-input.is-focus .el-input__inner {
      border-color: transparent;
    }

    .el-pagination__sizes .el-select .el-input {
      width: 120px;

      .el-select__caret {
        color: #333333;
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

  .addRow {
    height: 50px;
    background-color: rgba(73, 113, 255, 0.1);
    border: 1px solid #eef0f1;
    line-height: 50px;
    text-align: center;
    font-size: 16px;
    color: #4971ff;
    cursor: pointer;
    border-top: none;
  }
}
</style>
