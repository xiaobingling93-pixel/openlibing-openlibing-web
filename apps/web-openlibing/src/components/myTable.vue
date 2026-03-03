<template>
  <div class="cve-table">
    <el-table
      :row-key="rowKey"
      lazy
      :border="border"
      @sort-change="sort"
      @filter-change="filter"
      @selection-change="multipleSelection"
      :span-method="spanMethod"
      :max-height="height"
      :data="dataList"
      :load="loadSpan"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      :empty-text="$t('common.empty')"
      class="table-common"
    >
      <template #empty>
        <Empty />
      </template>
      <template v-for="(item, index) in columns">
        <el-table-column
          :key="index"
          :type="item.type"
          :width="item.width"
          v-if="item.type"
          :index="indexMethod"
        >
          <template #header>
            {{
              item.type !== 'selection' ? '' : $t('staticCheck.scanning.index')
            }}
          </template>
        </el-table-column>
        <el-table-column
          v-else-if="formatAuth(item.auth)"
          :key="`${index}`"
          :fixed="item.fixed"
          :min-width="item.minWidth || 150"
          :width="item.width"
          :sortable="item.sortable"
          :prop="item.prop"
          :label-class-name="item.headerClass"
          :show-overflow-tooltip="item.showToolTip"
          filter-placement="bottom-end"
        >
          <template #default="scope">
            <template v-if="item.children">
              <el-table-column
                v-for="(subItem, subIndex) in item.children"
                :key="subIndex"
                :fixed="subItem.fixed"
                :min-width="subItem.minWidth"
                :width="subItem.width"
                :show-overflow-tooltip="subItem.showToolTip"
              >
                <template #default="scope">
                  <template v-if="subItem.children">
                    <el-table-column
                      v-for="(i, ix) in subItem.children"
                      :key="ix"
                      :fixed="i.fixed"
                      :min-width="i.minWidth"
                      :width="i.width"
                      :show-overflow-tooltip="i.showToolTip"
                    >
                      <template #header>
                        <span>{{ $t(i.label) }}</span>
                      </template>
                      <template #default="scope">
                        <template v-if="i.button">
                          <template v-for="(btn, btnIndex) in i.button">
                            <template v-if="btn.icon && formatAuth()">
                              <el-tooltip
                                :key="btnIndex"
                                effect="dark"
                                :content="$t(btn.text)"
                                placement="top"
                              >
                                <i
                                  :class="[btn.icon, btn.type, 'icon']"
                                  @click="handle(i.prop, scope.row, btn.fnName)"
                                ></i>
                              </el-tooltip>
                            </template>
                            <template v-else>
                              <el-button
                                :key="btnIndex"
                                @click="handle(i.prop, scope.row, btn.fnName)"
                                :type="btn.type"
                                :size="btn.size"
                                :disabled="btn.disabled"
                                :plain="btn.plain"
                                >{{ $t(btn.text) }}</el-button
                              >
                            </template>
                          </template>
                        </template>
                        <span v-else>
                          {{
                            scope.row[i.prop] || scope.row[i.prop] === 0
                              ? scope.row[i.prop]
                              : '--'
                          }}
                        </span>
                      </template>
                    </el-table-column>
                  </template>

                  <span v-if="subItem.time">
                    {{
                      formatTime(scope.row[subItem.prop], subItem.formatString)
                    }}
                  </span>
                  <span v-else-if="subItem.score">
                    {{ formatScore(scope.row[subItem.prop]) }}
                  </span>
                  <span
                    v-else-if="
                      subItem.link &&
                      (scope.row[subItem.prop] || scope.row[subItem.prop] === 0)
                    "
                    class="my-table-fake-a"
                    @click.stop="
                      goToNotice(scope.row[subItem.url || subItem.prop])
                    "
                  >
                    {{ scope.row[subItem.prop] }}
                  </span>
                  <template v-else-if="subItem.button">
                    <template v-for="(btn, btnIndex) in subItem.button">
                      <template v-if="btn.icon && formatAuth()">
                        <el-tooltip
                          :key="btnIndex"
                          effect="dark"
                          :content="$t(btn.text)"
                          placement="top"
                        >
                          <i
                            :class="[btn.icon, btn.type, 'icon']"
                            @click="handle(subItem.prop, scope.row, btn.fnName)"
                          ></i>
                        </el-tooltip>
                      </template>
                      <template v-else>
                        <el-button
                          :key="btnIndex"
                          @click="handle(subItem.prop, scope.row, btn.fnName)"
                          :type="btn.type"
                          :size="btn.size"
                          :disabled="btn.disabled"
                          :plain="btn.plain"
                          >{{ $t(btn.text) }}</el-button
                        >
                      </template>
                    </template>
                  </template>
                  <span v-else :class="[scope.row[subItem.txtClassName]]">
                    {{
                      scope.row[subItem.prop] || scope.row[subItem.prop] === 0
                        ? scope.row[subItem.prop]
                        : '--'
                    }}
                  </span>
                </template>

                <template #header>
                  <span v-if="subItem.tip" style="line-height: 16px">
                    {{ $t(subItem.label) }}
                    <el-tooltip placement="top">
                      <template #content>
                        <div>{{ $t(subItem.tip) }}</div>
                      </template>
                      <i class="el-icon-question" style="font-size: 16px"></i>
                    </el-tooltip>
                  </span>
                  <span v-else>{{ $t(subItem.label) }}</span>
                </template>
              </el-table-column>
            </template>

            <template v-else>
              <span v-if="item.time">
                {{
                  scope.row[item.prop]
                    ? formatTime(scope.row[item.prop], item.formatString)
                    : '--'
                }}
              </span>
              <span v-else-if="item.score">
                {{ formatScore(scope.row[item.prop]) }}
              </span>
              <span
                class="my-table-fake-a"
                v-else-if="item.link"
                @click.stop="goToNotice(scope.row[item.url || item.prop])"
              >
                {{ scope.row[item.prop] }}
              </span>
              <template v-else-if="item.icon">
                <i
                  :class="[
                    item.icon.prefix.name,
                    { activeIcon: item.icon.fnName },
                  ]"
                  @click="handle(item.prop, scope.row, item.icon.fnName)"
                  v-if="item.icon.prefix"
                ></i>
                <span>{{ scope.row[item.prop] }}</span>
                <i
                  :class="[
                    item.icon.suffix.name,
                    { activeIcon: item.icon.fnName },
                  ]"
                  @click="handle(item.prop, scope.row, item.icon.fnName)"
                  v-if="item.icon.suffix"
                ></i>
              </template>
              <template v-else-if="item.button">
                <template v-for="(ix, index) in item.button">
                  <template v-if="ix.type === 'elIcon' && formatAuth()">
                    <el-tooltip
                      :key="index"
                      effect="dark"
                      :content="$t(ix.text)"
                      placement="top"
                    >
                      <el-icon
                        @click="handle(item.prop, scope.row, ix.fnName)"
                        class="mr-10"
                      >
                        <component :is="ix.icon"></component>
                      </el-icon>
                    </el-tooltip>
                  </template>
                  <template v-else-if="ix.icon && formatAuth()">
                    <el-tooltip
                      :key="index"
                      effect="dark"
                      :content="$t(ix.text)"
                      placement="top"
                    >
                      <i
                        :class="[ix.icon, ix.type, 'icon']"
                        @click="handle(item.prop, scope.row, ix.fnName)"
                      ></i>
                    </el-tooltip>
                  </template>
                  <template v-else>
                    <el-button
                      v-if="!scope.row[ix.unShow]"
                      :key="index"
                      @click="handle(item.prop, scope.row, ix.fnName)"
                      :type="ix.type"
                      :size="ix.size"
                      :disabled="ix.disabled"
                      :plain="ix.plain"
                      >{{ $t(ix.text) }}</el-button
                    >
                  </template>
                </template>
              </template>
              <template v-else-if="item.fixedNumber">
                <span>
                  {{ Number(scope.row[item.prop]).toFixed(item.fixedNumber) }}
                </span>
              </template>
              <template v-else-if="item.rate">
                <el-progress
                  :stroke-width="8"
                  :percentage="parseFloat(scope.row[item.prop])"
                ></el-progress>
              </template>
              <template
                v-else-if="
                  item.fnName &&
                  (scope.row[item.prop] || scope.row[item.prop] === 0)
                "
              >
                <span
                  class="canClick"
                  @click="handle(item.prop, scope.row, item.fnName)"
                >
                  {{ scope.row[item.prop] }}
                </span>
              </template>
              <span
                v-else
                :class="[
                  scope.row.colorClass,
                  { colorModule: scope.row.colorClass && item.hasBgColor },
                  scope.row[item.txtClassName],
                ]"
              >
                {{
                  scope.row[item.prop] || scope.row[item.prop] === 0
                    ? scope.row[item.prop]
                    : '--'
                }}
              </span>
            </template>
          </template>

          <template #header>
            <span v-if="item.tip">
              {{ (item.labelShowCommunity ? community : '') + $t(item.label) }}
              <el-tooltip placement="top">
                <template #content>
                  <div>
                    <div
                      v-if="Array.isArray(item.tip)"
                      style="line-height: 24px"
                    >
                      <div v-for="(tip, tipIndex) in item.tip" :key="tipIndex">
                        {{ $t(tip) }}
                      </div>
                    </div>
                    <span v-else>{{ $t(item.tip) }}</span>
                  </div>
                </template>
                <i class="el-icon-question" style="font-size: 16px"></i>
              </el-tooltip>
            </span>
            <span v-else>
              <filter-dropdown
                @change="filter"
                v-if="item.filterAble"
                :name="item.name || item.prop"
                :prop="item.prop"
                :queryProp="item.queryProp"
                :label="(item.labelShowCommunity ? community : '') + $t(item.label)"
                :options="item.filters"
                :refresh="item.refresh"
                style="color: #000; cursor: pointer"
                @getOptions="
                  (info) => {
                    handleGetOptions(info, item.prop);
                  }
                "
                :ref="'dropdown' + item.prop"
              />
              <span v-else>{{ (item.labelShowCommunity ? community : '') + $t(item.label) }}</span>
            </span>
          </template>
        </el-table-column>
      </template>
      <slot></slot>
    </el-table>
    <div class="pagination-common" v-if="(showPagination || showDownload) && pagination.total > 0">
      <el-tooltip
        class="item"
        effect="dark"
        :content="$t('cve.dataReportExport')"
        placement="top"
      >
        <el-button
          v-if="showDownload"
          type="primary"
          @click="handleDownload"
          style="margin-right: auto"
          size="small"
        >
          {{ $t('cve.exportData') }}
          <i class="el-icon-download el-icon--right"></i>
        </el-button>
      </el-tooltip>
      <el-pagination
        v-if="showPagination"
        @size-change="sizeChange"
        @current-change="pageChange"
        :current-page="pagination.currentPage"
        :page-sizes="pagination.pageSizes"
        :page-size="pagination.pageSize"
        :layout="pagination.layout"
        :total="pagination.total"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import dayjs from 'dayjs';
import filterDropdown from './filterDropdown.vue';
import Empty from '@/components/Empty.vue';
import { goToNotice } from '@/utils/until.js';

export default {
  name: 'MyTable',
  components: {
    filterDropdown,
    Empty,
  },
  setup() {
    return {
      goToNotice,
    };
  },
  data() {
    return {
      community: '',
    };
  },
  props: {
    height: {
      type: [Number, String],
      default: 'auto',
    },
    pagination: {
      type: Object,
      default: () => {
        return {
          currentPage: 1,
          pageSizes: [10, 20, 50, 100],
          pageSize: 10,
          layout: 'sizes, total, prev, pager, next',
          total: 1,
          selection: [],
        };
      },
    },
    columns: Array,
    dataList: Array,
    showPagination: {
      type: Boolean,
      default: true,
    },
    maxHeight: {
      type: [Number, String],
      default: '550px',
    },
    showDownload: {
      type: Boolean,
      default: false,
    },
    rowKey: {
      type: String,
      default: 'id',
    },
    loadSpan: Function,
    spanMethod: Function,
    border: {
      type: Boolean,
      default: false,
    },
    options: {
      type: Object,
      default: () => {
        return {
          community: '',
          queryType: '',
        };
      },
    },
  },
  watch: {
    options: {
      deep: true,
      handler: function (newVal) {
        if (this.community !== newVal.community) {
          this.initOptions();
          this.community = newVal.community;
        }
      },
    },
  },
  methods: {
    initOptions() {
      const keys = Object.keys(this.$refs);
      if (keys && keys.length) {
        keys.forEach((key) => {
          if (key.indexOf('dropdown' > -1)) {
            this.$refs[key].forEach((item) => {
              item.setEmpty();
            });
          }
        });
      }
    },
    setOptions(data) {
      this.$refs[`dropdown${data.type}`].forEach((item) => {
        item.setOptions(data);
      });
    },
    indexMethod(index) {
      return (
        this.pagination.pageSize * (this.pagination.currentPage - 1) + 1 + index
      );
    },
    handle(prop, row, fnName) {
      if (!fnName) {
        return;
      }
      this.$emit(fnName, { prop, row });
    },
    filter(filters) {
      this.$emit('filter', filters);
    },
    handleGetOptions(info, prop) {
      info.prop = prop;
      this.$emit('getOptions', info, this.options.queryType);
    },
    sort(event) {
      this.$emit('sort', event);
    },
    sizeChange(size) {
      this.$emit('sizeChange', size);
    },
    pageChange(page) {
      this.$emit('pageChange', page);
    },
    handleDownload() {
      this.$emit('exportData');
    },
    multipleSelection(val) {
      this.selection = val;
      this.$emit('selectionChange', val);
    },
    checkSelectable(row) {
      return !row.unChecked;
    },
    formatTime(time, formatString) {
      if (time) {
        return dayjs(time).format(formatString);
      }
      return '';
    },
    formatScore(score) {
      if (!score || score === 0 || score === '0.0') {
        return 'N/A';
      } else {
        return score;
      }
    },
    formatAuth(auth) {
      let flag = false;
      if (auth) {
        const auths = auth.split(';');
        auths.forEach((a) => {
          if (a) {
            flag = flag || this.canHandle(a);
          }
        });
      } else {
        flag = true;
      }
      return flag;
    },
  },
};
</script>
<style scoped lang="less">
.mr-10 {
  margin-right: 10px;
}
.cve-table {
  .el-table::before {
    height: 0;
  }
  .no-data {
    height: calc(100vh - 600px);
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    > p {
      font-size: 14px;
      color: #000000;
    }
  }
  .el-progress {
    width: 50%;
  }
}
.activeIcon {
  cursor: pointer;
  color: #409eff;
}
</style>
<style lang="less">
.cve-table .el-table .cell {
  // white-space: nowrap;
  &.el-tooltip {
    width: auto !important;
  }
}
.el-tooltip__popper.is-dark {
  border-radius: 6px;
  padding: 10px 10px;
  max-width: 400px;
  line-height: 24px;
}
</style>
