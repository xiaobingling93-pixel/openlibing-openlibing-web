<template>
  <div class="rule-table">
    <el-table
      :row-class-name="handleRowClassName"
      :data="tableData.tableDatas"
      border
      style="width: 100%"
    >
      <template #empty>
        <Empty />
      </template>
      <el-table-column>
        <template #header>
          {{
            tableData.language === 'cpp'
              ? 'C/C++'
              : tableData.language === 'csharp'
                ? 'C#'
                : tableData.language
          }}
          <span
            v-if="tableData.count || tableData.count === 0"
            class="countBtn"
          >
            {{ tableData.count }}
          </span>
        </template>
        <template #default="{ row }">
          <span class="cl-title-link" @click="handleOption('query', row)">
            {{ row.templateName }}
          </span>
          <span v-if="row.defaultTemplate === 0" class="sysBtn system">
            {{ $t('ruleConfigure.system') }}
          </span>
        </template>
      </el-table-column>

      <el-table-column
        v-for="(item, index) in staticHeader"
        :key="index"
        :label="$t(item.label)"
        :prop="item.property"
      >
        <template #default="{ row }">
          <span>{{ row[item.property] }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('ruleConfigure.createTime')"
        prop="templateCreateTime"
      >
        <template #default="{ row }">
          {{ dayjs(row.templateCreateTime).format('YYYY-MM-DD HH:mm:ss') }}
        </template>
      </el-table-column>

      <el-table-column
        :label="$t('ruleConfigure.useStatus')"
        prop="isUsed"
        width="180px"
      >
        <template #default="{ row }">
          <div class="center">
            <span class="icon-btn" :class="handleStatusIcon(row.isUsed)">
              {{
                $t(
                  row.isUsed === '1'
                    ? 'ruleConfigure.use'
                    : 'ruleConfigure.free',
                )
              }}
            </span>
          </div>
        </template>
      </el-table-column>

      <el-table-column :label="$t('common.operated')" width="170">
        <template #default="{ row }">
          <div class="operation-btns">
            <el-button
              @click="handleOption('config', row)"
              :disabled="
                !canHandle('anti-poison-ruleset:config') ||
                isOption('config', row)
              "
              :icon="Setting"
              link
              >{{ $t('common.configuration') }}</el-button
            >
            <el-button
              :disabled="!canHandle('anti-poison-ruleset:add')"
              @click="handleOption('copy', row)"
              class="ml-5"
              :icon="CopyDocument"
              link
              >{{ $t('ruleConfigure.copy') }}</el-button
            >
            <el-popover
              :ref="row.templateId"
              popper-class="rule-popover"
              placement="bottom-end"
              trigger="click"
            >
              <div style="margin: 0">
                <el-button
                  @click="handleOption('delete', row)"
                  :disabled="
                    !canHandle('anti-poison-ruleset:delete') ||
                    isOption('delete', row)
                  "
                  :icon="Delete"
                  link
                  >{{ $t('common.deleted') }}</el-button
                >
              </div>
              <template #reference>
                <i class="iconfont icon-gengduo-shuxiang ml-5"></i>
              </template>
            </el-popover>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import Empty from '@/components/Empty.vue';
import dayjs from 'dayjs';
import { CopyDocument, Delete, Setting } from '@element-plus/icons-vue';

const props = defineProps({
  tableData: { type: Object, default: () => ({}) },
});

const emit = defineEmits(['option']);

const staticHeader = [
  { label: 'ruleConfigure.ruleCount', property: 'ruleCount', width: '100px' },
  { label: 'ruleConfigure.createUser', property: 'userLogin', width: '100px' },
];

function handleStatusIcon(value) {
  return value === '1' ? 'use-bg' : 'not-use-bg';
}

function handleRowClassName({ rowIndex }) {
  return rowIndex % 2 === 1 ? 'table-cell-bg' : '';
}

function handleOption(option, raw) {
  const options = { option, raw };
  emit('option', options);
}

function isOption(option, row) {
  if (option === 'config') return row.defaultTemplate === 0;
  if (option === 'delete')
    return row.defaultTemplate === 0 || row.isUsed === '1';
  return false;
}
</script>

<style lang="less" scoped>
.ml-5 {
  margin-left: 5px;
}
.rule-table {
  box-sizing: border-box;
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
    padding: 2px 7px 5px 7px;
    font-size: 14px;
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
  display: flex;
  align-items: center;
  .countBtn {
    background-color: #d95162;
    border-radius: 8px;
    color: #ffffff;
    font-size: 12px;
    padding: 0 8px;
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
  .operation-btns {
    display: flex;
    align-items: center;
  }
}
</style>
