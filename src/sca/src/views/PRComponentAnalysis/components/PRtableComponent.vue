<template>
  <div class="prTable-container">
    <div class="sca-table">
      <el-table
        ref="multipleTable"
        :data="dataList"
        :header-cell-style="{
          background: '#eff3f8',
          height: '48px',
        }"
        :row-style="{
          height: '48px',
          borderColor: '#DFE1E6',
        }"
        height="auto"
        border
      >
        <template v-slot:empty>
          <Empty />
        </template>
        <template v-for="column in columns">
          <el-table-column
            v-if="column.children && column.children.length"
            :key="column.prop"
            :label="column.label"
            :render-header="renderHeader()"
          >
            <template v-slot:header="scope" >
              {{ column.label }}
              <el-tooltip v-if="column.tip" class="item" effect="dark" :content="column.tip" placement="bottom">
                <i class="el-icon-question" style="margin-left:5px;color:#9199ab" />
              </el-tooltip>
            </template>
            <el-table-column
              v-for="cell in column.children"
              :key="cell.prop"
              :label="cell.label"
              :min-width="cell.width"
              :prop="cell.prop"
              :sortable="cell.sortable"
              show-overflow-tooltip
            >
              <template v-slot:header="scope" >
                {{ cell.label }}
                <el-tooltip v-if="cell.tip" class="item" effect="dark" :content="cell.tip" placement="bottom">
                  <i class="el-icon-question" style="margin-left:5px;color:#9199ab" />
                </el-tooltip>
              </template>
              <template v-slot="scope">
                <span v-if="cell.link" class="isClick" @click="handleCellClick(cell, scope.row)">{{ scope.row[cell.prop] || 0 }}</span>
                <span v-else>{{ scope.row[cell.prop] || 0 }}</span>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column
            v-else
            :key="column.prop"
            :label="column.label"
            :min-width="column.width || '140'"
            :prop="column.prop"
            :sortable="column.sortable"
            show-overflow-tooltip
          >
            <template v-slot:header="scope" >
              {{ column.label }}
              <el-tooltip v-if="column.tip" class="item" effect="dark" :content="column.tip" placement="bottom">
                <i class="el-icon-question" style="margin-left:5px;color:#9199ab" />
              </el-tooltip>
            </template>
            <template v-slot="scope">
              <span v-if="column.link" class="isClick" @click="handleCellClick(column, scope.row)">{{ scope.row[column.prop] || 0 }}</span>
              <span v-else>{{ scope.row[column.prop] || 0 }}</span>
            </template>
          </el-table-column>
        </template>
      </el-table>
    </div>
    <sca-pagination
      :hidden="pagination.total < 10"
      v-model:page="pagination.currentPage"
      v-model:limit="pagination.pageSize"
      :page-sizes="pagination.pageSizes"
      :total="pagination.total"
      @pagination="handlePageChange"
    />
  </div>

</template>

<script>

import Empty from '@/sca/src/components/Empty.vue'

export default {
  name: 'PRLocal',
  components: {
    Empty
  },
  props: {
    columns: {
      type: Array,
      default: () => {
        return []
      }
    },
    dataList: {
      type: Array,
      default: () => {
        return []
      }
    },
    pagination: {
      type: Object,
      default: () => {
        return {
          currentPage: 1,
          pageSize: 10,
          total: 0,
          pageSizes: [10, 20, 30, 50, 100, 200]
        }
      }
    }
  },
  data() {
    return {
    }
  },
  computed: {},
  watch: {},
  created() {
  },
  methods: {
    handleCellClick(column, rowInfo) {
      this.$emit(column.fnName, { prop: column.prop, data: rowInfo, param: column.param })
    },
    handlePageChange({ page, limit }) {
      this.$emit('pageChange', { page, limit })
    },
    renderHeader() {
      return (h, { column }) => {
        return h('div', { style: 'text-align:center' }, [
          h('span', column.label)
        ])
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.prTable-container{
  .isClick {
    cursor: pointer;
    color: #4971ff;
  }
}
</style>
<style lang="scss">

</style>

