<template>
  <div class="openSource-container front">
    <div class="repo-list">
      <span class="selectLabel">平台</span>
      <el-select
        v-model="choosePlatformValue"
        class="select"
        placeholder="请选择平台"
        clearable
        @change="changeSelectPlatform"
        @clear="changeSelectCommunity"
      >
        <el-option
          v-for="item in platformOptions"
          :key="item"
          :label="item"
          :value="item"
        />
      </el-select>

      <span class="selectLabel">代码仓</span>
      <el-select
        v-model="chooseGitUrlValue"
        class="select"
        clearable
        placeholder="请选择代码仓"
        filterable
        @change="changeSelectGitUrl"
        @clear="changeSelectPlatform"
      >
        <el-option
          v-for="item in gitUrlOpts"
          :key="item.id"
          :label="item.repository"
          :value="item.id"
        />
      </el-select>
    </div>
    <div v-if="current === 'list'" class="sca-list-table">
      <div class="title">
        <scaTitleIcon />
        <div class="titleTxt">开源片段引用合规看板</div>
        <div class="counts">
          <div class="item">
            <img src="@/assets/scan/riskCount.png" alt="" />
            <span class="item-label"> PR总数：</span>
            <span>{{ totalPrNum }}</span>
          </div>
          <div class="item">
            <img src="@/assets/scan/unResolved.png" alt="" />
            <span class="item-label">PR通过总数：</span>
            <span>{{ totalPrPassNum }}</span>
          </div>
          <div class="item">
            <img src="@/assets/scan/unResolved.png" alt="" />
            <span class="item-label">PR未通过总数：</span>
            <span>{{ totalPrNoPassNum }}</span>
          </div>
        </div>
      </div>
      <PRtableComponent
        v-loading="loading"
        :columns="columns"
        :data-list="dataList"
        :pagination="{
          currentPage,
          pageSize,
          total,
        }"
        @pageChange="pageChange"
        @getDetail="getDetail"
        @goPath="goPath"
      />
    </div>
    <div v-if="current === 'detail'" class="list">
      <open-source-detail
        :choose-git-object="chooseGitObject"
        :choosePlatformValue="choosePlatformValue"
        :choose-prop="checkedProp"
        @returnBoard="returnBoard"
      />
    </div>
  </div>
</template>

<script>
import PRtableComponent from '../PRtableComponent.vue';
import openSourceDetail from './openSourceDetail.vue';
import ScaTitleIcon from '@/views/sca/component/TitleIcon';
import softWareCompent from '@/api/scaApi/softWareCompent';
import util from '@/utils/UtilCompent';
import { openSourceColumns } from '@/views/sca/analysisTable.config.js';
import { goToNotice } from '@/utils/until.js';
import { filterRepositories } from '@/utils/index.js';
import { useAppStore } from '@/stores/app';

const app = useAppStore();

export default {
  name: 'PRopenSourceCompliance',
  components: {
    PRtableComponent,
    openSourceDetail,
    ScaTitleIcon,
  },
  data() {
    return {
      chooseGitUrlValue: '',
      communityOpts: [],
      gitUrlOpts: [],
      columns: openSourceColumns,
      dataList: [],
      currentPage: 1,
      pageSize: 10,
      total: 0,
      totalPrNum: 0,
      totalPrNoPassNum: 0,
      totalPrPassNum: 0,
      current: 'list',
      chooseGitObject: {},
      checkedProp: '',
      loading: false,
      choosePlatformValue: '', // 选择平台
      platformOptions: ['gitee', 'gitcode'],
    };
  },
  computed: {
    chooseCommunityValue() {
      return app.projectInfo.projectName;
    },
  },
  watch: {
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
  created() {},
  mounted() {},
  methods: {
    getCommunityTreeData() {
      const params = {
        repositoryType: 'person',
      };
      softWareCompent.getCommunityTreeData({ params }).then((res) => {
        this.communityOpts = res.data || [];
        this.changeSelectCommunity();
      });
    },
    /**
     * 下拉社区信息的改动触发事件
     */
    changeSelectCommunity(type) {
      this.chooseGitUrlValue = '';
      this.chooseGitObject = {};
      this.gitUrlOpts = filterRepositories(
        this.communityOpts,
        this.chooseCommunityValue,
        this.choosePlatformValue,
      );

      this.current = 'list';
      this.checkedProp = {};
      this.getTableData();
    },
    changeSelectPlatform() {
      this.chooseGitUrlValue = '';
      this.chooseGitObject = {};
      this.gitUrlOpts = filterRepositories(
        this.communityOpts,
        this.chooseCommunityValue,
        this.choosePlatformValue,
      );
      this.getTableData();
    },

    /**
     * 选择代码仓
     */
    changeSelectGitUrl() {
      this.getChooseRepository(
        this.chooseCommunityValue,
        this.chooseGitUrlValue,
      );
    },

    /**
     * 获取对应代码仓的数据
     */
    getChooseRepository(commitId, gitUrl) {
      // 匹配数据
      const checked = this.communityOpts.find(
        (item) => item.nameCommunity === commitId,
      );
      if (!util.isEmptyValue(checked)) {
        if (gitUrl && !util.isEmptyValue(checked.repositories)) {
          const checkedUrl = checked.repositories.find(
            (it) => it.id === gitUrl,
          );
          if (!util.isEmptyValue(checkedUrl)) {
            this.chooseGitObject = checkedUrl;
          }
          this.getDetail({ prop: '', data: checkedUrl });
        } else {
          this.changeSelectCommunity();
        }
      } else {
        this.changeSelectCommunity();
      }
    },
    // 获取开源片段引用合规看板数据
    getTableData() {
      this.loading = true;
      const params = {
        community: this.chooseCommunityValue,
        pageNo: this.currentPage,
        pageSize: this.pageSize,
        platform: this.choosePlatformValue,
      };
      softWareCompent.getOpenSourceComplianceData({ params }).then((res) => {
        if (res.code === 200) {
          const { totalPrNum, totalPrNoPassNum, totalPrPassNum } = res.data;
          const { list, total } =
            res.data && res.data.list ? res.data.list : { list: [], total: 0 };
          this.dataList = list || [];
          this.total = total || 0;
          this.totalPrNum = totalPrNum || 0;
          this.totalPrNoPassNum = totalPrNoPassNum || 0;
          this.totalPrPassNum = totalPrPassNum || 0;
        } else {
          this.$message.error(res.message);
        }
        this.loading = false;
      });
    },

    pageChange({ page, limit }) {
      this.currentPage = page;
      this.pageSize = limit;
      this.getTableData();
    },

    goPath({ prop, data }) {
      const url = data.gitURL;
      if (url) {
        goToNotice(url);
      }
    },

    getDetail({ prop, data }) {
      this.choosePlatformValue = data.platform || '';
      this.changeSelectPlatform();
      this.chooseGitObject = { ...data };
      const repo = this.gitUrlOpts.find((repo) => repo.repoId === data.repoId);
      this.chooseGitUrlValue = repo ? repo.id : '';
      this.checkedProp =
        prop === 'prPassNum' ? 'success' : prop === 'prNoPassNum' ? 'fail' : '';
      this.current = 'detail';
    },

    returnBoard() {
      this.current = 'list';
      this.chooseGitObject = {};
      this.checkedProp = '';
      this.chooseGitUrlValue = '';
      this.getTableData();
    },
  },
};
</script>

<style lang="less" scoped>
.openSource-container {
  background: #fff;
  border-radius: 4px;
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  overflow: auto;
  .sca-list-table {
    padding: 20px;
    .title {
      margin-bottom: 15px;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .titleTxt {
        flex: 1;
        font-size: 16px;
        font-weight: 700;
        display: flex;
        align-items: end;

        .link-text {
          font-size: 14px;
          font-family: PingFang SC;
          font-weight: 500;
          color: #bbbfc8;
          padding-left: 30px;
        }
      }

      .counts {
        display: flex;
        align-items: center;

        .item {
          font-size: 14px;
          margin-right: 50px;
          display: flex;
          align-items: center;

          img {
            padding-right: 6px;
          }

          .item-label {
            color: #bbbfc8;
          }
          &:last-child {
            margin-right: 0;
          }
        }
      }
    }
  }
}
.repo-list {
  padding: 0 20px 12px 20px;
  border-bottom: 1px solid #e6e6e6;
  .selectLabel {
    color: #666;
    padding-right: 20px;
    font-size: 14px;
  }
  .select {
    margin-right: 40px;
    width: 200px;
  }
}
</style>
