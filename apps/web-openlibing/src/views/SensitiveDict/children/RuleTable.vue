<template>
  <div class="rule-table">
    <el-table
      :row-class-name="handleRowClassName"
      :data="tableData"
      :header-cell-style="{
        background: '#f4f6fa',
        height: '40px',
        borderBottom: '1px solid #f0f0f0',
        fontSize: '14px',
        color: '#191919',
        fontWeight: 'bold',
        lineHeight: '20px',
      }"
      :row-style="{
        fontSize: '14px',
        color: '#191919',
      }"
      style="width: 100%"
      max-height="calc(100vh - 310px)"
      :show-overflow-tooltip="true"
    >
      <template #empty>
        <Empty />
      </template>
      <el-table-column
        :label="$t('ruleConfigure.SensitivesName')"
        prop="sensitiveSetName"
        min-width="300px"
      >
        <template #default="scope">
          <span @click="handleOption('query', scope.row)" class="cl-title-link">
            {{ scope.row.sensitiveSetName }}
          </span>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('ruleConfigure.ruleCount')"
        prop="ruleCount"
        width="100px"
      />
      <el-table-column
        :label="$t('ruleConfigure.createUser')"
        prop="createrName"
        width="240px"
      />
      <el-table-column
        :label="$t('ruleConfigure.createTime')"
        prop="createTime"
        width="240px"
      >
        <template #default="scope">
          <span>
            {{ formatTime(scope.row.createTime) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('ruleConfigure.useStatus')"
        prop="isUsed"
        width="200px"
        class-name="no-padding-vertical"
      >
        <template #default="scope">
          <div class="center">
            <span
              class="icon-btn"
              :class="scope.row.used ? 'use-bg' : 'not-use-bg'"
            >
              {{
                scope.row.used
                  ? $t('ruleConfigure.use')
                  : $t('ruleConfigure.free')
              }}
            </span>
          </div>
        </template>
      </el-table-column>
      <el-table-column :label="$t('common.operated')" width="200px">
        <template #default="scope">
          <div class="center" style="color: #1387ff; cursor: pointer">
            <el-button
              v-if="canHandle('sensitive_rule_set_update')"
              @click="handleOption('edit', scope.row)"
              type="text"
              size="small"
              class="buttonIcon"
            >
              <el-icon size="16" color="#000">
                <EditPen />
              </el-icon>
            </el-button>
            <el-button
              v-if="canHandle('sensitive_rule_set_del')"
              size="small"
              type="text"
              class="buttonIcon"
              @click="handleOption('delete', scope.row)"
            >
              <el-icon size="16" color="#000">
                <Delete />
              </el-icon>
            </el-button>
            <el-popover
              :ref="scope.row.templateId"
              popper-class="rule-popover"
              placement="bottom"
              trigger="click"
              width="auto"
            >
              <div style="margin: 0">
                <ul>
                  <li @click="handleOption('copy', scope.row)">
                    <span>{{ $t('ruleConfigure.copy') }}</span>
                  </li>
                </ul>
              </div>
              <template #reference>
                <el-icon size="16" color="#000">
                  <MoreFilled />
                </el-icon>
              </template>
            </el-popover>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <div class="cl-pagenation" v-if="showPagination">
      <el-pagination
        @size-change="sizeChange"
        @current-change="currentChange"
        :current-page="pagination.pageNum"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pagination.pageSize"
        :total="pagination.total"
        background
        layout="total ,sizes, prev, pager, next , jumper"
        class="pagination"
      >
      </el-pagination>
    </div>
  </div>
</template>

<script>
import dayjs from 'dayjs';
import { EditPen, Delete, MoreFilled } from '@element-plus/icons-vue';
import Empty from '@/components/Empty.vue';

export default {
  components: {
    Empty,
    EditPen,
    Delete,
    MoreFilled,
  },
  props: {
    tableData: {
      type: Array,
      default: () => {
        return [];
      },
    },
    showPagination: {
      type: Boolean,
      default: false,
    },
    pagination: {
      type: Object,
      default: () => {
        return {
          pageNum: 1,
          pageSize: 10,
          total: 0,
        };
      },
    },
  },
  data() {
    return {};
  },

  computed: {},

  mounted() {},

  methods: {
    handleStatusIcon(value) {
      return value === '1' ? 'use-bg' : 'not-use-bg';
    },
    handleRowClassName({ row, rowIndex }) {
      if (rowIndex % 2 === 1) {
        return 'table-cell-bg';
      }
    },
    handleOption(option, raw) {
      let result = this.isSystemOrDefault(raw);
      let options = { option, raw };
      if (option === 'delete') {
        if (raw.isUsed !== '1' || result === '3') {
          this.$emit('option', options);
        }
        return;
      }
      if (option === 'config') {
        if (result === '1' || result === '3') {
          this.$emit('option', options);
        }
        return;
      }
      this.$emit('option', options);
    },

    isSystemOrDefault(row) {
      let { defaultTemplate, isDevcloudProjectDefault } = row;
      if (defaultTemplate === 0) {
        if (isDevcloudProjectDefault === '1') {
          return '0';
        } else {
          return this.isSystemDefault(row);
        }
      } else {
        if (isDevcloudProjectDefault === '1') {
          return '1';
        } else {
          return '3';
        }
      }
    },
    // 查找isDevcloudProjectDefault！=1情况下的默认规则集
    isSystemDefault(row) {
      let { isDefault } = row;
      try {
        let tempList = JSON.parse(JSON.stringify(this.tableData));
        let isExitDefault = tempList.findIndex(
          (item) => item.isDevcloudProjectDefault === '1',
        );
        if (isExitDefault < 0) {
          if (isDefault === '1') {
            return '0';
          } else {
            return '2';
          }
        } else {
          return '2';
        }
      } catch (error) {
        throw new Error(error.message);
      }
    },
    isOption(option, row) {
      let result = this.isSystemOrDefault(row);
      if (option === 'config') {
        if (result === '0' || result === '2') {
          return 'isdelete';
        } else {
          return '';
        }
      }
      if (option === 'delete') {
        if (result !== '3' || row.isUsed === '1') {
          return 'isdelete';
        } else {
          return '';
        }
      }
    },

    sizeChange(size) {
      this.$emit('sizeChange', size);
    },
    currentChange(page) {
      this.$emit('currentChange', page);
    },
    formatTime(time) {
      return time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '';
    },
  },
};
</script>
<style lang="less" scoped>
.rule-table {
  box-sizing: border-box;
  height: auto;

  .el-table {
    --el-table-text-color: #000;
  }

  &:not(:first-child) {
    margin-top: 28px;
  }
  &:not(:last-child) {
    padding-bottom: 28px;
    border-bottom: 2px dashed #cfd5e3;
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
  .icon-btn {
    padding: 2px 7px;
    font-size: 14px;
    line-height: 23px;
    border-radius: 12px;
    color: #fff;
    &.use-bg {
      background-color: #6ecc82;
    }
    &.not-use-bg {
      background-color: #bfc4d3;
    }
  }
  .use-bg {
    background-color: #5e7ce0;
  }

  .not-use-bg {
    background-color: #9faad7;
  }

  .el-button.buttonIcon {
    margin: 0 12px 0 0;
    padding: 0;
  }

  :deep(td.no-padding-vertical) {
    padding-top: 0;
    padding-bottom: 0;
  }
}
</style>

<style lang="less">
.el-popover.rule-popover {
  min-width: 92px;
  padding: 4px;
}

.rule-popover ul li {
  min-width: 84px;
  border-radius: 4px;
  list-style: none;
  height: 36px;
  line-height: 36px;
  padding: 0 8px;
  box-sizing: border-box;
  font-size: 14px;
  color: #000;
}

.rule-popover ul li:hover {
  background-color: rgba(25, 25, 25, 0.05);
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
  .countBtn {
    background-color: #d95162;
    border-radius: 8px;
    color: #ffffff;
    font-size: 12px;
    padding: 1px 8px;
    height: 16px;
    line-height: 16px;
    margin-left: 6px;
  }
  .sysBtn {
    height: 20px;
    line-height: 18px;
    border-radius: 2px;
    font-size: 12px;
    padding: 0 4px;
    margin-left: 5px;
    &.system {
      background-color: rgba(149, 168, 255, 0.2);
      border: 1px solid #95a8ff;
      color: #95a8ff;
    }
    &.default {
      background-color: rgba(191, 196, 211, 0.2);
      border: 1px solid #bfc4d3;
      color: #bfc4d3;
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
