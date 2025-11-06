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
  name: 'SoftWareCompent',
  mixins: [mixinReqs],
  data() {
    return {
      loading: false,
      activeParams: {}, // 有效的选择参数
      community: '', // 选择社区值
      communityOpts: [],
      chooseGitObject: {}, // 选择的代码仓的数据
      // repository: '', // 选择代码仓值id
      repoOpts: [],
    };
  },
  computed: {
    ...mapGetters(['isThirdPart', 'versionName']),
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
  },
  watch: {},
  created() {
    this.init();
  },
  methods: {
    ...mapActions(['setRepoInfo']),
    init() {
      this.loading = true;
      if (this.isThirdPart) {
        this.queryBranchInfors();
      } else {
        this.queryPRCommitData();
      }
    },

    // 由于嵌套社区名称链接获取不可更改
    queryBranchInfors() {
      const params = {
        community: this.versionName,
        type: 'person',
      };
      softWareCompent.queryBranchInforByCommity(params).then((res) => {
        this.loading = false;
        this.$store.dispatch('user/setRepoInfo', {
          communityOpts: res.data || [],
        });
        this.reslutCommunityConts();
      });
    },
    reslutCommunityConts() {
      // 社区有数据则需要默认显示第一条数据
      if (util.isEmptyValue(this.communityOpts)) {
        this.defaultInitChoose();
        return;
      }

      // 判断是否链接上有有效的参数数据
      const req = this.parseReq();
      if (util.isEmptyValue(req) || this.isThirdPart) {
        this.defaultInitChoose();
        return;
      }

      // 匹配数据
      const checked = this.communityOpts.find(
        (item) => item.community === req.choosePRCommitId,
      );
      if (util.isEmptyValue(checked)) {
        this.defaultInitChoose();
        return;
      }

      this.req.choosePRCommitId = checked.community;
      this.req.choosePRGitUrl = '';
      this.$store.dispatch('user/setRepoInfo', {
        community: checked.community,
        repoOpts: checked.repositories,
      });

      // 链接上有对应的参数直接显示没有则需要选择代码仓的第一个代码仓
      const checkedUrl = req.choosePRGitUrl
        ? checked.repositories.find((it) => it.id === req.choosePRGitUrl)
        : checked.repositories[0];

      if (!util.isEmptyValue(checkedUrl)) {
        this.req.choosePRGitUrl = checkedUrl.id;
        this.$store.dispatch('user/setRepoInfo', {
          repository: checkedUrl.id,
          chooseGitObject: checkedUrl,
        });

        this.changeSelectGitUrl(true);
      }

      // 判断初始化匹配数据的显示层级
      if (!this.req.choosePRGitUrl) {
        this.changeSelectCommunity();
      }
    },

    queryPRCommitData() {
      const params = {
        repositoryType: 'person',
      };
      softWareCompent.getCommunityTreeData(params).then((res) => {
        this.loading = false;
        this.$store.dispatch('user/setRepoInfo', {
          communityOpts: res.data || [],
        });
        this.reslutCommunityConts();
      });
    },

    /**
     * 默认初始化开源社区工程的选择
     */
    defaultInitChoose() {
      const community = this.versionName || '';
      this.$store.dispatch('user/setRepoInfo', { community });
      if (!util.isEmptyValue(this.communityOpts)) {
        this.changeSelectCommunity();
      }
    },

    /**
     * 下拉社区信息的改动触发事件
     */
    changeSelectCommunity() {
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
      this.req.choosePRCommitId = this.community;
      if (!util.isEmptyValue(this.repoOpts)) {
        this.req.choosePRGitUrl = this.repoOpts[0].id;
        this.$store.dispatch('user/setRepoInfo', {
          repository: this.repoOpts[0].id,
          chooseGitObject: this.repoOpts[0],
        });
      }
      this.updateReq('choosePRCommitId', 'choosePRGitUrl');
      this.changeSelectGitUrl();
    },

    /**
     * 选择代码仓
     */
    changeSelectGitUrl(status, changeCondit, condition) {
      // 查看风险看板是否存在筛选条件
      if (!status && this.req.choosePRGitUrl !== this.repository) {
        this.req.choosePRGitUrl = this.repository;
        const checkObj = this.repoOpts.find((it) => {
          return it.id === this.repository;
        });

        this.$store.dispatch('user/setRepoInfo', { chooseGitObject: checkObj });

        // 更新链家上的选择信息
        this.updateReq('choosePRGitUrl');

        // 查看是否更改筛选项的值
        if (changeCondit) {
          this.req.PersonalTableList = condition || {};
          this.updateReq('PersonalTableList');
        }
        this.getChooseRepository(
          this.req.choosePRCommitId,
          this.choosePRGitUrlValue,
        );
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
            this.chooseGitObject = checkedUrl;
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
      this.choosePRGitUrlValue = item.id;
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
