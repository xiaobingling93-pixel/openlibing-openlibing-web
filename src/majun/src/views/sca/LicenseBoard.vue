<template>
  <div class="license-board">
    <div style="padding: 20px;">
      <div class="sub-title">
        <div class="icons">
        <span class="blue"></span>
        <span class="black"></span>
      </div>
        <span>{{ $t('communityPanel.communityCodeWarehouse') }}</span>
        <div class="queryList">
          <el-button type="primary" v-if="isAdmin" v-debounce.click="handleExportTable">
            {{ $t('common.exportRuleSet') }}
          </el-button>
        </div>
      </div>
      <data-table
        :total="dialogData.total"
        :isAdmin="isAdmin"
        :tableData="isAdmin ? tableData : dialogData.tableData"
        @openDetail="openDetail"
        :loading = "loading"
      ></data-table>
      <el-dialog title="详情" :visible.sync="showDialog" width="80%">
        <div class="dialog">
          <data-table
            :total="dialogData.total"
            :isAdmin="false"
            @openDetail="openDetail"
            :tableData="dialogData.tableData"
          ></data-table>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import { getRunStatus, getRepoRunStatus } from '@/majun/src/api/home'
import { getPrTableData } from '../../api/committer'
import { getCommunityAndDomain } from '@/majun/src/api/system'
import { mergeTableRowMethod } from '@/majun/src/utils/until.js'
import { exportMergeExcel } from '@/majun/src/utils/xlsx'
import { mapState, mapGetters } from 'pinia'

import DataTable from './components/DataTable.vue'
import { closeLoading, loading } from '@/majun/src/utils/loading'
const licenseData = {
  openeuler: {
    licenseError: 312,
    penddingError: 0
  },
  openGauss: {
    licenseError: 2,
    penddingError: 0
  },
  mindspore: {
    licenseError: 2,
    penddingError: 0
  }
}
const header1 = ['领域', '社区', '已引用门禁仓库数', '', '开源片段引用发现', '', '', '', 'licens解读与元数据服务', '']
const header2 = [
  '',
  '',
  '开源引用门禁仓库数(个)',
  '版本级开源引用扫描仓库数(个)',
  '已分析的有疑似片段引用问题数',
  '待分析的有疑似片段引用问题数',
  '已分析的有疑似片段引用PR数',
  '待分析的有疑似片段引用PR数',
  '仓库License缺失、不规范、不准入的问题数',
  '剩余处理问题数'
]
const herderEn = [
  'domain',
  'projectName',
  'scaInc',
  'scaFull',
  'scaSFullSolveCount',
  'scaFullIssueCount',
  'scaPrCount',
  'scaSolvePrCount',
  'licenseError',
  'penddingError'
]
const merges = [
  // 社区
  {
    s: {
      c: 0,
      r: 0
    },
    e: {
      c: 0,
      r: 1
    }
  },
  // 仓库
  {
    s: {
      c: 1,
      r: 0
    },
    e: {
      c: 1,
      r: 1
    }
  },
  // 编码规范
  {
    s: {
      c: 2,
      r: 0
    },
    e: {
      c: 3,
      r: 0
    }
  },
  {
    s: {
      c: 4,
      r: 0
    },
    e: {
      c: 7,
      r: 0
    }
  },
  {
    s: {
      c: 8,
      r: 0
    },
    e: {
      c: 9,
      r: 0
    }
  }
  // 开源合规
  // {
  //   s: {
  //     c: 6,
  //     r: 0
  //   },
  //   e: {
  //     c: 9,
  //     r: 0
  //   }
  // }
]
const excelOptions = {
  header1,
  header2,
  herderEn,
  merges
}
export default {
  components: {
    DataTable
  },
  data () {
    return {
      isAdmin: true,
      queryList: {
        year: '',
        isTarget: null
      },
      tableData: [],
      showDialog: false,
      dialogData: {
        tableData: [],
        total: 0,
        params: {
          pageSize: 10,
          pageNo: 1,
          community: 'openMajun'
        }
      },
      prData: [],
      runStatus: [],
      repoRunStatus: [],
      loading: false
    }
  },
  computed: {
    ...mapGetters(['getCommunity'])
  },
  methods: {
    ...mapState(['setCommunity']),
    handleExportTable () {
      const { header1, header2, merges, herderEn } = excelOptions
      let Domainclassify = this.tableData.reduce((pre, cur) => {
        pre[cur.domain] ? pre[cur.domain]++ : (pre[cur.domain] = 1)
        return pre
      }, {})
      let cur = 2
      Object.keys(Domainclassify).forEach((item, index) => {
        let k = {}
        k = {
          s: {
            c: 0,
            r: cur
          },
          e: {
            c: 0,
            r: Domainclassify[item] + cur - 1
          }
        }
        merges.push(k)
        cur += Domainclassify[item]
      })
      let data = this.tableData.map(v => herderEn.map(j => v[j] || 0))

      exportMergeExcel(header1, header2, data, '工程能力全景', merges)
      this.addLogGlobal({
        operationModule: '运营运维',
        tableName: 'operationOverViews_log',
        operation: '工程能力全景导出',
        remark: '',
        projectName: '',
        repoName: '',
        branchName: ''
      })
    },

    linkMajun (option, row) {
      let { type, plat } = option
      this.setCommunity([row.domain, row.projectName])
      if (plat === 'codecheck') {
        if (type === 'inc') {
          this.$router.push('/code/incrementchecks')
        }
        if (type === 'full') {
          this.$router.push('/code/dailychecks')
        }
      }
      if (plat === 'sca') {
        this.$router.push('/personalScandTaskInfor')
      }
      if (plat === 'poisoning') {
        if (type === 'inc') {
          this.$router.push('/increment/antipoisoning/poisoningdetail')
        }
        if (type === 'full') {
          this.$router.push('/antipoisoning/poisoningdetail')
        }
      }
    },
    async getPrData () {
      const {
        result: { list }
      } = await getPrTableData({
        branch: 'master',
        domain: '',
        endTime: '',
        pageNum: 1,
        pageSize: 100000,
        projectName: '',
        repoName: '',
        startTime: ''
      })
      this.prData = list || []
    },
    async getRepoData () {
      this.dialogData.tableData = []

      if (!this.isAdmin) {
        await Promise.all([this.getPrData(), this.getRepoRunStatus()])
      } else {
        await this.getRepoRunStatus()
      }
      let tableData = this.repoRunStatus.map(item => ({
        ...item,
        projectName: item.community,
        scaSFullSolveCount:
          item.similarityRiskFileNum - item.similarityUnConfirmedFileNum,
        scaFullIssueCount: item.similarityUnConfirmedFileNum,
        repo: item.repository
      }))
      this.prData.forEach(item => {
        if (item.branch === 'master') {
          tableData.forEach(tableItem => {
            if (tableItem.repo === item.repoName) {
              tableItem.scaPrCount = tableItem.scaPrCount || 0 + item.scaCount
              tableItem.scaSolvePrCount =
                tableItem.scaSolvePrCount ||
                0 + item.prCount ||
                0 - item.scaCount ||
                0
            }
          })
        }
      })
      tableData.forEach(item => {
        if (licenseData[item.projectName]) {
          Object.assign(item, licenseData[item.projectName])
        }
      })
      this.dialogData.tableData = tableData
    },
    async getRepoRunStatus () {
      this.dialogData.tableData = []
      const {
        result: { total, list }
      } = await getRepoRunStatus(this.dialogData.params)
      this.repoRunStatus = list || []
      this.dialogData.total = ~~total
    },
    async getRunStatus () {
      let { result } = await getRunStatus(this.queryList)
      this.runStatus = result
      this.handleRunStatusData()
    },
    async handleRunStatusData () {
      let tableData = []
      try {
        if (this.runStatus) {
          tableData = this.runStatus.filter(k => k.projectName !== 'openMajun')
          tableData = mergeTableRowMethod(tableData, ['domain']).sort(
            (a, b) => {
              let nameA = a.domain.toUpperCase()
              let nameB = b.domain.toUpperCase()
              if (nameA < nameB) {
                return 1
              }
              return 0
            }
          )
          this.prData.forEach(item => {
            if (item.branch === 'master') {
              tableData.forEach(tableItem => {
                if (tableItem.projectName === item.projectName) {
                  tableItem.scaPrCount =
                    tableItem.scaPrCount || 0 + item.scaCount
                  tableItem.scaSolvePrCount =
                    tableItem.scaSolvePrCount ||
                    0 + item.prCount ||
                    0 - item.scaCount ||
                    0
                }
              })
            }
          })
          tableData.forEach(item => {
            if (licenseData[item.projectName]) {
              Object.assign(item, licenseData[item.projectName])
            }
          })
          this.tableData = tableData
        } else {
          tableData = []
        }
      } catch (error) {
        tableData = []
        throw new Error(error.message)
      }
    },
    async openDetail (data) {
      Object.assign(this.dialogData.params, data)
      await this.getDetail()
      if (this.isAdmin) {
        this.showDialog = true
      }
    },
    async getDetail (value = []) {
      value[1] && (this.dialogData.params.community = value[1])
      await this.getRepoData()
      closeLoading()
    },
  },
  async mounted () {
    try {
      const { result } = await getCommunityAndDomain()
      this.isAdmin = !!result
    } catch (error) {
      this.isAdmin = true
    } finally {
      if (!this.isAdmin) {
        this.$route.meta.isShowCommunity = true
        this.getDetail(this.getCommunity)
        loading()
      } else {
        this.$route.meta.isShowCommunity = false
        await this.getRunStatus()
      }
    }
  },
}
</script>

<style lang="less" scoped>
.license-board {
  background: #fff;
  min-height: 100%;
  .sub-title {
    margin-bottom: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    .icons{
      display: flex;
      align-items: center;
      padding-right: 5px;
      span{
        display: inline-block;
        height: 14px;
        width: 14px;
        border-radius: 50%;
        &.blue{
          background-color: #4971FF;
        }
        &.black{
          background-color: #021457;
          margin-left: -7px;
        }
      }
    }
    > span {
      flex: 1;
      font-size: 18px;
      font-weight: bold;
      line-height: 24px;
      color: #000;
    }
    .queryList {
      display: flex;
      .el-form {
        display: flex;
        .el-form-item {
          margin-right: 20px;
          margin-bottom: 0px;
        }
      }
    }
  }
  .dialog {
    min-height: 300px;
  }
}
</style>
<style lang="less">
.license-board {
  .el-table {
    border-bottom: 1px solid #dfe0e4;
    border-right: 1px solid #dfe0e4;
  }

  .el-table th {
    border: 1px solid #dfe0e4 !important;
    border-right: none !important;
    border-bottom: none !important;
  }

  .el-table td {
    border: 1px solid #dfe0e4;
    border-right: none !important;
    border-bottom: none !important;
  }

  .el-table__body-wrapper {
    max-height: calc(100vh - 345px) !important;
    height: auto !important;
    overflow: auto;
  }
  // th:nth-last-of-type(2) {
  //   border-right: none;
  // }
  .el-table thead th{
    background-color: #F3F4FC;
    .cell {
      padding: 12px 10px;
      word-break: break-all;
    }
  }
  .dialog {
    .el-table__body-wrapper {
      max-height: calc(100vh - 500px) !important;
      height: auto !important;
      overflow: auto;
    }
  }
}
</style>
