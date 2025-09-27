<template>
  <div class="container-static-check">
    <div class="header-menu">
      <div class="header-menu-item current">CodeCheck</div>
      <div class="header-menu-item">AntiPoison</div>
    </div>
    <el-form label-width="auto" :model="formInline">
      <el-row :gutter="20" style="width:calc(100% + 10px)">
        <el-col :span="5">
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
        <el-col :span="5">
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
                  :key="`${item}/${index}`"
                  :label="item"
                  :value="item"
                >
                </el-option>
              </template>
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
              :picker-options="pickerOptions"
              value-format="YYYY-MM-DD HH:mm:ss"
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
            <template #content>
              <div>{{ $t('staticCheck.reviewInfor') }}</div>
            </template>
            <el-button style="padding: 8px 10px;" @click="goPath">
              <i class="iconfont icon-shenhe" style="font-size: 18px"></i>
            </el-button>
          </el-tooltip>
        </el-col>
        <el-col :span="1" style="text-align:right; padding-right:0">
          <TableSetting
            :columns="columns"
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
import { mapState } from 'pinia'
import { useAppStore } from '@/stores/app.ts'
import IncrementCheckList from './IncrementCheckList.vue'
import { columns } from '../tableConfig.ts'
import TableSetting from '../TableSetting.vue'
import { formInlineGating, resetFormInline, getSelect } from '../shared.ts'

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
  name: 'GatingCheck',
  components: {
    IncrementCheckList,
    TableSetting
  },
  setup() {
    return {
      columns,
      formInline: formInlineGating,
      pickerOptions
    }
  },
  data () {
    return {
      tableCol: [],
      formLabelAlign: {
        name: '',
        region: '',
        type: ''
      },
      branchOptions: [],
      // sigList: [],
      repoList: [],
      // isDisabled: false,
      // selectAllList: [],
      targetDomain: {}
    }
  },
  computed: {
    ...mapState(useAppStore, ['projectInfo'])
  },
  methods: {
    goPath() {
      this.$router.push({ name: 'entryCheckReview' }) // selfShieldData.vue
    },
    changeColumn (col) {
      this.tableCol = col
    },
    handleTimeChange () {
      // this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
      this.$refs['incrementCheckList']?.triggerFormInlineChange()
    },
    // getBuildTarget () {
    //   this.formInline.buildTargets =
    //     this.branchOptions.find(x => x && x.label === this.formInline.branch) ||
    //     {}
    // },
    // handleProChanged () {
    //   if (!this.formInline.projectName) {
    //     this.branchOptions = this.repoList = []
    //     this.formInline.branch = ''
    //     this.formInline.repoName = ''
    //     this.formInline.mrId = ''
    //     this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
    //   }
    // },
    handleBranchChanged () {
      // this.formInline.sigName = ''
      // this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
      this.$refs['incrementCheckList']?.triggerFormInlineChange()
    },
    handlePrChanged () {
      // this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
      this.$refs['incrementCheckList']?.triggerFormInlineChange()
    },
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
      // const resultMap = this.targetDomain || {}
      // const mapObj = Object.values(resultMap)[0] || {}
      this.branchOptions = [...(this.targetDomain[this.formInline.repoName] || [])].sort((v1, v2) => {
        let keyA = v1.toUpperCase()
        let keyB = v2.toUpperCase()
        return keyA > keyB ? 1 : -1
      })
      // this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
      this.$refs['incrementCheckList']?.triggerFormInlineChange()
    },

    handleSelectPro (projectId, projectName) {
      getSelect({
        type: 'code_detail',
        isTrue: false, // ??????
        // 已经改用ID查询，name应该不用了
        projectName,
        projectId
      }).then(res => {
        this.targetDomain = res?.data || {}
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
          this.formInline.mrId = ''
          // this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
          this.$refs['incrementCheckList']?.triggerFormInlineChange()
        } catch (error) {
          // this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
          this.$refs['incrementCheckList']?.triggerFormInlineChange()
        }
      })
    },
    // handleSelectBranch () {
    //   this.formInline.sigName = ''
    //   this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
    // },
    // handleSelectSIG () {
    //   this.repoList = []
    //   this.formInline.repoName = ''
    //   this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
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
    //   this.$ebus.$emit(GET_INC_CODE_CHECK_LIST, this.formInline)
    // },

    // async init () {
    //   const { result } = await getSelect({
    //     type: 'inc'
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
  },
  // created () {
  //   this.formInline.projectName = ''
  // },
  // mounted () {
  //   this.init()
  // }
}
</script>
<style lang="less" scoped>
@import '@/assets/css/shared/majun/code_check_header.less';

.header-menu {
  margin-top: -16px;
}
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
