<template>
  <div class="container-static-check">
    <el-form label-width="auto" :model="formInline" class="el-form">
      <el-form-item :label="$t('cve.type')" class="el-form-type">
            <el-radio-group v-model="formInline.type" @input="changeCheckType">
            <el-radio-button label="普通检查">{{ $t('title.GeneralInspection') }}</el-radio-button>
            <!-- <el-radio-button label="编译型检查">{{ $t('title.CompilationCheck') }}</el-radio-button> -->
            </el-radio-group>
          </el-form-item>
      <el-row :gutter="20" style="margin-right:0">
        <el-col :span="5">
          <el-form-item :label="$t('home.project')">
            <el-select
              filterable
              @change="handleProChanged"
              style="width: 100%"
              v-model="formInline.projectName"
              clearable
              :disabled="isDisabled"
              :placeholder="$t('home.hint.plzSelectPro')"
            >
              <el-option
                v-for="(item, index) in [formInline.projectName]"
                :key="`${item}/${index}`"
                :label="renameProjectName(item)"
                :value="item"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="5">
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
        <el-col :span="5">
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
                v-for="(item, index) in branchOptions"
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
              :picker-options="pickerOptions"
              @change="handleTimeChange"
            >
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="1">
          <el-tooltip placement="bottom">
            <div slot="content">{{ $t('staticCheck.reviewInfor') }}</div>
            <el-button style="padding: 8px 10px;" @click="goPath">
              <i class="iconfont icon-shenhe" style="font-size: 18px"></i>
            </el-button>
          </el-tooltip>
        </el-col>
        <el-col :span="1"  style="text-align:right;padding-right:0">
          <TableSetting
            :columns="fullColumns"
            :position="{ top: '-58px', right: '0px' }"
            @changeColumn="changeColumn"
            :mark="'full'"
          >
          </TableSetting>
        </el-col>
      </el-row>
    </el-form>
    <div class="view-container">
      <StaticCheckList :tableCol="tableCol" />
    </div>
  </div>
</template>

<script>
import TableSetting from '@/majun/src/views/incrementCheck/TableSetting.vue'
import StaticCheckList from './StaticCheckList'
import { getSelect } from '@/majun/src/api/home'
import { fullColumns } from '../incrementCheck/tableConfig'
import {
  GET_CODE_CHECK_LIST
} from '@/majun/src/utils/ebus'
import { mapGetters } from 'pinia'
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
export default {
  name: 'incrementCheck-Home',
  data () {
    return {
      tableCol: [],
      lock: false,
      formInline: {
        type: '',
        projectName: '', // 设备level
        branch: '', // 分支id
        sigName: '',
        repoName: '',
        auth: '', // 权限管理,
        triggerUser: '',
        startTime: '',
        endTime: '',
        buildTargets: null,
        time: ''
      },
      authOptions: [
        {
          label: 'Login',
          value: ''
        }
      ],
      formLabelAlign: {
        name: '',
        region: '',
        type: ''
      },
      branchOptions: [],
      sigList: [],
      repoList: [],
      isDisabled: false,
      selectAllList: [],
      targetDomain: {}
    }
  },
  components: {
    StaticCheckList,
    TableSetting
  },
  computed: {
    ...mapGetters(['getUser', 'getCommunity']),
    isCompile () {
      return this.$route.path === '/compile/compileresult'
    }
  },
  methods: {
    changeColumn (col) {
      this.tableCol = col
    },
    changeCheckType () {
      const route = this.formInline.type === '普通检查' ? '/code/dailychecks' : '/compile/compileresult'
      this.$router.replace(route)
    },
    handleTimeChange () {
      this.$ebus.$emit(GET_CODE_CHECK_LIST, this.formInline)
    },
    login () {
      this.$router.push('/daily')
    },
    goPath() {
      this.$router.push('/code/dailychecks/dailycheck/selfShield')
    },
    getBuildTarget () {
      this.formInline.buildTargets =
        this.branchOptions.find(x => x && x.label === this.formInline.branch) ||
        {}
    },
    handleProChanged () {
      if (!this.formInline.projectName) {
        this.branchOptions = this.sigList = this.repoList = []
        this.formInline.branch = ''
        this.formInline.sigName = ''
        this.formInline.repoName = ''
        this.$ebus.$emit(GET_CODE_CHECK_LIST, this.formInline)
      }
    },
    handleBranchChanged () {
      if (!this.formInline.branch) {
        this.formInline.sigName = ''
        this.$ebus.$emit(GET_CODE_CHECK_LIST, this.formInline)
      }
    },
    handleSigChanged () {
      if (!this.formInline.sigName) {
        this.repoList = []
        this.formInline.repoName = ''
        this.$ebus.$emit(GET_CODE_CHECK_LIST, this.formInline)
      }
    },
    handleRepoChanged () {
      if (!this.formInline.repoName) {
        this.sigList = this.branchOptions = []
        this.formInline.sigName = ''
        this.formInline.branch = ''
        this.$ebus.$emit(GET_CODE_CHECK_LIST, this.formInline)
      }
    },

    async handleSelectPro (project) {
      const {result} = await getSelect({
        type: 'code_detail',
        isTrue: true,
        projectName: project.communityName
      })
      this.selectAllList = result
      try {
        const { domainName, communityName } = project
        this.repoList = []
        this.targetDomain = this.selectAllList.find(
          k => k.domain === domainName
        )
        let { resultMap } = this.targetDomain
        Object.keys(resultMap).forEach(i => {
          if (i === communityName) {
            this.repoList = this.sortLetterGlobal(Object.keys(resultMap[i]))
          }
        })
        this.branchOptions = []
        this.formInline.branch = ''
        this.formInline.repoName = ''
        this.$ebus.$emit(GET_CODE_CHECK_LIST, this.formInline)
      } catch (error) {
        this.$ebus.$emit(GET_CODE_CHECK_LIST, this.formInline)
      }
    },
    handleSelectBranch () {
      this.formInline.sigName = ''
      this.$ebus.$emit(GET_CODE_CHECK_LIST, this.formInline)
    },
    handleSelectSIG () {
      this.repoList = []
      this.formInline.repoName = ''
      this.$ebus.$emit(GET_CODE_CHECK_LIST, this.formInline)
    },
    handleSelectRepo () {
      this.sigList = this.branchOptions = []
      this.formInline.sigName = ''
      this.formInline.branch = ''
      let { resultMap } = this.targetDomain
      let { projectName, repoName } = this.formInline
      this.branchOptions =
        resultMap &&
        resultMap[projectName] &&
        this.sortLetterGlobal(resultMap[projectName][repoName])
      this.$ebus.$emit(GET_CODE_CHECK_LIST, this.formInline)
    },

    async init () {
      const { result } = await getSelect({
        type: 'full'
      })
      if (result && Array.isArray(result)) {
        this.selectAllList = result
        this.getCurrentCommunity()
      }
    },
    getCurrentCommunity () {
      const community = this.getCommunity
      this.isDisabled = true
      this.formInline.projectName = community[1]
      this.handleSelectPro({
        domainName: community[0],
        communityName: community[1]
      })
    }
  },
  created () {
    this.fullColumns = fullColumns
    this.pickerOptions = pickerOptions
    this.formInline.type = this.isCompile ? '编译型检查' : '普通检查'
  },
  mounted () {
    this.init()
  }
}
</script>
<style lang="less" scoped>
.container-static-check {
  height: 100%;
  overflow-y: auto;
  width: 100%;
  background-color: #fff;
  padding: 20px 20px 15px;
  .el-form{
    display: flex;

    & /deep/ .el-form-item .el-form-item__content {
      display: flex;
    }

    .el-form-type{
      flex-shrink: 0;
      margin-right: 20px;
    }
  }
  .container-header {
    justify-content: flex-start;
    flex-wrap: wrap;
    min-height: 100px;
    // margin-left: -30px;
    > div {
      &.select-item {
        margin-left: 30px;
        margin-bottom: 18px;
      }
      &.right {
        .login {
          margin-left: 15px;
        }
      }
    }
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
    margin-top: 35px;
    justify-content: flex-end;
  }
}
</style>
<style>
/* .container-static-check .el-form-item__label {
  color: #9d9d9d;
  font-size: 14px;
  padding-bottom: 3px !important;
} */
</style>
