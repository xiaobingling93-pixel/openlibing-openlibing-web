<template>
  <div class="cve-container">
    <my-dialog
      v-if="showDialog"
      :title="dialogTitle"
      width="70%"
      @close="showDialog = false"
      @cancelClick="showDialog = false"
      :showDialog="showDialog"
      :showCancel="true"
      :showConfirm="false"
      :cancelText="$t('common.cancel')"
    >
    <div class="cve-table">
      <el-table
        :data="recordData"
        ref="logsRef"
        border
      >
        <template slot="empty">
          <Empty />
        </template>
        <el-table-column :label="$t('workbench.title')" show-overflow-tooltip>
          <template slot-scope="scope">
            {{ scope.row.title }}
          </template>
        </el-table-column>
        <el-table-column :label="$t('platformRelease.createTime')" min-width="90">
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
        <el-table-column :label="$t('CVETable.person')">
          <template slot-scope="scope">
            <div>
              {{ scope.row.header || '--' }}
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('issueTrack.manager')">
          <template slot-scope="scope">
            <div>
              {{ scope.row.manager || '--' }}
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('feedBack.progressRate')">
          <template slot-scope="scope">
            <el-progress :percentage="scope.row.progress || 0" style="flex: 1"></el-progress>
          </template>
        </el-table-column>
        <el-table-column :label="$t('cve.status')">
          <template slot-scope="scope">
            <el-tag :type="statusFormat(scope.row.status).color" size="small">
              {{ statusFormat(scope.row.status).value }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('platformRelease.operation')" width="100">
          <template slot-scope="scope">
            <span @click="readDetail(scope.row)" style="color:#4971ff;cursor:pointer">
              {{ $t('staticCheck.list.detail') }}
            </span>
          </template>
        </el-table-column>
       </el-table>
    </div>
    </my-dialog>
    <el-dialog
      v-if="showDetailDialog"
      :visible.sync="showDetailDialog"
      width="60%"
      @close="showDetailDialog = false"
      append-to-body
      :close-on-click-modal="false"
      custom-class="serviceDialog"
    >
      <div slot="title" class="drawer-header">
        <p class="drawer-title">{{ $t('feedBack.ServiceDetails') }}</p>
        <div class="notice" v-if="currentRecord.status === 1">
          <div>
            <img src="../../../assets/images/feedback/时间.png" />
            <span v-if="closeSupportListTime(currentRecord.waitVerifyTime)">{{ $t('feedBack.closeOrder') }}<span style="color: #FAB623">{{
                closeSupportListTime(currentRecord.waitVerifyTime)
              }}</span>{{ $t('cve.day') }}</span>
            <span v-else>{{ $t('feedBack.orderToClose') }}!!!</span>
          </div>
        </div>
      </div>
      <ServiceRecordDetail :currentRecord="currentRecord" />
      <span slot="footer">
        <el-button @click="showDetailDialog = false" size="small">{{ $t('common.cancel') }}</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { mapGetters } from 'pinia'
import Empty from '@/majun/src/components/Empty.vue'
import myDialog from '@/majun/src/components/myDialog.vue'
import ServiceRecordDetail from '../../feedBack/ServiceRecordDetail.vue'
import dayjs from 'dayjs'
const level = [
  {
    num: 0,
    value: 'feedBack.PendingProcessing',
    color: 'danger'
  },
  {
    num: 1,
    value: 'feedBack.Processing',
    color: 'success'
  },
  {
    num: 2,
    value: 'feedBack.ToBeVerified',
    color: 'warning'
  },
  {
    num: 3,
    value: 'feedBack.Closed',
    color: 'info'
  }
]
export default {
  props: {
    questionData: {
      type: Object,
      default: () => {
        return {}
      }
    },
    demandData: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data () {
    return {
      showDialog: false,
      recordData: [],
      dialogTitle: '',
      showDetailDialog: false,
      currentRecord: {}

    }
  },

  components: { Empty, myDialog, ServiceRecordDetail },
  watch: {

  },
  computed: {
    ...mapGetters([])
  },
  mounted () {

  },

  methods: {
    openDialog (item, type) {
      this.dialogTitle = `${type.includes('question') ? this.$t('board.userProblem') : this.$t('board.UserRequirement')} - ${this.$t(item.label)}`
      this.showDialog = true
      this.recordData = this[type][item.prop] || []
    },
    statusFormat (num) {
      let data = level.find(item => item.num === num)
      return {
        value: data ? this.$t(data.value) : '--',
        color: data ? data.color : 'black'
      }
    },
    readDetail (rowInfo) {
      this.showDetailDialog = true
      this.currentRecord = { ...rowInfo }
    },
    closeSupportListTime (time) {
      let closeTime = dayjs(time)
        .add(3, 'day')
        .format('YYYY-MM-DD HH:mm:ss')
      return dayjs(closeTime).diff(dayjs().format('YYYY-MM-DD HH:mm:ss'), 'day')
    }

  }
}
</script>
<style lang="less" scoped>
  .cve-container{
    height: auto;
  }
</style>
<style lang="less">
.el-dialog.serviceDialog {
  display: flex;
  display: -ms-flex; /* 兼容IE */
  flex-direction: column;
  -ms-flex-direction: column; /* 兼容IE */
  margin: 0 !important;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  max-width: calc(100% - 30px);
  border-radius: 8px;
  .el-dialog__body{
    max-height: 70vh;
    overflow: auto;
  }
}
</style>
