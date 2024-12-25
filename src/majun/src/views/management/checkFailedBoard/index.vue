<template>
  <div class="checkFailedBoard-container">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane :label="$t('controlCenter.Dailycheck')" name="full">
      </el-tab-pane>
      <el-tab-pane :label="$t('controlCenter.Incrementcheck')" name="inc">
      </el-tab-pane>
    </el-tabs>
    <div class="checkFailedBoard-main">
      <el-form
        label-width="50px"
        :model="formInline"
      >
        <el-form-item :label="$t('home.project')" class="select-item">
          <el-select
            filterable
            @change="handleProjectChange"
            style="width: 100%"
            v-model="formInline.projectName"
            clearable
            :placeholder="$t('home.hint.plzSelectPro')"
          >
            <el-option
              v-for="(item, key) in projectList"
              :key="key"
              :label="renameProjectName(key)"
              :value="key"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('common.repo')" class="select-item">
          <el-select
            style="width: 100%"
            filterable
            v-model="formInline.repoName"
            @change="search"
            :placeholder="$t('home.hint.plzSelectRepo')"
            clearable
          >
            <el-option
              v-for="(item, index) in repoList"
              :key="`${item}/${index}`"
              :label="item"
              :value="item"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('daily.date')" class="select-item">
          <el-date-picker
            size="small"
            style="width: 380px"
            v-model="formInline.time"
            type="datetimerange"
            :range-separator="$t('daily.to')"
            :start-placeholder="$t('daily.start')"
            :end-placeholder="$t('daily.end')"
            value-format="yyyy-MM-dd"
            @change="search"
          >
          </el-date-picker>
        </el-form-item>
      </el-form>
      <div class="cl-table">
        <my-table
          ref="checkFailedBoardTable"
          v-loading="tableLoading"
          :dataList="tableData"
          :columns="tableColumns"
          :pagination="{
            currentPage: pageNum,
            pageSizes: [10, 20, 50, 100],
            pageSize: pageSize,
            layout: 'total, sizes, prev, pager, next, jumper',
            total: total
          }"
          border
          height="100%"
          @sizeChange="handleSizeChange"
          @pageChange="handleCurrentChange"
        />
      </div>
    </div>
  </div>
</template>

<script>
import myTable from '@/majun/src/components/myTable.vue'
import { getCheckFailedBoard, getProjectAndRepo } from '@/majun/src/api/home'
import { columns } from './columns.js'
import { windowOpenNewTab } from '@/majun/src/utils/until';
export default {
  data () {
    return {
      activeName: 'full',
      formInline: {
        projectName: '',
        repoName: '',
        time: []
      },
      projectList: {},
      repoList: [],
      pageNum: 1,
      pageSize: 10,
      total: 0,
      tableLoading: false,
      tableData: []
    }
  },
  components: { myTable },
  computed: {
    tableColumns() {
      let arr = []
      if(this.activeName === 'inc') {
        arr = [{
            label: 'incrementView.pr',
            prop: 'mrId',
            link: true,
            url: 'mrUrl'
          }].concat(columns)
      } else {
        arr = columns
      }
      return arr
    }
  },
  watch: {

  },
  methods: {
    handleClick () {
      this.projectList = {}
      this.repoList = []
      this.formInline = {
        projectName: '',
        repoName: '',
        time: []
      }
      this.getProjectList()
      this.search()
    },
    handleProjectChange (val) {
      this.formInline.repoName = ''
      this.repoList = this.projectList[val]
      this.search()
    },
    handleSizeChange (val) {
      this.pageSize = val
      this.search()
    },
    handleCurrentChange (val) {
      this.pageNum = val
      this.getTableData()
    },
    search () {
      this.pageNum = 1
      this.getTableData()
    },
    getTableData () {
      this.tableLoading = true
      const { projectName, repoName, time } = this.formInline
      const data = {
        projectName,
        repoName,
        startTime: time && time.length ? time[0] : '',
        endTime: time && time.length ? time[1] : '',
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        type: this.activeName
      }
      getCheckFailedBoard(data).then(res => {
        if (res && res.code === 200) {
          const { total, data } = res.result
          this.total = total
          this.tableData = data
        }
        this.tableLoading = false
      })
    },
    getProjectList () {
      getProjectAndRepo(this.activeName).then(res => {
        if (res && res.code === 200) {
          this.projectList = { ...res.result }
        } else {
          this.projectList = {}
          this.repoList = []
        }
      })
    }
  },
  mounted () {
    this.getProjectList()
    this.getTableData()
  }
}
</script>
<style lang="less" scoped>
.checkFailedBoard-container{
  height: 100%;
  .checkFailedBoard-main{
    background-color: #ffffff;
    border-radius: 4px;
    padding: 16px 0;
    height: calc(100% - 80px);
    .el-form {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      margin-bottom: 18px;
      padding: 0 20px 16px 20px;
      border-bottom: 1px solid #CFD5E3;
    }
    .cl-table{
      height: calc(100% - 130px);
      .cve-table{
        height: 100%;
        /deep/.marginTop10{
          text-align: right;
          margin-top: 20px;
        }
      }
    }
  }
}
</style>

<style lang="less">

</style>
