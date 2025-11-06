<template>
  <div class="repo-select">
    <span class="label">社区</span>
    <el-select
      v-model="communityData"
      class="select"
      clear="select"
      placeholder="请选择社区"
      :disabled="isThirdPart"
      @change="changeSelectCommunity()"
    >
      <el-option
        v-for="item in communityOpts"
        :key="item.community"
        :label="item.nameCommunity"
        :value="item.community"
      />
    </el-select>
    <span class="label">代码仓</span>
    <el-select
      v-model="repositoryData"
      class="select"
      clear="select"
      clearable
      placeholder="请选择代码仓"
      filterable
      @change="changeSelectGitUrl(false, true, { riskBeHandle: true })"
      @clear="changeSelectCommunity"
    >
      <el-option
        v-for="item in repoOpts"
        :key="item.id"
        :label="item.repository"
        :value="item.id"
      />
    </el-select>
  </div>
</template>

<script>
import softWareCompent from '@/sca/src/api/softWareCompent';
import util from '@/sca/src/utils/UtilCompent';
import mixinReqs from '@/sca/src/minixs/mixinReqs';
import { mapGetters, mapActions } from 'pinia';
export default {
  name: 'RepoSelect',
  mixins: [mixinReqs],
  computed: {
    ...mapGetters([
      'isThirdPart',
      'versionName',
      'communityOpts',
      'community',
      'repoOpts',
      'repository',
    ]),
    communityData: {
      get() {
        return this.community;
      },
      set(value) {
        this.$store.dispatch('user/setRepoInfo', {
          community: value,
        });
      },
    },
    repositoryData: {
      get() {
        return this.repository;
      },
      set(value) {
        this.$store.dispatch('user/setRepoInfo', {
          repository: value,
        });
      },
    },
  },
  methods: {
    ...mapActions(['setRepoInfo']),
    init() {
      if (this.isThirdPart) {
        this.queryBranchInfors();
      } else {
        this.getCommunityTreeData();
      }
    },

    // 由于嵌套社区名称链接获取不可更改
    queryBranchInfors() {
      let community = '';
      if (this.versionName) {
        community = this.versionName;
      } else {
        community = this.$route.query.community;
        this.$store.dispatch('user/setversionName', community);
      }
      const params = {
        community: community,
        type: 'version',
      };
      softWareCompent.queryBranchInforByCommity(params).then((res) => {
        this.$store.dispatch('user/setRepoInfo', {
          communityOpts: res.data || [],
        });
        this.reslutCommunityConts();
      });
    },
    getCommunityTreeData() {
      softWareCompent.getCommunityTreeData().then((res) => {
        this.$store.dispatch('user/setRepoInfo', {
          communityOpts: res.data || [],
        });
        this.reslutCommunityConts();
      });
    },

    // 解决返回值显示社区代码仓信息
    reslutCommunityConts() {
      if (util.isEmptyValue(this.communityOpts)) {
        this.defaultInitChoose();
        return;
      }

      const req = this.parseReq();

      if (util.isEmptyValue(req) || this.isThirdPart) {
        this.defaultInitChoose();
        return;
      }

      const checked = this.communityOpts.find(
        (item) => item.community === req.chooseCommitId,
      );

      if (util.isEmptyValue(checked)) {
        this.defaultInitChoose();
        return;
      }

      this.req.chooseCommitId = checked.community;
      this.req.chooseGitUrl = '';

      this.$store.dispatch('user/setRepoInfo', {
        community: checked.community,
        repoOpts: checked.repositories,
      });

      if (req.chooseGitUrl && !util.isEmptyValue(checked.repositories)) {
        const checkedUrl = checked.repositories.find(
          (it) => it.id === req.chooseGitUrl,
        );
        if (!util.isEmptyValue(checkedUrl)) {
          this.req.chooseGitUrl = checkedUrl.id;

          this.$store.dispatch('user/setRepoInfo', {
            repository: checkedUrl.id,
            chooseGitObject: checkedUrl,
          });

          this.changeSelectGitUrl(true);
        }
      }

      if (!this.req.chooseGitUrl) {
        this.changeSelectCommunity();
      }
    },

    /**
     * 默认初始化开源社区工程的选择
     */
    defaultInitChoose() {
      const chooseName = this.versionName || '';

      this.$store.dispatch('user/setRepoInfo', { community: chooseName });
      this.req.chooseCommitId = chooseName;
      this.req.chooseGitUrl = '';
      this.req.pathName = '';
      this.updateReq('chooseCommitId', 'chooseGitUrl', 'pathName');
      if (!util.isEmptyValue(this.communityOpts)) {
        this.changeSelectCommunity();
      }
    },

    /**
     * 下拉社区信息的改动触发事件
     */
    changeSelectCommunity(type) {
      this.$store.dispatch('user/setRepoInfo', {
        repository: '',
        chooseGitObject: {},
      });
      this.communityOpts.forEach((item) => {
        if (item.community === this.community) {
          this.$store.dispatch('user/setRepoInfo', {
            repoOpts: item.repositories,
          });
        }
      });

      // 查看是否默认填充
      if (!type && this.req.chooseCommitId !== this.community) {
        this.req.chooseCommitId = this.community;
        this.req.chooseGitUrl = '';
        this.req.pathName = '';
        this.updateReq('chooseCommitId', 'chooseGitUrl', 'pathName');
      }
    },

    /**
     * 选择代码仓
     */
    changeSelectGitUrl(status, changeCondit, condition) {
      // 查看风险看板是否存在筛选条件
      if (!status && this.req.chooseGitUrl !== this.repository) {
        this.req.chooseGitUrl = this.repository;
        this.req.pathName = '';

        // 更新链家上的选择信息
        this.updateReq('chooseGitUrl', 'pathName');

        // 查看是否更改筛选项的值
        if (changeCondit) {
          this.req.dataBoradTableList = condition || {};
          this.updateReq('dataBoradTableList');
        }
        this.getChooseRepository(this.req.chooseCommitId, this.repository);
      }
    },

    /**
     * 获取对应代码仓的数据
     */
    getChooseRepository(commitId, gitUrl) {
      // 匹配数据
      const checked = this.communityOpts.find(
        (item) => item.community === commitId,
      );
      if (!util.isEmptyValue(checked)) {
        if (gitUrl && !util.isEmptyValue(checked.repositories)) {
          const checkedUrl = checked.repositories.find(
            (it) => it.id === gitUrl,
          );
          if (!util.isEmptyValue(checkedUrl)) {
            this.$store.dispatch('user/setRepoInfo', {
              chooseGitObject: checkedUrl,
            });
          }
        }
      } else {
        this.defaultInitChoose();
      }
    },
    updateChooseUrlVal(item) {
      this.$store.dispatch('user/setRepoInfo', { repository: item.id });
      this.changeSelectGitUrl(false, true, item.condition);
    },
  },
};
</script>

<style lang="scss" scoped>
.repo-select {
  padding-bottom: 20px;
  margin-bottom: 10px;
  border-bottom: 1px solid #e6e6e6;
  .label {
    color: #666;
    padding-right: 20px;
    font-size: 14px;
  }
  .select {
    margin-right: 40px;
  }
}
</style>
>
