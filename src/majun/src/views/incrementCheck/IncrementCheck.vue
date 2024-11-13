<template>
  <div class="container-static-check">
    <el-form v-show="false" label-width="auto" :model="formInline">
      <el-row :gutter="20" style="width:calc(100% + 10px)">
        <el-col :span="4"
          ><el-form-item :label="$t('home.project')">
            <el-select
              filterable
              @change="handleProChanged"
              v-model="formInline.projectName"
              clearable
              :disabled="isDisabled"
              :placeholder="$t('home.hint.plzSelectPro')"
              style="width:100%"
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

        <el-col :span="4">
          <el-form-item :label="$t('common.repo')">
            <el-select
              filterable
              @change="handleRepoChanged"
              v-model="formInline.repoName"
              :placeholder="$t('home.hint.plzSelectRepo')"
              clearable
              style="width:100%"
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
            <!-- 分支 -->
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item :label="$t('CVETable.branchFrom')">
            <el-select
              filterable
              @change="handleBranchChanged"
              v-model="formInline.branch"
              :placeholder="$t('home.hint.plzSelectBranch')"
              clearable
              style="width:100%"
            >
            <template v-for="(item, index) in branchOptions">
              <el-option
                v-if="item"
                @click.native="handleSelectBranch(item)"
                :key="`${item}/${index}`"
                :label="item"
                :value="item"
              >
              </el-option>
            </template>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item :label="$t('daily.date')">
            <el-date-picker
              style="width: 100%"
              v-model="formInline.time"
              type="datetimerange"
              :range-separator="$t('daily.to')"
              :start-placeholder="$t('daily.start')"
              :end-placeholder="$t('daily.end')"
              :picker-options="pickerOptions"
              value-format="yyyy-MM-dd HH:mm:ss"
              @change="handleTimeChange"
            >
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item :label="$t('daily.mrId')">
            <el-input
              :placeholder="$t('home.hint.plzInputPR')"
              v-model="formInline.mrId"
              @change="handlePrChanged"
              clearable
            >
            </el-input>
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
        <el-col :span="1" style="text-align:right;padding-right:0">
          <TableSetting
            :columns="columns"
            :position="{ top: '-58px', right: '0px' }"
            @changeColumn="changeColumn"
            :mark="'inc'"
          >
          </TableSetting>
        </el-col>
      </el-row>
      <!-- 仓库 -->
    </el-form>
    <div class="view-container">
      <IncrementCheckList ref="incrementCheckList" :tableCol="tableCol" />
    </div>
  </div>
</template>

<script>
import { getSelect } from '@/majun/src/api/home'
import {
  GET_INC_CODE_CHECK_LIST
} from '@/majun/src/utils/ebus'
import IncrementCheckList from './IncrementCheckList'
import { columns } from './tableConfig'
import TableSetting from './TableSetting.vue'
import { globalMethods } from '../../mixin/mixin.js';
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
  ]
}
export default {
  name: 'incrementCheck-Home',
    mixins: [globalMethods],
  data () {
    return {
        columns: columns,
        pickerOptions: pickerOptions,
      tableCol: [],
      formInline: {
        projectName: '', // 设备level
        branch: '', // 分支id
        repoName: '', // 权限管理,
        triggerUser: '',
        startTime: '',
        endTime: '',
        buildTargets: null,
        time: '',
        mrId: ''
      },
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
      targetDomain: {},
        getUser: () => {},
        getCommunity: () => {}
    }
  },
  computed: {

  },
  components: {
    IncrementCheckList,
    TableSetting
  },
  methods: {
    goPath() {
      this.$router.push('/code/incrementchecks/inc/selfShield')
    },
    changeColumn (col) {
      this.tableCol = col
    },
    handleTimeChange () {
      this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
    },
    getBuildTarget () {
      this.formInline.buildTargets =
        this.branchOptions.find(x => x && x.label === this.formInline.branch) ||
        {}
    },
    handleProChanged () {
      if (!this.formInline.projectName) {
        this.branchOptions = this.repoList = []
        this.formInline.branch = ''
        this.formInline.repoName = ''
        this.formInline.mrId = ''
        this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
      }
    },
    handleBranchChanged () {
      if (!this.formInline.branch) {
        this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
      }
    },
    handlePrChanged () {
      this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
    },
    handleRepoChanged () {
      if (!this.formInline.repoName) {
        this.branchOptions = []
        this.formInline.sigName = ''
        this.formInline.branch = ''
        this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
      }
    },

    handleSelectPro (project) {
      getSelect({
        type: 'code_detail',
        isTrue: false,
        projectName: project.communityName
      }).then(res => {
        this.selectAllList = res.result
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
          this.formInline.mrId = ''
          this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
        } catch (error) {
          this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
        }
      })
    },
    handleSelectBranch () {
      this.formInline.sigName = ''
      this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
    },
    handleSelectSIG () {
      this.repoList = []
      this.formInline.repoName = ''
      this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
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
      this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
    },

    async init () {
      // try {
      const { result } = await getSelect({
        type: 'inc'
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
  padding: 20px 20px 0;

  & /deep/ .el-form-item .el-form-item__content {
      display: flex;
    }

  .pagination {
    margin-top: 35px;
    justify-content: flex-end;
  }
}
</style>
<style lang='less'>

</style>
