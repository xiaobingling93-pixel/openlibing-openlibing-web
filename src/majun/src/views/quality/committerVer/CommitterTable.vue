<template>
  <div class="committer-tabel">
    <div class="table">
      <el-table :data="tableData" border class="committerTabel">
        <template slot="empty">
          <Empty />
        </template>
        <template v-if="type === 'prTable'||type === 'prReviewTable'">
          <el-table-column
            v-for="item in tableHeader"
            :key="item.label"
            :prop="item.value"
            :label="$t(item.label)"
            :render-header="
              (h, { column }) => renderHeaderMethods(h, column, $t(item.explain))
            "
            show-overflow-tooltip
            :sortable="item.sortable"
            :width="item.width"
          >
            <template slot-scope="{ row }">
              <template v-if="item.value === 'repoName'">
                <a :href="row.repoUrl" target="_blank" rel="noopener noreferrer" class="ellipsis">
                  {{ row[item.value] || (row[item.value] === 0 ? 0 : '--') }}
                </a>
              </template>
              <template v-else-if="item.label === 'PR总数'">
                <span
                  style="color:#4971ff;cursor:pointer"
                  @click="openDialog(row, item.value, item.prop)"
                >
                  {{ row[item.value] || (row[item.value] === 0 ? 0 : '--') }}
                </span>
              </template>
              <template v-else-if="item.label === '不合规总数'">
                <span>
                  {{ row[item.value] || (row[item.value] === 0 ? 0 : '--') }}
                </span>
              </template>
              <template
                v-else-if="
                  typeof row[item.value] === 'number' && row[item.value] > 0
                "
              >
                <span
                  @click="openDialog(row, item.value, item.prop)"
                  style="color:#F06077;text-decoration: underline;cursor:pointer"
                >
                  {{ row[item.value] || (row[item.value] === 0 ? 0 : '--') }}
                </span>
              </template>
              <template v-else>
                {{ row[item.value] || (row[item.value] === 0 ? 0 : '--') }}
              </template>
            </template>
          </el-table-column>
        </template>
        <template v-else>
          <el-table-column
            v-for="item in tableHeader"
            :key="item.label"
            :prop="item.value"
            :label="$t(item.label)"
            :render-header="
              (h, { column }) => renderHeaderMethods(h, column, $t(item.explain))
            "
            show-overflow-tooltip
          >
            <template slot-scope="{ row }">
              <template v-if="item.label === '累计更改代码行数'">
                {{ ~~row.addLine + ~~row.delLine }}
              </template>
              <template v-else-if="item.value === 'avgPulledPrByDay'">
                {{
                  (row[item.value] && row[item.value].toFixed(4)) ||
                    (row[item.value] === 0 ? 0 : '--')
                }}
              </template>
              <template v-else>{{
                row[item.value] || (row[item.value] === 0 ? 0 : '--')
              }}</template>
            </template>
          </el-table-column>
        </template>
      </el-table>
      <div style="text-align:right;margin-top:20px" v-if="total>0">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pageNum"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pageSize"
          :total="total"
          background
          layout="total ,sizes, prev, pager, next , jumper"
          class="pagination"
        >
        </el-pagination>
      </div>
    </div>
  </div>
</template>

<script>
import {
  getComiitterTableData,
  getDeveloperTableData,
  getPrTableData
} from '@/majun/src/api/committer'
import Empty from '@/majun/src/components/Empty.vue'
export default {
  watch: {
    params: {
      deep: true,
      immediate: true,
      handler () {
        this.parentGetDetal()
      }
    }
  },
  components: { Empty },
  props: {
    title: {
      type: String
    },
    tableHeader: {
      type: Array,
      defalut: () => {
        return []
      }
    },
    type: {
      type: String
    },
    params: {
      type: Object,
      defalut: () => {
        return {}
      }
    }
  },
  data () {
    return {
      tableData: [],
      pageNum: 1,
      pageSize: 10,
      total: 0
    }
  },
  methods: {
    openDialog (row, value, prop) {
      this.$emit('dialogShow', {
        type: this.type,
        param: {
          branch: row.branch,
          selectedField: prop || value,
          url: row.repoUrl,
          projectName: row.projectName,
          repoName: row.repoName
        }
      })
    },
    handleSizeChange (val) {
      this.pageNum = 1
      this.pageSize = val
      this.getDetal()
    },
    handleCurrentChange (val) {
      this.pageNum = val
      this.getDetal()
    },
    reset () {
      this.pageNum = 1
      this.pageSize = 10
    },
    parentGetDetal () {
      this.reset()
      if(this.type === 'prReviewTable' && !this.params.projectName){
        return
      }else{
        this.getDetal()
      }
    },
    getDetal () {
      switch (this.type) {
        case 'comiitterTable':
          this.getComiitterTableData()
          break
        case 'developerTable':
          this.getDeveloperTableData()
          break
        case 'prTable':
          this.getPrTableData()
        case 'prReviewTable':
          this.getPrTableData({prReview:'type'})
      }
    },
    // 获取表格数据
    async getComiitterTableData () {
      const { result } = await getComiitterTableData({
        pageSize: this.pageSize,
        pageNum: this.pageNum,
        ...this.params
      })
      let resData = []
      if (result && result.map) {
        const keys = Object.keys(result.map)
        keys &&
          keys.length &&
          keys.forEach(key => {
            resData.push(result.map[key])
          })
      }
      this.total = result ? result.total : 0
      this.tableData = (result && result.list) ? result.list : resData
    },
    async getDeveloperTableData () {
      const { result } = await getDeveloperTableData({
        pageSize: this.pageSize,
        pageNum: this.pageNum,
        ...this.params
      })
      this.total = result ? result.total : 0
      let resData = []
      if (result && result.map) {
        const keys = Object.keys(result.map)
        resData = keys.map(key => result.map[key])
      }
      this.tableData = resData
    },
    async getPrTableData (data) {
      const {
        result: { total, list }
      } = await getPrTableData({
        pageSize: this.pageSize,
        pageNum: this.pageNum,
        ...this.params,
        ...data
      })
      this.total = total
      this.tableData = list
    },
    renderHeaderMethods (h, column, explain) {
      if (explain) {
        return h('div', [
          h('span', column.label),
          h(
            'el-tooltip',
            {
              undefined,
              props: {
                undefined,
                effect: 'dark',
                placement: 'top',
                content: ''
              }
            },
            [
              h('div', { slot: 'content', style: 'max-width: 300px;line-height: 20px;' }, [explain]),
              h('i', {
                undefined,
                class: 'el-icon-question'
              })
            ]
          )
        ])
      }
      return h('div', column.label)
    }
  }
}
</script>

<style lang="less" scoped>
.committer-tabel {
  background: white;
  border-radius: 6px;
  margin: 5px 10px 5px 0;
  .title {
    // font-size: 18px;
    color: #191a36;
    font-weight: bold;
    line-height: 74px;
    border-bottom: 1px solid #eef0f1;
    padding-left: 20px;
  }
  .table {
    padding: 20px;
  }
}
</style>
<style lang="less">
// elTable
.el-table.committerTabel{
  border-top: none;
  border-left: none;
  &::before{
    height: 0px;
  }
  .el-table__header-wrapper{
    border: 1px solid #EEF0F1;
    border-bottom: none;
  }
  //table body
  .el-table__body-wrapper{
    // max-height: calc(100vh - 320px);
    // height: auto;
    // overflow: auto;
  }
  th.el-table__cell > .cell,
  td > .cell {
    min-height: 48px;
    padding: 4px 20px;
    font-size: 14px;
    font-weight: 500;
    display: flex;
    align-items: center;
    color: #000000;
    span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    a{
      color:#4971FF;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .buttonIcon{
      color: #000;
      font-size: 15px;
    }
  }
  .el-table__header{
    tr th{
      background-color: #F2F5FC;
      border-right: 1px solid #EEF0F1;
      .cell {
        font-weight: bold;
        color: #191A36;
        .el-icon-question{
          color: #909bad;
          margin-left: 5px;
        }
      }
    }
  }
  .el-table__body {
    tr.el-table__row {
      td {
        border-bottom-color: #EEF0F1;
        border-right-color: transparent;
      }
      &:hover td {
        background-color: #f2f4fc;
      }
    }
  }
}
</style>
