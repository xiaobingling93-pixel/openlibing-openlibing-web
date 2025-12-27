<template>
  <div class="rule-table">
    <el-table
      :row-class-name="handleRowClassName"
      :data="tableData.tableDatas"
      border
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
    >
      <template #empty>
        <Empty />
      </template>
      <el-table-column width="400">
        <template #header>
          <div class="center">
            {{ formatLg(tableData.language) }}
            <span
              v-if="tableData.count || tableData.count === 0"
              class="countBtn"
            >
              {{ tableData.count }}
            </span>
          </div>
        </template>
        <template #default="{ row }">
          <el-tooltip effect="dark" :content="row.templateName" placement="top">
            <span
              :class="{ 'cl-title-link': row.hasEditAuth }"
              @click="handleOption('query', row)"
            >
              {{ row.templateName }}
            </span>
          </el-tooltip>
          <span
            v-if="
              isSystemOrDefault(row) === '0' || isSystemOrDefault(row) === '2'
            "
            class="sysBtn system"
          >
            {{
              formatStatusMap(isSystemOrDefault(row), {
                '0': $t('ruleConfigure.system'),
                '2': $t('ruleConfigure.system'),
              })
            }}
          </span>
          <span
            v-if="
              isSystemOrDefault(row) === '0' || isSystemOrDefault(row) === '1'
            "
            class="sysBtn default"
          >
            {{
              formatStatusMap(isSystemOrDefault(row), {
                '0': $t('ruleConfigure.default'),
                '1': $t('ruleConfigure.default'),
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
        width="180"
      >
        <template #default="{ row }">
          <div v-if="row.isUsed || row.isUsed === 0" class="center">
            <span class="icon-btn" :class="handleStatusIcon(row.isUsed)">
              {{
                formatStatusMap(row.isUsed, {
                  '0': $t('ruleConfigure.free'),
                  '1': $t('ruleConfigure.use'),
                })
              }}
            </span>
          </div>
        </template>
      </el-table-column>

      <el-table-column :label="$t('common.operated')" width="170">
        <template #default="{ row }">
          <div class="operation-btn">
            <!-- 配置 -->
            <el-tooltip
              :disabled="row.hasEditAuth"
              effect="dark"
              content="白名单管控"
              placement="top"
              :persistent="false"
            >
              <el-button
                class="btn"
                @click="handleOption('config', row)"
                :disabled="
                  !row.hasEditAuth
                  || isOption('config', row) === 'isdelete'
                "
                :icon="Setting"
                link
              >
                {{ $t('common.configuration') }}
              </el-button>
            </el-tooltip>
            <!-- 复制 -->
            <el-button
              class="btn"
              @click="handleOption('copy', row)"
              :icon="CopyDocument"
              link
            >
              {{ $t('ruleConfigure.copy') }}
            </el-button>
            <el-popover
              popper-class="rule-popover"
              placement="bottom-end"
              trigger="click"
              :width="160"
              :persistent="false"
            >
              <template #reference>
                <i
                  class="iconfont icon-gengduo-shuxiang"
                  style="cursor: pointer;"
                />
              </template>
              <ul>
                <!-- 删除 -->
                <el-tooltip
                  :disabled="!row.hasDeleteAuth"
                  effect="dark"
                  content="白名单管控"
                  placement="top"
                  :persistent="false"
                >
                  <li
                    :class="
                      !row.hasDeleteAuth ? 'isdelete' : isOption('delete', row)
                    "
                    @click="handleOption('delete', row)"
                  >
                    <el-icon><Delete /></el-icon>
                    <span>{{ $t('common.deleted') }}</span>
                  </li>
                </el-tooltip>

                <!-- 默认 -->
                <li @click="setDefaultRuleSet(row)">
                  <el-icon><DocumentChecked /></el-icon>
                  <span>设为默认</span>
                </li>

                <!-- 导出 -->
                <li @click="exportRuleSet(row)">
                  <el-icon><Download /></el-icon>
                  <span>{{ $t('common.exportRuleSet') }}</span>
                </li>

                <!-- 修改创建者 -->
                <el-tooltip
                  v-if="!row.hasEditAuth"
                  content="白名单管控"
                  effect="dark"
                  placement="top"
                  :persistent="false"
                >
                  <li class="isdelete">
                    <el-icon><Edit /></el-icon>
                    <span>修改创建者</span>
                  </li>
                </el-tooltip>
                <li
                  v-else
                  @click="changeCreator(row)"
                  :class="[row.userLogin === 'System' ? 'isdelete' : '']"
                >
                  <el-icon><Edit /></el-icon>
                  <span>修改创建者</span>
                </li>
              </ul>
            </el-popover>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { defineEmits, defineProps } from 'vue';
import { formatLanguage } from '@/majun/src/utils/common';
import Empty from '@/components/Empty.vue';
import {
  Setting,
  CopyDocument,
  Delete,
  DocumentChecked,
  Download,
  Edit,
} from '@element-plus/icons-vue';
import dayjs from 'dayjs';

const props = defineProps({
  tableData: { type: Object, default: () => ({}) },
});
const emit = defineEmits([
  'option',
  'changeCreator',
  'exportRuleSets',
  'defaultRuleSet',
]);

/* ---------- function 风格 ---------- */
function formatStatusMap(val, map) {
  return map[val] || '';
}
function formatLg(lg) {
  return formatLanguage(lg);
}
function handleStatusIcon(val) {
  return val === '1' ? 'use-bg' : 'not-use-bg';
}
function handleRowClassName({ rowIndex }) {
  return rowIndex % 2 === 1 ? 'table-cell-bg' : '';
}
function handleOption(option, raw) {
  if (option === 'query' && !raw.hasEditAuth) return;
  const res = isSystemOrDefault(raw);
  const type = isOption(option, raw);
  const opts = { option, raw, isDisabled: type === 'isdelete' };
  if (option === 'delete') {
    if (raw.isUsed !== '1' && res === '3') emit('option', opts);
    return;
  }
  if (option === 'config') {
    if (res === '1' || res === '3') emit('option', opts);
    return;
  }
  emit('option', opts);
}
function changeCreator(raw) {
  if (raw.userLogin === 'System') return;
  emit('changeCreator', raw);
}
function setDefaultRuleSet(raw) {
  const { templateId, language, account: projectName, templateName } = raw;
  emit('defaultRuleSet', { templateId, language, projectName, templateName });
}
function exportRuleSet(data) {
  const { templateId, templateName, account: projectName, language } = data;
  emit('exportRuleSets', { templateId, templateName, projectName, language });
}

/**
 * 0:系统默认  不能删不能改
 * 1:非系统默认  不能删能改
 * 2:系统非默认  不能删不能改
 * 3:非系统非默认  能删能改
 */
function isSystemOrDefault(row) {
  const { isDefault, isDefaultTemplate, isDevcloudProjectDefault } = row;
  if (isDefaultTemplate === '1') {
    return isDevcloudProjectDefault === '1' ? '0' : isSystemDefault(row);
  } else {
    return isDevcloudProjectDefault === '1' ? '1' : '3';
  }
}
function isSystemDefault(row) {
  const { isDefault } = row;
  const list = JSON.parse(JSON.stringify(props.tableData.tableDatas));
  const hasDefault = list.some((item) => item.isDevcloudProjectDefault === '1');
  return hasDefault ? '2' : isDefault === '1' ? '0' : '2';
}
function isOption(option, row) {
  const res = isSystemOrDefault(row);
  if (option === 'config') return res === '0' || res === '2' ? 'isdelete' : '';
  if (option === 'delete')
    return res !== '3' || row.isUsed === '1' ? 'isdelete' : '';
  return '';
}

/* 表头静态配置 */
const staticHeader = [
  { label: 'ruleConfigure.ruleCount', property: 'ruleCount', width: '100' },
  { label: 'ruleConfigure.tenant', property: 'creatorName', width: '100' },
  { label: 'ruleConfigure.createUser', property: 'userLogin', width: '100' },
];
</script>

<style lang="less" scoped>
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
  .center {
    display: flex;
    align-items: center;
    justify-content: flex-start;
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
  .icon-more {
    cursor: pointer;
    font-size: 16px;
    &:hover {
      color: #5e7ce0;
    }
  }
}
</style>

<style lang="less">
.operation-btn {
  display: flex;
  align-items: center;
  .btn {
    font-size: 14px;
    margin: 0 5px 0 0;
  }
}
.rule-popover {
  min-width: 100px !important;
  padding: 0;
  ul li {
    list-style: none;
    height: 35px;
    line-height: 35px;
    padding: 0 10px;
    font-size: 14px;
    display: flex;
    align-items: center;
    gap: 6px;
    &:hover {
      background-color: #f2f5fc;
      color: #526ecc;
      cursor: pointer;
    }
    &.isdelete {
      cursor: not-allowed;
      color: #ccc;
      &:hover {
        background: #fff;
        color: #ccc;
      }
    }
  }
}
.rule-table .el-table .cell {
  .countBtn {
    background-color: #d95162;
    border-radius: 8px;
    color: #fff;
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
    white-space: nowrap;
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
</style>
