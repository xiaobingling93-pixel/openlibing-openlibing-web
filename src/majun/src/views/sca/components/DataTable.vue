<template>
  <div>
    <el-table
      height="auto"
      :data="tableData"
      :span-method="handleSpanMethod"
      v-loading = "loading"
      :row-style="{
        height: '48px'
      }"
      :header-row-style="{
        margin: '18px'
      }"
    >
      <template slot="empty">
        <Empty />
      </template>
      <el-table-column
        :label="$t('communityPanel.domain')"
        prop="domain"
        width="150px"
        fixed="left"
        v-if="isAdmin"
      >
        <template slot-scope="scope">
          <div>{{ scope.row.domain || "--" }}</div>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('communityPanel.community')"
        prop="projectName"
        width="150px"
        class-name="ci-border"
        fixed="left"
      >
        <template slot-scope="{ row }">
          <div>
            <span>
              {{ renameProjectName(row.projectName) || "--" }}
            </span>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        v-if="!isAdmin"
        :label="$t('communityPanel.repo')"
        prop="repository"
        width="150px"
        fixed="left"
      >
        <template slot-scope="scope">
          {{ scope.row.repository }}
        </template>
      </el-table-column>
      <el-table-column
        label="版本扫描"
        :render-header="renderHeader()"
      >
        <el-table-column
          label="开源片段引用合规"
          :render-header="renderHeader()"
        >
          <el-table-column
            label="扫描仓库数"
            min-width="140px"
          >
            <template slot-scope="scope">
              <span class="link" @click="goToSca(scope.row, 'componentAnalysis')">{{ scope.row.scaFullCount || 0  }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="待解决问题数"
            min-width="140px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.scaFullIssueCount || 0  }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="已解决问题数"
            min-width="140px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.scaFullSolveCount || 0  }}</span>
            </template>
          </el-table-column>
        </el-table-column>
      </el-table-column>
      <el-table-column
        label="PR扫描"
        :render-header="renderHeader()"
      >
        <el-table-column
          label="开源片段引用合规"
          :render-header="renderHeader()"
        >
          <el-table-column
            label="PR仓库数"
            min-width="140px"
          >
            <template slot-scope="scope">
              <span class="link" @click="goToSca(scope.row, 'PRComponentAnalysis', 'openSourceCompliance')">{{ scope.row.scaIncCount || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="PR门禁数"
            min-width="140px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.totalPrNum || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="PR通过数"
            min-width="140px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.totalPrPassNum || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="PR未通过数"
            min-width="140px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.totalPrNoPassNum || 0 }}</span>
            </template>
          </el-table-column>
        </el-table-column>
        <el-table-column
          label="项目合规"
          :render-header="renderHeader()"
        >
          <el-table-column
            label="PR总数"
            min-width="140px"
          >
            <template slot-scope="scope">
              <span class="link" @click="goToSca(scope.row, 'PRComponentAnalysis', 'projectCompliance')">{{ scope.row.scancodePrNum || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="License准入数"
            min-width="140px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.isApproveSuccLicenseNum || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="License未准入数"
            min-width="140px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.isApproveFailLicenseNum || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="License规范合规数"
            min-width="140px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.invalidSuccLicenseNum || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="license规范未合规数"
            min-width="140px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.invalidFailLicenseNum || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="spec文件合规数"
            min-width="140px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.specSuccLicenseNum || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="spec文件未合规数"
            min-width="140px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.specFailLicenseNum || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="无spec文件数"
            min-width="140px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.specNoneLicenseNum || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="Copyright合规数"
            min-width="140px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.isCopyrightSuccNum || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="Copyright未合规数"
            min-width="140px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.isCopyrightFailNum || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="无Copyright数"
            min-width="140px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.isCopyrightNoneNum || 0 }}</span>
            </template>
          </el-table-column>
        </el-table-column>
      </el-table-column>
    </el-table>
    <el-pagination
      v-if="!isAdmin"
      class="pagination"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="formInline.pageNo"
      :page-sizes="[10, 20, 50, 100]"
      :page-size="formInline.pageSize"
      :total="total"
      background
      layout="total , prev, pager,sizes, next , jumper"
    ></el-pagination>
  </div>
</template>

<script>
import Empty from '@/majun/src/components/Empty.vue'
export default {
  components: {
    Empty
  },
  props: {
    tableData: {
      type: Array,
      default: () => []
    },
    total: {
      type: Number
    },
    isAdmin: {
      type: Boolean,
      default: false
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  data () {
    return {
      formInline: {
        pageSize: 10,
        pageNo: 1,
        community: ''
      }
    }
  },
  methods: {
    renderHeader () {
      return (h, { column }) => {
        return h('div', { style: 'text-align:center' }, [
          h('span', column.label)
        ])
      }
    },
    // 合并表格
    handleSpanMethod ({ row, column }) {
      const span = column['property'] + '-expand'
      if (row[span]) {
        return row[span]
      }
    },
    openDetail (row) {
      Object.assign(this.formInline, {
        community: row.projectName,
        pageSize: 10,
        pageNo: 1
      })
      this.$emit('openDetail', this.formInline)
    },
    handleSizeChange (size) {
      this.formInline.pageSize = size
      this.formInline.pageNo = 1
      this.$emit('openDetail', {
        pageSize: this.formInline.pageSize,
        pageNo: this.formInline.pageNo
      })
    },
    handleCurrentChange (curNumber) {
      this.formInline.pageNo = curNumber
      this.$emit('openDetail', {
        pageSize: this.formInline.pageSize,
        pageNo: this.formInline.pageNo
      })
    },
    goToSca (rowInfo, path, tabName) {
      this.$router.push({
        path: '/personalScandTaskInfor',
        query: {
          type: path,
          tabName: tabName,
          community: rowInfo.projectName
        }
      })
    }
  }
}
</script>

<style lang="less" scoped>
.link {
  cursor: pointer;
  color: #4971ff;
}
.pagination {
  margin-top: 10px;
  text-align: right;
}
</style>
