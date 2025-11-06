<template>
  <div class="m-container">
    <span class="selectLabel">社区</span>
    <el-select
      v-model="selectedCommunity"
      class="select"
      placeholder="请选择社区"
      @change="changeSelectCommunity"
    >
      <el-option
        v-for="item in communityOptions"
        :key="item.community"
        :label="item.nameCommunity"
        :value="item.community"
      />
    </el-select>
    <span class="selectLabel">代码仓</span>
    <el-select
      v-model="selectedRepo"
      class="select"
      :clearable="config.repoNotClear ? false : true"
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
      value-format="yyyy-MM-dd"
      range-separator="至"
      start-placeholder="开始日期"
      end-placeholder="结束日期"
      :picker-options="pickerOptions"
      @change="handleTimeChange"
    >
    </el-date-picker>
  </div>
</template>

<script>
import { mapGetters } from 'pinia';
import softWareCompent from '@/sca/src/api/softWareCompent';
import util from '@/sca/src/utils/UtilCompent';
import { parseTime } from '@/sca/src/utils/index.js';

export default {
  name: 'CommunityRepoSelect',
  data() {
    return {
      selectedCommunity: '', // 选择的社区名
      communityOptions: [],
      selectedRepo: '', // 选择的代码仓
      repoOptions: [],
      chooseGitObject: {}, // 选择的代码仓的数据
      currentCommunit: '', // 第三方传入的社区名
      dateRangeValue: [],
      pickerOptions: {
        shortcuts: [
          {
            text: '最近一个月',
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
              picker.$emit('pick', [start, end]);
            },
          },
          {
            text: '最近三个月',
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
              picker.$emit('pick', [start, end]);
            },
          },
          {
            text: '最近六个月',
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 180);
              picker.$emit('pick', [start, end]);
            },
          },
          {
            text: '最近一年',
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 365);
              picker.$emit('pick', [start, end]);
            },
          },
        ],
      },
    };
  },
  props: {
    config: {
      default: {},
    },
  },
  computed: {
    ...mapGetters(['isThirdPart', 'versionName']),
  },
  methods: {
    init() {
      if (this.isThirdPart) {
        this.queryBranchInfors();
      } else {
        this.getCommunityTreeData();
      }

      let end = new Date();
      let start = new Date();
      this.dateRangeValue = [
        parseTime(
          start.setTime(start.getTime() - 3600 * 1000 * 24 * 180),
          '{y}-{m}-{d}',
        ),
        parseTime(end, '{y}-{m}-{d}'),
      ];
    },
    // 获取第三方传入的社区名
    queryBranchInfors() {
      let community = '';
      if (this.versionName) {
        community = this.versionName;
      } else {
        community = this.$route.query.community;
        this.$store.dispatch('user/setversionName', community);
      }
      this.currentCommunit = community;
      this.getCommunityTreeData();
    },
    getCommunityTreeData() {
      softWareCompent
        .getCommunityTreeData(this.config.communityParams)
        .then((res) => {
          this.communityOptions = res.data || [];
          this.reslutCommunityConts();
        });
    },
    // 初始化社区名
    reslutCommunityConts() {
      // 若社区选项为空
      if (util.isEmptyValue(this.communityOptions)) {
        this.defaultInitChoose();
        return;
      }

      const checked =
        this.communityOptions.find(
          (item) =>
            item.community.toLowerCase() === this.currentCommunit.toLowerCase(),
        ) || {};

      // 若第三方未传入社区名或未匹配到社区名
      if (util.isEmptyValue(checked)) {
        this.defaultInitChoose();
        return;
      }

      this.selectedCommunity = checked.community;
      this.repoOptions = checked.repositories;
      this.changeSelectCommunity();
    },
    defaultInitChoose() {
      const chooseName = this.versionName || '';
      this.selectedCommunity = chooseName;
      if (!util.isEmptyValue(this.communityOptions)) {
        this.changeSelectCommunity();
      }
    },
    /**
     * 下拉社区信息的改动触发事件
     */
    changeSelectCommunity() {
      this.selectedRepo = '';
      this.chooseGitObject = {};
      this.communityOptions.forEach((item) => {
        if (item.community === this.selectedCommunity) {
          this.repoOptions = item.repositories;
          if (this.config.repoNotClear) {
            this.selectedRepo = this.repoOptions[0].repository;
            this.changeSelectRepo();
          }
        }
      });
      this.$emit('updateSelectData', {
        selectedCommunity: this.selectedCommunity,
        selectedRepo: this.selectedRepo,
        chooseGitObject: this.chooseGitObject,
        dateRangeValue: this.dateRangeValue,
      });
    },
    /**
     * 选择代码仓
     */
    changeSelectRepo() {
      this.chooseGitObject = {};
      this.getChooseRepository();
    },
    /**
     * 获取对应代码仓的数据
     */
    getChooseRepository() {
      const checkedUrl = this.repoOptions.find(
        (it) => it.repository === this.selectedRepo,
      );
      if (!util.isEmptyValue(checkedUrl)) {
        this.chooseGitObject = checkedUrl;
      }
      this.$emit('updateSelectData', {
        selectedCommunity: this.selectedCommunity,
        selectedRepo: this.selectedRepo,
        chooseGitObject: this.chooseGitObject,
        dateRangeValue: this.dateRangeValue,
      });
    },
    handleTimeChange() {
      this.$emit('updateSelectData', {
        selectedCommunity: this.selectedCommunity,
        selectedRepo: this.selectedRepo,
        chooseGitObject: this.chooseGitObject,
        dateRangeValue: this.dateRangeValue,
      });
    },
  },
  created() {
    this.init();
  },
};
</script>

<style lang="scss" scoped>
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
}
</style>
