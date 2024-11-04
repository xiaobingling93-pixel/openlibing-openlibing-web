<template>
  <div class="service-record cve-container">
    <div class="page-title">{{ $t('feedBack.historyService') }}</div>
    <el-form class="form" label-width="140px" :model="formInline">
      <el-form-item :label="$t('workbench.questionType')" class="select-item">
        <el-radio-group v-model="formInline.type" :disabled="disabledForm" size="small">
          <el-radio @click.native="typeChange" v-for="item in formInline.typeList" :key="item.value" :label="item.name"
            border>{{ $t(item.label) }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="$t('feedBack.serviceName')" class="select-item">
        <el-select size="small" filterable :disabled="disabledForm" @change="handleChanged" style="width: 200px"
          v-model="formInline.service" :placeholder="$t('log.modulePlaceholder')" clearable>
          <el-option v-for="(item, index) in feedbackModuleList" :key="`${item.value}/${index}`" :label="item.name"
            :value="item.name">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('feedBack.deliveryPerson')" class="select-item">
        <el-select size="small" filterable @change="handleChanged" style="width: 200px" v-model="listNumber"
          :placeholder="$t('common.pleaseSlect')">
          <el-option :label="$t('CVETable.all')" value="3"></el-option>
          <el-option :label="$t('feedBack.myBill')" value="0"></el-option>
          <el-option :label="$t('feedBack.inputBill')" value="4"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('cve.status')" class="select-item">
        <el-select size="small" filterable @change="handleChanged" style="width: 200px" v-model="formInline.status"
          :placeholder="$t('common.pleaseSlect')">
          <el-option :label="$t('feedBack.ToBeAllocated')" value="0"></el-option>
          <el-option :label="$t('feedBack.Processing')" value="1"></el-option>
          <el-option :label="$t('feedBack.ToBeVerified')" value="2"></el-option>
          <el-option :label="$t('feedBack.Closed')" value="3"></el-option>
        </el-select>
      </el-form-item>
    </el-form>
    <div class="cve-table">
      <el-table
        :data="recordData"
        ref="logsRef"
        height="auto"
      >
        <template slot="empty">
          <Empty />
        </template>
        <el-table-column :label="$t('workbench.title')" show-overflow-tooltip>
          <template slot-scope="scope">
            {{ scope.row.title }}
          </template>
        </el-table-column>
        <el-table-column :label="$t('ruleConfigure.createTime')" min-width="90">
          <template slot-scope="scope">
            <div>
              {{ scope.row.createDate }}
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('workbench.questionType')">
          <template slot-scope="scope">
            <div>
              {{ scope.row.problemType }}
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('feedBack.module')">
          <template slot-scope="scope">
            <div>
              {{ scope.row.serviceModule }}
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('issueTrack.exhibitor')">
          <template slot-scope="scope">
            <div>
              {{ scope.row.createrName }}
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('issueTrack.dataEntryClerk')" v-if="listNumber !== '0'">
          <template slot-scope="scope">
            <div>
              {{ scope.row.enteredOersonName || '-' }}
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('issueTrack.handler')">
          <template slot-scope="scope">
            <div>
              {{ scope.row.header || '--' }}
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('feedBack.progressRate')">
          <template slot-scope="scope">
              <el-progress style="flex:1" :percentage="Number(scope.row.progress) || 0"></el-progress>
          </template>
        </el-table-column>
        <el-table-column :label="$t('cve.status')" width="100">
          <template slot-scope="scope">
            <el-tag :type="statusFormat(scope.row.status).color" size="small">
              {{ statusFormat(scope.row.status).value }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('platformRelease.operation')" width="200">
          <template slot-scope="scope">
            <div style="display:flex;align-items:center">
              <span @click="readDetail(scope.row)" style="color:#4971ff;cursor:pointer">
                {{ $t('staticCheck.list.detail') }}
              </span>
              <el-tooltip effect="dark" :content="$t('platformRelease.modify')" placement="top" v-clearTip v-show="isOwnBill(scope.row)">
                <img src="@/majun/src/assets/images/feedback/修改图标.png" @click="
                    !(scope.row.status >= 1) && updateRecord(scope.row, 'editor')
                  " style="height:14px;padding-left:14px;cursor:pointer" v-if="scope.row.status < 1" />
              </el-tooltip>
              <el-tooltip v-clearTip effect="dark" :content="$t('feedBack.RevocationBill')" placement="top" v-show="isOwnBill(scope.row)">
                <img src="@/majun/src/assets/images/feedback/撤回.png" @click="scope.row.status === 0 && repealRecord(scope.row)"
                  style="height:14px;padding-left:14px;cursor:pointer" v-if="scope.row.status === 0" />
              </el-tooltip>
              <el-tooltip v-clearTip effect="dark" :content="$t('feedBack.CloseBill')" placement="top" v-show="isOwnBill(scope.row)">
                <div>
                  <img src="@/majun/src/assets/images/feedback/关闭.png" @click="!handleCloseBill(scope.row) && delRecord(scope.row)"
                    style="height:14px;padding-left:14px;cursor:pointer" v-if="!handleCloseBill(scope.row)" />
                </div>
              </el-tooltip>
              <el-tooltip effect="dark" :content="$t('feedBack.ReBill')" placement="top" v-clearTip v-show="isOwnBill(scope.row)">
                <div>
                  <img v-if="scope.row.status === 3" src="@/majun/src/assets/images/feedback/重新提交.png" @click="
                      scope.row.status === 3 &&
                        updateRecord(scope.row, 'recommit')
                    " style="height:14px;padding-left:14px;cursor:pointer" />
                </div>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="pageNum"
      :page-sizes="[10, 20, 50,100]"
      :page-size="pageSize"
      :total="total"
      background
      layout="total , prev, pager, next , jumper"
      class="foot"
    >
    </el-pagination>
    <el-drawer
      :visible.sync="drawerShow"
      direction="rtl"
      size="1000px"
      :destroy-on-close="true"
      v-if="drawerShow"
    >
      <div slot="title" class="drawer-header">
        <p class="drawer-title">{{ $t('feedBack.ServiceDetails') }}</p>
        <div class="notice" v-if="currentRecord.status === 1">
          <div>
            <img src="../../assets/images/feedback/时间.png" />
            <span v-if="closeSupportListTime(currentRecord.waitVerifyTime)">{{ $t('feedBack.closeOrder') }}<span style="color: #FAB623">{{
                closeSupportListTime(currentRecord.waitVerifyTime)
              }}</span>{{ $t('cve.day') }}</span>
            <span v-else>{{ $t('feedBack.orderToClose') }}!!!</span>
          </div>
        </div>
      </div>
      <ServiceRecordDetail :currentRecord="currentRecord" />
    </el-drawer>
    <div class="majun-dialog">
      <el-dialog
        v-if="dialogVisible"
        :visible.sync="dialogVisible"
        :title="$t('feedBack.conmment')"
        width="600px"
      >
        <el-form
          class="dialog-form"
          ref="dialogFormRef"
          :model="dialogForm"
          :rules="ruleList"
        >
          <el-form-item
            :label="$t('feedBack.yourEvaluation')+'：'"
            prop="star"
            class="dialog-star"
          >
            <el-rate v-model="dialogForm.star" show-text> </el-rate>
          </el-form-item>
        </el-form>
        <div class="dialog-footer">
          <el-button size="small" @click="addEvaluate(true)">{{ $t('platformRelease.cancel') }}</el-button>
          <el-button type="primary" size="small" @click="addEvaluate(false)">{{ $t('platformRelease.confirm') }}</el-button>
        </div>
      </el-dialog>
    </div>
    <el-dialog v-if="applyDialogVisible" :destroy-on-close="true" :visible.sync="applyDialogVisible" width="1400px"
      top="5vh">
    </el-dialog>
    <Apply v-if="applyShow" :row="currentRecord" @applySubmit="applySubmit" @close="applyShow = false"
      :optionType="optionType" ref="updateApply"></Apply>
  </div>
</template>
<script>
import { feedbackTypeList } from '../../mock/data'
import {
  getFeedBackProgress,
  closeFeedback,
  repealBill,
  billEvalution,
  commitBillComment
} from '@/majun/src/api/home'
import { mapGetters, mapState } from 'pinia'
import Apply from './Apply.vue'
import Comment from './Comment.vue'
import DownLoad from './DownLoad.vue'
import ServiceRecordDetail from './ServiceRecordDetail.vue'
import Empty from '@/majun/src/components/Empty.vue'
import dayjs from 'dayjs'

const level = [
  {
    num: 0,
    value: '待受理',
    color: 'danger'
  },
  {
    num: 1,
    value: '处理中',
    color: 'success'
  },
  {
    num: 2,
    value: '待验证',
    color: 'warning'
  },
  {
    num: 3,
    value: '已关闭',
    color: 'info'
  }
]

export default {
  data () {
    return {
      formInline: {
        type: '',
        typeList: feedbackTypeList,
        time: '',
        service: '',
        listType: '',
        status: '',
        id: ''
      },
      feedbackModuleList: [],
      applyShow: false,
      listNumber: '3',
      pageNum: 1,
      pageSize: 10,
      total: 0,
      recordData: [],
      drawerShow: false,
      dialogVisible: false,
      applyDialogVisible: false,
      currentRecord: {
        commentContents: []
      },
      dialogForm: {
        star: 0,
        suggestion: '',
        id: ''
      },
      level,
      optionType: '',
      content: '',
      disabledForm: false,
      isOpenDetail: false,
      ruleList: {
        star: [
          { required: true, message: '请评价', trigger: 'change' },
          { type: 'number', message: '请评价', min: 1, max: 5 }
        ]
      }
    }
  },
  components: {
    Apply,
    Comment,
    DownLoad,
    Empty,
    ServiceRecordDetail
  },
  computed: {
    ...mapGetters(['getUser'])
  },
  watch: {
    '$route.query': {
      immediate: true,
      deep: true,
      handler (query) {
        if (Object.keys(query).length) {
          let { problemType, id, status, serviceModule } = this.$route.query
          this.formInline = {
            ...this.formInline,
            type: problemType,
            id,
            status,
            service: serviceModule
          }
          this.disabledForm = true
        } else {
          this.disabledForm = false
          this.formInline = {
            type: '',
            typeList: feedbackTypeList,
            time: '',
            service: '',
            listType: '',
            status: '',
            id: ''
          }
        }
        this.isOpenDetail = query.isOpenDetail === '1'
        this.getBill()
      }
    }
  },
  methods: {
    isOwnBill (row) {
      if (row.enteredPersonId) {
        return this.getUser.userId === row.enteredPersonId
      } else {
        return this.getUser.userId === row.createrId
      }
    },
    statusFormat (num) {
      let data = this.level.find(item => item.num === num)
      return {
        value: data ? data.value : '--',
        color: data ? data.color : 'black'
      }
    },
    handleCloseBill (row) {
      let isClose = ''
      row.status === 2 ? (isClose = false) : (isClose = true)
      return isClose
    },
    closeDetail () {
      this.drawerShow = false
    },
    async readDetail (row) {
      const result = await this.getFeedbackById(row.id)
      this.currentRecord = { ...result }
      this.content = ''
      this.drawerShow = true
    },
    async delRecord (row) {
      try {
        let res = await closeFeedback({ status: 3 }, row.id)
        if (res.code === 200) {
          this.dialogVisible = true
          this.dialogForm.id = row.id
        } else {
          this.$message.error(res.message)
        }
      } catch (error) {
        throw new Error(error.message)
      }
    },
    addEvaluate (isDefault = false) {
      if (isDefault) {
        this.dialogForm.star = 5
      }
      this.$refs['dialogFormRef'].validate((valid) => {
        if (valid) {
          const { id, star } = this.dialogForm
          billEvalution(id, star).then(res => {
            if (res.code === 200) {
              this.$message({ type: 'success', message: '感谢评价' })
              this.getBill()
            }
            this.dialogVisible = false
            this.dialogForm = {
              star: 0,
              suggestion: '',
              id: ''
            }
          }).catch(error => {
            throw new Error(error.message)
          })
        }
      })
    },

    repealRecord (row) {
      this.$confirm('您确定要撤销该单?', '提示', {
        distinguishCancelAndClose: true,
        confirmButtonText: '确认',
        cancelButtonText: '取消'
      }).then(() => {
        repealBill(row.id, '0')
          .then(res => {
            if (res.code === 200) {
              this.$message({ type: 'success', message: res.message })
              this.getBill()
            } else {
              this.$message({ type: 'error', message: res.message })
            }
          })
          .catch(error => {
            throw new Error(error.message)
          })
      })
    },
    async updateRecord (row, option) {
      const result = await this.getFeedbackById(row.id)
      this.currentRecord = { ...result }
      this.optionType = option
      this.applyShow = true
      this.$nextTick(() => {
        this.$refs.updateApply.openDialog()
      })
    },
    async getBill () {
      let createrId = ''
      let enteredPersonId = ''
      const listNumber = this.listNumber
      if (listNumber) {
        if (listNumber === '0') {
          createrId = '我的提单'
        } else if (listNumber === '4') {
          enteredPersonId = '录入单'
        }
      }
      let data = {
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        problemType: this.formInline.type,
        serviceModule: this.formInline.service,
        status: this.formInline.status,
        id: this.formInline.id,
        createrId,
        enteredPersonId
      }
      let { result } = await getFeedBackProgress(data)
      this.total = result.count
      this.recordData = result.feedbackContents
      if (this.isOpenDetail) {
        this.readDetail(result.feedbackContents[0])
        this.isOpenDetail = false
      }
    },
    applySubmit () {
      this.getBill()
    },
    typeChange (e) {
      if (e.target.tagName !== 'INPUT') return
      const val = e.target.value
      this.formInline.type = this.formInline.type === val ? '' : val
      this.handleChanged()
    },
    handleChanged () {
      this.pageNum = 1
      this.getBill()
    },
    handleSizeChange (val) {
      this.pageNum = 1
      this.pageSize = val
      this.getBill()
    },
    handleCurrentChange (val) {
      this.pageNum = val
      this.getBill()
    },
    closeSupportListTime (time) {
      let closeTime = dayjs(time)
        .add(3, 'day')
        .format('YYYY-MM-DD HH:mm:ss')
      return dayjs(closeTime).diff(dayjs().format('YYYY-MM-DD HH:mm:ss'), 'day')
    }
  },
  async mounted () {
    this.feedbackModuleList = await this.getServiceModules()
  }
}
</script>

<style lang="less" scoped>
.service-record {
  height: 100%;
  overflow-y: auto;
  padding: 16px;
  background-color: #fff;
  .page-title {
    font-size: 16px;
    font-weight: bold;
    color: #000000;
    margin-bottom: 30px;
  }
  .cell {
    span {
      margin-right: 5px;
    }
    .el-button {
      border: 1px solid transparent;
      font-size: 18px;
      /deep/ .iconfont {
        font-size: 18px;
      }
    }
    .el-button.is-circle {
      padding: 0;
    }
    .el-button:hover {
      border-color: transparent;
      background-color: #fff;
    }
    .el-button:focus {
      background-color: #fff;
    }
  }
  .form {
    display: flex;
    margin-left: -45px;
    margin-bottom: 16px;
  }
  .dialog-form {
    .dialog-star {
      display: flex;
      align-items: center;
    }
  }
  .foot {
    text-align: right;
    margin-top: 10px;
  }
}
</style>
<style lang="less">
.service-record {
  .el-tag {
    border-radius: 12px;
  }
  .el-drawer.rtl{
    border-radius: 4px 0 0 4px;
  }
  .el-drawer__body {
    overflow: auto;
  }
  .el-drawer__wrapper {
    z-index: 4000 !important;
  }
  .el-radio-group {
    .el-radio__input {
      display: none;
    }
    .el-radio__label {
      padding: 0;
    }
    .is-checked {
      background: #4971ff;
      span {
        color: white;
      }
    }
    .el-radio {
      margin-right: 17px;
    }
  }
  .el-table {
    .el-table__body-wrapper{
      height: auto !important;
      max-height: calc(100vh - 350px);
    }
    tr > th:first-of-type,
    tr > td:first-of-type {
      border-top-left-radius: 12px;
      border-bottom-left-radius: 12px;
    }
    tr > th:last-of-type,
    tr > td:last-of-type {
      border-top-right-radius: 12px;
      border-bottom-right-radius: 12px;
    }
    .el-table__row > td {
      // border: none;
      border-color: #eef0f1;
    }
    .el-table::before {
      //去掉最下面的那一条线
      height: 0px;
    }
  }
}
</style>
