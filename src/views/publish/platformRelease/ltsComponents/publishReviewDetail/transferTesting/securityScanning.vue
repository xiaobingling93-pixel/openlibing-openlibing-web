<template>
  <div class="publishReviewDetail-scanning-container">
    <div class="top-part">
      <div class="title">
        <div class="icons">
          <span class="blue"></span>
          <span class="lightBlue"></span>
        </div>
        {{ $t('platformRelease.basicInfo') }}
      </div>
      <div class="top-content">
        <el-form label-width="auto" label-position="left" :disabled="!canHandle('publish:lts:round:scan') || !showAddButton">
          <el-form-item :label="$t('platformRelease.scanPath')">
            <el-input v-model="formInfor.scanUrl"></el-input>
          </el-form-item>
          <el-form-item :label="$t('platformRelease.inspectionItems')">
            <el-checkbox-group v-model="formInfor.scanTypes">
              <el-checkbox
                v-for="item in scanTypeList"
                :key="item.prop"
               :label="item.prop"
              >
                {{ $t(item.label) }}
              </el-checkbox>
            </el-checkbox-group>
          </el-form-item>
        </el-form>
        <el-button
          v-if="canHandle('publish:lts:round:scan') && showAddButton"
          type="primary"
          @click="addScan"
        >
          {{ $t('platformRelease.execute') }}
        </el-button>
        <el-button
          v-if="canHandle('publish:lts:round:scan') && showDeleteButton"
          type="primary"
          @click="showDeleteDialog = true"
        >
          {{ $t('platformRelease.delete') }}
        </el-button>
      </div>
    </div>
    <div class="main-part">
      <div class="title">
        <div class="icons">
          <span class="blue"></span>
          <span class="lightBlue"></span>
        </div>
        {{ $t('platformRelease.scanResults') }}
      </div>
      <div class="table-list" v-if="tableList && tableList.length">
        <div class="table"
          v-for="table in tableList"
          :key="table.id"
        >
          <div class="table-title">{{ table.scanName }}</div>
          <PlatformTable
            :tableData="table.taskList"
            :columns="columns"
            :showPagination="false"
            :hasBorder="true"
            :hasReleaseAuth="true"
            @viewVulnReport="viewVulnReport"
          />
        </div>
      </div>
      <Empty v-else />
    </div>
    <el-dialog
      v-model="showDeleteDialog"
      :title="$t('platformRelease.deletePrompt')"
      width="376px"
      class="releaseDialog"
      :close-on-click-modal="false"
      @close="showDeleteDialog = false"
    >
      <DeleteConfirmBox 
        @confirm="deleteScan"
        @cancel="showDeleteDialog = false"
      />
    </el-dialog>
  </div>
</template>

<script>

import PlatformTable from '@/views/Publish/platformRelease/updateComponents/platformTable.vue';
import DeleteConfirmBox from '@/views/Publish/platformRelease/updateComponents/deleteConfirmBox.vue';
import {
  getRoundScanDetails,
  addRoundScan,
  deleteRoundScanByRoundId
} from '@/api/apiPlatformRelease'
import {
  securityScanTypeList,
  defaultScanColumns,
  scanStatusConfig
} from '@/views/Publish/platformRelease/ltsComponents/columns.js'
import Empty from '@/components/Empty.vue'

export default {
  name: 'securityScanning',
  props: {
    roundId: {
      type: String,
      default: ''
    }
  },
  data () {
    return {
      query: {},
      formInfor: {
        scanUrl: '',
        scanTypes: []
      },
      tableList: [],
      showAddButton: false,
      showDeleteButton: false,
      scanTypeList: securityScanTypeList,
      columns: [],
      showDeleteDialog: false
    }
  },
  components: {
    PlatformTable,
    Empty,
    DeleteConfirmBox
  },
  computed: {},
  mounted () {
    this.query = this.$route.query.query ? JSON.parse(decodeURIComponent(this.$route.query.query)) : {}
    this.getScanDetails()
  },
  created () {},
  watch: {
    roundId() {
      this.getScanDetails()
    }
  },
  methods: {
    clear() {
      this.showAddButton = false
      this.showDeleteButton = false
      this.tableList = []
      this.formInfor = {
        scanUrl: '',
        scanTypes: []
      }
    },
    getScanDetails() {
      this.clear()
      getRoundScanDetails(
        {
          params: {
            roundId: this.roundId
          }
        }
      ).then(res => {
        const { code, result } = res
        if(code === 200) {
          if(result) {
            const { addressList, scanUrl } = res.result
            this.formInfor.scanUrl = scanUrl
            this.formatScanType(res.result)
            this.formatTableInfor(addressList)
            this.showDeleteButton = true
          } else {
            this.showAddButton = true
          } 
        } else {
          this.$message.error(res.message)
        }
      }).catch(error => {
        this.$message.error(error.message)
      })
    },
    formatScanType(result) {
      const types = []
      let columns = [] 
      this.scanTypeList.map(item => {
        const val = result[item.prop]
        if(val === '1') {
          types.push(item.prop)
          columns.push(item)
        }
      })
      this.formInfor.scanTypes = types
      this.columns = defaultScanColumns.concat(columns)
    },
    addScan() {
      this.$confirm(this.$t('platformRelease.addScanConfirmTip'), this.$t('ruleConfigure.tipTitle'), {
        confirmButtonText: this.$t('platformRelease.confirm'),
        cancelButtonText: this.$t('feedBack.cancel')
      }).then(() => {
        const { scanUrl, scanTypes } = this.formInfor
        let data = {
          roundId: this.roundId,
          reviewId: this.query.reviewId || '',
          scanUrl,
          haveBinaryVulnerabilityScan: '0',
          haveVirusScan: '0',
          haveVerifySignature: '0',
          haveSbomStatus: '0'
        }
        scanTypes.forEach(type => data[type] = '1')
        addRoundScan(
          {
            data
          }
        ).then(res => {
          if(res.code === 200) {
            this.getScanDetails()
          } else {
            this.$message.error(res.message)
          }
        })
          .catch((error) => {
            this.$message.error(error.message)
          })
      })
      .catch(() => {
        this.$message.info(this.$t('ruleConfigure.Canceled'))
      })
    },
    deleteScan() {
      deleteRoundScanByRoundId(
        {
          params: {
            roundId: this.roundId
          }
        }
      ).then(res => {
        if(res.code === 200) {
          this.showDeleteDialog = false
          this.getScanDetails()
        } else {
          this.$message.error(res.message)
        }
      })
        .catch((error) => {
          this.$message.error(error.message)
        })
    },
    formatTableInfor(data) {
      const list = data.map(item => {
        item.taskList = item.taskList.map(row => {
          const newValue = this.getScanRowResult(row)
          if(row.scanStatus) {
            const tmp = scanStatusConfig.find(task => task.value === row.scanStatus)
            row.statusColor = tmp ? tmp.color : ''
            row.scanStatusZh = tmp ? this.$t(tmp.label) : ''
          }
          return {
            ...row,
            ...newValue
          }
        })
        return item
      })
      this.tableList = list
    },
    getScanRowResult(row) {
      let res = {}
      const props = ['binaryVulnerabilitySummary', 'virusScanSummary', 'verifySignatureSummary', 'sbomSummary']
      props.forEach(prop => {
        const obj = row[prop] ? JSON.parse(row[prop]) : {}
        const keys = Object.keys(obj)
        keys.forEach(key => {
          res[`${prop}_${key}`] = obj[key]
        })
      })
      return res
    },
    viewVulnReport(data) {
      const { reviewId, taskName, binaryVulnerabilityScanTaskId } = data.data
      this.$router.push({
        path: '/vulnerabilityScanning/reportDetail/taskOverview',
        query: {
          id: binaryVulnerabilityScanTaskId,
          fileName: taskName,
          isUpdate: '0',
          reviewId,
          reviewName: this.query.reviewName
        }
      })
    }
  }
}
</script>
<style lang="less" scoped>
.publishReviewDetail-scanning-container {
  .title{
    font-size: 16px;
    font-weight: bold;
    color: #191A35;
    flex: none;
    margin-bottom: 16px;
    height: 40px;
    line-height: 40px;
    .icons{
      display: inline-block;
      margin-right: 7px;
      span{
        display: inline-block;
        height: 14px;
        width: 14px;
        border-radius: 50%;
        &.blue{
          background-color: #4971FF;
        }
        &.lightBlue{
          background-color: #AAB8FF;
          margin-left: -10px;
        }
      }
    }
  }
  .top-part{
    .top-content{
      display: flex;
      align-items: flex-start;
      .el-form{
        width: 65%;
        margin-right: 30px;
        .el-form-item{
          margin-bottom: 15px;
        }
      }
    }
  }
  .main-part{
    .table-list{
      .table{
        padding-bottom: 20px;
        border-bottom: 2px dashed #ACB7C3;
        margin-bottom: 20px;
        &:last-child{
          border-bottom: none;
          margin-bottom: 0;
          padding-bottom: 0px;
        }
      }
      .table-title{
        font-weight: bold;
        font-size: 16px;
        color: #191A35;
        margin-bottom: 15px;
      }
    }
  }
}
</style>
