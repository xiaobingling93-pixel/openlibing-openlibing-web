<template>
  <div class="publish-table-container">
    <el-table
      ref="publishTableRef"
      class="table-common"
      :data="dataList"
      style="width: 100%"
      :row-key="rowKey"
      @filter-change="filterChange"
      @selection-change="handleSelectionChange"
    >
      <template #empty>
        <Empty />
      </template>
      <el-table-column v-if="multiple" type="selection" width="55" />
      <el-table-column
        v-for="column in columns"
        :key="column.prop"
        :column-key="column.prop"
        :label="column.label"
        :prop="column.prop"
        :width="column.width"
        :min-width="column.minWidth"
        :filters="column.filters"
        :show-overflow-tooltip="column.showToolTip"
      >
        <template #default="{ row }">
          <div
            v-if="column.fnName && (row[column.prop] || row[column.prop] === 0)"
            class="link"
            v-uem-record="{
              operationModule: column.operationModule || '',
              operationUrl: route.path,
            }"
            @click="handleCellClick(column, row)"
          >
            <div v-if="column.prop === 'lastExecution'">
              <div>{{ row[column.prop][0] }}</div>
              <div>
                <el-icon class="mr-5"><Pointer /></el-icon>
                {{ row[column.prop][1] }}
              </div>
            </div>
            <span v-else>{{ row[column.prop] }}</span>
          </div>
          <div v-else-if="column.prop === 'scanDetails' && row[column.prop]">
            <el-tooltip effect="dark" placement="top-start">
              <template #content>
                <div v-html="formatContent(row[column.prop])"></div>
              </template>
              <span class="inline-txt">{{ row[column.prop] }}</span>
            </el-tooltip>
          </div>
          <div
            v-else-if="
              column.type && (row[column.prop] || row[column.prop] === 0)
            "
          >
            <span
              v-if="column.type === 'txtColored'"
              class="txtColor"
              :class="[row[column.className]]"
            >
              {{ row[column.prop] }}
            </span>
            <template v-else-if="column.type === 'date'">
              <el-icon size="14" style="margin-right: 5px">
                <Calendar />
              </el-icon>
              <span>{{ row[column.prop] }}</span>
            </template>
          </div>
          <div v-else-if="column.icons && column.icons.length">
            <template v-for="(icon, iconIndex) in column.icons">
              <el-tooltip
                v-if="
                  icon.type === 'icon' && (!icon.auth || canHandle(icon.auth)) && (!icon.show || row[icon.show])
                "
                :key="iconIndex"
                effect="dark"
                :content="icon.label"
                placement="top"
              >
                <i
                  :class="icon.icon"
                  class="icon"
                  v-uem-record="{
                    operationModule: icon.operationModule || '',
                    operationUrl: route.path,
                  }"
                  @click="handleIconClck(icon, column, row)"
                ></i>
              </el-tooltip>
            </template>
          </div>
          <div v-else-if="column.selectOptions" style="width: 100%;">
            <el-select
              v-model="row[column.prop]"
              filterable
              placeholder="请选择"
              clearable
              @change="handleSelectChange"
            >
              <el-option
                v-for="item in column.selectOptions"
                :key="item.userId"
                :label="item.userName"
                :value="item.userId"
              />
            </el-select>
          </div>
          <div v-else>
            <span>{{
              row[column.prop] || row[column.prop] === 0
                ? row[column.prop]
                : '--'
            }}</span>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <div v-if="!hidePagination  && pagination && pagination.total > 0" class="pagination-common">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pagination ? pagination.pageNum : 0"
        :page-sizes="pagination ? pagination.pageSizes : [10, 20, 50, 100]"
        :page-size="pagination ? pagination.pageSize : 10"
        :total="pagination ? pagination.total : 0"
        layout="sizes, total, prev, pager, next"
      >
      </el-pagination>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TableInstance } from 'element-plus';

import { defineExpose, ref, toRefs } from 'vue';
import { useRoute } from 'vue-router';

import Empty from '@/components/Empty.vue';
import { xssFilter } from '@/utils/until.js';
import { Calendar, Pointer } from '@element-plus/icons-vue';

const props = defineProps([
  'dataList',
  'columns',
  'pagination',
  'hidePagination',
  'multiple',
  'rowKey',
]);
const emit = defineEmits([
  'selectionChange',
  'filterChange',
  'handleCellClick',
  'currentPageChange',
  'sizeChange',
  'selectChange',
]);
const route = useRoute();
const { dataList, columns, pagination, hidePagination, multiple, rowKey } =
  toRefs(props);

const publishTableRef = ref<TableInstance>();

const handleSelectionChange = (data) => {
  emit('selectionChange', data);
};

const filterChange = (filters) => {
  emit('filterChange', filters);
};

const handleCellClick = (column, rowInfo) => {
  emit('handleCellClick', column.fnName, { prop: column.prop, data: rowInfo });
};

const handleIconClck = (icon, column, rowInfo) => {
  emit('handleCellClick', icon.fnName, { prop: column.prop, data: rowInfo });
};

const handleCurrentChange = (val) => {
  emit('currentPageChange', val);
};

const handleSizeChange = (val) => {
  emit('sizeChange', val);
};

const handleSelectChange = () => {
  emit('selectChange', dataList.value);
};

const formatContent = (label) => {
  return xssFilter(label.replace(/\n/g, '<br/>'));
};

const toggleSelection = (rows, ignoreSelectable) => {
  if (rows) {
    rows.forEach((row) => {
      publishTableRef.value!.toggleRowSelection(
        row,
        undefined,
        ignoreSelectable,
      );
    });
  } else {
    publishTableRef.value!.clearSelection();
  }
};

defineExpose({
  toggleSelection,
});
</script>

<style lang="less" scoped>
.publish-table-container {
  .link {
    cursor: pointer;
    color: #5e7ce0;
  }
  .txtColor {
    padding: 3px 8px;
    border-radius: 25px;
    display: inline-block;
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
  .icon {
    cursor: pointer;
    margin-right: 10px;
    color: #333662;
    &:hover {
      color: #5e7ce0;
    }
  }
  .inline-txt {
    display: inline-block;
    overflow: hidden;
    white-space: nowrap;
    width: 100%;
  }
}
</style>

<style lang="less">
.el-popper.is-dark {
  max-width: 700px;
  line-height: 24px;
}
.publish-table-container {
  .el-select__wrapper.is-disabled{
    background-color: #ffffff;
    -webkit-text-fill-color: #191919;
  }
}
</style>
