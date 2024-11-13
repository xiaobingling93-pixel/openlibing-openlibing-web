<template>
  <div class="container-OperationLog">
    <el-tabs class="el-tab" v-model="activeName">
      <el-tab-pane  :label="$t('common.operationLog')" name="operationLog">
      </el-tab-pane>
    </el-tabs>
    <div class="container-log">
      <div class="header">
        <el-form
          class="container-header center"
          label-width="80px"
          :model="formInline"
        >
          <el-form-item :label="$t('log.module')">
            <el-select
              size="small"
              filterable
              @change="handleModuleChanged"
              style="width: 200px"
              v-model="formInline.model"
              :placeholder="$t('log.modulePlaceholder')"
            >
              <el-option
                v-for="item in modleList"
                :key="item"
                :label="item"
                :value="item"
              >
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('log.type')">
            <el-select
              size="small"
              filterable
              @change="handleOperationChanged"
              style="width: 200px"
              v-model="formInline.operation"
              :placeholder="$t('log.typePlaceholder')"
              clearable
            >
              <el-option
                v-for="(item, index) in actionList"
                :key="`${item.value}/${index}`"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>

          <el-form-item
            :label="$t('daily.date')"
            v-if="!isTimeExit"
          >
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
          :data="logList"
          border
          ref="logsRef"
        >
          <template slot="empty">
            <Empty />
          </template>
          <el-table-column :label="$t('daily.date')" width="160px">
            <template slot-scope="scope">
              <div>
                {{ scope.row.operationDate }}
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('log.module')">
            <template slot-scope="scope">
              <div>
                {{ scope.row.operationModule }}
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('log.type')">
            <template slot-scope="scope">
              <div>
                {{ scope.row.operation }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="备注" min-width="180px">
            <template slot-scope="scope">
              <div>
                {{ scope.row.remark }}
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('home.trigger')">
            <template slot-scope="scope">
              <div>
                {{ scope.row.userName ? scope.row.userName : '--' }}
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('common.project')">
            <template slot-scope="scope">
              <div>
                {{ renameProjectName(scope.row.projectName) || '--' }}
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('common.repo')">
            <template slot-scope="scope">
              <div
                :class="[scope.row.repoNameEn ? 'canLink' : '']"
                @click="scope.row.repoNameEn && linkRepo(scope.row)"
              >
                {{ scope.row.repoName || '--' }}
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('common.branch')">
            <template slot-scope="scope">
              <div>
                {{ scope.row.branchName || '--' }}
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
          :total="total"
          background
          layout="total , prev, pager, next , jumper"
        >
        </el-pagination>
      </div>
    </div>
  </div>
</template>

<script>
import { getLog, getOperation, getOperationModule, getOperationType, getOperationLog } from '@/majun/src/api/home'
import Empty from '@/majun/src/components/Empty.vue'
export default {
  components: {
    Empty
  },
  props: {
    timeData: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data () {
    return {
      pageNum: 1,
      pageSize: 10,
      total: 0,
      formInline: {
        model: '',
        operation: '',
        projectName: '', // 设备level
        branch: '', // 分支id
        repoName: '',
        time: ''
      },
      modleList: [
      ],
      actionList: [],
      projectList: [],
      branchList: [],
      repoList: [],
      logList: [],
      activeName: 'operationLog'
    }
  },
  computed: {
    isTimeExit () {
      if (Object.keys(this.timeData).length) {
        return true
      } else {
        return false
      }
    }
  },
  methods: {
    async getOperationModule () {
      const {result} = await getOperationModule()
      this.modleList = result || []
      this.formInline.model = this.modleList[0] || ''
    },
    handleModuleChanged () {
      this.pageNum = 1
      this.actionList = []
      this.formInline.operation = ''
      this.logList = []
      this.total = 0
      const operationModule = this.formInline.model
      getOperationType({operationModule}).then(res => {
        res.result &&
          (this.actionList = res.result.map(item => {
            return {
              label: item._id,
              value: item._id
            }
          }))
      })
      this.getLog()
    },
    getLog () {
      let operationStartDate = ''
      let operationEndDate = ''
      if (this.isTimeExit) {
        operationStartDate = this.timeData.startTime
        operationEndDate = this.timeData.endTime
      } else {
        operationStartDate = this.formInline.time ? this.formInline.time[0] : ''
        operationEndDate = this.formInline.time ? this.formInline.time[1] : ''
      }

      const operationModule = this.formInline.model
      const operation = this.formInline.operation
      const pageNum = this.pageNum
      const pageSize = this.pageSize
      const loggingModel = {
        operationStartDate,
        operationEndDate,
        operationModule,
        operation,
        pageNum,
        pageSize
      }
      getOperationLog(loggingModel).then(res => {
        const { result } = res
        this.total = result ? result.count : 0
        this.logList = result ? result.detail : []
      })
    },
    handleSizeChange (val) {
      this.pageNum = 1
      this.pageSize = val
      this.getLog()
    },
    handleOperationChanged () {
      this.pageNum = 1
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
  async mounted () {
    await this.getOperationModule()
    this.handleModuleChanged()
  }
}
</script>

<style lang="less" scoped>
.container-OperationLog{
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
.ops-view{
  .container-OperationLog{
    .el-tab{
      padding: 20px 20px 0;
    }
    .header{
      margin-bottom: 0;
      border-bottom: none;
    }
    .cl-table{
      margin: 0 20px;
    }
  }
}
</style>
