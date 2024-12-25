<template>
  <div class="ci-community-list">
    <el-table
      :data="tableData"
      :span-method="handleSpanMethod"
      height="60vh"
      :header-cell-style="{
        textAlign: 'left',
        height: '38px',
        fontSize: '14px',
        background: '#f8f8f8',
        lineHeight: '24px',
        fontWeight: '600',
        padding: '0 14px'
      }"
      :row-style="{
        height: '50px'
      }"
      :cell-style="{
        fontSize: '14px',
        height: '47px',
        color: '#000',
        padding: '14px'
      }"
      style="width: 100%"
    >
      <template slot="empty">
        <Empty />
      </template>
      <el-table-column
        :label="$t('communityPanel.domain')"
        prop="domain"
        width="100px"
        fixed="left"
      >
        <template slot-scope="scope">
          <div>{{ scope.row.domain || '--' }}</div>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('communityPanel.community')"
        prop="projectName"
        width="160px"
        class-name="ci-border"
        fixed="left"
      >
        <template slot-scope="scope">
          <div>
            <span class="ci-links">
              {{ renameProjectName(scope.row.projectName) || '--' }}
            </span>
          </div>
        </template>
      </el-table-column>
      <el-table-column :label="$t('communityPanel.Eguard')">
        <template>
          <el-table-column
            :label="$t('communityPanel.codeStandards')"
            width="190px"
          >
            <template slot-scope="scope">
              <span
                class="cl-link"
                @click="
                  linkMajun({ type: 'inc', plat: 'codecheck' }, scope.row)
                "
                >{{ scope.row.inc || 0 }}</span
              >
            </template>
          </el-table-column>
          <el-table-column
            :label="$t('communityPanel.codeReview')"
            min-width="200px"
          >
            <template slot-scope="scope">
              <span
                class="cl-link"
                @click="
                  linkMajun({ type: 'full', plat: 'codecheck' }, scope.row)
                "
                >{{ scope.row.full || 0 }}</span
              >
            </template>
          </el-table-column>
          <el-table-column :label="$t('版本级已解决问题数')" width="170px">
            <template slot-scope="scope">
              <span>{{ scope.row.fullSolveCount || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('版本级未解决问题数')" width="170px">
            <template slot-scope="scope">
              <span>{{ scope.row.fullIssueCount || 0 }}</span>
            </template>
          </el-table-column>
        </template>
      </el-table-column>

      <el-table-column :label="$t('communityPanel.compliance')">
        <template>
          <el-table-column
            :label="$t('communityPanel.sourceReference')"
            width="190px"
          >
            <template slot-scope="scope">
              <span
                class="cl-link"
                @click="linkMajun({ type: '', plat: 'sca' }, scope.row)"
                >{{ scope.row.scaInc || 0 }}</span
              >
            </template>
          </el-table-column>
          <el-table-column
            :label="$t('communityPanel.sourceRefScanning')"
            min-width="200px"
          >
            <template slot-scope="scope">
              <span
                class="cl-link"
                @click="linkMajun({ type: '', plat: 'sca' }, scope.row)"
                >{{ scope.row.scaFull || 0 }}</span
              >
            </template>
          </el-table-column>
          <el-table-column
            :label="$t('版本级开源引用已解决问题数')"
            min-width="200px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.scaSFullSolveCount || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column
            :label="$t('版本级开源引用未解决问题数')"
            min-width="200px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.scaFullIssueCount || 0 }}</span>
            </template>
          </el-table-column>
        </template>
      </el-table-column>
      <el-table-column :label="$t('communityPanel.antiPoisoning')">
        <template>
          <el-table-column
            :label="$t('AntiPoison门禁仓库数(个)')"
            width="190px"
          >
            <template slot-scope="scope">
              <span
                class="cl-link"
                @click="linkMajun({ type: 'inc', plat: 'poisoning' }, scope.row)"
                >{{ scope.row.prPoisonRepoCount || 0 }}</span
              >
            </template>
          </el-table-column>
          <el-table-column
            :label="$t('版本级AntiPoison扫描仓库数(个)')"
            min-width="200px"
          >
            <template slot-scope="scope">
              <span
                class="cl-link"
                @click="linkMajun({ type: 'full', plat: 'poisoning' }, scope.row)"
                >{{ scope.row.poisonRepoCount || 0 }}</span
              >
            </template>
          </el-table-column>
          <el-table-column
            :label="$t('版本级AntiPoison已解决问题数')"
            min-width="200px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.poisonSolveCount || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column
            :label="$t('版本级AntiPoison未解决问题数')"
            min-width="200px"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.poisonIssueCount || 0 }}</span>
            </template>
          </el-table-column>
        </template>
      </el-table-column> -->
    </el-table>
  </div>
</template>

<script>
import { getRunStatus } from '@/majun/src/api/home'
import { mergeTableRowMethod } from '@/majun/src/utils/until.js'
import { mapState } from 'pinia'
import { exportMergeExcel } from '@/majun/src/utils/xlsx'
import { excelOptions } from '../opsConfig'
import Empty from '@/majun/src/components/Empty.vue'
export default {
  data () {
    return {
      tableData: []
    }
  },
  props: {
    queryList: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  components: { Empty },
  async mounted () {
    await this.handleRunStatusData()
  },
  watch: {
    queryList: {
      deep: true,
      handler: function (newVal) {
        this.handleRunStatusData()
      }
    }
  },
  methods: {
    ...mapState(['setCommunity']),
    exportTable () {
      const { header1, header2, merges, herderEn } = excelOptions
      let Domainclassify = this.tableData.reduce((pre, cur) => {
        pre[cur.domain] ? pre[cur.domain]++ : (pre[cur.domain] = 1)
        return pre
      }, {})
      Object.keys(Domainclassify).forEach((item, index) => {
        let k = {}
        if (index === 0) {
          k = {
            s: {
              c: 0,
              r: 2
            },
            e: {
              c: 0,
              r: Domainclassify[item] + 1
            }
          }
        } else {
          k = {
            s: {
              c: 0,
              r: Domainclassify[Object.keys(Domainclassify)[index - 1]] + 2
            },
            e: {
              c: 0,
              r:
                Domainclassify[Object.keys(Domainclassify)[index - 1]] +
                1 +
                Domainclassify[item]
            }
          }
        }
        merges.push(k)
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

    // 合并表格
    handleSpanMethod ({ row, column }) {
      const span = column['property'] + '-expand'
      if (row[span]) {
        return row[span]
      }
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

    async handleRunStatusData () {
      try {
        let { result } = await getRunStatus(this.queryList)
        if (result) {
          this.tableData = result.filter(k => k.projectName !== 'openMajun')
          this.tableData = mergeTableRowMethod(this.tableData, ['domain']).sort(
            (a, b) => {
              let nameA = a.domain.toUpperCase()
              let nameB = b.domain.toUpperCase()
              if (nameA < nameB) {
                return 1
              }
              if (nameA > nameB) {
                return -1
              }
              return 0
            }
          )
        } else {
          this.tableData = []
        }
      } catch (error) {
        this.tableData = []
        throw new Error(error.message)
      }
    }
  }
}
</script>

<style lang="less" scoped>
.ci-community-list {
  width: 100%;

  .ci-module-title {
    margin-bottom: 10px;
    font-size: 18px;
    font-weight: 600;
    color: #333;
  }
  .ci-table-font {
    font-weight: normal;
  }

  .el-table {
    /deep/ th>.cell {
      padding: 12px 0;
    }
    /deep/ .cell {
      .cl-link {
        color: rgb(55, 140, 247);
        &:hover {
          cursor: pointer;
          text-decoration: underline;
        }
      }
    }
  }
}
</style>
<style>
.ci-community-list .el-divider {
  width: 4px;
  height: 1.2em;
  background-image: linear-gradient(
    180deg,
    rgb(55, 140, 247) 0%,
    rgb(41, 255, 180) 100%
  );
}
</style>
