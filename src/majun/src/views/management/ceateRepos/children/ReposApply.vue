<template>
  <div class="cl-apply">
    <div type="flex" align="middle" class="header">
      <el-form
        class="container-header center"
        label-width="auto"
      >
        <el-form-item :label="$t('home.project')">
          <el-select
            size="small"
            filterable
            @change="handleProChanged"
            style="width: 200px"
            v-model="projectName"
            clearable
            :placeholder="$t('home.hint.plzSelectPro')"
          >
            <el-option
              @click.native="handleSelectPro(item)"
              v-for="(item, index) in projectList"
              :key="`${item.value}/${index}`"
              :label="renameProjectName(item)"
              :value="item"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('common.repo')">
          <el-select
            size="small"
            filterable
            @change="handleRepoChanged"
            v-model="repoName"
            style="width: 200px"
            :placeholder="$t('home.hint.plzSelectRepo')"
            clearable
          >
            <el-option
              @click.native="handleSelectRepo(item)"
              v-for="(item, index) of repoList"
              :key="`${item}/${index}`"
              :label="item"
              :value="item"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('common.branch')">
          <el-select
            size="small"
            filterable
            @change="handleBranchChanged"
            v-model="branch"
            style="width: 200px"
            :placeholder="$t('home.hint.plzSelectBranch')"
            clearable
          >
            <el-option
              @click.native="handleSelectBranch(item)"
              v-for="(item, index) of branchList"
              :key="`${item}/${index}`"
              :label="item"
              :value="item"
            >
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div class="operat-button">
        <el-button type="primary" @click="handleRepoEntry">
          <i class="el-icon-plus"></i>
          {{ $t('common.WarehouseEntry') }}
        </el-button>
        <el-button
          class="testing"
          :disabled="canHandle('check_center')"
          @click="toExecuteTask"
        >
        <img src="@/majun/src/assets/images/management/check.png" alt="">
          {{ $t('common.inspectionCenter') }}
        </el-button>
      </div>
    </div>
    <div class="cl-table">
      <el-table
        border
        :data="tableData"
        height="auto"
      >
        <template slot="empty">
          <Empty />
        </template>
        <el-table-column prop="domain" :label="$t('communityPanel.domain')" width="140px"> </el-table-column>
        <el-table-column prop="projectName" :label="$t('common.project')" width="140px">
          <template slot-scope="{ row }">{{
            renameProjectName(row.projectName)
          }}</template>
        </el-table-column>
        <el-table-column prop="repoName" :label="$t('common.repo')" width="140px"> </el-table-column>
        <el-table-column prop="repoBranchName" :label="$t('common.branch')" width="100px"> </el-table-column>
        <el-table-column prop="repoType" :label="$t('warehouse.visibility')" width="100px">
          <template slot-scope="{ row }">
            {{
              row.repoType
                | formatStatus({
                  public: $t('warehouse.ExternalOpenSource'),
                  private: $t('warehouse.private'),
                  internal_source: $t('warehouse.InternalOpenSource')
                })
            }}
          </template>
        </el-table-column>
        <el-table-column :label="$t('warehouse.IsDailyInspection')" width="100px">
          <template slot-scope="{ row }">
            {{ row.enableDailyCheck ? $t('CVETable.yes') : $t('CVETable.no') }}
          </template>
        </el-table-column>
        <el-table-column :label="$t('warehouse.IsAntiPoisonEnabled')" width="100px">
          <template slot-scope="{ row }">
            {{ row.aniPoisoningCheck ? $t('CVETable.yes') : $t('CVETable.no') }}
          </template>
        </el-table-column>
        <el-table-column :label="$t('warehouse.IsTargetWarehouse')" width="100px">
          <template slot-scope="{ row }">
            {{ row.target ? $t('CVETable.yes') : $t('CVETable.no') }}
          </template>
        </el-table-column>
        <el-table-column :label="$t('warehouse.IsSyncRepoUser')" width="100px">
          <template slot-scope="{ row }">
            {{ row.isSyncUser ? $t('CVETable.yes') : $t('CVETable.no') }}
          </template>
        </el-table-column>
        <el-table-column prop="year" :label="$t('warehouse.Year')">
          <template slot-scope="{ row }">
            {{ row.year || '--' }}
          </template>
        </el-table-column>
        <el-table-column
          width="200px"
          :show-overflow-tooltip="true"
          :label="$t('warehouse.CodeRepositoryAddress')"
        >
          <template slot-scope="scope">
            <div class="cl-link">
              <a :href="scope.row.repoUrl" target="_blank" rel="noopener noreferrer">{{
                scope.row.repoUrl
              }}</a>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          :show-overflow-tooltip="true"
          prop="languages"
          :label="$t('ruleConfigure.language')"
        >
        </el-table-column>
        <el-table-column fixed="right" :label="$t('ruleConfigure.operated')" width="180">
          <template slot-scope="scope">
            <el-dropdown
              trigger="click"
              placement="bottom"
              @command="val => execute(val, scope)"
            >
              <el-button type="text" size="mini">
                <span> {{ $t('warehouse.execute') }}</span>
              </el-button>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item command="codeCheck"
                  :disabled = !scope.row.enableDailyCheck
                  >{{ $t('common.enableDailyCheck') }}</el-dropdown-item
                >
                <el-dropdown-item command="antiPoisoning"
                :disabled = !scope.row.aniPoisoningCheck
                  >{{ $t('communityPanel.antiPoisoning') }}</el-dropdown-item
                >
              </el-dropdown-menu>
            </el-dropdown>
            <el-button
              type="text"
              size="mini"
              :disabled="canHandle('repo:update')"
              @click="handleEditor(scope.row, 'edit')"
              style="margin-left:10px"
            >
              <span>{{ $t('platformRelease.edit') }}</span>
            </el-button>
            <el-button
              type="text"
              size="mini"
              :disabled="canHandle('repo:update')"
              @click="handleEditor(scope.row, 'view')"
              style="margin-left:10px"
            >
              <span>{{ $t('platformRelease.detail') }}</span>
            </el-button>

            <el-button
              type="text"
              :disabled="canHandle('repo:delete')"
              size="mini"
              @click="handleDelete(scope.row)"
            >
              <span style="color: #f45c5e">{{ $t('platformRelease.delete') }}</span>
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="cl-pagenation">
      <el-pagination
        background
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pageNum"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
      >
      </el-pagination>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'pinia'
// import { getSelect, deleteReposApply } from '@/majun/src/api/home'
import { performTask } from '@/majun/src/api/Inspection'
import { excuteIntiPoisoning } from '@/majun/src/api/antiPoisoning'
import { getBasicSelect, getRepoList, deleteRepo } from '@/majun/src/api/system'
import { deleteTip } from '@/majun/src/utils/loading'
import Empty from '@/majun/src/components/Empty.vue'
export default {
  data () {
    return {
      tableData: [],
      pageSize: 10,
      pageNum: 1,
      total: 0,
      searchRepo: '',
      projectList: [],
      repoList: [],
      branchList: [],
      projectName: '',
      repoName: '',
      branch: ''
    }
  },

  components: { Empty },

  computed: { ...mapGetters(['getUser']) },

  async mounted () {
    let { result } = await getBasicSelect({ type: 'setting' })
    result && result.forEach(k => {
      if (k.resultMap) {
        let resultMapKeys = Object.keys(k.resultMap)
        this.projectList.push(...resultMapKeys)
        resultMapKeys.forEach(
          item => (this.projectList[item] = k.resultMap[item])
        )
      }
    })
  },

  methods: {
    handleProChanged () {
      if (!this.projectName) {
        this.repoList = this.branchList = []
        this.repoName = ''
        this.branch = ''
        this.pageNum = 1
        this.reposApplyInfo()
      }
    },
    handleSelectPro () {
      this.pageNum = 1
      this.branchList = []
      this.repoList = Object.keys(this.projectList[this.projectName])
      this.repoName = ''
      this.branch = ''
      this.reposApplyInfo()
    },
    handleSelectRepo () {
      this.pageNum = 1
      this.branchList = []
      this.branch = ''
      this.branchList = this.projectList[this.projectName][this.repoName]
      this.reposApplyInfo()
    },
    handleRepoChanged () {
      if (!this.repoName) {
        this.branchList = []
        this.branch = ''
        this.pageNum = 1
        this.reposApplyInfo()
      }
    },
    handleSelectBranch () {
      this.pageNum = 1
      this.reposApplyInfo()
    },
    handleBranchChanged () {
      this.pageNum = 1
      if (!this.branch) {
        this.reposApplyInfo()
      }
    },
    handleRepoEntry () {
      this.pageNum = 1
      this.$emit('update:switchForm', true)
    },

    handleSizeChange (size) {
      this.pageSize = size
      this.pageNum = 1
      this.reposApplyInfo()
    },
    handleCurrentChange (curNumber) {
      this.pageNum = curNumber
      this.reposApplyInfo()
    },
    handleEditor (row, type) {
      this.$emit('handleRowEditor', row, type)
      this.handleRepoEntry()
    },
    handleDelete (row) {
      const { id, projectName, repoBranchName, repoName } = row
      deleteTip({
        id: {
          id,
          projectName,
          branchName: repoBranchName,
          repoName
        },
        tipMessage: `仓库 ${row.repoName}`,
        deleteCb: deleteRepo
      }).then(() => {
        this.addLog({
          operation: '删除',
          projectName: row.projectName,
          repoName: row.repoName
        })
        this.reposApplyInfo()
      })
    },
    reposApplyInfo () {
      let data = {
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        repoName: this.repoName,
        projectName: this.projectName,
        branchName: this.branch
      }
      getRepoList(data).then(res => {
        let {
          result: { count, data }
        } = res
        this.total = count
        this.tableData =
          Array.isArray(data) &&
          data.map(k => {
            let languageStr = k.languages && k.languages.join(' | ')
            return {
              ...k,
              id: k._id,
              domain: k.domain,
              projectName: k.project_name,
              repoName: k.repo_name,
              repoType: k.repo_type,
              repoUrl: k.repo_url,
              repoBranchName: k.repo_branch_name,
              languages: languageStr,
              enableDailyCheck: k.enable_daily_check,
              aniPoisoningCheck: k.ani_poisoning_check,
              isSyncUser: k.sync_user
            }
          })
      })
    },
    addLog ({ operation, remark, projectName, repoName }) {
      const tableName = 'repoManage_log'
      let operationModule = '仓库管理'
      this.addLogGlobal({
        tableName,
        operationModule,
        operation,
        remark,
        projectName,
        repoName
      })
    },
    execute (val, { row }) {
      if (val === 'codeCheck') {
        this.toExecuteTask(row)
      } else {
        this.executeAntiPoisoning(row)
      }
    },
    async toExecuteTask (value) {
      let { projectName, repoName, repoBranchName, repoUrl } = value
      if (projectName && repoName && repoBranchName) {
        performTask(repoUrl, repoBranchName, projectName, repoName).then(res => {
          if (res.code === 200) {
            this.$message({
              type: 'success',
              message: '全量检查开启成功,可到检测中心查询检查结果。'
            })
          } else {
            this.$message({ type: 'error', message: res.message })
          }
        })
      } else {
        this.$router.push('/inspection')
      }
    },
    async executeAntiPoisoning (value) {
      const { code } = await excuteIntiPoisoning({
        id: value._id
      })
      if (code === 200) {
        this.$message({
          type: 'success',
          message: '启动成功'
        })
      }
    },
  }
}
</script>
<style lang="less" scoped>
.cl-apply {
  background-color: #ffffff;
  border-radius: 4px;
  padding: 16px 0;
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    padding: 0 20px 16px 10px;
    border-bottom: 1px solid #CFD5E3;
    .operat-button{
      display: flex;
      align-items: center;
      .el-button{
        height: 36px;
        padding: 0 12px;
        font-size: 14px;
        border-radius: 4px;
        &.testing{
          background: rgba(207,213,227,0.1);
          border: 1px solid #CFD5E3;
          color: #4971FF;
          /deep/span{
            display: flex;
            align-items: center;
            img{
              margin-right: 8px;
            }
          }
        }
      }
    }
  }
  .cl-table{
    padding: 0 20px;
  }
  .cl-link {
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    span {
      color: #366fff;
      cursor: pointer;
    }
    a {
      color: #366fff;
    }
    &:hover {
      a {
        text-decoration: underline;
      }
    }
  }
  .cl-pagenation {
    padding: 0 20px;
    margin-top: 30px;
    text-align: right;
  }
}
</style>
<style lang="less">
.cl-apply {
  .el-form {
    .el-form-item {
      margin-bottom: 0;
    }
  }
  .el-table__body-wrapper {
    max-height: calc(100vh - 435px) !important;
    height: auto !important;
    // overflow: hidden;
  }
}
.backend-main .cl-apply .el-table {
  // height: calc(100vh - 347px);
  // overflow: auto;
  // .el-table__body-wrapper,
  // .el-table__fixed-body-wrapper{
  //   max-height: none;
  //   height: auto;
    // overflow: initial;
  // }
}
</style>
