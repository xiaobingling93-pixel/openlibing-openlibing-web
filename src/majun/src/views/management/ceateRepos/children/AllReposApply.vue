<template>
  <div class="cl-apply">
    <div class="cl-addrepo">
      <el-form class="container-header center" label-width="auto">
        <el-form-item :label="$t('common.repo')">
          <el-input
            :placeholder="$t('feedBack.enter')"
            size="small"
            suffix-icon="el-icon-search"
            v-model="queryForm.repoName"
            @change="handleSearch"
            clearable
          ></el-input>
        </el-form-item>
        <el-form-item :label="$t('staticCheck.applicant')">
          <el-input
            :placeholder="$t('feedBack.enter')"
            suffix-icon="el-icon-search"
            v-model="queryForm.applyUserName"
            @change="handleSearch"
            size="small"
            clearable
          ></el-input>
        </el-form-item>
      </el-form>
    </div>
    <div class="cl-table">
      <el-table
        border
        :data="tableData"
        style="width: 100%"
      >
        <template slot="empty">
          <Empty />
        </template>
        <el-table-column prop="domain" :label="$t('communityPanel.domain')"></el-table-column>
        <el-table-column prop="projectName" :label="$t('common.project')">
          <template slot-scope="scope">
            {{ renameProjectName(scope.row.projectName) }}
          </template>
        </el-table-column>
        <el-table-column prop="repoName" :label="$t('common.repo')"></el-table-column>
        <el-table-column prop="repoBranchName" :label="$t('common.branch')"></el-table-column>
        <el-table-column prop="applyUserName" :label="$t('staticCheck.applicant')"></el-table-column>
        <el-table-column prop="repoType" :label="$t('warehouse.visibility')">
          <template slot-scope="scope">{{
            scope.row.repoType
              | formatStatus({
                public: $t('warehouse.ExternalOpenSource'),
                private: $t('warehouse.private'),
                internal_source: $t('warehouse.InternalOpenSource')
              })
          }}</template>
        </el-table-column>

        <el-table-column
          min-width="220px"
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
        ></el-table-column>

        <el-table-column
          prop="createDate"
          min-width="150px"
          :label="$t('warehouse.InputTime')"
        ></el-table-column>
        <el-table-column prop="applyContent" min-width="100px" :label="$t('staticCheck.scanning.remark')"
          ><template slot-scope="{ row }">
            {{ row.applyContent || '--' }}</template
          ></el-table-column
        >
      </el-table>
    </div>
    <div class="cl-pagenation">
      <el-pagination
        background
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="queryForm.pageNum"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="queryForm.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
      ></el-pagination>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'pinia'
import { reposApplyInfo } from '@/majun/src/api/home'
import Empty from '@/majun/src/components/Empty.vue'
export default {
  data () {
    return {
      tableData: [],
      total: 0,
      queryForm: {
        pageSize: 10,
        pageNum: 1,
        repoName: '',
        applyUserName: '',
        status: ''
      }
    }
  },

  components: { Empty },

  computed: { ...mapGetters(['getUser']) },

  mounted () {},

  methods: {
    reposApplyInfo () {
      let data = {
        applyUserName: this.queryForm.applyUserName,
        pageNum: this.queryForm.pageNum,
        pageSize: this.queryForm.pageSize,
        type: this.queryForm.status - 0,
        branchRepo: {
          repoName: this.queryForm.repoName
        }
      }
      reposApplyInfo(data).then(res => {
        let {
          result: { total, list }
        } = res
        this.total = total
        this.tableData =
          Array.isArray(list) &&
          list.map(k => {
            let {
              id,
              branchRepo,
              sigInfo,
              createDate,
              branchId,
              applyContent,
              applyUserName
            } = k
            let languageStr = (sigInfo && Array.isArray(sigInfo.languages)) ? sigInfo.languages.join(' | ') : '--'
            return {
              mainId: id,
              ...branchRepo,
              createDate,
              languages: languageStr,
              branchId,
              applyUserName,
              applyContent
            }
          })
      })
    },
    handleSearch () {
      this.queryForm.pageNum = 1
      this.reposApplyInfo()
    },
    handleSizeChange (pageSize) {
      this.queryForm.pageNum = 1
      this.queryForm.pageSize = pageSize
      this.reposApplyInfo()
    },
    handleCurrentChange (pageNum) {
      this.queryForm.pageNum = pageNum
      this.reposApplyInfo()
    }
  }
}
</script>
<style lang="less" scoped>
.cl-apply {
  background-color: #ffffff;
  border-radius: 4px;
  padding: 16px 0;
  .cl-addrepo {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    padding: 0 20px 16px 20px;
    border-bottom: 1px solid #CFD5E3;
  }
  .cl-table{
    padding: 0 20px;
  }
  .cl-link {
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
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
