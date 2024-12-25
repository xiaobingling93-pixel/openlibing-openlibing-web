<template>
  <div class="incrementView-container cve-container">
    <div class="topTitle">
      <div class="txt">{{ $t('controlCenter.incrementView') }}</div>
      <div class="btns">
        <el-popover
          placement="top-start"
          width="500"
          :value="showPopover"
          :title="$t('incrementView.exportColumns')"
          trigger="click"
          @show="showPopover = true"
          popper-class="increnmentDownloadPopover"
        >
          <div class="contentBox">
            <el-checkbox-group
              v-model="checkedDownloadProps"
              @change="handleCheckedPropChange"
            >
              <el-checkbox
                v-for="item in incrementColumnList"
                :label="item.prop"
                :key="item.prop"
                >{{ $t(item.label) }}</el-checkbox
              >
            </el-checkbox-group>
            <div class="btns">
              <el-checkbox
                :indeterminate="isIndeterminate"
                v-model="checkAllProps"
                @change="handleCheckAllProps"
                >{{ $t('cve.selectAll') }}</el-checkbox
              >
              <el-button
                type="primary"
                @click="downloadExcel"
                :loading="downloading"
                >{{ $t('common.confirm') }}</el-button
              >
            </div>
          </div>
          <el-button type="primary" slot="reference">
            {{ $t('common.exportRuleSet') }}
          </el-button>
        </el-popover>
        <el-tooltip
          slot="reference"
          class="item"
          effect="dark"
          :content="$t('cve.refresh')"
          placement="top"
        >
          <!-- <img class="img" @click="refresh" src="@/majun/src/assets/images/refresh.png" alt=""> -->
          <div class="img" @click="refresh">
            <span class="iconfont icon-zhongxinjiazai"></span>
          </div>
        </el-tooltip>
      </div>
    </div>
    <el-form
      class="container-header center"
      label-width="auto"
      :model="formInline"
      >
      <el-form-item :label="$t('home.project')">
        <el-select
          filterable
          @change="handleOrgChanged"
          v-model="formInline.organization"
          clearable
          :disabled="true"
          :placeholder="$t('home.hint.plzSelectPro')"
        >
          <el-option
            v-for="(item, index) in [formInline.organization]"
            :key="`${item}/${index}`"
            :label="renameProjectName(item)"
            :value="item"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('common.repo')">
        <el-select
          filterable
          @change="handleRepoChanged"
          v-model="formInline.repo"
          :placeholder="$t('home.hint.plzSelectRepo')"
          clearable
        >
          <el-option
            v-for="(item, index) of repoList"
            :key="`${item}/${index}`"
            :label="item"
            :value="item"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('home.branch')">
        <el-select
          filterable
          @change="handleChanged"
          v-model="formInline.branch"
          :placeholder="$t('home.hint.plzSelectBranch')"
          clearable
        >
          <el-option
            v-for="(item, index) in branchList"
            :key="`${item}/${index}`"
            :label="item"
            :value="item"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('daily.date')">
        <el-date-picker
          v-model="formInline.time"
          type="datetimerange"
          style="width: 360px"
          :range-separator="$t('daily.to')"
          :start-placeholder="$t('daily.start')"
          :end-placeholder="$t('daily.end')"
          value-format="yyyy-MM-dd HH:mm:ss"
          @change="handleChanged"
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item :label="$t('daily.mrId')">
        <el-input
          :placeholder="$t('home.hint.plzInputPR')"
          v-model="formInline.prNum"
          @change="handleChanged"
          clearable
        >
        </el-input>
      </el-form-item>
    </el-form>
    <div class="incrementView-main cve-table">
      <el-table :data="incrementTableData" border>
        <template slot="empty">
          <Empty />
        </template>
        <template v-for="(col, colIndex) in incrementColumnList">
          <el-table-column
            :key="colIndex"
            :label="$t(col.label)"
            :prop="col.prop"
            :min-width="col.minWidth || '150'"
            :sortable="col.sortable"
          >
            <template slot="header">
              <filter-dropdown
                v-if="col.headFilter"
                @change="
                  val => {
                    headQueryFilter(val, col.headFilter.type)
                  }
                "
                :name="col.headFilter.prop"
                :prop="col.headFilter.prop"
                :label="$t(col.label)"
                :type="col.headFilter.type"
                :options="col.headFilter.options"
                style="color:#000;cursor:pointer"
              />
              <span v-else>{{ $t(col.label) }}</span>
            </template>
            <template slot-scope="scope">
              <template v-if="col.linkType">
                <span
                  v-if="col.linkType === 'url'"
                  @click="goPath(scope.row[col.urlProp], scope.row)"
                  class="cellLink"
                >
                  {{ scope.row[col.prop] || '--' }}
                </span>
                <template v-else-if="col.linkType === 'urls'">
                  <template v-if="JSON.stringify(scope.row[col.prop]) !== '{}'">
                    <span
                      v-for="(value, keyName) in scope.row[col.prop]"
                      class="cellLink imgIcon"
                      :key="keyName"
                      @click="goPath(value, scope.row)"
                    >
                      <img src="@/majun/src/assets/images/link.png" alt="">
                      <span>{{ keyName }}</span>
                    </span>
                  </template>
                  <span v-else>--</span>
                </template>
                <span
                  v-else
                  :class="{ cellLink: scope.row[col.prop] }"
                  @click="handleCellClick(scope.row, scope.row[col.prop], col)"
                >
                  <img
                    v-if="col.linkType === 'dialog' && imgUrls[scope.row[col.prop]]"
                    :src="imgUrls[scope.row[col.prop]]"
                    alt=""
                  >
                  <span>{{ scope.row[col.prop] || '--' }}</span>
                </span>
              </template>
              <span v-else-if="col.type === 'arr'">
                {{
                  scope.row[col.prop] && scope.row[col.prop].length
                    ? scope.row[col.prop].join(',')
                    : '--'
                }}
              </span>
              <span v-else>
                {{ scope.row[col.prop] || '--' }}
              </span>
            </template>
          </el-table-column>
        </template>
      </el-table>
      <el-pagination
        v-if="pagination.total > 0"
        background
        :current-page="pagination.currentPage"
        :page-sizes="pagination.pageSizes"
        :page-size="pagination.pageSize"
        :layout="pagination.layout"
        :total="pagination.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      >
      </el-pagination>
    </div>
    <my-dialog
      :showDialog="showDialog"
      :showConfirm="false"
      :showCancel="false"
      :title="
        dialogType === 'ciMistake'
          ? $t('incrementView.mistakeDetails')
          : $t('incrementView.checkDetails')
      "
      width="70%"
      :cancelText="$t('common.cancel')"
      @cancelClick="
        showDialog = false
        showCheckTable = false
      "
      @close="
        showDialog = false
        showCheckTable = false
      "
    >
      <div class="dialog-content cve-table">
        <template>
          <el-table :data="incrementDialogData">
            <template slot="empty">
              <Empty />
            </template>
            <template v-for="(col, colIndex) in incrementDialogColumns">
              <el-table-column
                :key="colIndex"
                :label="$t(col.label)"
                :class-name="col.type === 'btn' ? 'iconCol' : ''"
              >
                <template slot-scope="scope">
                  <span v-if="col.type === 'arr'">
                    {{
                      scope.row[col.prop] && scope.row[col.prop].length
                        ? scope.row[col.prop].join(',')
                        : '--'
                    }}
                  </span>
                  <span
                    v-else-if="col.type === 'html'"
                    v-html="xssFilter(scope.row[col.prop])"
                  ></span>
                  <span
                    v-else-if="col.type === 'btn'"
                    :class="{
                      cellLink:
                        scope.row[col.prop] && !scope.row['isBuildException']
                    }"
                    @click="openCheckDetails(scope.row, col)"
                  >
                    {{ scope.row[col.prop] || '--' }}
                  </span>
                  <span v-else> {{ scope.row[col.prop] || '--' }}</span>
                </template>
              </el-table-column>
            </template>
          </el-table>
          <el-pagination
            v-if="dialogPagination.total > 0"
            background
            :current-page="dialogPagination.currentPage"
            :page-sizes="dialogPagination.pageSizes"
            :page-size="dialogPagination.pageSize"
            :layout="dialogPagination.layout"
            :total="dialogPagination.total"
            @size-change="handleDialogSizeChange"
            @current-change="handleDialogCurrentChange"
          >
          </el-pagination>
        </template>
        <template v-if="showCheckTable">
          <el-table
            :span-method="handleSpanMethod"
            :data="dialogCheckTotalData"
            class="dialogBottomTable"
          >
            <template slot="empty">
              <Empty />
            </template>
            <template v-for="(col, colIndex) in dialogCheckTotalCols">
              <el-table-column
                :key="colIndex"
                :label="$t(col.label)"
                :class-name="col.type === 'btn' ? 'iconCol' : ''"
              >
                <template slot-scope="scope">
                  <span v-if="col.type === 'btn'" :class="[scope.row[col.prop], 'colorBtn']">
                    {{ scope.row[col.prop] }}
                  </span>
                  <el-tooltip
                    popper-class="incrementViewLink"
                    v-else-if="col.type === 'link'"
                    effect="dark"
                    :content="scope.row[col.prop]"
                    placement="top"
                  >
                    <span
                      class="cellLink"
                      @click="goPath(scope.row[col.prop])"
                    >
                      {{ scope.row[col.prop] | linkFilter }}</span
                    >
                  </el-tooltip>
                  <span v-else> {{ scope.row[col.prop] || '--' }}</span>
                </template>
              </el-table-column>
            </template>
          </el-table>
        </template>
      </div>
    </my-dialog>
  </div>
</template>

<script>
import { incrementColumns, dialogColumns } from './column'
import { getIncrementView } from '@/majun/src/api/home'
import MyDialog from '../../components/myDialog.vue'
import dayjs from 'dayjs'
import { mapGetters } from 'pinia'
import filterDropdown from '@/majun/src/components/filterDropdown.vue'
import { exportExcel } from '@/majun/src/utils/xlsx.js'
import { COMMUNITY_CHANGE } from '@/majun/src/utils/ebus'
import Empty from '@/majun/src/components/Empty.vue'
import { windowOpenNewTab } from '@/majun/src/utils/until'

function defaultPagination () {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'total, sizes, prev, pager, next, jumper',
    total: 0,
    selection: []
  }
}

export default {
  components: { MyDialog, filterDropdown, Empty },
  data () {
    return {
      incrementColumnList: [],
      formInline: {
        organization: 'src-openeuler',
        branch: '', // 分支id
        repo: '',
        startTime: '',
        endTime: '',
        time: '',
        prNum: '',
        failStage: [],
        mistakeType: [],
        mistakeStage: [],
        checkResult: '',
        isMisReport: null
      },
      incrementTableData: [],
      organizationList: [],
      branchList: [],
      repoList: [],
      showDialog: false,
      pagination: defaultPagination(),
      incrementDialogColumns: [],
      incrementDialogAllData: [],
      incrementDialogData: [],
      dialogPagination: defaultPagination(),
      dialogType: '',
      isIndeterminate: true,
      checkedDownloadProps: [],
      checkAllProps: true,
      downloading: false,
      dialogCheckTotalData: [],
      dialogCheckTotalCols: dialogColumns.checkDetails,
      showCheckTable: false,
      showPopover: false,
      imgUrls: {
        SUCCESS: require('@/majun/src/assets/images/pass.png'),
        FAILED: require('@/majun/src/assets/images/failed.png'),
        EXCEPTION: require('@/majun/src/assets/images/exception.png')
      }
    }
  },
  created () {
    this.getAllSelections()
  },
  mounted () {
    this.handleOrgChanged()
  },
  computed: {
    ...mapGetters(['getUser', 'getCurrentCommunity'])
  },
  filters: {
    linkFilter (val) {
      if (val) {
        const res = val.split('/')
        val = res[res.length - 2]
      }
      return val
    }
  },
  watch: {
  },
  methods: {
    setCommunity (value) {
      if (value && value.increment) {
        this.formInline.organization = value['increment'][1]
        this.handleOrgChanged()
      }
    },
    setParams (pageSize, pageCurrent) {
      const startTime =
        this.formInline.time && this.formInline.time[0]
          ? this.formInline.time[0]
          : ''
      const endTime =
        this.formInline.time && this.formInline.time[1]
          ? this.formInline.time[1]
          : ''
      const {
        branch,
        checkResult,
        failStage,
        mistakeStage,
        mistakeType,
        isMisReport,
        organization,
        prNum,
        repo
      } = this.formInline
      return {
        startTime,
        endTime,
        branch,
        checkResult,
        failStage,
        mistakeStage,
        mistakeType,
        isMisReport,
        organization,
        prNum,
        repo,
        pageSize,
        pageCurrent
      }
    },
    getIncrementDataList () {
      const url = '/quality-show/getQualityShowData'
      const data = this.setParams(this.pagination.pageSize, this.pagination.currentPage)
      getIncrementView(url, 'post', data)
        .then(res => {
          if (res.code === 200) {
            this.pagination.total = res.result.counts
            if (res.result.data && res.result.data.length) {
              this.incrementTableData = res.result.data.map(item => {
                if (
                  item.firstMistake &&
                  JSON.stringify(item.firstMistake) !== '{}'
                ) {
                  item.mistakeType = item.firstMistake['ci_mistake_type']
                  item.mistakeStage = item.firstMistake['ci_mistake_stage']
                } else {
                  item.mistakeType = ''
                  item.mistakeStage = []
                }
                item.isMisReport = item.isMisReport === 1 ? '是' : '否'
                item.buildTimeMin = parseFloat(item.buildTime).toFixed(1)
                return {
                  ...item
                }
              })
            } else {
              this.incrementTableData = []
            }
          }
        })
        .catch(() => {
          this.incrementTableData = []
        })
    },
    getRepoList () {
      if (!this.formInline.organization) return
      const url = '/quality-show/getAllRepo'
      getIncrementView(
        url,
        'get',
        {},
        { organization: this.formInline.organization }
      )
        .then(res => {
          if (res.code === 200) {
            if (res.result && res.result.length) {
              this.repoList = res.result.sort((a, b) => {
                if (a.toLowerCase() < b.toLowerCase()) {
                  return -1
                }
                if (a.toLowerCase() > b.toLowerCase()) {
                  return 1
                }
                return 1
              })
            } else {
              this.repoList = []
            }
          }
        })
        .catch(() => {
          this.repoList = []
        })
    },
    getBranchList () {
      const url = '/quality-show/getAllBranch'
      const params = {
        organization: this.formInline.organization,
        repo: this.formInline.repo
      }
      getIncrementView(url, 'get', {}, params)
        .then(res => {
          if (res.code === 200) {
            if (res.result && res.result.length) {
              this.branchList = res.result.sort((a, b) => {
                if (a.toLowerCase() < b.toLowerCase()) {
                  return -1
                }
                if (a.toLowerCase() > b.toLowerCase()) {
                  return 1
                }
                return 1
              })
            } else {
              this.branchList = []
            }
          }
        })
        .catch(() => {
          this.branchList = []
        })
    },
    getAllSelections () {
      const url = '/quality-show/getAllSelection'
      const columns = incrementColumns
      getIncrementView(url, 'get')
        .then(res => {
          if (res.code === 200 && res.result) {
            const keys = Object.keys(res.result)
            keys.forEach(key => {
              const index = columns.findIndex(item => {
                return item.prop === key
              })
              columns[index].headFilter.options = this.formatSelectionData(
                res.result[key]
              )
            })
            this.incrementColumnList = columns
          } else {
            this.incrementColumnList = incrementColumns
          }
          this.handleCheckAllProps(true)
        })
        .catch(() => {
          this.incrementColumnList = incrementColumns
        })
    },
    formatSelectionData (data) {
      if (data && data.length) {
        return data.map(d => {
          return { label: d, value: d }
        })
      } else {
        return []
      }
    },
    flitterData (arr) {
      let spanOneArr = []
      let concatOne = 0
      arr.forEach((item, index) => {
        if (index === 0) {
          spanOneArr.push(1)
        } else {
          if (item.type === arr[index - 1].type) {
            spanOneArr[concatOne] += 1
            spanOneArr.push(0)
          } else {
            spanOneArr.push(1)
            concatOne = index
          }
        }
      })
      return {
        one: spanOneArr
      }
    },
    // table合并行
    handleSpanMethod ({ row, column, rowIndex, columnIndex }) {
      if (columnIndex === 0 || columnIndex === 3) {
        const _row = this.flitterData(this.dialogCheckTotalData).one[rowIndex]
        const _col = _row > 0 ? 1 : 0
        return {
          rowspan: _row,
          colspan: _col
        }
      }
    },
    handleOrgChanged () {
      this.formInline.repo = ''
      this.formInline.branch = ''
      this.getRepoList()
      this.handleChanged()
    },
    handleRepoChanged () {
      this.formInline.branch = ''
      this.getBranchList()
      this.handleChanged()
    },
    handleChanged () {
      this.pagination.pageSize = 10
      this.pagination.currentPage = 1
      this.getIncrementDataList()
    },
    repoFullName () {

    },
    formatTime (time) {
      return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
    },
    handleSizeChange (value) {
      this.pagination.pageSize = value
      this.pagination.currentPage = 1
      this.getIncrementDataList()
    },
    handleCurrentChange (value) {
      this.pagination.currentPage = value
      this.getIncrementDataList()
    },
    goPath (link, rowInfo) {
      windowOpenNewTab(link)
    },
    handleCellClick (rowInfo, cellInfo, col) {
      if (!cellInfo) {
        return
      }
      this.incrementDialogAllData = []
      this.incrementDialogData = []
      const prop = col.subProp || col.prop
      this.showDialog = true
      this.incrementDialogColumns = [...dialogColumns[prop]]
      const info = rowInfo[prop]
      if (prop === 'ciMistake') {
        // 误报历史
        this.dialogType = 'ciMistake'
        if (info && info.length) {
          info.forEach(item => {
            const data = { ...item }
            data['ci_mistake_timestamp'] = this.formatTime(data['update_at'])
            data['ci_mistake_status'] = data['ci_mistake_status'] ? '是' : '否'
            data.description = data.description
              ? data.description.split('\n').join('<br/>')
              : '--'
            this.incrementDialogAllData.push(data)
          })
        }
        this.addLog('查看误报历史')
      } else if (prop === 'result') {
        // 门禁检查结果
        this.dialogType = 'result'
        if (info && info.length) {
          info.forEach((item, index) => {
            item.resultUpdateAt = this.formatTime(item.resultUpdateAt)
            item.checkTotal = item.checkTotal || 'EXCEPTION'
            if (index > 0) {
              item.buildTimeMin = ''
            } else {
              item.buildTimeMin = parseFloat(item.buildTime).toFixed(1)
            }
            this.incrementDialogAllData.push(item)
            this.openCheckDetails(this.incrementDialogAllData[0])
            this.addLog('查看门禁检查结果')
          })
        }
      }
      this.dialogPagination.total = this.incrementDialogAllData.length
      this.handleDialogTableData()
    },
    openCheckDetails (rowInfo) {
      if (!rowInfo.checkTotal || rowInfo.isBuildException) {
        return
      }
      const info = rowInfo['checkDetails']
      const buildUrls = rowInfo['buildUrls']
      this.dialogCheckTotalData = []
      if (info && JSON.stringify(info) !== '{}') {
        this.showCheckTable = true
        const keys = Object.keys(info)
        keys.forEach(key => {
          const buildDetails = buildUrls[key]
            ? buildUrls[key]
            : key === 'x86_64'
              ? buildUrls['x86-64']
              : key === 'staticCode'
                ? buildUrls['trigger']
                : '#'
          const subKeys = Object.keys(info[key])
          if (subKeys.length) {
            subKeys.forEach(subKey => {
              this.dialogCheckTotalData.push({
                type: key,
                checkName: subKey,
                buildResult: info[key][subKey],
                buildDetails: buildDetails
              })
            })
          }
        })
      }
    },
    // 弹出框table表单假分页
    handleDialogTableData () {
      const { currentPage, pageSize, pageSizes } = this.dialogPagination
      const offset = (currentPage - 1) * pageSize
      const limit = currentPage * pageSize
      this.incrementDialogData = this.incrementDialogAllData.slice(
        offset,
        limit
      )
    },
    handleDialogSizeChange (val) {
      this.dialogPagination.pageSize = val
      this.dialogPagination.currentPage = 1
      this.handleDialogTableData()
    },
    handleDialogCurrentChange (val) {
      this.dialogPagination.currentPage = val
      this.handleDialogTableData()
    },
    headQueryFilter (val, type) {
      const prop = val.label
      const data = val.data
      let res = null
      if (data && data.length) {
        if (type === 'radio') {
          res = data[0].value
        } else {
          res = data.map(d => d.value)
        }
      } else {
        res = type === 'radio' ? '' : []
      }
      this.formInline[prop] = res
      this.pagination.currentPage = 1
      this.getIncrementDataList()
    },
    handleCheckAllProps (val) {
      this.checkedDownloadProps = val
        ? this.incrementColumnList.map(item => item.prop)
        : []
      this.isIndeterminate = false
    },
    handleCheckedPropChange (val) {
      let checkedCount = val.length
      this.checkAllProps = checkedCount === this.incrementColumnList.length
      this.isIndeterminate =
        checkedCount > 0 && checkedCount < this.incrementColumnList.length
    },
    downloadExcel () {
      if (!this.checkedDownloadProps.length) {
        this.$message.warning('未选择导出列')
        return
      }
      this.downloading = true
      const url = '/quality-show/getQualityShowData'
      const data = this.setParams(this.pagination.pageSize, this.pagination.currentPage)
      getIncrementView(url, 'post', data)
        .then(res => {
          if (res.code === 200) {
            if (res.result.data && res.result.data.length) {
              const dataList = res.result.data.map(item => {
                if (
                  item.firstMistake &&
                  JSON.stringify(item.firstMistake) !== '{}'
                ) {
                  item.mistakeType = item.firstMistake['ci_mistake_type']
                  item.mistakeStage = item.firstMistake['ci_mistake_stage']
                    ? item.firstMistake['ci_mistake_stage'].join(',')
                    : ''
                } else {
                  item.mistakeType = ''
                  item.mistakeStage = ''
                }
                item.isMisReport = item.isMisReport === 1 ? '是' : '否'
                item.buildTimeMin = parseFloat(item.buildTime).toFixed(1)
                return {
                  ...item,
                  failStage: item.failStage ? item.failStage.join(',') : '',
                  buildUrls: JSON.stringify(item.buildUrls)
                }
              })
              this.handleDownload(dataList)
            } else {
              this.$message.warning(this.$t('common.empty'))
            }
            this.downloading = false
            this.showPopover = false
          }
        })
        .catch(err => {
          this.$message.error(err)
          this.downloading = false
          this.showPopover = false
        })
    },
    handleDownload (dataList) {
      let header = {}
      for (const prop of this.checkedDownloadProps) {
        const label =
                  this.incrementColumnList.find(col => col.prop === prop)
                    .label || ''
        header[prop] = this.$t(label) || ''
      }
      const resList = dataList.map(data => {
        let res = {}
        for (const prop of this.checkedDownloadProps) {
          res[prop] = data[prop]
        }
        return res
      })
      exportExcel(header, resList, '门禁看板报表')
      this.addLog('门禁看板报表导出')
    },
    refresh () {
      const url = '/quality-show/refreshIncData'
      getIncrementView(url, 'post').then(res => {
        if (res.code === 200) {
          this.pagination.currentPage = 1
          this.getIncrementDataList()
          // this.$message.success('已刷新')
        }
      })
    },
    addLog (operation) {
      const data = {
        tableName: 'incrementView_log',
        operation,
        operationModule: '门禁看板',
        operationDate:
          new Date().toJSON().substring(0, 10) +
          ' ' +
          new Date().toTimeString().substring(0, 8),
        projectName: this.formInline.organization,
        repoName: this.formInline.repo,
        branchName: this.formInline.branch
      }
    }
  }
}
</script>

<style lang="less" scoped>
.incrementView-container {
  background-color: #ffffff;
  border-radius: 12px;
  .topTitle{
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 20px;
    height: 73px;
    border-bottom: 1px solid #EEF0F1;
    margin-bottom: 20px;
    .txt{
      font-size: 18px;
      font-weight: bold;
      color: #191A35;
    }
    .btns{
      display: flex;
      .img{
        height: 36px;
        width: 36px;
        margin-left: 10px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 15px;
        color: #000000;
        border: 1px solid #DDDCED;
        border-radius: 4px;
        &:hover{
          color: #ffffff;
          background-color: #4971ff;
        }
      }
      .el-button{
        padding: 10px 16px;
        border-radius: 4px;
      }
    }
  }
  .el-form{
    padding: 0 20px;
  }
  .incrementView-main {
    padding: 0px 20px 14px 20px;
    position: relative;
    .container-header {
      justify-content: flex-start;
      flex-wrap: wrap;
      > div {
        &.right {
          .login {
            margin-left: 15px;
          }
        }
      }
    }
    .el-pagination {
      text-align: right;
      margin-top: 35px;
    }
    .main-btns {
      position: absolute;
      right: 15px;
      top: 75px;
      .iconfont {
        font-size: 20px;
      }
    }
  }
  .formLink {
    display: flex;
    margin-bottom: 12px;
    span {
      width: 80px;
    }
  }
  .cellLink {
    cursor: pointer;
    color: #4971FF;
    line-height: 26px;
    margin-right: 5px;
    display: flex;
    align-items: center;
    &.imgIcon{
      border: 1px solid #E5E5E5;
      border-radius: 8px;
      padding: 2px 7px;
      img{
        height: auto;
        width: auto;
      }
    }
    img{
      height: 20px;
      width: 20px;
      margin-right: 5px;
    }
  }
  .primary {
    color: #4971FF;
  }
  .success {
    color: #5cbb7a;
  }
  .warning {
    color: #e6a23c;
  }
  .error {
    color: #f56c6c;
  }
  .info {
    color: #889683;
  }
  .dialog-content {
    // min-height: 50vh;
    // max-height: 70vh;
    overflow-y: auto;
  }
}
</style>
<style lang="less">
.incrementView-container {
  .el-table {
    .el-table__body-wrapper{
      max-height: calc(100vh - 390px);
      .el-table__row td .cell{
        .colorBtn{
          padding: 5px 0px;
          border-radius: 12px;
          min-width: 90px;
          text-align: center;
          &.SUCCESS{
            color: #41CF79;
            background-color: rgba(65, 207, 121, 0.1);
          }
          &.FAILED{
            color: #F06077;
            background-color: rgba(240, 96, 119, 0.1);
          }
          &.WARNING{
            color: #fab623;
            background-color: rgba(250, 182, 35, 0.1);
          }
        }
      }
    }
    .el-table__empty-block {
      width: 100% !important;
    }
    tr {
      &.active {
        .result {
          .cell {
            > div {
              filter: grayscale(100%);
            }
          }
        }
      }
    }
  }
  .el-pagination {
    margin-top: 20px;
    text-align: right;
    .el-pager li {
      background-color: #fff;
    }
  }
  .el-dialog{
    .el-table {
      .el-table__body-wrapper{
        max-height: calc(70vh - 200px);
      }
    }
  }
  .dialogBottomTable {
    margin-top: 20px;
    padding-top:20px;
    border-top: 2px dashed #B9C1D1 !important;
  }
}
.incrementViewLink.el-tooltip__popper.is-dark {
  font-size: 14px;
  line-height: 24px;
  max-width: 320px;
}
.increnmentDownloadPopover.el-popover {
  height: auto;
  background: #FFFFFF;
  box-shadow: 0px 5px 16px 0px rgba(140,140,140,0.25);
  border-radius: 16px;
  padding: 40px 0 0 0;
  .el-popover__title{
    padding: 0 20px;
    font-size: 18px;
    font-weight: bold;
    color: #191A36;
    margin-bottom: 0px;
  }
  .contentBox{
    .el-checkbox{
      line-height: 36px;
      .el-checkbox__input{
        .el-checkbox__inner {
          width: 20px;
          height: 20px;
          &::after {
            height: 7px;
            top: 4px;
            left: 7px;
          }
          &::before {
            height: 3px;
            top: 8px;
          }
        }
      }
      .el-checkbox__label{
        color: #000;
        padding-left: 12px;
      }
    }
    .el-checkbox-group{
      padding: 20px 20px;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      .el-checkbox{
        width: 26%;
        margin-right: 0px;
      }
    }
    .btns{
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 64px;
      padding:0 20px;
      border-top: 1px solid #EEF0F1;
    }
  }
}
</style>
