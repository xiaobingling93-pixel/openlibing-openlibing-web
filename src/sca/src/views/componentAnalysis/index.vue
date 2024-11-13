<template>
  <div class="app-wrapper front">
    <el-tabs v-model="activeName" type="card" class="PRAnalysis">
      <el-tab-pane label="开源片段引用合规" name="openSourceCompliance"> </el-tab-pane>
      <el-tab-pane v-if="checkShow('comm_version')" label="项目合规" name="projectCompliance">
      </el-tab-pane>
    </el-tabs>

    <el-tabs
      v-if="activeName === 'projectCompliance'"
      v-model="secondActiveName"
      type=""
      class="projectComplianceTab"
    >
      <el-tab-pane label="文件级兼容性" name="file"> </el-tab-pane>
      <el-tab-pane v-if="checkShow('binary_comm')" label="二进制包级兼容性" name="binary">
      </el-tab-pane>
    </el-tabs>

    <div class="repo-list">
      <div>
        <span class="selectLabel">社区</span>
        <el-select
          v-model="chooseCommunityValue"
          class="select"
          size="medium"
          placeholder="请选择社区"
          @change="changeSelectCommunity()"
        >
          <el-option
            v-for="item in communityOpts"
            :key="item.community"
            :label="item.nameCommunity"
            :value="item.community"
          />
        </el-select>
      </div>

      <div v-if="activeName === 'projectCompliance' && secondActiveName === 'binary'">
        <span class="selectLabel">版本</span>
        <el-select
          v-model="chooseVersionValue"
          class="select"
          size="medium"
          placeholder="请选择版本"
          @change="changeSelectVersion"
        >
          <el-option v-for="item in versionOpts" :key="item" :label="item" :value="item" />
        </el-select>

        <span v-show="!binaryShowDetail">
          <span class="selectLabel">项目包名称</span>
          <el-input
            v-model="packageNameSearch"
            class="input"
            size="medium"
            clearable
            suffix-icon="el-icon-search"
            placeholder="请输入项目包名称"
          ></el-input>
        </span>

        <span v-if="!binaryShowDetail">
          <span class="selectLabel">兼容性</span>
          <el-select
            v-model="chooseCompatibilityValue"
            class="select compatibility-select"
            size="medium"
            placeholder="请选择兼容性"
            multiple
            clearable
          >
            <el-option v-for="item in compatibilityOpts" :key="item" :label="item" :value="item" />
          </el-select>
        </span>

        <span v-else>
          <span class="selectLabel">兼容性</span>
          <el-select
            v-model="chooseDeptCompatibilityValue"
            class="select compatibility-select"
            size="medium"
            placeholder="请选择兼容性"
            multiple
            clearable
          >
            <el-option v-for="item in compatibilityOpts" :key="item" :label="item" :value="item" />
          </el-select>
        </span>
      </div>

      <div v-else>
        <span class="selectLabel">代码仓</span>
        <el-select
          v-model="chooseGitUrlValue"
          class="select"
          size="medium"
          clearable
          placeholder="请选择代码仓"
          filterable
          @change="changeSelectGitUrl(false, true)"
          @clear="changeSelectCommunity"
        >
          <el-option
            v-for="item in gitUrlOpts"
            :key="item.id"
            :label="item.repository"
            :value="item.id"
          />
        </el-select>
      </div>
    </div>
    <binaryList
      v-if="activeName === 'projectCompliance' && secondActiveName === 'binary'"
      :choose-community-value="chooseCommunityValue"
      :chooseVersionValue="chooseVersionValue"
      :packageNameSearch="packageNameSearch"
      :chooseCompatibilityValue="chooseCompatibilityValue"
      :chooseDeptCompatibilityValue="chooseDeptCompatibilityValue"
      @updateShowDetail="updateShowDetail"
    ></binaryList>
    <giturlList
      v-else-if="chooseGitUrlValue"
      :active-name="activeName"
      :key="chooseGitUrlValue"
      :choose-git-object="chooseGitObject"
      @returnBoard="returnBoard"
    />
    <community-list
      v-else
      :choose-community-value="chooseCommunityValue"
      @updateChooseUrlVal="updateChooseUrlVal"
      :active-name="activeName"
    />
  </div>
</template>

<script>
import communityList from '@/sca/src/views/softInformation/compents/communityList'
import giturlList from '@/sca/src/views/softInformation/compents/gitUrlList.vue'
import binaryList from '@/sca/src/views/softInformation/compents/binaryList.vue'
import softWareCompent from '@/sca/src/api/softWareCompent'
import util from '@/sca/src/utils/UtilCompent'
import mixinReqs from '@/sca/src/minixs/mixinReqs'
import { mapGetters } from 'pinia'

export default {
  name: 'SoftWareCompent',
  computed: {
    ...mapGetters(['isThirdPart', 'versionName'])
  },
  components: {
    communityList,
    giturlList,
    binaryList
  },
  mixins: [mixinReqs],
  data() {
    return {
      activeName: 'openSourceCompliance',
      secondActiveName: 'file',
      packageNameSearch: '',
      chooseCompatibilityValue: [],
      chooseDeptCompatibilityValue: [],
      compatibilityOpts: ['Yes', 'No', 'Unrecognized'],
      binaryShowDetail: false,
      activeParams: {}, // 有效的选择参数
      chooseCommunityValue: '', // 选择社区值
      communityOpts: [],
      chooseGitObject: {}, // 选择的代码仓的数据
      chooseGitUrlValue: '', // 选择代码仓值id
      chooseVersionValue: '', // 版本
      versionOpts: [],
      gitUrlOpts: [],
      currentCommunit: ''
    }
  },
  watch: {
    activeName() {
      this.returnBoard()
      this.secondActiveName = 'file'
    }
  },
  created() {
    this.init()
  },
  methods: {
    checkShow: function (permission) {
      return this.$store.state.user.allPermission.find(i => i === permission)
    },
    returnBoard() {
      this.changeSelectCommunity()
      this.changeSelectGitUrl(false, true, { riskBeHandle: true })
    },
    init() {
      if (this.isThirdPart) {
        this.queryBranchInfors()
      } else {
        this.getCommunityTreeData()
      }
      this.queryVersion()
    },

    // 由于嵌套社区名称链接获取不可更改
    queryBranchInfors() {
      let community = ''
      if (this.versionName) {
        community = this.versionName
      } else {
        community = this.$route.query.community
        this.$store.dispatch('user/setversionName', community)
      }

      this.currentCommunit = community

      this.getCommunityTreeData()
    },
    getCommunityTreeData() {
      softWareCompent.getCommunityTreeData().then(res => {
        this.communityOpts = res.data || []
        this.reslutCommunityConts()
      })
    },
    // 解决返回值显示社区代码仓信息
    reslutCommunityConts() {
      // 社区有数据则需要默认显示第一条数据
      if (util.isEmptyValue(this.communityOpts)) {
        this.defaultInitChoose()
        return
      }

      // 判断是否链接上有有效的参数数据
      const req = this.parseReq()

      // 匹配数据
      const checked =
        this.communityOpts.find(
          item => item.community.toLowerCase() === this.currentCommunit.toLowerCase()
        ) || {}
      if (util.isEmptyValue(checked)) {
        this.defaultInitChoose()
        return
      }

      // 显示匹配的数据
      this.req.chooseCommitId = checked.community
      this.req.chooseGitUrl = ''
      this.chooseCommunityValue = checked.community
      this.gitUrlOpts = checked.repositories

      // 匹配 gitUrl
      const checkedUrl = checked.repositories.find(it => it.id === req.chooseGitUrl)
      if (!util.isEmptyValue(checkedUrl)) {
        this.req.chooseGitUrl = checkedUrl.id
        this.chooseGitUrlValue = checkedUrl.id
        this.chooseGitObject = checkedUrl
        this.changeSelectGitUrl(true)
        return
      }

      // 判断初始化匹配数据的显示层级
      if (!this.req.chooseGitUrl) {
        this.changeSelectCommunity()
      }
    },

    /**
     * 默认初始化开源社区工程的选择
     */
    defaultInitChoose() {
      const chooseName = this.versionName || ''
      this.chooseCommunityValue = chooseName
      this.req.chooseCommitId = chooseName
      this.req.chooseGitUrl = ''
      this.req.pathName = ''
      this.updateReq('chooseCommitId', 'chooseGitUrl', 'pathName')
      if (!util.isEmptyValue(this.communityOpts)) {
        this.changeSelectCommunity()
      }
    },

    // 选择社区
    changeSelectCommunity() {
      this.chooseGitUrlValue = ''
      this.chooseGitObject = {}
      this.communityOpts.forEach(item => {
        if (item.community === this.chooseCommunityValue) {
          this.gitUrlOpts = item.repositories
        }
      })

      if (this.req.chooseCommitId !== this.chooseCommunityValue) {
        this.req.chooseCommitId = this.chooseCommunityValue
        this.req.chooseGitUrl = ''
        this.req.pathName = ''
        this.updateReq('chooseCommitId', 'chooseGitUrl', 'pathName')
      }
    },
    // 选择代码仓
    changeSelectGitUrl(status, changeCondit, condition) {
      // 查看风险看板是否存在筛选条件
      if (!status && this.req.chooseGitUrl !== this.chooseGitUrlValue) {
        this.req.chooseGitUrl = this.chooseGitUrlValue
        this.req.pathName = ''
        this.updateReq('chooseGitUrl', 'pathName')

        // 查看是否更改筛选项的值
        if (changeCondit) {
          this.req.dataBoradTableList = condition || {}
          this.updateReq('dataBoradTableList')
        }

        this.getChooseRepository(this.req.chooseCommitId, this.chooseGitUrlValue)
      }
    },

    /**
     * 获取对应代码仓的数据
     */
    getChooseRepository(commitId, gitUrl) {
      // 匹配数据
      const checked = this.communityOpts.find(item => item.community === commitId)
      if (!util.isEmptyValue(checked)) {
        if (gitUrl && !util.isEmptyValue(checked.repositories)) {
          const checkedUrl = checked.repositories.find(it => it.id === gitUrl)
          if (!util.isEmptyValue(checkedUrl)) {
            this.chooseGitObject = checkedUrl
          }
        }
      } else {
        this.defaultInitChoose()
      }
    },
    updateChooseUrlVal(item) {
      this.chooseGitUrlValue = item.id
      this.changeSelectGitUrl(false, true, item.condition)
    },
    queryVersion() {
      softWareCompent.getBinaryVersion().then(res => {
        this.versionOpts = res.data || []
      })
    },
    changeSelectVersion(item) {
      this.chooseVersionValue = item
    },
    updateShowDetail(data) {
      this.binaryShowDetail = data
      if (!data) {
        this.chooseDeptCompatibilityValue = []
      }
    }
  }
}
</script>

<style lang="scss" scoped>
@import '@/sca/src/styles/mixin.scss';
@import '@/sca/src/styles/variables.scss';

.app-wrapper {
  background: #fff;
  border-radius: 12px;
  flex: 1;
  display: flex;
  flex-direction: column;
  @include clearfix;
  height: 100%;
  width: 100%;
  overflow: auto;
}
.repo-list {
  padding: 20px;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  align-items: center;

  .selectLabel {
    color: #666;
    padding-right: 20px;
    font-size: 14px;
  }
  .select {
    margin-right: 40px;
  }

  .compatibility-select {
    width: 265px;
  }

  .input {
    margin-right: 40px;
    width: 220px;
  }
}
// .select-head{
//     background:#fff;
//     padding: 10px 20px;
// .selectLabel{
//     font-size: 14px;
//     padding-right: 10px;
// }
// .link-arrow{
//     padding-top: 10px;
//     display: flex;
//     justify-content: center;
//     align-items: center;
// }
// .el-select{
//     width:88%;
// }
// }
</style>
<style lang="scss">
@media screen and (max-width: 1360px) {
  .select-head {
    .el-select {
      width: 85% !important;
    }
  }
}
</style>

<style lang="scss">
.el-tabs.PRAnalysis {
  .el-tabs__header {
    margin-bottom: 20px;
  }
  .el-tabs__item {
    height: 50px;
    line-height: 48px;
    padding: 0 25px;
    font-size: 14px;
    font-weight: bold;
    color: #000000;
    border-color: #eef0f1;
    border-top: 3px solid #fff;
    min-width: 150px;
    text-align: center;
    &.is-active {
      border-top: 3px solid #4971ff;
      color: #4971ff;
    }
  }
  .el-tabs.PRAnalysisDetail {
    .el-tabs__item {
      border-top: none;
    }
  }
}

.projectComplianceTab {
  margin: -10px 0 -15px 20px;
}
</style>
