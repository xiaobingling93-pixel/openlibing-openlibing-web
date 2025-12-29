<script>
import { useAppStore } from '@/stores/app.ts';
import { useCodecheckStore } from '@/stores/codecheck.ts';
import { goToNotice } from '@/utils/until.js';
import { Back } from '@element-plus/icons-vue';

import { getUnresolvedNum } from './staticCheck.js';

const ROUTE_TAB_MAP = new Map([
  ['entryCheckDash', 'summary'],
  ['entryCheckDashCode', 'detail'],
  ['entryCheckDashSens', 'sensitive'],
  ['versionCheckDash', 'summary'],
  ['versionCheckDashCode', 'detail'],
  ['versionCheckDashSens', 'sensitive'],
]);

const TAB_ROUTE_MAP_INC = new Map([
  ['detail', 'entryCheckDashCode'],
  ['sensitive', 'entryCheckDashSens'],
  ['summary', 'entryCheckDash'],
]);

const TAB_ROUTE_MAP_VER = new Map([
  ['detail', 'versionCheckDashCode'],
  ['sensitive', 'versionCheckDashSens'],
  ['summary', 'versionCheckDash'],
]);

const tabList = [
  { label: 'common.codeIssues', name: 'detail', countProp: 'codeNum' },
  // 上面下面都是跳StaticSeverity.vue
  {
    label: 'common.sensitiveIssues',
    name: 'sensitive',
    countProp: 'sensitiveNum',
  },
];
export default {
  components: {
    Back,
  },
  props: {
    isIncrement: {
      type: Boolean,
      default: true,
    },
    getCodeCheckDetail: {
      type: Object,
      default: () => {},
    },
    codeCheckTaskIncVo: {
      type: Object,
      default: () => {},
    },
  },
  setup() {
    return {
      ckStore: useCodecheckStore(),
      appStore: useAppStore(),
    };
  },
  data() {
    return {
      pathName: '',
      tabList,
    };
  },
  computed: {
    getTool() {
      let tool = 'CodeCheck';
      if (this.$route.path.includes('anti-poisoning')) {
        tool = 'AntiPoison';
      }
      if (this.$route.path.includes('scanning')) {
        tool = 'FossScan';
      }
      return tool;
    },
    routeToTabName() {
      return ROUTE_TAB_MAP.get(this.pathName) || '';
    },
  },
  watch: {
    $route: {
      immediate: true,
      handler(route) {
        if (route.path.includes('staticSeverity')) {
          // todo: path这是旧的，要改掉
          this.pathName = 'staticSeverity';
        }
      },
    },
  },
  mounted() {
    this.pathName = this.$route.name;
    getUnresolvedNum(this.isIncrement ? 'inc' : 'full', this.$route.params);
  },
  methods: {
    // 跳转gitee pr
    linkPr() {
      goToNotice(this.codeCheckTaskIncVo.mrUrl);
    },
    // 返回
    goback() {
      const path = this.isIncrement
        ? '/apps/entryCheckNew'
        : '/apps/versionCheckNew';
      this.$router.replace(path);
    },
    // 切换页面
    handleClick(node) {
      const { paneName } = node;
      if (this.isIncrement) {
        const data = {
          taskid: this.$route.params.taskid,
          uuid: this.$route.params.uuid,
        };
        this.$router.push({
          path: `/apps/${TAB_ROUTE_MAP_INC.get(paneName)}/${data.taskid}/${data.uuid}`,
          params: data,
        });
      } else {
        this.$router.push({
          path: `/apps/${TAB_ROUTE_MAP_VER.get(paneName)}/${this.$route.params.id}/${this.$route.params.taskid}`,
        });
      }
    },
    issueCountText(propName) {
      const num = this.ckStore.issueCount[propName];
      return num > 99 ? '99+' : num;
    },
  },
};
</script>

<template>
  <div class="detail-header">
    <div class="detail-breadcrumb">
      {{ isIncrement ? '门禁检查' : '版本级检查' }}
      <span class="db-slash">/</span>
      <span class="db-current">代码检查结果</span>
    </div>
    <div class="header">
      <div v-if="!appStore.simpleAuth" class="bk-arrow" @click="goback">
        <el-icon size="24">
          <Back />
        </el-icon>
      </div>
      <div class="title">
        <div class="title-tt">
          {{ getCodeCheckDetail.repoNameEn || '-' }}
        </div>
        <div class="title-sub">
          <template v-if="getCodeCheckDetail.owner">
            <span>创建人：</span>{{ getCodeCheckDetail.owner }}
            <el-divider direction="vertical" />
          </template>
          <template v-if="getCodeCheckDetail.sourceBranch">
            <span>源分支：</span>{{ getCodeCheckDetail.sourceBranch }}
            <el-divider direction="vertical" />
          </template>
          <template v-if="getCodeCheckDetail.targetBranch">
            <span>目标分支：</span>{{ getCodeCheckDetail.targetBranch }}
            <el-divider direction="vertical" />
          </template>
          <template v-if="isIncrement">
            <span>{{ $t('detail.request') }}：</span>
            <span @click="linkPr" class="jump">
              {{ codeCheckTaskIncVo.prId }}
            </span>
            <el-divider direction="vertical" />
          </template>
          <span>{{ $t('statistic.tool') }}：</span>{{ getTool }}
          <el-divider direction="vertical" />
          <span>{{ $t('staticCheck.list.executeTime') }}：</span>
          {{ getCodeCheckDetail.executeDate || '-' }}
        </div>
      </div>
    </div>
    <el-tabs
      :model-value="routeToTabName"
      @tab-click="handleClick"
      class="designed-tab"
    >
      <el-tab-pane name="summary" :label="$t('common.overview')" />
      <el-tab-pane v-for="tab in tabList" :key="tab.name" :name="tab.name">
        <template #label>
          <div class="tab-title-label">
            {{ $t(tab.label) }}
            <div class="dot" v-if="ckStore.issueCount[tab.countProp]">
              {{ issueCountText(tab.countProp) }}
            </div>
          </div>
        </template>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<style lang="less" scoped>
@import '../../assets/css/shared/designed/designed_gating_header.less';
</style>
