<template>
  <div class="container-daily-list">
    <majun-table :tableData="pipeLineList">
      <template slot="empty">
        <div class="nodata center">{{ $t('common.empty') }}</div>
      </template>
      <el-table-column
        prop="id"
        :label="$t('daily.pipelineName')"
        min-width="160"
        fixed
      >
        <template slot-scope="scope">
          {{ scope.row.pipelineName || '--' }}
        </template>
      </el-table-column>
      <el-table-column :label="$t('common.project')" min-width="140" fixed>
        <template slot-scope="scope">
          {{ renameProjectName(scope.row.projectName) }}
        </template>
      </el-table-column>
      <el-table-column :label="$t('common.repo')" min-width="140" fixed>
        <template slot-scope="scope">
          {{ scope.row.repoName }}
        </template>
      </el-table-column>
      <el-table-column :label="$t('daily.branch')" min-width="140" fixed>
        <template slot-scope="scope">
          {{ scope.row.branch }}
        </template>
      </el-table-column>
      <el-table-column :label="$t('daily.buildType')" min-width="140">
        <template slot-scope="scope">
          {{ scope.row.type || '--' }}
        </template>
      </el-table-column>

      <el-table-column :label="$t('daily.buildstart')" min-width="140">
        <template slot-scope="scope">
          {{ scope.row.buildStartTime | formatTime('YYYY-MM-DD HH:mm:ss') }}
        </template>
      </el-table-column>
      <el-table-column :label="$t('daily.buildend')" min-width="140">
        <template slot-scope="scope">
          {{ scope.row.buildEndTime | formatTime('YYYY-MM-DD HH:mm:ss') }}
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('daily.result')"
        class-name="result"
        min-width="80"
      >
        <template slot-scope="scope">
          <div :class="[isSuccess(scope.row, true)]">
            {{ isSuccess(scope.row) }}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        prop="id"
        :label="$t('daily.releaseVersion')"
        min-width="80"
      >
        <template slot-scope="scope">
          {{ formateVersion(scope.row.releaseVersion) }}
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('daily.packageDownloadUrl')"
        min-width="100"
        v-if="!canHandle('daily_build:download')"
      >
        <template slot-scope="scope">
          <div
            v-if="scope.row.downloadUrl"
            class="ci-number"
            @click="download(scope.row.downloadUrl, scope.row, 'tar')"
          >
            {{ $t('daily.url') }}
          </div>
          <div v-else>--</div>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('daily.logDownloadUrl')"
        min-width="100"
        v-if="!canHandle('daily_build:download')"
      >
        <template slot-scope="scope">
          <div
            v-if="scope.row.buildLogUrl"
            class="ci-number"
            @click="download(scope.row.buildLogUrl, scope.row, 'log')"
          >
            {{ $t('daily.url') }}
          </div>
          <div v-else>--</div>
        </template>
      </el-table-column>
    </majun-table>
    <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="pageNum"
      :page-sizes="[10, 20, 50, 100]"
      :page-size="pageSize"
      :total="total"
      background
      layout="total , prev, pager, next , jumper"
      class="pagination center"
    >
    </el-pagination>
    <Output
      :result="result"
      :prefix="prefix"
      :visible="visible"
      :files="files"
      :title="title"
      :downloadUrl="downloadUrl"
      :dialogType="dialogType"
      :report="report"
      @close="close"
    ></Output>
  </div>
</template>

<script>
import { getDailyBuildsList } from '../../api/home'
import { FAILED, RUNNING, SUCCESS, WARNING, download } from '../../utils/common'
import { GET_BUILDS_LIST } from '@/majun/src/utils/ebus'
import dayjs from 'dayjs'
import { buildDownloadTar, buildDownloadLog } from '../../api/pipeLineBuild'

const TEST_DIALOG = 'test'

export default {
  name: 'DailyBuildList',
  data () {
    return {
      timer: null,
      visible: false,
      lock: false,
      result: '',
      title: '',
      dialogType: '',
      report: '',
      prefix: '',
      files: [],
      pipeLineList: [],
      testList: [],
      activateList: [],
      formInline: {
        projectName: '', // 设备level
        branch: '', // 分支id
        auth: '', // 权限管理,
        reason: '',
        repoName: '',
        triggerUser: '',
        startTime: '',
        endTime: '',
        buildTargets: null,
        time: []
      },
      pageNum: 1,
      pageSize: 10,
      total: 0,
      downloadUrl: ''
    }
  },

  methods: {
    async download (url, row, type) {
      const filename = url.slice(url.lastIndexOf('/') + 1)
      if (row.type === 'devcloud') {
        const params = {
          id: row.id,
          repoName: row.repoName,
          type: type
        }
        const data = {
          projectName: row.projectName,
          repoName: row.repoName,
          branchName: row.branch,
          timeStamp: new Date().getTime()
        }
        let result
        if (type === 'tar') {
          data.remark = `下载构建包_${row.pipelineName}`
          result = await buildDownloadTar(params, data)
        } else {
          data.remark = `下载构建日志_${row.pipelineName}`
          result = await buildDownloadLog(params, data)
        }
        let blob = new Blob([result])
        let downUrl = URL.createObjectURL(blob)
        url && download(downUrl, filename)
        URL.revokeObjectURL(downUrl)
      } else {
        url && download(url, filename)
      }
    },
    close () {
      this.visible = false
    },
    formatTime (time) {
      return time ? `${parseInt(time / 60)}min` : '--'
    },
    // 展示框颜色及中英文
    isSuccess (row, isClassName) {
      const { currentStatus, buildSuccess } = row
      if (buildSuccess === 'true') {
        return isClassName ? SUCCESS : this.i18n(SUCCESS)
      }
      if (buildSuccess === 'false') {
        return isClassName ? FAILED : this.i18n(FAILED)
      }
      if (currentStatus === RUNNING) {
        return isClassName ? RUNNING : this.i18n(RUNNING)
      }
      return isClassName ? currentStatus : this.i18n(currentStatus)
    },
    // 中英文切换
    i18n (state) {
      if (state === SUCCESS) {
        return this.$t('home.success')
      }
      if (state === RUNNING) {
        return this.$t('home.running')
      }
      if (state === FAILED) {
        return this.$t('home.failed')
      }
      if (state === WARNING) {
        return this.$t('home.warning')
      }
      return '--'
    },
    handleSizeChange (val) {
      this.pageNum = 1
      this.pageSize = val
      this.getDailyBuildsList()
    },
    handleCurrentChange (val) {
      this.pageNum = val
      this.getDailyBuildsList()
    },
    // 计算表格版本
    formateVersion (version) {
      if (version === 'defaultvalue') {
        return '--'
      }
      return version || '--'
    },
    // 计算表格属性
    getSeverityForTest (testData, serverity) {
      if (serverity) {
        return testData.find(x => x && x.testSuccess === serverity) || {}
      }
      if (!testData.length) return '--'
      const isSuccess = testData.every(x => x && x.testSuccess === 'true')
      const isFailed = testData.some(x => x && x.testSuccess === 'false')
      const isWarning = testData.some(x => x && x.testSuccess === 'warning')
      let result
      if (isSuccess) {
        result = SUCCESS
      } else if (isFailed) {
        result = FAILED
      } else if (isWarning) {
        result = WARNING
      } else {
        result = '--'
      }
      return result
    },
    // 获取表格数据
    getDailyBuildsList (hide = false) {
      if (this.lock) return
      this.lock = true
      const startTime =
        this.formInline.time && this.formInline.time[0]
          ? dayjs(this.formInline.time[0]).format('YYYYMMDDHHmmss')
          : ''
      const endTime =
        this.formInline.time && this.formInline.time[0]
          ? dayjs(this.formInline.time[1]).format('YYYYMMDDHHmmss')
          : ''
      getDailyBuildsList(
        {
          pageNum: this.pageNum,
          pageSize: this.pageSize,
          startTime,
          endTime,
          projectName: this.formInline.projectName,
          branch: this.formInline.branch,
          buildFailReason: this.formInline.reason,
          repo: this.formInline.repoName
        },
        hide
      )
        .then(res => {
          const { dailyBuildVos, total, downloadUrl } = res.result
          this.downloadUrl = downloadUrl
          this.prefix = downloadUrl
          this.total = total
          this.handleTableData(dailyBuildVos)
        })
        .catch(() => {
          this.lock = false
        })
        .finally(() => {
          this.lock = false
        })
    },
    // 处理表格数据
    handleTableData (dailyBuildVos) {
      this.$nextTick(() => {
        this.pipeLineList = dailyBuildVos.map(item => {
          if (item) {
            const { testData } = item
            if (testData && testData.length) {
              const serverity = this.getSeverityForTest(testData)
              if (serverity === SUCCESS) {
                const testResult = this.getSeverityForTest(testData, 'true')
                return {
                  ...item,
                  ...testResult
                }
              }
              if (serverity === FAILED) {
                const testResult = this.getSeverityForTest(testData, 'false')
                return {
                  ...item,
                  ...testResult
                }
              }
              if (serverity === WARNING) {
                const testResult = this.getSeverityForTest(testData, 'warning')
                return {
                  ...item,
                  ...testResult
                }
              }
            }
            return item
          } else {
            return item
          }
        })
      })
    },
    // 点击展示弹框
    handleShowTestDialog (list) {
      this.result = 'Report'
      this.title = this.$t('daily.test')
      this.files = list
      this.dialogType = TEST_DIALOG
      this.visible = true
    },
    isChanged (formInline) {
      return JSON.stringify(this.formInline) === JSON.stringify(formInline)
    }
  },
  mounted () {
    this.$ebus.$on(GET_BUILDS_LIST, formInline => {
      if (this.lock) return
      this.pageNum = 1
      this.formInline = { ...formInline }
      this.getDailyBuildsList()
    })
  },
  beforeDestroy () {
    this.$ebus.$off(GET_BUILDS_LIST)
  }
}
</script>
<style lang="less" scoped>
.container-daily-list {
  width: 100%;
  // height: 100%;
  .pipeline-name {
    padding: 0 10px;
  }
  .list {
    .ci-number {
      color: rgb(19, 135, 255);
      text-decoration: underline;
      &:hover {
        cursor: pointer;
      }
    }
  }
  .pagination {
    justify-content: flex-end;
    width: 100%;
    height: 35px;
    margin-top: 35px;
    bottom: 10px;
    background: #fff;
  }
}
</style>

<style lang="less">
.container-daily-list .el-table {
  // border: 1px solid #ccc;
  .el-table__empty-block {
    width: 100% !important;
  }
}
.container-daily-list .list tr {
  //   &.active {
  //     .result {
  //       .cell {
  //         > div {
  //           filter: grayscale(100%);
  //         }
  //       }
  //     }
  //   }
  td {
    height: 100%;
    //     position: relative;
    .cell {
      width: 100%;
      height: inherit;
      //       top: 0;
      //       left: 0;
      //       padding: 0;
      > div {
        //         padding: 12px 0;
        width: 100%;
        //         height: 100%;
        display: flex;
        //         justify-content: center;
        align-items: center;
        height: 100%;
        &.running {
          color: rgb(43, 147, 255);
          // background: rgb(179, 216, 255);
        }
        &.success,
        &.pass {
          color: rgb(71, 204, 71);
          // background: rgb(200, 239, 200);
        }
        &.failed,
        &.interception {
          color: rgb(250, 52, 55);
          // background: rgb(253, 191, 192);
          position: relative;
          line-height: 15px;
        }
        &.warning,
        &.waiting {
          color: rgb(255, 212, 82);
          // background: rgb(255, 236, 179);
          position: relative;
        }
      }
    }
  }
}
</style>
