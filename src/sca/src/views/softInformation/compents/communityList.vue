<template>
  <div class="card community-list">
    <div class="tableList">
      <div class="title">
        <scaTitleIcon />
        <div class="titleTxt">
          风险数据看板
          <div class="link-text">
            可在帮助中心，查看
            <span
              style="color: #4971ff; cursor: pointer"
              @click="jumpHelp('2')"
              >“风险治理政策”</span
            >
          </div>
        </div>
        <div class="counts" v-if="activeName === 'openSourceCompliance'">
          <div class="item">
            <img src="@/sca/src/assets/scan/风险总数.png" alt="" />
            <span class="item-label"> 社区告警总数：</span>
            <span>{{ totalCount }}</span>
          </div>
          <div class="item">
            <img src="@/sca/src/assets/scan/待处理.png" alt="" />
            <span class="item-label">社区待处理告警总数：</span>
            <span>{{ riskCount }}</span>
          </div>
          <div class="btns">
            <el-button
              v-permissionRemoved="'community_export'"
              type="primary"
              size="small"
              :loading="exportLoading"
              @click="exportExcel"
              >导出</el-button
            >
          </div>
        </div>
        <div class="counts" v-if="activeName === 'projectCompliance'">
          <div class="btns">
            <el-button
              v-permissionRemoved="'community_export'"
              type="primary"
              size="small"
              :loading="exportLoading"
              @click="exportLicenseExcel"
              >导出</el-button
            >
          </div>
        </div>
      </div>
      <div class="sca-table">
        <el-table
          v-if="activeName === 'openSourceCompliance'"
          v-loading="reLoading"
          :header-cell-style="{
            background: '#eff3f8',
            height: '48px'
          }"
          :row-style="{
            height: '48px',
            borderColor: '#DFE1E6'
          }"
          height="auto"
          :data="table.list"
          border
        >
          <template v-slot:empty>
            <Empty />
          </template>
          <el-table-column
            v-for="column in table.column"
            :key="column.id"
            :label="column.label"
            :width="column.width || '140'"
            :prop="column.id"
            :sortable="column.sortable"
            show-overflow-tooltip
            :render-header="renderHeader(column.id)"
          >
            <template slot-scope="scope">
              <span
                v-if="['riskFileNum', 'repository'].includes(column.id)"
                class="isClick"
                @click="checkClick(column.id, scope.row)"
                >{{ scope.row[column.id] }}</span
              >
              <span
                v-else-if="column.id === 'scanResult'"
                class="scan-result"
                :class="{
                  isClick: scope.row[column.id] === 'fail',
                  'scan-result-success': scope.row[column.id] === 'success',
                  'scan-result-fail': scope.row[column.id] === 'fail'
                }"
                @click="showCause(scope.row)"
              >
                <img
                  v-if="scope.row[column.id] === 'success'"
                  src="@/sca/src/assets/scan/通过.png"
                  class="icon-img"
                />
                <img
                  v-else-if="scope.row[column.id] === 'fail'"
                  src="@/sca/src/assets/scan/不通过.png"
                  class="icon-img"
                />
                {{ scope.row[column.id] === 'success' ? '成功' : '失败' || '--' }}
              </span>
              <span v-else>
                {{
                  column.id === 'unConfirmedFileNum'
                    ? scope.row[column.id]
                    : scope.row[column.id] || '--'
                }}
              </span>
            </template>
            <template v-if="column.id === 'unConfirmedFileNum'">
              <el-table-column
                label="总数"
                :render-header="
                  riskRenderHeader('风险文件数，自动分析发现存在License与Copyright风险的文件总数')
                "
              >
                <template v-slot="scope">
                  <span class="isClick" @click="checkClick(column.id, scope.row)">{{
                    scope.row['unConfirmedFileNum']
                  }}</span>
                </template>
              </el-table-column>
              <el-table-column
                label="License引用风险"
                width="150"
                :render-header="
                  riskRenderHeader(
                    '主要风险为：修改开源软件原License、引用了非准入License的开源文件'
                  )
                "
              >
                <template v-slot="scope">
                  <span class="isClick" @click="checkClick('License引用风险', scope.row)">{{
                    scope.row['licenseunConfirmedFileNum']
                  }}</span>
                </template>
              </el-table-column>
              <el-table-column
                label="Copyright风险"
                width="140"
                :render-header="riskRenderHeader('修改开源软件原Copyright')"
              >
                <template v-slot="scope">
                  <span class="isClick" @click="checkClick('Copyright风险', scope.row)">{{
                    scope.row['copyrightunConfirmedFileNum']
                  }}</span>
                </template>
              </el-table-column>
              <el-table-column
                label="License&Copyright风险"
                width="220"
                :render-header="riskRenderHeader('License和Copyright都有风险')"
              >
                <template v-slot="scope">
                  <span class="isClick" @click="checkClick('LicenseCopyright风险', scope.row)">
                    {{ scope.row['copyrightAndLicenseunConfirmedFileNum'] }}
                  </span>
                </template>
              </el-table-column>
            </template>
            <template v-else-if="column.id === 'confirmedFileNum'">
              <el-table-column label="总数">
                <template v-slot="scope">
                  <span class="isClick" @click="checkClick(column.id, scope.row)">{{
                    scope.row['confirmedFileNum']
                  }}</span>
                </template>
              </el-table-column>
              <el-table-column label="人工分析数量" width="120">
                <template v-slot="scope">
                  <span class="isClick" @click="checkClick('人工分析数量', scope.row)">{{
                    scope.row['confirmedByManual']
                  }}</span>
                </template>
              </el-table-column>
              <el-table-column
                label="自动分析数量"
                :render-header="autoAnalyseHelp()"
                width="140px"
              >
                <template v-slot="scope">
                  <span class="isClick" @click="checkClick('自动分析数量', scope.row)">{{
                    scope.row['confirmedByRobotNum']
                  }}</span>
                </template>
              </el-table-column>
            </template>
          </el-table-column>
        </el-table>
        <el-table
          v-else-if="activeName === 'projectCompliance'"
          v-loading="reLoading"
          :header-cell-style="{
            background: '#eff3f8',
            height: '48px'
          }"
          :row-style="{
            height: '48px',
            borderColor: '#DFE1E6'
          }"
          height="auto"
          :data="table.list"
          border
        >
          <template v-slot:empty>
            <Empty />
          </template>
          <el-table-column
            v-for="column in table.projectColumn"
            :key="column.id"
            :label="column.label"
            :width="column.width || '140'"
            :prop="column.id"
            :sortable="column.sortable"
            show-overflow-tooltip
            :render-header="renderHeader(column.id)"
          >
            <template slot-scope="scope">
              <span
                v-if="['repository'].includes(column.id)"
                class="isClick"
                :style="scope.row.repoHasLicense === 'No' ? { color: 'orange' } : {}"
                @click="checkClick(column.id, scope.row)"
                >{{ scope.row[column.id] }}</span
              >
              <span
                v-else-if="column.id === 'scanResult'"
                class="scan-result"
                :class="{
                  isClick: scope.row[column.id] === 'fail',
                  'scan-result-success': scope.row[column.id] === 'success',
                  'scan-result-fail': scope.row[column.id] === 'fail'
                }"
                @click="showCause(scope.row)"
              >
                <img
                  v-if="scope.row[column.id] === 'success'"
                  src="@/sca/src/assets/scan/通过.png"
                  class="icon-img"
                />
                <img
                  v-else-if="scope.row[column.id] === 'fail'"
                  src="@/sca/src/assets/scan/不通过.png"
                  class="icon-img"
                />
                {{ scope.row[column.id] === 'success' ? '成功' : '失败' || '--' }}
              </span>
              <span
                v-else-if="column.id === 'fileNum'"
                class="isClick"
                @click="getDetail(scope.row)"
              >
                {{ scope.row[column.id] }}
              </span>
              <span v-else>
                {{ scope.row[column.id] || '--' }}
              </span>
            </template>
            <template v-if="column.id === 'undefinedKey'">
              <el-table-column label="合规数" sortable prop="compatibilityNumber">
                <template v-slot="scope">
                  <span @click="getDetail(scope.row, 'License兼容合规数')" class="isClick">{{
                    scope.row['compatibilityNumber'] || '0'
                  }}</span>
                </template>
              </el-table-column>
              <el-table-column label="未确认数" sortable prop="incompatibleNumber">
                <template v-slot="scope">
                  <span @click="getDetail(scope.row, 'License兼容未确认数')" class="isClick">{{
                    scope.row['incompatibleNumber'] || '0'
                  }}</span>
                </template>
              </el-table-column>
              <el-table-column label="未识别数" sortable prop="unrecognizedNumber">
                <template v-slot="scope">
                  <span @click="getDetail(scope.row, 'License兼容未识别数')" class="isClick">{{
                    scope.row['unrecognizedNumber'] || '0'
                  }}</span>
                </template>
              </el-table-column>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <sca-pagination
        :hidden="pagesConfig.total < 10"
        v-model:page="pagesConfig.pageNo"
        v-model:limit="pagesConfig.pageSize"
        :page-sizes="pagesConfig.pageSizes"
        :total="pagesConfig.total"
        @pagination="fetchData"
      />
    </div>
    <el-dialog title="错误原因" v-model:visible="dialogVisible" width="30%">
      <span>{{ failCause }}</span>
      <template v-slot:footer>
<span  />
</template>
    </el-dialog>
    <labelInforCom
      v-if="exportActiveParams.status"
      v-model:status="exportActiveParams.status"
      :active-params="exportActiveParams"
    />
  </div>
</template>

<script>
import { windowOpenNewTab } from '@/sca/src/utils/open.js'
import softWareCompent from '@/sca/src/api/softWareCompent.js'
import labelInforCom from '@/sca/src/views/component/exportTipComponent.vue'
import Empty from '@/sca/src/components/Empty.vue'
import util from '@/sca/src/utils/UtilCompent'

export default {
  name: 'TableList',
  components: {
    labelInforCom,
    Empty
  },
  props: {
    chooseCommunityValue: {
      type: String,
      default: '',
      require: true
    },
    activeName: {
      type: String,
      default: 'openSourceCompliance',
      require: true
    }
  },
  data() {
    return {
      table: {
        list: [],
        column: [
          { label: '代码仓', id: 'repository' },
          { label: '最新扫描时间', id: 'scanTime', sortable: true },
          { label: '任务状态', id: 'scanResult' },
          { label: '分支', id: 'branch' },
          { label: 'CommitId', id: 'commitId', width: '350px' },
          { label: '告警总数', id: 'riskFileNum', sortable: true },
          { label: '待处理告警数', id: 'unConfirmedFileNum' },
          { label: '已处理告警数', id: 'confirmedFileNum' }
        ],
        projectColumn: [
          { label: '代码仓', id: 'repository' },
          { label: '最新扫描时间', id: 'scanTime', sortable: true },
          { label: '任务状态', id: 'scanResult' },
          { label: '分支', id: 'branch' },
          { label: 'CommitId', id: 'commitId', width: '350px' },
          { label: '文件总数', id: 'fileNum', sortable: true },
          { label: 'license兼容合规数', id: 'undefinedKey' }
        ]
      },
      pagesConfig: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
        pageSizes: [10, 20, 30, 50, 100, 200]
      },
      reLoading: false,
      dialogVisible: false,
      exportLoading: false,
      failCause: '',
      totalCount: 0,
      riskCount: 0,
      exportActiveParams: {
        // 查询导出的有效参数
        status: false, // 是否展示提示信息状态
        type: 'queryExportRecord' // 路由地址
      }
    }
  },
  computed: {},
  watch: {
    chooseCommunityValue: function (val) {
      this.initQueryData()
    },
    activeName: function () {
      this.initQueryData()
    }
  },
  mounted() {
    this.initQueryData()
  },
  methods: {
    riskRenderHeader(type) {
      return (h, { column }) => {
        return h('div', [
          h('span', column.label),
          h(
            'el-tooltip',
            {
              props: {
                effect: 'dark',
                placement: 'bottom'
              }
            },
            [
              h(
                'div',
                {
                  slot: 'content'
                },
                [h('div', { style: 'padding-bottom:5px' }, [type])]
              ),
              h('i', {
                class: 'el-icon-question',
                style: 'margin-left:5px;color:#9199ab'
              })
            ]
          )
        ])
      }
    },
    renderHeader(tabelHeader) {
      if (['unConfirmedFileNum', 'confirmedFileNum', 'undefinedKey'].includes(tabelHeader)) {
        return (h, { column }) => {
          return h('div', { style: 'text-align:center' }, [h('span', column.label)])
        }
      }
    },
    autoAnalyseHelp() {
      return (h, { column }) => {
        return h('div', { style: 'display:flex;align-items:center' }, [
          h('span', column.label),
          h('span', {
            style: 'color:#4971ff;cursor:pointer;',
            on: {
              click: () => {
                this.jumpHelp('3')
              }
            },
            class: 'link-img'
          })
        ])
      }
    },
    jumpHelp(type) {
      util.jumpToMajunHelp(type)
    },
    fetchData() {
      this.initQueryData()
    },
    showCause(scope) {
      if (scope.scanResult !== 'fail') {
        return
      }
      this.dialogVisible = true
      this.failCause = scope.failCause || '--'
    },

    /**
     * click事件
     */
    checkClick(type, scope) {
      const that = this
      switch (type) {
        case 'riskFileNum':
          // 风险总数 跳转对应的风险数据详情
          that.getDetail(scope)
          break
        case 'repository':
          // 点击跳转对应的代码仓地址
          that.jumpToUrl(scope)
          break
        case 'unConfirmedFileNum':
          // 点击跳转到对应的风险数据详情筛选未确认条件
          that.getDetail(scope, 'unConfirmedFileNum')
          break
        case 'License引用风险':
          // 点击跳转到对应的风险数据详情筛选未确认条件
          that.getDetail(scope, 'License引用风险')
          break
        case 'Copyright风险':
          // 点击跳转到对应的风险数据详情筛选未确认条件
          that.getDetail(scope, 'Copyright风险')
          break
        case 'LicenseCopyright风险':
          // 点击跳转到对应的风险数据详情筛选未确认条件
          that.getDetail(scope, 'LicenseCopyright风险')
          break
        case 'confirmedFileNum':
          // 点击跳转到对应的风险数据详情筛选未确认条件
          that.getDetail(scope, 'confirmedFileNum')
          break
        case '人工分析数量':
          // 点击跳转到对应的风险数据详情筛选未确认条件
          that.getDetail(scope, '人工分析数量')
          break
        case '自动分析数量':
          // 点击跳转到对应的风险数据详情筛选未确认条件
          that.getDetail(scope, '自动分析数量')
          break
        default:
          break
      }
    },
    jumpToUrl(scope) {
      if (scope.reposURL) {
        windowOpenNewTab(scope.reposURL)
      } else if (scope.gitUrl) {
        windowOpenNewTab(scope.gitUrl)
      }
    },
    getDetail(scope, condType) {
      const tree = this.$parent.communityOpts
      let condition = {}
      if (tree.length) {
        tree.forEach(ele => {
          if (ele.community.toLowerCase() == scope.community.toLowerCase()) {
            const repositories = ele.repositories
            repositories.forEach(item => {
              if (item.repository === scope.repository) {
                if (condType) {
                  condition = { riskBeHandle: condType }
                }
                this.$emit('updateChooseUrlVal', {
                  id: item.id,
                  condition: condition
                })
              }
            })
          }
        })
      }
    },

    /**
     * 初始化查询看板信息
     */
    initQueryData() {
      const params = {
        community: this.chooseCommunityValue,
        pageNo: this.pagesConfig.pageNo,
        pageSize: this.pagesConfig.pageSize
      }
      if (!this.chooseCommunityValue) {
        return
      }
      this.reLoading = true

      if (this.activeName === 'openSourceCompliance') {
        softWareCompent.getRepos(params).then(res => {
          if (res.code === 200) {
            this.reLoading = false
            this.table.list = res.data.list
            this.pagesConfig.total = res.data.total || 0
            this.totalCount = res.data.totalCount
            this.riskCount = res.data.riskCount
          } else {
            this.reLoading = false
            res.message &&
              this.$message({
                type: 'error',
                message: res.message
              })
          }
        })
      } else if (this.activeName === 'projectCompliance') {
        softWareCompent.getProjectRepos(params).then(res => {
          if (res.code === 200) {
            this.reLoading = false
            if (res.data && res.data.list) {
              res.data.list = res.data.list.map(i => {
                return {
                  ...i,
                  scanTime: i.licenseCreateTime,
                  scanResult: i.repoResult
                }
              })

              this.table.list = res.data.list
              this.pagesConfig.total = res.data.total
            } else {
              this.table.list = []
              this.pagesConfig.total = 0
            }
          } else {
            this.reLoading = false
            res.message &&
              this.$message({
                type: 'error',
                message: res.message
              })
          }
        })
      }
    },
    exportExcel() {
      this.exportLoading = true
      softWareCompent
        .exportCommunityData({
          community: this.chooseCommunityValue
        })
        .then(res => {
          if (res.code === 200) {
            this.exportActiveParams.status = true
            this.exportLoading = false
          } else {
            this.$message.error(res.message)
          }
        })
        .finally(() => {
          this.exportLoading = false
        })
    },
    exportLicenseExcel() {
      this.exportLoading = true
      softWareCompent
        .exportLicenseData({
          community: this.chooseCommunityValue
        })
        .then(res => {
          if (res.code === 200) {
            this.exportActiveParams.status = true
            this.exportLoading = false
          } else {
            this.$message.error(res.message)
          }
        })
        .finally(() => {
          this.exportLoading = false
        })
    }
  }
}
</script>
<style lang="scss" scoped>
.card {
  // margin-top: 10px;
  // padding: 0 10px;
  // margin: 0 24px;
  // border-radius: 12px;
  height: 100%;
  overflow: auto;
}

.tableList {
  height: 100%;
  overflow: auto;
  padding: 20px;
  // border-radius: 12px;
  background: #fff;
  display: flex;
  flex-direction: column;

  .sca-table {
    flex: 1;
    overflow: auto;
  }
}

.title {
  margin: -10px 0 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .titleTxt {
    flex: 1;
    font-size: 18px;
    font-weight: 700;
    display: flex;
    align-items: end;

    .link-text {
      font-size: 14px;
      font-family: PingFang SC;
      font-weight: 500;
      color: #bbbfc8;
      // line-height: 24px;
      padding-left: 30px;
    }
  }

  .counts {
    display: flex;
    align-items: center;

    .item {
      font-size: 14px;
      margin-right: 50px;
      display: flex;
      align-items: center;

      img {
        padding-right: 6px;
      }

      .item-label {
        color: #bbbfc8;
      }
    }
  }

  .btns {
  }
}

.isClick {
  cursor: pointer;
  color: #4971ff;
}

.scan-result {
  display: flex;
  align-items: center;

  .icon-img {
    width: 15px;
    height: 15px;
    margin-right: 5px;
  }
}

.scan-result-success {
  color: #41cf79;
}

.scan-result-fail {
  color: #f06077;
}

.scan-result.isClick {
  color: #e94e4c;
}

.link-img {
  display: inline-block;
  height: 14px;
  width: 18px;
  background: url('@/sca/src/assets/scan/链接.png') no-repeat center;
  flex-shrink: 0;
  margin-left: 5px;
  vertical-align: middle;
  // background: url('../../../assets/scan/链接.png');
}
</style>
<style lang="scss">
.community-list {
  .el-table__body-wrapper {
    .el-table__cell {
      border-right: none;
    }
  }
}
</style>
