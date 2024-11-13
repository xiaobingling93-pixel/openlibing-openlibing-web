<template>
  <div class="alarm-monitoring">
    <div class="header">
      <el-form class="container-header" label-width="80px" :model="formInline">
        <el-form-item label="类型" class="select-item">
          <el-select
            size="small"
            filterable
            @change="handleTypeChanged"
            style="width: 200px"
            v-model="formInline.type"
            clearable
            placeholder="请选择类型"
          >
            <el-option
              @click.native="handleSelectType(item, false)"
              v-for="item in typeList"
              :key="item"
              :label="getTypeDescription(item)"
              :value="item"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="formInline.status"
            size="small"
            @change="handleStatusChanged"
            clearable
          >
            <el-option
              @click.native="handleSelectStatus"
              label="未屏蔽"
              value="1"
            />
            <el-option
              @click.native="handleSelectStatus"
              label="已屏蔽"
              value="0"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('daily.date')" class="select-item">
          <el-date-picker
            style="width: 380px"
            v-model="formInline.time"
            type="datetimerange"
            :range-separator="$t('daily.to')"
            :start-placeholder="$t('daily.start')"
            :end-placeholder="$t('daily.end')"
            value-format="yyyy-MM-dd HH:mm:ss"
            size="small"
            @change="handleTimeChange"
          >
          </el-date-picker>
        </el-form-item>
      </el-form>
      <div class="button">
        <el-button
          type="primary"
          :disabled="!tableSelectd.length"
          @click="shield()"
          >{{ $t('staticCheck.BatchBlocking') }}</el-button
        >
      </div>
    </div>
    <div class="cl-table">
      <el-table
        ref="alarmTable"
        border
        :data="tableList"
        height="auto"
        @selection-change="handleSelectionChange"
      >
        <template slot="empty">
          <Empty />
        </template>
        <el-table-column type="selection" width="55"> </el-table-column>
        <el-table-column label="日期" width="180">
          <template slot-scope="{ row }">
            {{ row.date }}
          </template>
        </el-table-column>
        <el-table-column label="类型" width="200">
          <template slot-scope="{ row }">
            {{ getTypeDescription(row.type) }}
          </template>
        </el-table-column>
        <el-table-column label="详情">
          <template slot-scope="{ row }">
            <div class="detail-data">
              <div v-if="row.data.fullData">
                {{ row.data.fullData }}
              </div>
              <div v-if="row.data.issueCount">
                {{ row.data.issueCount }}
              </div>
              <div v-if="row.data.unResolvedIssueCount">
                {{ row.data.unResolvedIssueCount }}
              </div>
              <div v-if="row.data.executeTime">
                {{ row.data.executeTime }}
              </div>
              <div v-if="row.data.fullCheckTime">
                {{ row.data.fullCheckTime }}
              </div>
              <div v-if="row.data.incData">
                {{ row.data.incData }}
              </div>
              <div v-if="row.data.totalConnections">
                {{ row.data.totalConnections }}
              </div>
              <div v-if="row.data.date">
                {{ row.data.date }}
              </div>
              <div v-if="row.data.incDate">
                {{ row.data.incDate }}
              </div>
              <div v-if="row.data.incCheckTime">
                {{ row.data.incCheckTime }}
              </div>
              <div v-if="row.data.detailIssueCount">
                {{ row.data.detailIssueCount }}
              </div>
              <div v-if="row.data.summaryIssueCount">
                {{ row.data.summaryIssueCount }}
              </div>
              <!-- <div v-if="row.data.openMajunDetailUrl">
                <a :href="row.data.openMajunDetailUrl" target="_blank"
                 rel="noopener noreferrer"
                  >detai地址</a
                >
              </div> -->
            </div>
          </template>
        </el-table-column>
        <el-table-column label="地址" width="180px">
          <template slot-scope="{ row }">
            <div v-if="row.data.openMajunSummaryUrl">
              <a :href="row.data.openMajunSummaryUrl" target="_blank" rel="noopener noreferrer"
                >summary地址</a
              >
              <!-- {{ row.data.openMajunDetailUrl }} -->
            </div>
            <div v-if="row.data.prUrl">
              <a :href="row.data.prUrl" target="_blank" rel="noopener noreferrer">码云地址</a>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="180px">
          <template slot-scope="{ row }">
            <div :class="['statusResult', { active: row.status === 0}]">
              {{ row.status === 0 ? '已屏蔽' : '未屏蔽' }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="备注" width="200px">
          <template slot-scope="{ row }">
            {{ row.memo || '--' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100px" fixed="right">
          <template slot-scope="{ row }">
            <el-button type="text" @click="shield(row)">
              {{ $t('staticCheck.scanning.shield') }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="cl-pagenation">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="formInline.pageCurrent"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="formInline.pageSize"
        :total="total"
        background
        layout="total ,sizes, prev, pager, next , jumper"
      >
      </el-pagination>
    </div>
    <div class="cl-dialog">
      <el-dialog
        :title="$t(dialogTitle)"
        :visible.sync="dialogVisible"
        width="600px"
        :destroy-on-close="true"
        custom-class="backendDialog"
      >
        <el-form
          :rules="dialogForm.rules"
          :model="dialogForm"
          label-width="80px"
          ref="dialogForm"
          label-position="left"
        >
          <el-form-item label="是否屏蔽" prop="isShield">
            <el-radio v-model="dialogForm.isShield" :label="0">是</el-radio>
            <el-radio v-model="dialogForm.isShield" :label="1">否</el-radio>
          </el-form-item>
          <el-form-item label="备注" prop="remark">
            <el-input
              type="textarea"
              :autosize="{ minRows: 6 }"
              maxlength="500"
              placeholder="请输入备注"
              v-model="dialogForm.remark"
              :disabled="dialogForm.confirmStatus === '0'"
            />
          </el-form-item>
        </el-form>
        <div class="dialogBtns">
          <el-button type="primary" @click="sureSubmit()"
            >确定</el-button
          >
          <el-button type="info" @click="cancelSubmit()">取消</el-button>
        </div>
      </el-dialog>
    </div>
  </div>
</template>
<script>
import { getAlarmInfo, getAlarmType, updateAlarmStatus } from '@/majun/src/api/home'
import Empty from '@/majun/src/components/Empty.vue'
export default {
  components: {
    Empty
  },
  data () {
    return {
      tableSelectd: [],
      tableList: [],
      total: 0,
      formInline: {
        time: '',
        pageSize: 10,
        pageCurrent: 1,
        date: '',
        type: '',
        status: ''
      },
      typeDescription: {
        prCommentMonitor: '码云pr回填失败',
        mongoDBConnectMonitor: 'mongoDB连接数超1000',
        incTimeCheck: '门禁检查超过5分钟',
        fullTimeCheck: '全量检查超过一小时',
        issueFullMonitor: '全量detail和summary问题数不一致',
        issueIncMonitor: '增量detail和summary问题数不一致',
        incOverOneHourNoDataMonitor: '门禁检查工作异常',
        scaPrCommentMonitor: 'SCA码云pr回填失败'
      },
      typeList: [],
      // 弹窗
      dialogVisible: false,
      dialogTitle: 'staticCheck.scanning.shield',
      dialogForm: {
        rules: {},
        isShield: 0,
        remark: ''
      },
      select: []
    }
  },
  mounted () {
    this.getAlarmType()
    this.getAlarmInfo()
  },
  methods: {
    handleSelectionChange (val) {
      this.tableSelectd = val
    },
    // 屏蔽数据
    shield (row) {
      if (row) {
        this.select = [row]
        this.dialogTitle = 'staticCheck.scanning.shield'
        this.dialogForm.remark = row.memo
        this.dialogForm.isShield = row.status === 0 ? row.status : 1
        this.dialogVisible = true
      } else {
        this.select = this.tableSelectd
        this.dialogTitle = 'staticCheck.BatchBlocking'
        this.dialogForm.remark = ''
        this.dialogForm.isShield = 0
        this.dialogVisible = true
      }
    },
    async sureSubmit () {
      // this.select = this.dialogTitle === '批量屏蔽' ? this.tableSelectd : []
      let data = this.select.map(item => {
        return {
          id: item.id,
          newStatus: this.dialogForm.isShield,
          memo: this.dialogForm.remark
        }
      })
      await updateAlarmStatus(data)
      this.dialogVisible = false
      this.$refs.alarmTable.clearSelection()
      this.getAlarmInfo()
    },
    cancelSubmit () {
      this.dialogVisible = false
    },
    getTypeDescription (type) {
      return this.typeDescription[type] || type
    },
    async getAlarmInfo () {
      const data = {
        startTime:
          this.formInline.time && this.formInline.time[0]
            ? this.formInline.time[0]
            : '',
        endTime:
          this.formInline.time && this.formInline.time[1]
            ? this.formInline.time[1]
            : '',
        pageSize: this.formInline.pageSize,
        pageCurrent: this.formInline.pageCurrent,
        monitorType: this.formInline.type,
        status: this.formInline.status === '' ? null : this.formInline.status
      }
      const { result } = await getAlarmInfo(data)
      this.tableList = result.data
      this.total = result.count
    },
    // 分页
    handleSizeChange (val) {
      this.formInline.pageCurrent = 1
      this.formInline.pageSize = val
      this.getAlarmInfo()
    },
    handleCurrentChange (val) {
      this.formInline.pageCurrent = val
      this.getAlarmInfo()
    },
    handleTypeChanged () {
      if (!this.formInline.type) {
        this.formInline.pageCurrent = 1
        this.getAlarmInfo()
      }
    },
    handleSelectType () {
      this.formInline.pageCurrent = 1
      this.getAlarmInfo()
    },
    handleStatusChanged () {
      if (!this.formInline.status) {
        this.formInline.pageCurrent = 1
        this.getAlarmInfo()
      }
    },
    handleSelectStatus () {
      this.formInline.pageCurrent = 1
      this.getAlarmInfo()
    },
    handleProChanged () {
      if (!this.formInline.projectName) {
        this.repoList = this.branchList = []
        this.formInline.repoName = ''
        this.formInline.branch = ''
        this.formInline.pageCurrent = 1
        this.getAlarmInfo()
      }
    },
    handleSelectPro () {
      this.repoList = this.branchList = []
      this.repoList = Object.keys(this.projectList[this.formInline.projectName])
      this.formInline.repoName = ''
      this.formInline.branch = ''
      this.formInline.pageCurrent = 1
      this.getAlarmInfo()
    },
    handleSelectRepo () {
      this.branchList = []
      this.formInline.branch = ''
      const { projectName, repoName } = this.formInline
      this.branchList = this.projectList[projectName][repoName]
      this.getAlarmInfo()
    },
    handleRepoChanged () {
      if (!this.formInline.repoName) {
        this.branchList = []
        this.formInline.branch = ''
        this.getAlarmInfo()
      }
    },
    handleSelectBranch () {
      this.getAlarmInfo()
    },
    handleBranchChanged () {
      if (!this.formInline.branch) {
        this.getAlarmInfo()
      }
    },
    handleTimeChange () {
      this.formInline.pageCurrent = 1
      this.getAlarmInfo()
    },
    async getAlarmType () {
      const { result } = await getAlarmType()
      this.typeList = result
    }
  }
}
</script>
<style lang="less" scoped>
.alarm-monitoring {
  background-color: #ffffff;
  border-radius: 4px;
  padding: 16px 0;
  height: auto;
  min-height: 100%;
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    padding: 0 20px 16px 20px;
    border-bottom: 1px solid #CFD5E3;
  }
  .cl-table{
    padding: 0 20px;
    .statusResult{
      padding: 2px 7px;
      font-size: 14px;
      border-radius: 11px;
      background-color: rgba(26, 183, 103, 0.1);
      color: #1AB767;
      &.active{
        background-color: rgba(191, 196, 209, 0.1);
        color: #BEC4D0;
      }
    }
    /deep/.el-table__body-wrapper{
      height: auto !important;
    }
  }
  .container-header {
    // justify-content: flex-end;
    display: flex;
    flex-wrap: wrap;
  }
  .cl-pagenation {
    padding: 0 20px;
    margin-top: 30px;
    text-align: right;
  }
  .detail-data {
    display: flex;
    flex-wrap: wrap;
    div:not(:last-of-type) {
      margin-right: 15px;
    }
  }
}
</style>
