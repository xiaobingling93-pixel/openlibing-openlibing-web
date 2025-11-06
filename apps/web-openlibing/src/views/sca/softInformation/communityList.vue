<template>
  <div class="card community-list">
    <div class="tableList">
      <div class="title">
        <scaTitleIcon />
        <div class="titleTxt">
          风险数据看板
          <div class="link-text">
            可在帮助中心，查看
            <span style="color: #5e7ce0; cursor: pointer" @click="jumpHelp"
              >“风险治理政策”</span
            >
          </div>
        </div>
        <!-- 开源片段引用合规 -->
        <div class="counts" v-if="activeName === 'openSourceCompliance'">
          <div class="item">
            <img src="@/assets/scan/riskCount.png" alt="" />
            <span class="item-label"> 社区告警总数：</span>
            <span>{{ totalCount }}</span>
          </div>
          <div class="item">
            <img src="@/assets/scan/unResolved.png" alt="" />
            <span class="item-label">社区待处理告警总数：</span>
            <span>{{ riskCount }}</span>
          </div>
          <div class="btns">
            <el-button
              v-if="canHandle('community_export')"
              text
              class="has-icon"
              :loading="exportLoading"
              @click="exportExcel"
            >
              <span class="iconfont icon-daochu"></span>
              导出
            </el-button>
          </div>
        </div>
        <!-- 项目合规 -->
        <div class="counts" v-if="activeName === 'projectCompliance'">
          <div class="btns">
            <el-button
              v-if="canHandle('community_export')"
              type="primary"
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
          ref="openSourceTable"
          v-loading="reLoading"
          max-height="calc(100vh - 465px)"
          :data="table.list"
          border
          class="table-common"
          @sort-change="handleCustomSort"
        >
          <template #empty>
            <Empty />
          </template>
          <el-table-column
            v-for="column in table.column"
            :key="column.id"
            :label="column.label"
            :min-width="column.width || '140'"
            :prop="column.id"
            :sortable="column.sortable"
            show-overflow-tooltip
          >
            <template #default="scope">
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
                  isClick: scope.row[column.id] === '-1',
                  'scan-result-success': scope.row[column.id] === '1',
                  'scan-result-fail': scope.row[column.id] === '-1',
                }"
                @click="showCause(scope.row)"
              >
                <img
                  v-if="scope.row[column.id] === 'success'"
                  src="@/assets/scan/pass.png"
                  class="icon-img"
                />
                <img
                  v-else-if="scope.row[column.id] === 'fail'"
                  src="@/assets/scan/noPass.png"
                  class="icon-img"
                />
                {{ statusMap[scope.row[column.id]] || '--' }}
              </span>
              <span v-else>
                {{
                  column.id === 'unConfirmedFileNum'
                    ? scope.row[column.id]
                    : scope.row[column.id] || '--'
                }}
              </span>
            </template>
          </el-table-column>
          <el-table-column
            label="待处理告警数"
            prop="unConfirmedFileNum"
            header-align="center"
          >
            <el-table-column
              label="总数"
              sortable="custom"
              prop="unConfirmedFileNum"
              min-width="100px"
            >
              <template #default="scope">
                <span
                  class="isClick"
                  @click="checkClick('unConfirmedFileNum', scope.row)"
                  >{{ scope.row['unConfirmedFileNum'] }}</span
                >
              </template>
            </el-table-column>
            <el-table-column
              label="License引用风险"
              sortable="custom"
              prop="licenseunConfirmedFileNum"
              min-width="180px"
            >
              <template #default="scope">
                <span
                  class="isClick"
                  @click="checkClick('licenseunConfirmedFileNum', scope.row)"
                  >{{ scope.row['licenseunConfirmedFileNum'] }}</span
                >
              </template>
            </el-table-column>
            <el-table-column
              label="Copyright风险"
              sortable="custom"
              prop="copyrightunConfirmedFileNum"
              min-width="160px"
            >
              <template #default="scope">
                <span
                  class="isClick"
                  @click="checkClick('copyrightunConfirmedFileNum', scope.row)"
                  >{{ scope.row['copyrightunConfirmedFileNum'] }}</span
                >
              </template>
            </el-table-column>
            <el-table-column
              label="License&Copyright风险"
              sortable="custom"
              prop="copyrightAndLicenseunConfirmedFileNum"
              min-width="230px"
            >
              <template #default="scope">
                <span
                  class="isClick"
                  @click="
                    checkClick(
                      'copyrightAndLicenseunConfirmedFileNum',
                      scope.row,
                    )
                  "
                >
                  {{ scope.row['copyrightAndLicenseunConfirmedFileNum'] }}
                </span>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column
            label="已处理告警数"
            prop="confirmedFileNum"
            header-align="center"
          >
            <el-table-column
              label="总数"
              sortable="custom"
              prop="confirmedFileNum"
              min-width="80px"
            >
              <template #default="scope">
                <span
                  class="isClick"
                  @click="checkClick('confirmedFileNum', scope.row)"
                  >{{ scope.row['confirmedFileNum'] }}</span
                >
              </template>
            </el-table-column>
            <el-table-column
              label="人工分析数量"
              sortable="custom"
              prop="confirmedByManual"
              min-width="140px"
            >
              <template #default="scope">
                <span
                  class="isClick"
                  @click="checkClick('confirmedByManual', scope.row)"
                  >{{ scope.row['confirmedByManual'] }}</span
                >
              </template>
            </el-table-column>
            <el-table-column
              label="自动分析数量"
              sortable="custom"
              prop="confirmedByRobotNum"
              min-width="140px"
            >
              <template #default="scope">
                <span
                  class="isClick"
                  @click="checkClick('confirmedByRobotNum', scope.row)"
                  >{{ scope.row['confirmedByRobotNum'] }}</span
                >
              </template>
            </el-table-column>
          </el-table-column>
        </el-table>
        <el-table
          v-else-if="activeName === 'projectCompliance'"
          v-loading="reLoading"
          max-height="calc(100vh - 500px)"
          :data="table.list"
          border
          class="table-common"
        >
          <template #empty>
            <Empty />
          </template>
          <el-table-column
            v-for="column in table.projectColumn"
            :key="column.id"
            :label="column.label"
            :min-width="column.width || '140'"
            :prop="column.id"
            :sortable="column.sortable"
            show-overflow-tooltip
          >
            <template #default="scope">
              <span
                v-if="['repository'].includes(column.id)"
                class="isClick"
                :style="
                  scope.row.repoHasLicense === 'No' ? { color: 'orange' } : {}
                "
                @click="checkClick(column.id, scope.row)"
                >{{ scope.row[column.id] }}</span
              >
              <span
                v-else-if="column.id === 'scanResult'"
                class="scan-result"
                :class="{
                  isClick: scope.row[column.id] === 'fail',
                  'scan-result-success': scope.row[column.id] === 'success',
                  'scan-result-fail': scope.row[column.id] === 'fail',
                }"
                @click="showCause(scope.row)"
              >
                <img
                  v-if="scope.row[column.id] === 'success'"
                  src="@/assets/scan/pass.png"
                  class="icon-img"
                />
                <img
                  v-else-if="scope.row[column.id] === 'fail'"
                  src="@/assets/scan/noPass.png"
                  class="icon-img"
                />
                {{ statusMap[scope.row[column.id]] || '--' }}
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
          </el-table-column>
          <el-table-column
            label="license兼容合规数"
            prop="undefinedKey"
            header-align="center"
          >
            <el-table-column
              label="合规数"
              sortable
              prop="compatibilityNumber"
              min-width="100px"
            >
              <template #default="scope">
                <span
                  @click="getDetail(scope.row, 'License兼容合规数')"
                  class="isClick"
                  >{{ scope.row['compatibilityNumber'] || '0' }}</span
                >
              </template>
            </el-table-column>
            <el-table-column
              label="未确认数"
              sortable
              prop="incompatibleNumber"
              min-width="100px"
            >
              <template #default="scope">
                <span
                  @click="getDetail(scope.row, 'License兼容未确认数')"
                  class="isClick"
                  >{{ scope.row['incompatibleNumber'] || '0' }}</span
                >
              </template>
            </el-table-column>
            <el-table-column
              label="未识别数"
              sortable
              prop="unrecognizedNumber"
              min-width="100px"
            >
              <template #default="scope">
                <span
                  @click="getDetail(scope.row, 'License兼容未识别数')"
                  class="isClick"
                  >{{ scope.row['unrecognizedNumber'] || '0' }}</span
                >
              </template>
            </el-table-column>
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
    <el-dialog title="错误原因" v-model="dialogVisible" width="30%">
      <span>{{ failCause }}</span>
    </el-dialog>
    <labelInforCom
      v-if="exportActiveParams.status"
      v-model:status="exportActiveParams.status"
      :active-params="exportActiveParams"
    />
  </div>
</template>

<script>
import { goToNotice } from '@/utils/until.js';
import softWareCompent from '@/api/scaApi/softWareCompent';
import labelInforCom from '@/views/sca/component/exportTipComponent.vue';
import ScaTitleIcon from '@/views/sca/component/TitleIcon';
import Empty from '@/components/Empty.vue';
import { useAppStore } from '@/stores/app';

const app = useAppStore();

export default {
  name: 'TableList',
  components: {
    labelInforCom,
    Empty,
    ScaTitleIcon,
  },
  props: {
    chooseCommunityValue: {
      type: String,
      default: '',
      require: true,
    },
    choosePlatformValue: {
      type: String,
      default: '',
    },
    chooseGitUrlValue: {
      type: String,
      default: '',
    },
    activeName: {
      type: String,
      default: 'openSourceCompliance',
      require: true,
    },
  },
  data() {
    return {
      table: {
        list: [],
        column: [
          { label: '代码仓', id: 'repository' },
          { label: '代码平台', id: 'platform' },
          { label: '最新扫描时间', id: 'scanTime', sortable: 'custom' },
          { label: '任务状态', id: 'scanResult' },
          { label: '分支', id: 'branch' },
          { label: 'CommitId', id: 'commitId', width: '350px' },
          { label: '告警总数', id: 'riskFileNum', sortable: 'custom' },
        ],
        projectColumn: [
          { label: '代码仓', id: 'repository' },
          { label: '代码平台', id: 'platform' },
          { label: '最新扫描时间', id: 'scanTime', sortable: true },
          { label: '任务状态', id: 'scanResult' },
          { label: '分支', id: 'branch' },
          { label: 'CommitId', id: 'commitId', width: '350px' },
          { label: '文件总数', id: 'fileNum', sortable: true },
        ],
      },
      statusMap: {
        1: '成功',
        '-1': '失败',
        0: '执行中',
      },
      pagesConfig: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
        pageSizes: [10, 20, 30, 50, 100, 200],
      },
      reLoading: false,
      dialogVisible: false,
      exportLoading: false,
      failCause: '',
      totalCount: 0, // 社区告警总数
      riskCount: 0, // 社区待处理告警总数
      exportActiveParams: {
        status: false, // 是否展示提示信息状态
        type: 'queryExportRecord',
      },
      sortParams: {
        sortColumn: '',
        sortOrder: '',
      },
    };
  },
  computed: {},
  watch: {
    chooseCommunityValue: function (val) {
      this.pagesConfig.pageNo = 1;
      this.sortParams = {
        sortColumn: '',
        sortOrder: '',
      };
      this.$refs.openSourceTable?.clearSort();
      this.initQueryData();
    },
    choosePlatformValue: function (val) {
      this.pagesConfig.pageNo = 1;
      this.sortParams = {
        sortColumn: '',
        sortOrder: '',
      };
      this.$refs.openSourceTable?.clearSort();
      this.initQueryData();
    },
    chooseGitUrlValue: function () {
      this.pagesConfig.pageNo = 1;
      this.sortParams = {
        sortColumn: '',
        sortOrder: '',
      };
      this.$refs.openSourceTable?.clearSort();
      this.initQueryData();
    },
    activeName: function () {
      this.pagesConfig.pageNo = 1;
      this.sortParams = {
        sortColumn: '',
        sortOrder: '',
      };
      this.$refs.openSourceTable?.clearSort();
      this.initQueryData();
    },
  },
  mounted() {
    this.initQueryData();
  },
  methods: {
    jumpHelp() {
      this.$router.push({
        path: '/helpCenter',
        query: {
          id: 59,
        },
      });
    },
    fetchData() {
      this.initQueryData();
    },
    // 显示失败弹框
    showCause(scope) {
      if (scope.scanResult !== '-1') {
        return;
      }
      this.dialogVisible = true;
      softWareCompent
        .getScanErrorLog({ params: { scanId: scope.id } })
        .then((res) => {
          this.failCause = res.data?.failCause || '--';
        });
    },
    checkClick(type, scope) {
      const that = this;
      switch (type) {
        case 'riskFileNum':
          // 告警总数 跳转对应的风险数据详情
          that.getDetail(scope);
          break;
        case 'repository':
          // 点击跳转对应的代码仓地址
          that.jumpToUrl(scope);
          break;
        case 'unConfirmedFileNum':
          // 点击跳转到对应的风险数据详情筛选未确认条件
          that.getDetail(scope, 'unConfirmedFileNum');
          break;
        case 'licenseunConfirmedFileNum':
          // 点击跳转到对应的风险数据详情筛选未确认条件
          that.getDetail(scope, 'License引用风险');
          break;
        case 'copyrightunConfirmedFileNum':
          // 点击跳转到对应的风险数据详情筛选未确认条件
          that.getDetail(scope, 'Copyright风险');
          break;
        case 'copyrightAndLicenseunConfirmedFileNum':
          // 点击跳转到对应的风险数据详情筛选未确认条件
          that.getDetail(scope, 'LicenseCopyright风险');
          break;
        case 'confirmedFileNum':
          // 点击跳转到对应的风险数据详情筛选未确认条件
          that.getDetail(scope, 'confirmedFileNum');
          break;
        case 'confirmedByManual':
          // 点击跳转到对应的风险数据详情筛选未确认条件
          that.getDetail(scope, '人工分析数量');
          break;
        case 'confirmedByRobotNum':
          // 点击跳转到对应的风险数据详情筛选未确认条件
          that.getDetail(scope, '自动分析数量');
          break;
        default:
          break;
      }
    },
    jumpToUrl(scope) {
      if (scope.reposURL) {
        goToNotice(scope.reposURL);
      } else if (scope.gitUrl) {
        goToNotice(scope.gitUrl);
      }
    },
    getDetail(scope, condType) {
      let condition = {};
      if (condType) {
        condition = { riskBeHandle: condType };
      }
      this.$emit('updateChooseUrlVal', {
        platform: scope.platform,
        repoName: scope.repository,
        branch: scope,
        condition: condition,
      });
    },

    /**
     * 初始化查询看板信息
     */
    initQueryData() {
      const params = {
        community: this.chooseCommunityValue,
        pageNo: this.pagesConfig.pageNo,
        pageSize: this.pagesConfig.pageSize,
        platform: this.choosePlatformValue,
        repository: this.chooseGitUrlValue,
      };
      if (!this.chooseCommunityValue) {
        return;
      }
      this.reLoading = true;

      if (this.activeName === 'openSourceCompliance') {
        params.sortColumn = this.sortParams.sortColumn;
        params.sortOrder = this.sortParams.sortOrder;
        softWareCompent.getRepos({ params }).then((res) => {
          if (res.code === 200) {
            this.reLoading = false;
            this.table.list = res.data.list;
            this.pagesConfig.total = res.data.total || 0;
            this.totalCount = res.data.totalCount;
            this.riskCount = res.data.riskCount;
          } else {
            this.reLoading = false;
            res.message &&
              this.$message({
                type: 'error',
                message: res.message,
              });
          }
        });
      } else if (this.activeName === 'projectCompliance') {
        softWareCompent.getProjectRepos({ params }).then((res) => {
          if (res.code === 200) {
            this.reLoading = false;
            if (res.data && res.data.list) {
              res.data.list = res.data.list.map((i) => {
                return {
                  ...i,
                  scanTime: i.licenseCreateTime,
                  scanResult: i.repoResult,
                };
              });

              this.table.list = res.data.list;
              this.pagesConfig.total = res.data.total;
            } else {
              this.table.list = [];
              this.pagesConfig.total = 0;
            }
          } else {
            this.reLoading = false;
            res.message &&
              this.$message({
                type: 'error',
                message: res.message,
              });
          }
        });
      }
    },
    // 版本扫描-开源片段引用合规-导出
    exportExcel() {
      this.exportLoading = true;
      softWareCompent
        .exportCommunityData({
          params: {
            community: this.chooseCommunityValue,
            platform: this.choosePlatformValue,
            projectId: app.projectInfo?.projectId,
          },
        })
        .then((res) => {
          if (res.code === 200) {
            this.exportActiveParams.status = true;
            this.exportLoading = false;
          } else {
            this.$message.error(res.message);
          }
        })
        .finally(() => {
          this.exportLoading = false;
        });
    },
    // 版本扫描-项目合规-导出
    exportLicenseExcel() {
      this.exportLoading = true;
      softWareCompent
        .exportLicenseData({
          params: {
            community: this.chooseCommunityValue,
            platform: this.choosePlatformValue,
          },
        })
        .then((res) => {
          if (res.code === 200) {
            this.exportActiveParams.status = true;
            this.exportLoading = false;
          } else {
            this.$message.error(res.message);
          }
        })
        .finally(() => {
          this.exportLoading = false;
        });
    },
    handleCustomSort({ column, prop, order }) {
      this.sortParams.sortColumn = prop;
      this.sortParams.sortOrder = order;
      this.initQueryData();
    },
  },
};
</script>

<style lang="less" scoped>
.card {
  height: 100%;
  overflow: auto;
}

.tableList {
  height: 100%;
  overflow: auto;
  padding: 12px 20px 0 20px;
  background: #fff;
  display: flex;
  flex-direction: column;
}

.title {
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .titleTxt {
    flex: 1;
    font-size: 16px;
    font-weight: 700;
    display: flex;
    align-items: end;

    .link-text {
      font-size: 14px;
      font-family: PingFang SC;
      font-weight: 500;
      color: #bbbfc8;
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
}

.isClick {
  cursor: pointer;
  color: #5e7ce0;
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
</style>

<style lang="less">
.community-list {
  .el-table__body-wrapper {
    .el-table__cell {
      border-right: none;
    }
  }
}
</style>
