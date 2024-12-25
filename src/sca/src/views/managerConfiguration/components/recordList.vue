<template>
  <div class="table-list">
    <div class="sca-table">
      <el-table
        :data="lists"
        style="width: 100%"
        height="auto"
        :header-cell-style="{
          height: '48px'
        }"
        :row-style="{
          height: '48px',
        }"
      >
        <template v-slot:empty>
          <Empty />
        </template>
        <el-table-column
          v-for="column in tableList.log"
          :key="column.id"
          :label="column.label"
          :column-key="column.id"
          show-overflow-tooltip
        >
          <template v-slot="scope">
            <!--文件名-->
            <span v-if="column.id === 'module'">
              {{ getModuleName(scope.row[column.id]) }}
            </span>
            <span v-else>{{ scope.row[column.id] || '--' }}</span>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <sca-pagination
      :hidden="pagesConfig.total < 10"
      v-model:page="pagesConfig.pageNo"
      v-model:limit="pagesConfig.pageSize"
      :total="pagesConfig.total"
      @pagination="fetchData($event)"
    />
  </div>
</template>
<script>

import systemConfiguration from '@/sca/src/api/systemConfiguration'
import Empty from '@/sca/src/components/Empty.vue'

export default {
  name: 'RecordList',
  components: { Empty },
  props: {
    tableDatas: {
      type: Array,
      default: () => {
        return []
      },
      require: true
    },
    total: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      tableList: {
        log: [
          { label: '社区名称', id: 'community' },
          { label: '代码仓名称', id: 'repository' },
          { label: 'Module', id: 'module' },
          { label: '类别', id: 'type' },
          { label: '备注', id: 'remark' },
          { label: '创建者', id: 'creator' },
          { label: '更新时间', id: 'updateTime' }
        ]
      },
      lists: [],
      pagesConfig: {
        pageNo: 1,
        pageSize: 10,
        total: 0
      }
    }
  },
  watch: {
    'tableDatas': {
      handler(val) {
        this.init()
      },
      deep: true
    }
  },
  methods: {
    init() {
      this.lists = this.tableDatas
      this.pagesConfig.total = this.total
    },

    // 后台分页
    fetchData(pages) {
      const pageNo = pages && pages.page || 1
      const pageSize = pages && pages.limit || 10
      this.getLogList(pageNo, pageSize)
    },
    getLogList(pageNo, pageSize) {
      const params = {
        pageNo: pageNo,
        pageSize: pageSize
      }
      this.tableLoading = true
      systemConfiguration.getLogList(params).then(res => {
        this.tableLoading = false
        const data = res && res.data && res.data.list || []
        this.total = res && res.data && res.data.total || 0
        this.lists = data
      })
    },
    getModuleName(value) {
      const obj = {
        COMMUNITY: '社区代码仓模块',
        USER: '用户模块',
        SHIELD: '屏蔽规则模块',
        SNIPPETS: '屏蔽代码片段'
      }
      return obj[value]
    }
  }
}
</script>

<style lang="scss" scoped>
@import "@/sca/src/styles/mixin.scss";
@import "@/sca/src/styles/variables.scss";
</style>
