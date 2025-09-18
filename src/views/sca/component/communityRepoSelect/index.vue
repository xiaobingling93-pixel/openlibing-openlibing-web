<template>
  <div class="m-container">
    <span class="selectLabel">平台</span>
    <el-select
      v-model="choosePlatformValue"
      class="select"
      placeholder="请选择平台"
      :clearable="!config.repoNotClear"
      @change="changeSelectPlatform"
    >
      <el-option v-for="item in platformOptions" :key="item" :label="item" :value="item" />
    </el-select>
    <span class="selectLabel">代码仓</span>
    <el-select
      v-model="selectedRepo"
      class="select"
      :clearable="!config.repoNotClear"
      filterable
      placeholder="请选择代码仓"
      @change="changeSelectRepo"
    >
      <el-option
        v-for="item in repoOptions"
        :key="item.id"
        :label="item.repository"
        :value="item.repository"
      />
    </el-select>
    <span class="selectLabel" v-if="!config.hideDate">日期</span>
    <el-date-picker
      v-if="!config.hideDate"
      v-model="dateRangeValue"
      type="monthrange"
      value-format="YYYY-MM-DD"
      range-separator="至"
      start-placeholder="开始日期"
      end-placeholder="结束日期"
      :shortcuts="shortcuts"
      @change="handleTimeChange"
    >
    </el-date-picker>
  </div>
</template>

<script>
import softWareCompent from '@/api/scaApi/softWareCompent';
import util from '@/utils/UtilCompent';
import { parseTime, filterRepositories } from '@/utils/index.js';
import { useAppStore } from '@/stores/app';
const app = useAppStore();

export default {
  name: 'CommunityRepoSelect',
  data() {
    return {
      communityOptions: [],
      choosePlatformValue: '', // 选择的平台
      platformOptions: ['gitee', 'gitcode'],
      selectedRepo: '', // 选择的代码仓
      repoOptions: [],
      chooseGitObject: {}, // 选择的代码仓的数据
      dateRangeValue: [],
      shortcuts: [
        {
          text: '最近一个月',
          value() {
            const end = new Date();
            const start = new Date();
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
            return [start, end];
          },
        },
        {
          text: '最近三个月',
          value() {
            const end = new Date();
            const start = new Date();
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
            return [start, end];
          },
        },
        {
          text: '最近六个月',
          value() {
            const end = new Date();
            const start = new Date();
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 180);
            return [start, end];
          },
        },
        {
          text: '最近一年',
          value() {
            const end = new Date();
            const start = new Date();
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 365);
            return [start, end];
          },
        },
      ],
    };
  },
  props: {
    config: {
      default: {},
    },
  },
  watch: {
    currentCommunit: {
      handler(newVal, oldVal) {
        if (newVal) {
          this.getCommunityTreeData();
        }
      },
      deep: true,
      immediate: true,
    },
  },
  computed: {
    currentCommunit() {
      return app.projectInfo.projectName;
      // return app.projectInfo.projectId;
    },
  },
  methods: {
    getCommunityTreeData() {
      softWareCompent.getCommunityTreeData(this.config.communityParams).then(res => {
        this.communityOptions = res.data || [];
        this.init();
      });
    },
    init() {
      const checked =
        this.communityOptions.find(item => item.nameCommunity === this.currentCommunit) || {};
      this.repoOptions = checked.repositories || [];
      this.changeSelectCommunity();
    },
    changeSelectCommunity() {
      this.selectedRepo = '';
      this.chooseGitObject = {};
      this.repoOptions = filterRepositories(
        this.communityOptions,
        this.currentCommunit,
        this.choosePlatformValue,
      );
      if (this.config.repoNotClear && this.repoOptions[0]) {
        this.selectedRepo = this.repoOptions[0].repository;
        this.changeSelectRepo();
      }
      this.$emit('updateSelectData', {
        selectedCommunity: this.currentCommunit,
        selectedRepo: this.selectedRepo,
        chooseGitObject: this.chooseGitObject,
        dateRangeValue: this.dateRangeValue,
        platform: this.choosePlatformValue,
      });
    },
    changeSelectPlatform() {
      this.selectedRepo = '';
      this.chooseGitObject = {};
      this.repoOptions = filterRepositories(
        this.communityOptions,
        this.currentCommunit,
        this.choosePlatformValue,
      );
      if (this.config.repoNotClear && this.repoOptions[0]) {
        this.selectedRepo = this.repoOptions[0].repository;
        this.changeSelectRepo();
      }
      this.$emit('updateSelectData', {
        selectedCommunity: this.currentCommunit,
        selectedRepo: this.selectedRepo,
        chooseGitObject: this.chooseGitObject,
        dateRangeValue: this.dateRangeValue,
        platform: this.choosePlatformValue,
      });
    },
    changeSelectRepo() {
      this.chooseGitObject = {};
      const checkedUrl = this.repoOptions.find(it => it.repository === this.selectedRepo);
      this.chooseGitObject = checkedUrl || {};
      this.$emit('updateSelectData', {
        selectedCommunity: this.currentCommunit,
        selectedRepo: this.selectedRepo,
        chooseGitObject: this.chooseGitObject,
        dateRangeValue: this.dateRangeValue,
        platform: this.choosePlatformValue,
      });
    },
    handleTimeChange() {
      this.$emit('updateSelectData', {
        selectedCommunity: this.currentCommunit,
        selectedRepo: this.selectedRepo,
        chooseGitObject: this.chooseGitObject,
        dateRangeValue: this.dateRangeValue,
        platform: this.choosePlatformValue,
      });
    },
  },
  created() {
    if (this.config.repoNotClear) {
      this.choosePlatformValue = 'gitee';
    }
    let end = new Date();
    let start = new Date();
    this.dateRangeValue = [
      parseTime(start.setTime(start.getTime() - 3600 * 1000 * 24 * 180), '{y}-{m}-{d}'),
      parseTime(end, '{y}-{m}-{d}'),
    ];
  },
};
</script>

<style lang="less" scoped>
.m-container {
  padding: 20px;
  border-bottom: 1px solid #e6e6e6;

  .selectLabel {
    color: #666;
    margin-right: 20px;
    font-size: 14px;
  }

  .select {
    margin-right: 40px;
  }

  .el-select {
    width: 240px;
  }
}
</style>
