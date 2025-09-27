<template>
  <div class="container-static-check">
    <div class="header-menu">
      <div class="header-menu-item current">CodeCheck</div>
      <div class="header-menu-item">AntiPoison</div>
    </div>
    <el-form label-width="auto" :model="formInline" class="el-form">
      <el-form-item :label="$t('cve.type')" class="el-form-type">
        <el-radio-group v-model="checkType" @input="changeCheckType">
          <el-radio-button label="普通检查" value="普通检查">{{ $t('title.GeneralInspection') }}</el-radio-button>
          <!-- <el-radio-button label="编译型检查" value="编译型检查">{{ $t('title.CompilationCheck') }}</el-radio-button> -->
        </el-radio-group>
      </el-form-item>
      <el-row :gutter="20" style="margin-right: 0; width: 100%;">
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
                v-for="(item, index) in branchOptions"
                :key="`${item}/${index}`"
                :label="item"
                :value="item"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="$t('daily.date')">
            <el-date-picker
              style="width: 100%"
              v-model="formInline.time"
              type="datetimerange"
              :range-separator="$t('daily.to')"
              :start-placeholder="$t('daily.start')"
              :end-placeholder="$t('daily.end')"
              value-format="YYYY-MM-DD HH:mm:ss"
              :picker-options="pickerOptions"
              @change="handleTimeChange"
            >
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="1">
          <el-tooltip placement="bottom">
            <template #content>
              <div>{{ $t('staticCheck.reviewInfor') }}</div>
            </template>
            <template #default>
              <el-button style="padding: 8px 10px;" @click="goPath">
                <i class="iconfont icon-shenhe" style="font-size: 18px"></i>
              </el-button>
            </template>
          </el-tooltip>
        </el-col>
        <el-col :span="4" />
        <el-col :span="1" style="text-align:right;padding-right:0">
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
      <StaticCheckList ref="staticCheckListRef" :tableCol="tableCol" />
    </div>
  </div>
</template>

<script>
import { mapState } from 'pinia'
import TableSetting from '../TableSetting.vue'
import StaticCheckList from './StaticCheckList.vue'
// import { getSelect } from '@/api/home'
// import { fullColumns } from '../incrementCheck/tableConfig'
// import {
//   GET_CODE_CHECK_LIST
// } from '@/utils/ebus'
// import { mapGetters, mapState } from 'vuex'
import { useAppStore } from '@/stores/app.ts'
import { fullColumns } from '@/views/CodeCheckPages/tableConfig.ts'
import { formInlineVersion, resetFormInline, getSelect } from '@/views/CodeCheckPages/shared.ts'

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
  setup() {
    return {
      fullColumns,
      formInline: formInlineVersion,
      pickerOptions
    }
  },
  data () {
    return {
      tableCol: [],
      lock: false,
      checkType: '',
      // formInline: {
      //   type: '',
      //   projectName: '', // 设备level
      //   branch: '', // 分支id
      //   sigName: '',
      //   repoName: '',
      //   auth: '', // 权限管理,
      //   triggerUser: '',
      //   startTime: '',
      //   endTime: '',
      //   buildTargets: null,
      //   time: ''
      // },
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
    ...mapState(useAppStore, ['projectInfo']),
    isCompile () {
      return this.$route.path === '/compile/compileresult'
    }
  },
  methods: {
    changeColumn (col) {
      this.tableCol = col
    },
    changeCheckType () {
      // 切换检查类型的回调，目前不可切换，暂时注释
      // const route = this.checkType === '普通检查' ? '/code/dailychecks' : '/compile/compileresult'
      // this.$router.replace(route)
    },
    handleTimeChange () {
      // this.$ebus.$emit(GET_CODE_CHECK_LIST, this.formInline)
      this.$refs['staticCheckListRef']?.triggerFormInlineChange()
    },
    // login () {
    //   this.$router.push('/daily')
    // },
    goPath() {
      this.$router.push('/code/dailychecks/dailycheck/selfShield') // selfShieldData.vue
    },
    // getBuildTarget () {
    //   this.formInline.buildTargets =
    //     this.branchOptions.find(x => x && x.label === this.formInline.branch) ||
    //     {}
    // },
    // handleProChanged () {
    //   if (!this.formInline.projectName) {
    //     this.branchOptions = this.sigList = this.repoList = []
    //     this.formInline.branch = ''
    //     this.formInline.sigName = ''
    //     this.formInline.repoName = ''
    //     this.$refs['staticCheckListRef']?.triggerFormInlineChange()
    //   }
    // },
    handleBranchChanged () {
      // if (!this.formInline.branch) {
      //   this.formInline.sigName = ''
      // }
      this.$refs['staticCheckListRef']?.triggerFormInlineChange()
    },
    // handleSigChanged () {
    //   if (!this.formInline.sigName) {
    //     this.repoList = []
    //     this.formInline.repoName = ''
    //   }
    //   this.$refs['staticCheckListRef']?.triggerFormInlineChange()
    // },
    handleRepoChanged () {
      this.branchOptions = []
      // this.formInline.sigName = ''
      this.formInline.branch = ''
      // let { resultMap } = this.targetDomain
      // let { projectName, repoName } = this.formInline
      // this.branchOptions =
      //   resultMap &&
      //   resultMap[projectName] &&
      //   this.sortLetterGlobal(resultMap[projectName][repoName])
      // const resultMap = this.targetDomain.resultMap || {}
      // const mapObj = Object.values(resultMap)[0] || {}
      this.branchOptions = [...(this.targetDomain[this.formInline.repoName] || [])].sort((v1, v2) => {
        let keyA = v1.toUpperCase()
        let keyB = v2.toUpperCase()
        return keyA > keyB ? 1 : -1
      })
      this.$refs['staticCheckListRef']?.triggerFormInlineChange()
    },

    async handleSelectPro (projectId, projectName) {
      const resp = await getSelect({
        type: 'code_detail',
        isTrue: true, // ??????
        // 已经改用ID查询，name应该不用了
        projectName,
        projectId
      })
      this.targetDomain = resp?.data || []
      try {
        // const { domainName, communityName } = project
        // this.repoList = []
        // this.targetDomain = this.selectAllList.find(
        //   k => k.domain === domainName
        // )
        // let { resultMap } = this.targetDomain
        // Object.keys(resultMap).forEach(i => {
        //   if (i === communityName) {
        //     this.repoList = this.sortLetterGlobal(Object.keys(resultMap[i]))
        //   }
        // })

        this.repoList = []
        // this.targetDomain = this.selectAllList[0] || {}
        // const resultMap = this.targetDomain.resultMap || {}
        this.repoList = Object.keys(this.targetDomain).sort((v1, v2) => {
          let keyA = v1.toUpperCase()
          let keyB = v2.toUpperCase()
          return keyA > keyB ? 1 : -1
        })
        this.branchOptions = []
        this.formInline.branch = ''
        this.formInline.repoName = ''
        this.$refs['staticCheckListRef']?.triggerFormInlineChange()
      } catch (error) {
        this.$refs['staticCheckListRef']?.triggerFormInlineChange()
      }
    },
    // handleSelectBranch () {
    //   this.formInline.sigName = ''
    //   this.$refs['staticCheckListRef']?.triggerFormInlineChange()
    // },
    // handleSelectSIG () {
    //   this.repoList = []
    //   this.formInline.repoName = ''
    //   this.$refs['staticCheckListRef']?.triggerFormInlineChange()
    // },
    // handleSelectRepo () {
    //   this.sigList = this.branchOptions = []
    //   this.formInline.sigName = ''
    //   this.formInline.branch = ''
    //   let { resultMap } = this.targetDomain
    //   let { projectName, repoName } = this.formInline
    //   this.branchOptions =
    //     resultMap &&
    //     resultMap[projectName] &&
    //     this.sortLetterGlobal(resultMap[projectName][repoName])
    //   this.$refs['staticCheckListRef']?.triggerFormInlineChange()
    // },
    //
    // async init () {
    //   const { result } = await getSelect({
    //     type: 'full'
    //   })
    //   if (result && Array.isArray(result)) {
    //     this.selectAllList = result
    //     this.getCurrentCommunity()
    //   }
    // },
    // getCurrentCommunity () {
    //   const community = this.getCommunity
    //   this.isDisabled = true
    //   this.formInline.projectName = community[1]
    //   this.handleSelectPro({
    //     domainName: community[0],
    //     communityName: community[1]
    //   })
    // }
  },
  created () {
    this.checkType = this.isCompile ? '编译型检查' : '普通检查'
  },
  // mounted () {
  //   this.init()
  // },
  watch: {
    projectInfo: {
      handler: function (nv, ov) {
        if (!nv?.projectId || ov?.projectId === nv.projectId) {
          return
        }
        resetFormInline(this.formInline)
        this.repoList = []
        this.branchOptions = []
        // init
        this.formInline.projectName = nv.projectName
        this.formInline.projectId = `${nv.projectId}`
        this.handleSelectPro(nv.projectId, nv.projectName)
      },
      deep: true,
      immediate: true
    }
  }
}
</script>
<style lang="less" scoped>
@import '@/assets/css/shared/majun/code_check_header.less';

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
