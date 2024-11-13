<template>
  <div class="container-build">
    <div class="header-menu">
      <HeaderMenu
        :defaultActive="$route.path"
        :menus="[
          {
            label: '每日构建',
            index: '/assemblyline/dailybuilds'
          }
        ]"
      ></HeaderMenu>
    </div>
    <el-form label-width="auto" :model="formInline">
      <el-row :gutter="20">
        <el-col :span="4">
          <el-form-item :label="$t('home.project')" class="select-item">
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
                @click.native="handleSelectPro(item, false)"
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
          <el-form-item :label="$t('common.repo')" class="select-item">
            <el-select
              style="width: 100%"
              filterable
              v-model="formInline.repoName"
              @change="handleRepoChanged"
              :placeholder="$t('home.hint.plzSelectRepo')"
              clearable
            >
              <el-option
                @click.native="handleSelectRepo(item)"
                v-for="(item, index) in repoList"
                :key="`${item}/${index}`"
                :label="item"
                :value="item"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="4">
          <el-form-item :label="$t('home.branch')" class="select-item">
            <el-select
              style="width: 100%"
              filterable
              v-model="formInline.branch"
              @change="handleBranchChanged"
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
          <el-form-item :label="$t('daily.date')" class="select-item">
            <el-date-picker
              style="width:100%"
              v-model="formInline.time"
              type="datetimerange"
              :range-separator="$t('daily.to')"
              :start-placeholder="$t('daily.start')"
              :end-placeholder="$t('daily.end')"
              value-format="yyyy-MM-dd HH:mm:ss"
              @change="handleTimeChange"
            >
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="2" :offset="3">
          <div class="operation-button">
            <el-tooltip
              v-if="!canHandle('daily_build_config:query')"
              class="item"
              effect="dark"
              content="流水线配置"
              placement="top"
            >
              <div class="config-button" @click="buildConfig">
                <i class="el-icon-s-tools" ></i>
              </div>
            </el-tooltip>
            <el-tooltip
              class="item"
              effect="dark"
              content="手动同步数据"
              placement="top"
            >
              <div class="refesh-button" @click="getBuildData">
                <i class="el-icon-refresh-right" ></i>
              </div>
            </el-tooltip>
          </div>
        </el-col>
      </el-row>
    </el-form>
    <div class="view-container">
      <DailyBuildList />
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'pinia'
import DailyBuildList from './DailyBuildList'
// import { getSelect } from '@/majun/src/api/home'
import { getBuildSelect, getBuildData } from '@/majun/src/api/pipeLineBuild'
import {
  GET_BUILDS_LIST,
} from '@/majun/src/utils/ebus'

export default {
  name: 'DailyBuild-Home',
  data () {
    return {
      lock: false,
      formInline: {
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
    DailyBuildList
  },
  computed: {
    ...mapGetters(['getCommunity'])
  },
  methods: {
    async getBuildData () {
      const { result } = await getBuildData()
      result === 'success' &&
        this.$message({
          message: '同步成功',
          type: 'success'
        })
      this.$ebus.$emit(GET_BUILDS_LIST, this.formInline)
    },
    buildConfig () {
      this.$router.push({
        name: 'buildconfig',
        params: {
          projectName: this.formInline.projectName,
          repoName: this.formInline.repoName,
          branchName: this.formInline.branch
        }
      })
    },
    handleTimeChange () {
      this.$ebus.$emit(GET_BUILDS_LIST, this.formInline)
    },
    login () {
      this.$router.push('/daily')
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
        this.$ebus.$emit(GET_BUILDS_LIST, this.formInline)
      }
    },
    handleBranchChanged () {
      if (!this.formInline.branch) {
        this.formInline.sigName = ''
        this.$ebus.$emit(GET_BUILDS_LIST, this.formInline)
      }
    },
    handleSigChanged () {
      if (!this.formInline.sigName) {
        this.repoList = []
        this.formInline.repoName = ''
        this.$ebus.$emit(GET_BUILDS_LIST, this.formInline)
      }
    },
    handleRepoChanged () {
      if (!this.formInline.repoName) {
        this.sigList = this.branchOptions = []
        this.formInline.sigName = ''
        this.formInline.branch = ''
        this.$ebus.$emit(GET_BUILDS_LIST, this.formInline)
      }
    },

    handleSelectPro (project) {
      try {
        const { domainName, communityName } = project
        this.repoList = []
        this.targetDomain = this.selectAllList.find(
          k => k.domain === domainName
        )
        let { resultMap } = this.targetDomain
        const keys = Object.keys(resultMap)
        keys.forEach(i => {
          if (i === communityName) {
            this.repoList = this.optionSort(Object.keys(resultMap[i]))
          }
        })
        this.branchOptions = []
        this.formInline.branch = ''
        this.formInline.repoName = ''
        this.$ebus.$emit(GET_BUILDS_LIST, this.formInline)
      } catch (error) {
        this.$ebus.$emit(GET_BUILDS_LIST, this.formInline)
      }
    },
    handleSelectBranch () {
      this.formInline.sigName = ''
      this.$ebus.$emit(GET_BUILDS_LIST, this.formInline)
    },
    handleSelectSIG () {
      this.repoList = []
      this.formInline.repoName = ''
      this.$ebus.$emit(GET_BUILDS_LIST, this.formInline)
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
        this.optionSort(resultMap[projectName][repoName])
      // 更新表格数据
      this.$ebus.$emit(GET_BUILDS_LIST, this.formInline)
    },
    optionSort (options) {
      return options.sort((pre, cur) => {
        return pre.length - cur.length
      })
    },
    async init () {
      const { result } = await getBuildSelect({ type: 'build' })
      if (result && Array.isArray(result)) {
        this.selectAllList = result
        this.formatCommunity(this.getCommunity)
      }
    },
    formatCommunity (community) {
      if (community) {
        this.isDisabled = true
        this.formInline.projectName = community[1]
        this.handleSelectPro({
          domainName: community[0],
          communityName: community[1]
        })
      }
    }
  },
  async mounted () {
    await this.init()
  }
}
</script>
<style lang="less" scoped>
.container-build {
  width: 100%;
  height: 100%;
  overflow: auto;
  background-color: #fff;
  padding: 0px 12px;
  .header-menu {
    background: white;
    padding-bottom: 20px;
  }
  .operation-button {
    display: flex;
    justify-content: right;
    .config-button,
    .refesh-button {
      width: 36px;
      height: 36px;
      background: #ffffff;
      border: 1px solid #cfd5e3;
      border-radius: 4px;
      text-align: center;
      cursor: pointer;
      >i{
        font-size: 16px;
        line-height: 36px;
      }
    }
    .refesh-button {
      margin-left: 5px;
    }
  }
  .container-header {
    justify-content: flex-start;
    flex-wrap: wrap;
    min-height: 100px;
    // margin-left: -30px;
    > div {
      &.select-item {
        margin-bottom: 18px;
        margin-left: 30px;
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
.container-build .el-form-item__label {
  color: #666666;
  font-size: 14px;
  padding-bottom: 3px !important;
}
</style>
