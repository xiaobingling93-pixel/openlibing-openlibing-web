<template>
  <div class="container-loginLogout-log">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane :label="$t('common.loginLog')" name="login">
      </el-tab-pane>
      <el-tab-pane :label="$t('common.logoutLog')" name="logout">
      </el-tab-pane>
    </el-tabs>
    <div class="container-log">
      <div class="header">
        <el-form
          class="container-header center"
          label-width="50px"
          :model="formInline"
        >
          <el-form-item :label="$t('daily.date')" class="select-item">
            <el-date-picker
              size="small"
              style="width: 380px"
              v-model="formInline.time"
              type="datetimerange"
              :range-separator="$t('daily.to')"
              :start-placeholder="$t('daily.start')"
              :end-placeholder="$t('daily.end')"
              value-format="yyyy-MM-dd HH:mm:ss"
              @change="handleTimeChange"
            >
            </el-date-picker>
          </el-form-item>
        </el-form>
      </div>
      <div class="cl-table">
        <el-table
          :data="tableData"
          border
          ref="logsRef"
        >
          <template slot="empty">
            <Empty />
          </template>
          <el-table-column :label="$t('daily.date')">
            <template slot-scope="scope">
              <div class="center">
                {{ scope.row.operationDate }}
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('common.userManage')">
            <template slot-scope="scope">
              <div class="center">
                {{ scope.row.userName }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="IP">
            <template slot-scope="scope">
              <div class="center">
                {{ scope.row.ip }}
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('title.resolution')" v-if="activeName === 'login'">
            <template slot-scope="scope">
              <div class="center">
                {{ scope.row.width }}*{{ scope.row.height }}
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('title.operationalInformation')">
            <template slot-scope="scope">
              <div class="center" v-if="scope.row.isTimeOut">
                <span v-if="scope.row.isTimeOut === '1'">{{ $t('title.TimedOutExit') }}</span>
                <span v-if="scope.row.isTimeOut === '2'">{{ $t('title.RemoteLogin') }}</span>
                <span v-if="scope.row.isTimeOut === '3'">{{ $t('title.RepeatedLogin') }}</span>
              </div>
              <div class="center" v-else>
                {{ activeName === 'login' ? $t('title.LoginSucceeded') : $t('title.ExitSuccessful') }}
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="cl-pagination">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pageNum"
          :page-sizes="[10, 20, 50,100]"
          :page-size="pageSize"
          :total="finnalToal"
          background
          layout="total , prev, pager, next , jumper"
        >
        </el-pagination>
      </div>
    </div>
  </div>
</template>

<script>
import { getOperationLog } from '@/majun/src/api/home'
import Empty from '@/majun/src/components/Empty.vue'
export default {
  components: {
    Empty
  },
  data () {
    return {
      pageNum: 1,
      pageSize: 10,
      total: 0,
      formInline: {
        operation: '',
        projectName: '', // 设备level
        branch: '', // 分支id
        repoName: '',
        time: '',
        name: ''
      },
      modleList: [],
      actionList: [],
      projectList: [],
      branchList: [],
      repoList: [],
      logList: [],
      tableData: [],
      finnalToal: 0,
      activeName: 'login'
    }
  },
  computed: {},
  methods: {
    handleClick () {
      this.pageNum = 1
      this.total = 0
      this.formInline.time = []
      this.getLog()
    },
    async getLog () {
      const operationStartDate =
        this.formInline.time ? this.formInline.time[0] : ''
      const operationEndDate =
       this.formInline.time ? this.formInline.time[1] : ''
      const operationModule = this.activeName === 'login' ? '登录日志' : '登出日志'
      const operation = this.formInline.operation
      const pageNum = this.pageNum
      const pageSize = this.pageSize
      const userName = this.formInline.name
      const loggingModel = {
        operationStartDate,
        operationEndDate,
        operationModule,
        operation,
        pageNum,
        pageSize,
        userName
      }
      const { result } = await getOperationLog(loggingModel)
      this.total = (result && result.count) || 0
      this.logList = (result && result.detail) || []
      this.tableData = this.logList.length
        ? JSON.parse(JSON.stringify(this.logList))
        : []
      this.finnalToal = this.total
    },
    handleSearch () {
      this.pageNum = 1
      this.getLog()
    },
    handleSizeChange (val) {
      this.pageNum = 1
      this.pageSize = val
      this.getLog()
    },
    handleCurrentChange (val) {
      this.pageNum = val
      this.getLog()
    },
    handleTimeChange () {
      this.pageNum = 1
      this.getLog()
    }
  },
  mounted () {
    this.getLog()
  }
}
</script>

<style lang="less" scoped>
.container-loginLogout-log{
  height: 100%;
}
.container-log {
  background-color: #ffffff;
  border-radius: 4px;
  padding: 16px 0;
  height: calc(100% - 80px);
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    padding: 0 20px 16px 20px;
    border-bottom: 1px solid #CFD5E3;
  }
  .cl-pagination {
    padding: 0 20px;
    margin-top: 30px;
    text-align: right;
  }
}
</style>
<style lang="less">
.backend-main .container-log .el-table .el-table__body-wrapper{
  max-height: calc(100vh - 400px);
}
</style>
