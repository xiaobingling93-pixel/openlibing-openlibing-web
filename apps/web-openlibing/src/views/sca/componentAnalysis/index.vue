<template>
  <div class="app-wrapper front">
    <el-tabs v-model="activeName" type="card" class="PRAnalysis">
      <el-tab-pane label="开源片段引用合规" name="openSourceCompliance">
      </el-tab-pane>
      <el-tab-pane
        v-if="checkShow('comm_version')"
        label="项目合规"
        name="projectCompliance"
      >
      </el-tab-pane>
    </el-tabs>
    <el-tabs
      v-if="activeName === 'projectCompliance'"
      v-model="secondActiveName"
      type=""
      class="projectComplianceTab"
    >
      <el-tab-pane v-if="false" label="文件级兼容性" name="file"> </el-tab-pane>
      <el-tab-pane
        v-if="checkShow('binary_comm')"
        label="二进制包级兼容性"
        name="binary"
      >
      </el-tab-pane>
      <el-tab-pane
        v-if="checkShow('binary_license')"
        label="二进制License合规性"
        name="binary_license"
      >
      </el-tab-pane>
    </el-tabs>

    <div class="repo-list">
      <span class="item-wrap" v-show="isShowItem('platform')">
        <span class="selectLabel">平台</span>
        <el-select
          v-model="choosePlatformValue"
          class="select"
          placeholder="请选择平台"
          clearable
          @change="changeSelectPlatform"
        >
          <el-option
            v-for="item in platformOptions"
            :key="item"
            :label="item"
            :value="item"
          />
        </el-select>
      </span>

      <span class="item-wrap" v-show="isShowItem('version')">
        <span class="selectLabel">版本</span>
        <el-select
          v-model="chooseVersionValue"
          class="select"
          placeholder="请选择版本"
          @change="changeSelectVersion"
        >
          <el-option
            v-for="item in versionOpts"
            :key="item"
            :label="item"
            :value="item"
          />
        </el-select>
      </span>

      <span class="item-wrap" v-show="isShowItem('packageName')">
        <span class="selectLabel">项目包名称</span>
        <el-input
          v-model="packageNameSearch"
          class="input"
          clearable
          placeholder="请输入项目包名称"
        ></el-input>
      </span>

      <span class="item-wrap" v-show="isShowItem('compatibility')">
        <span class="selectLabel">兼容性</span>
        <el-select
          v-model="chooseCompatibilityValue"
          class="select compatibility-select"
          placeholder="请选择兼容性"
          multiple
          clearable
          collapse-tags
          collapse-tags-tooltip
          :max-collapse-tags="1"
        >
          <el-option
            v-for="item in compatibilityOpts"
            :key="item"
            :label="item"
            :value="item"
          />
        </el-select>
      </span>

      <span class="item-wrap" v-show="isShowItem('deptCompatibility')">
        <span class="selectLabel">兼容性</span>
        <el-select
          v-model="chooseDeptCompatibilityValue"
          class="select compatibility-select"
          placeholder="请选择兼容性"
          multiple
          clearable
          collapse-tags
          collapse-tags-tooltip
          :max-collapse-tags="1"
        >
          <el-option
            v-for="item in compatibilityOpts"
            :key="item"
            :label="item"
            :value="item"
          />
        </el-select>
      </span>

      <span class="item-wrap" v-show="isShowItem('repo')">
        <span class="selectLabel">代码仓</span>
        <el-select
          v-model="chooseGitUrlValue"
          class="select"
          clearable
          placeholder="请选择代码仓"
          filterable
          @change="changeSelectGitUrl"
        >
          <el-option
            v-for="(item, index) in repoOptions"
            :key="index"
            :label="item.repoName"
            :value="item.repoName"
          />
        </el-select>
      </span>

      <span class="item-wrap" v-show="isShowItem('branch')">
        <span class="selectLabel">分支</span>
        <el-select
          v-model="chooseBranchObject"
          class="select"
          clearable
          placeholder="请选择分支"
          filterable
          value-key="id"
          @change="changeSelectBranch()"
        >
          <el-option
            v-for="item in branchOptions"
            :key="item.id"
            :label="item.branch"
            :value="item"
          />
        </el-select>
      </span>
    </div>
    <!-- 二进制包级兼容性 -->
    <binaryList
      v-if="activeName === 'projectCompliance' && secondActiveName === 'binary'"
      :choose-community-value="chooseCommunityValue"
      :chooseVersionValue="chooseVersionValue"
      :packageNameSearch="packageNameSearch"
      :chooseCompatibilityValue="chooseCompatibilityValue"
      :chooseDeptCompatibilityValue="chooseDeptCompatibilityValue"
      @updateShowDetail="updateShowDetail"
    ></binaryList>
    <!-- 二进制License合规性 -->
    <binaryLicenseList
      v-else-if="
        activeName === 'projectCompliance' &&
        secondActiveName === 'binary_license'
      "
      :choose-community-value="chooseCommunityValue"
      :chooseVersionValue="chooseVersionValue"
      :packageNameSearch="packageNameSearch"
    ></binaryLicenseList>
    <!-- 开源片段引用合规/项目合规风险数据详情 -->
    <giturlList
      v-else-if="chooseBranchObject?.id"
      :key="chooseBranchObject?.id"
      :active-name="activeName"
      :choose-git-object="chooseBranchObject"
      :choosePlatformValue="choosePlatformValue"
      :chooseConditionObject="chooseConditionObject"
      @returnBoard="returnBoard"
    />
    <!-- 开源片段引用合规/项目合规风险数据看板 -->
    <community-list
      v-else
      :choose-community-value="chooseCommunityValue"
      :choosePlatformValue="choosePlatformValue"
      :chooseGitUrlValue="chooseGitUrlValue"
      :active-name="activeName"
      @updateChooseUrlVal="updateChooseUrlVal"
    />
  </div>
</template>

<script>
import communityList from '@/views/sca/softInformation/communityList';
import giturlList from '@/views/sca/softInformation/gitUrlList.vue';
import binaryList from '@/views/sca/softInformation/binaryList.vue';
import binaryLicenseList from '@/views/sca/softInformation/binaryLicenseList.vue';
import softWareCompent from '@/api/scaApi/softWareCompent';
import util from '@/utils/UtilCompent.js';
import { getPlatformRepos, getPlatformRepoBranchs } from '@/utils/scaUtils.js';
import { useAppStore } from '@/stores/app';

const app = useAppStore();

export default {
  name: 'SoftWareCompent',
  computed: {
    repoOptions() {
      return getPlatformRepos(
        this.communityOpts,
        this.chooseCommunityValue,
        this.choosePlatformValue,
      );
    },
    branchOptions() {
      return getPlatformRepoBranchs(
        this.communityOpts,
        this.chooseCommunityValue,
        this.choosePlatformValue,
        this.chooseGitUrlValue,
      );
    },
    chooseCommunityValue() {
      return app.projectInfo.projectName;
      // return app.projectInfo.projectId;
    },
  },
  components: {
    communityList,
    giturlList,
    binaryList,
    binaryLicenseList,
  },
  data() {
    return {
      activeName: 'openSourceCompliance',
      secondActiveName: 'binary',
      packageNameSearch: '', // 项目包名称
      chooseCompatibilityValue: [], // 项目包兼容性
      chooseDeptCompatibilityValue: [], // 依赖包兼容性
      compatibilityOpts: ['Yes', 'No', 'Unrecognized'],
      binaryShowDetail: false, // 二进制包级兼容性是否显示详情
      activeParams: {}, // 有效的选择参数
      communityOpts: [],
      chooseGitUrlValue: '', // 选择的代码仓名
      chooseVersionValue: '', // 版本
      versionOpts: [],
      chooseBranchObject: null, // 选择的分支对象
      choosePlatformValue: '', // 选择的平台
      platformOptions: ['gitee', 'gitcode'],
      chooseConditionObject: {
        riskBeHandle: '',
      },
    };
  },
  watch: {
    activeName() {
      this.returnBoard();
      this.secondActiveName = 'binary';
      this.getCommunityTreeData();
    },
    secondActiveName() {
      this.binaryShowDetail = false;
    },
    chooseCommunityValue: {
      handler(newVal, oldVal) {
        if (newVal) {
          this.getCommunityTreeData();
        }
      },
      deep: true,
      immediate: true,
    },
  },
  created() {
    this.queryVersion();
  },
  methods: {
    checkShow: function (permission) {
      // return this.$store.state.user.allPermission.find(i => i === permission);
      return true;
    },
    returnBoard() {
      this.changeSelectCommunity();
      this.changeSelectBranch({ riskBeHandle: true });
    },
    getCommunityTreeData() {
      softWareCompent.getCommunityRepoBranch().then((res) => {
        this.communityOpts = res.data || [];
        this.changeSelectCommunity();
      });
    },
    // 选择社区
    changeSelectCommunity() {
      this.chooseGitUrlValue = '';
      this.chooseBranchObject = null;
    },
    // 选择平台
    changeSelectPlatform() {
      this.chooseGitUrlValue = '';
      this.chooseBranchObject = null;
    },
    // 选择代码仓
    changeSelectGitUrl() {
      this.chooseBranchObject = null;
    },
    // 选择分支
    changeSelectBranch(condition) {},
    updateChooseUrlVal(item) {
      this.choosePlatformValue = item.platform;
      this.chooseGitUrlValue = item.repoName;
      this.chooseBranchObject = item.branch;
      this.chooseConditionObject.riskBeHandle = item.condition.riskBeHandle;
      // this.changeSelectBranch(item.condition);
    },
    queryVersion() {
      softWareCompent.getBinaryVersion().then((res) => {
        this.versionOpts = res.data || [];
      });
    },
    changeSelectVersion(item) {
      this.chooseVersionValue = item;
    },
    updateShowDetail(flag) {
      this.binaryShowDetail = flag;
      if (!flag) {
        this.chooseDeptCompatibilityValue = [];
      }
    },
    isShowItem(item) {
      let isShow = false;
      let isOpenSource = this.activeName === 'openSourceCompliance';
      switch (item) {
        case 'repo':
          isShow = isOpenSource || this.secondActiveName === 'file';
          break;
        case 'version':
          isShow = !isOpenSource && this.secondActiveName !== 'file';
          break;
        case 'packageName':
          isShow =
            (!isOpenSource &&
              this.secondActiveName === 'binary' &&
              !this.binaryShowDetail) ||
            (!isOpenSource && this.secondActiveName === 'binary_license');
          break;
        case 'compatibility':
          isShow =
            !isOpenSource &&
            this.secondActiveName === 'binary' &&
            !this.binaryShowDetail;
          break;
        case 'deptCompatibility':
          isShow =
            !isOpenSource &&
            this.secondActiveName === 'binary' &&
            this.binaryShowDetail;
          break;
        case 'platform':
          isShow = isOpenSource || this.secondActiveName === 'file';
          break;
        case 'branch':
          isShow = isOpenSource || this.secondActiveName === 'file';
          break;
        default:
          isShow = false;
      }

      return isShow;
    },
  },
};
</script>

<style lang="less" scoped>
.app-wrapper {
  background: #fff;
  border-radius: 4px;
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  overflow: auto;
}

.repo-list {
  padding: 0px 20px 12px 20px;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  align-items: center;

  .item-wrap {
    display: flex;
    align-items: center;
  }

  .selectLabel {
    color: #666;
    padding-right: 20px;
    font-size: 14px;
  }
  .select {
    margin-right: 20px;
    width: 200px;
  }

  .input {
    margin-right: 20px;
    width: 200px;
  }
}
</style>

<style lang="less">
@media screen and (max-width: 1360px) {
  .select-head {
    .el-select {
      width: 85% !important;
    }
  }
}

.el-tabs.PRAnalysis {
  --el-tabs-header-height: initial;

  .el-tabs__header {
    margin-bottom: 20px;
  }
  .el-tabs__item {
    height: 50px;
    line-height: 48px;
    padding: 0 25px;
    font-size: 14px;
    font-weight: bold;
    color: #191919;
    border-color: #eef0f1;
    border-top: 3px solid #fff;
    min-width: 150px;
    text-align: center;
    &.is-active {
      border-top: 3px solid #5e7ce0;
      color: #5e7ce0;
    }
  }
  .el-tabs.PRAnalysisDetail {
    .el-tabs__item {
      border-top: none;
    }
  }
}

.projectComplianceTab {
  .el-tabs__nav-wrap {
    .el-tabs__nav-scroll {
      padding: 0 20px;
    }
    &::after {
      height: 1px;
    }
  }
}
</style>
