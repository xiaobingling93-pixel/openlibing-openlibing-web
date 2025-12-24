<template>
  <div class="openSource-container front">
    <div
      class="query-list"
      :class="{ isDetail: isDetail }"
    >
      <el-breadcrumb v-if="isDetail" separator="/">
        <el-breadcrumb-item>
          <div class="breadcrumb-item" @click="returnDetail">
            开源片段引用合规
          </div>
        </el-breadcrumb-item>
        <el-breadcrumb-item>
          开源片段引用合规详情
        </el-breadcrumb-item>
      </el-breadcrumb>
      <div class="repo-list">
        <!-- <span class="selectLabel">平台</span> -->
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

        <!-- <span class="selectLabel">代码仓</span> -->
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
    </div>
    <div v-if="!isDetail" class="sca-list-table">
      <div class="title">
        <div class="titleTxt">开源片段引用合规看板</div>
        <div class="counts">
          <div class="item">
            <span class="item-label"> PR总数：</span>
            <span class="item-count">{{ totalPrNum }}</span>
          </div>
          <div class="item">
            <span class="item-label">PR通过总数：</span>
            <span class="item-count">{{ totalPrPassNum }}</span>
          </div>
          <div class="item">
            <span class="item-label">PR未通过总数：</span>
            <span class="item-count">{{ totalPrNoPassNum }}</span>
          </div>
        </div>
      </div>
      <PRtableComponent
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
    <div v-if="isDetail" class="list">
      <open-source-detail
        :choose-git-object="chooseGitObject"
        :choosePlatformValue="choosePlatformValue"
        :choose-prop="checkedProp"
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
  props: {
    isDetail: {
      type: Boolean,
      default: false
    }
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

      this.$emit('toogleDetail', false)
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
      this.$emit('toogleDetail', true)
    },

    returnDetail() {
      this.$emit('toogleDetail', false)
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
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  overflow: auto;
  .sca-list-table {
    min-height: calc(100vh - 315px);
    padding: 10px 20px 20px 20px;
    border-radius: 4px;
    background-color: #ffffff;
    .title {
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .titleTxt {
        flex: 1;
        font-size: 20px;
        font-weight: bold;
        display: flex;
        align-items: center;
        color: #020817;
      }

      .counts {
        display: flex;
        align-items: center;

        .item {
          font-size: 14px;
          margin-right: 20px;
          display: flex;
          align-items: center;
          color: #252b3a;
          .item-count{
            font-weight: bold;
          }
        }
      }
    }
  }
}
.query-list{
  display: flex;
  justify-content: space-between;
  padding: 20px 20px 12px 20px;
  background-color: #ffffff;
  align-items: center;
  &.isDetail{
    background-color: transparent;
    padding-top: 0;
    .breadcrumb-item{
      cursor: pointer;
      color: #575d6c;
      &:hover{
        color: #409eff;
      }
    }
  }
  .repo-list {
    display: flex;
    align-items: center;
    .selectLabel {
      color: #666;
      padding-right: 20px;
      font-size: 14px;
    }
    .select {
      margin-right: 12px;
      width: 200px;
    }
  }
}
</style>
