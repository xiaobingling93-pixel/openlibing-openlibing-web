<template>
  <div class="poisoning-detail">
    <el-form label-width="auto" :model="formInline">
      <el-row :gutter="20" style="width:100%">
        <!-- <el-col :span="4">
          <el-form-item v-show="!app.isOpenlibing" :label="$t('home.project')">
            <el-select
              filterable
              style="width: 100%"
              v-model="formInline.projectName"
              clearable
              :disabled="true"
              :placeholder="$t('home.hint.plzSelectPro')"
            >
              <el-option
                @click.native="handleSelectPro(item, false)"
                v-for="(item, index) in [formInline.projectName]"
                :key="`${item}/${index}`"
                :label="renameProjectName(item)"
                :value="item"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col> -->
        <el-col :span="4">
          <el-form-item :label="$t('common.repo')">
            <el-select
              style="width: 100%"
              filterable
              @change="handleRepoChanged"
              v-model="formInline.repoName"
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
        </el-col>
        <el-col :span="4">
          <el-form-item :label="$t('home.branch')">
            <el-select
              style="width: 100%"
              filterable
              @change="handleBranchChanged"
              v-model="formInline.branch"
              :placeholder="$t('home.hint.plzSelectBranch')"
              clearable
            >
              <el-option
                @click.native="handleSelectBranch(item)"
                v-for="(item, index) in branchList"
                :key="`${item}/${index}`"
                :label="item"
                :value="item"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="7">
          <el-form-item :label="$t('daily.date')">
            <el-date-picker
              style="width: 100%"
              v-model="formInline.time"
              type="datetimerange"
              :range-separator="$t('daily.to')"
              :start-placeholder="$t('daily.start')"
              :end-placeholder="$t('daily.end')"
              value-format="yyyy-MM-dd HH:mm:ss"
              @change="handleTimeChange"
              :picker-options="pickerOptions"
            >
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="6"></el-col>
      </el-row>
    </el-form>
      <majun-table
        tableHeight="calc(100vh - 330px)"
        :tableData="tableDetal"
        @sortChange="sortChange"
        :rowKey="getRowKey"
        :lazy="true"
        :load="load"
        ref="table"
      >
        <el-table-column
          v-for="item in tableHeader"
          :label="$t(item.label)"
          :key="item.value"
          :width="item.width"
          :sortable="item.sortable"
          :prop="item.value"
          :show-overflow-tooltip="true"
        >
          <template #default="{ row, treeNode }">
            <div
            v-if="item.value === 'prNumber'"
            class="pr-line ellipsis"
            :style="{
              color: '#1387ff',
              cursor: 'pointer',
              paddingLeft: !treeNode && item.value === 'mrId' && '18px'
            }"
          >
            <template v-if="treeNode && treeNode.level > 0">
              <div class="last-col-line" v-if="row.isLast"></div>
              <div class="col-line" v-else></div>
              <div class="row-line"></div>
            </template>
            <span class="ellipsis">
              <a
                :style="{
                  color: '#1387ff',
                  cursor: 'pointer',
                  paddingLeft: !treeNode && '22px'
                }"
                target="_blank" rel="noopener noreferrer"
                :href="row['prUrl']"
                >{{ row[item.value] || "--" }}</a
              >
            </span>
          </div>
            <template v-else-if="item.label === '日期'">
              {{ formatTime(row.createTime) }}
            </template>
            <template v-else-if="item.label === '组织'">
              {{ renameProjectName(row.projectName) || '--' }}
            </template>
            <template v-else-if="item.label === '任务状态'">
              {{ row.isSuccess ? '成功' : '失败' }}
            </template>
            <template v-else-if="item.label === '仓库'">
              <a class="ellipsis" :href="row.repoUrl" style="color:#4971ff" target="_blank" rel="noopener noreferrer">{{
                row.repoName
              }}</a>
            </template>
            <template v-else-if="item.type === 'number'">
              {{ row[item.value]||0 }}
            </template>
            <template v-else-if="item.value === 'isPass'">
              <div
            :class="[
              'result',row.isPass
                ? 'pass'
                : 'interception'
            ]"
            @click="checkDetail(row)"
          >
            <img
              src="@/assets/images/staticCheck/pass.png"
              v-if="row.isPass"
            />
            <img
              src="@/assets/images/staticCheck/fail.png"
              v-else
            />
            <span>{{
              row.isPass
                ? $t('staticCheck.list.pass')
                : $t('staticCheck.list.failed')
            }}</span>
          </div>
            </template>
            <template v-else>
              {{ row[item.value] || '--' }}
            </template>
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
        layout="total , prev, pager,sizes, next , jumper"
        class="pagination"
      ></el-pagination>
  </div>
</template>

<script>
import {
  getPoisonSelect,
  getPoisoning,
  getIncPoisoning,
  getIncPrPoisoning
} from '../../api/apiPoisoning';
import { formatTime } from '@/utils/until.js';
import { mapState } from 'pinia';
import { useAppStore } from '@/stores/app';
import MajunTable from '@/components/MajunTable.vue';
const pickerOptions = {
  shortcuts: [
    {
      text: '最近一个月',
      onClick (picker) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
        picker.$emit('pick', [start, end])
      }
    },
    {
      text: '最近三个月',
      onClick (picker) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
        picker.$emit('pick', [start, end])
      }
    },
    {
      text: '最近一年',
      onClick (picker) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 365)
        picker.$emit('pick', [start, end])
      }
    }
  ]
}

const fulltableHeader = [
  { label: 'daily.date', value: 'createTime', width: 180 },
  { label: 'common.project', value: 'projectName' },
  { label: 'common.repo', value: 'repoName' },
  { label: 'common.branch', value: 'branch' },
  { label: 'staticCheck.list.taskStatus', value: 'isSuccess' },
  { label: 'common.dataTime', value: 'timeConsuming' },
  { label: 'ruleConfigure.language', value: 'language' },
  { label: 'common.totalIssues',
    value: 'resultCount',
    type: 'number'},
  { label: 'staticCheck.list.unresolvedCount',
    value: 'issueCount',
    sortable: true,
    type: 'number'},
  { label: 'common.isPass', value: 'isPass' }
]
const incTableHeader = [
  { label: 'incrementView.pr', value: 'prNumber', width: 100 },
  { label: 'common.owner', value: 'executorName' },
  { label: 'daily.date', value: 'createTime', width: 180 },
  { label: 'common.project', value: 'projectName' },
  { label: 'common.repo', value: 'repoName' },
  { label: 'common.branch', value: 'branch' },
  { label: 'staticCheck.list.taskStatus', value: 'isSuccess' },
  { label: 'common.dataTime', value: 'timeConsuming' },
  { label: 'common.totalIssues', value: 'resultCount', type: 'number' },
  { label: 'staticCheck.list.unresolvedCount',
    value: 'issueCount',
    sortable: true,
    type: 'number' },
  { label: 'common.isPass', value: 'isPass' }
]
export default {
  data () {
    return {
      formInline: {
        projectName: '',
        repoName: '',
        branch: '',
        time: '',
        sortType: ''
      },
      repoList: [],
      branchList: [],
      selectAllList: [],
      targetDomain: [],
      tableDetal: [],
      pageSize: 10,
      pageNum: 1,
      total: 0,
      fulltableHeader: fulltableHeader,
      incTableHeader: incTableHeader
    }
  },
  components: {
    MajunTable,
  },
  computed: {
    ...mapState(useAppStore, ['projectInfo']),
    isInc () {
      return this.$route.path.includes('entryCheck')
    },
    tableHeader () {
      if (this.isInc) {
        return this.incTableHeader
      } else {
        return this.fulltableHeader
      }
    }
  },
  methods: {
    getRowKey (row) {
      return row.scanId
    },
    sortChange (val) {
      if (val.order) {
        this.formInline.sortType = 'ASC'
      } else if (val.order === 'descending') {
        this.MrFormInline.sortType = 'DESC'
      } else {
        this.formInline.sortType = ''
      }
    },
    checkDetail (row) {
      if (this.isInc) {
        this.$router.push(
          `/apps/entryCheck/antipoisoning/poisoningresult/${row.scanId}/${row.projectName}/${row.repoName}`
        )
      } else {
        this.$router.push(
          `/apps/versionCheck/antipoisoning/poisoningresult/${row.scanId}/${row.projectName}/${row.repoName}`
        )
      }
    },
    handleTimeChange () {
      this.pageNum = 1
      this.getPoisoning()
    },
    handleBranchChanged () {
      if (!this.formInline.branch) {
        this.pageNum = 1
        this.getPoisoning()
      }
    },
    handleSelectRepo () {
      this.sigList = this.branchList = []
      this.formInline.branch = ''
      let { resultMap } = this.targetDomain
      let { projectName, repoName } = this.formInline
      this.branchList =
        resultMap &&
        resultMap[projectName] &&
        this.sortLetterGlobal(resultMap[projectName][repoName])
      this.pageNum = 1
      this.getPoisoning()
    },
    handleRepoChanged () {
      if (!this.formInline.repoName) {
        this.sigList = this.branchList = []
        this.formInline.branch = ''
        this.pageNum = 1
        this.getPoisoning()
      }
    },

    handleSelectPro (project) {
      this.pageNum = 1
      try {
        const { domainName, communityName } = project
        this.repoList = []
        this.targetDomain = this.selectAllList.find(
          k => k.domain === domainName
        )
        let { resultMap } = this.targetDomain
        for (let i in resultMap) {
          if (i === communityName) {
            this.repoList = this.sortLetterGlobal(Object.keys(resultMap[i]))
          }
        }
        this.branchList = []
        this.formInline.branch = ''
        this.formInline.repoName = ''
        this.getPoisoning()
      } catch (error) {
        this.getPoisoning()
      }
    },
    handleSelectBranch () {
      this.pageNum = 1
      this.getPoisoning()
    },
    handleSizeChange (size) {
      this.pageSize = size
      this.pageNum = 1
      this.getPoisoning()
    },
    handleCurrentChange (curNumber) {
      this.pageNum = curNumber
      this.getPoisoning()
    },
    async getPoisoning () {
      const data = {
        pageSize: this.pageSize,
        pageNum: this.pageNum,
        projectName: this.formInline.projectName,
        projectId: this.projectInfo.projectId,
        repoName: this.formInline.repoName,
        branch: this.formInline.branch,
        startTime: this.formInline.time ? this.formInline.time[0] : '',
        endTime: this.formInline.time ? this.formInline.time[1] : ''
      }
      if (this.isInc) {
        const { result } = await getIncPoisoning(
          {
            data
          }
        )
        this.total = result.count
        this.tableDetal = result.data.map(item => {
          return {
            ...item,
            hasChildren: item.total > 1
          }
        })
      } else {
        const { result } = await getPoisoning(
          {
            data
          }
        )
        this.total = result.count
        this.tableDetal = result.data.map(item => {
          return {
            ...item,
            hasChildren: item.total > 1
          }
        })
      }
    },
    async load (tree, treeNode, resolve) {
      let {
        result: { data }
      } = await getIncPrPoisoning(
        {
          data: {
            branch: tree.branch,
            projectName: tree.projectName,
            repoName: tree.repoName,
            prNumber: tree.prNumber
          }
        },
        {
          disabledLoading: true
        }
      )
      data = data.filter(item => item.scanId !== tree.scanId)
      data = data.map((item, index) => {
        return {
          ...item,
          isLast: index === data.length - 1
        }
      })
      resolve(data)
    },
    async getSelect () {
      const { result } = await getPoisonSelect(
        {
          data: {
            type: this.isInc ? 'poisoning-pr' : 'poisoning'
          }
        }
      )
      this.selectAllList = result
      if (this.projectInfo?.projectName) {
        this.isDisabled = true
        this.formInline.projectName = this.projectInfo.projectName
        this.handleSelectPro({
          // domainName: this.getCommunity[0],
          communityName: this.projectInfo.projectName
        })
      }
    }
  },
  watch: {
    projectInfo: {
      handler: function (nv, ov) {
        if (!nv?.projectName || ov?.projectName === nv.projectName) {
          return;
        }
        this.getSelect()
      },
      deep: true,
      immediate: true
    }
  },
  created () {
    this.pickerOptions = pickerOptions
  },
  mounted () {},
}
</script>

<style lang="less" scoped>
.poisoning-detail {
  background: white;
  height: 100%;
  overflow-y: auto;
  padding: 20px;
  .pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 35px;
  }
  .result {
    cursor: pointer;
    display: flex;
    align-items: center;
    &.pass {
      color: #41cf79;
    }
    &.interception {
      color: #ec8c45;
    }
    img {
      height: 14px;
      margin-right: 9px;
    }
  }
  .pr-line {
    width: 100%;
    display: flex;
    align-items: center;
    .col-line {
      height: 46px;
      border-right: 1px dashed #d9d9d9;
    }
    .last-col-line {
      height: 23px;
      margin-bottom: 23px;
      border-right: 1px dashed #d9d9d9;
    }
    .row-line {
      // height: 1px;
      flex-shrink: 0;
      width: 10px;
      margin-right: 4px;
      border-bottom: 1px dashed #d9d9d9;
    }
  }
}
</style>
<style lang="less">
.poisoning-detail {
  .el-table {
    // border: 1px solid #ccc;
    .el-table__empty-block {
      width: 100% !important;
    }
    .cell {
      display: flex;
      align-items: center;
    }
    .el-table__indent {
      padding-left: 8px !important;
    }
  }
  thead {
    tr {
      border: 1px solid #e2e3e8;
    }
  }
  .el-table__placeholder {
    width: 0;
  }
}
</style>
