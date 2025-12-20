<script>
import { useAppStore } from '@/stores/app.ts';
import { useCodecheckStore } from '@/stores/codecheck.ts';
import { goToNotice } from '@/utils/until.js';
import { ArrowLeft } from '@element-plus/icons-vue';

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
    ArrowLeft,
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
    <el-header class="header" style="height: 35px">
      <div v-if="!appStore.simpleAuth" class="goback" @click="goback">
        <el-icon>
          <ArrowLeft />
        </el-icon>
      </div>
      <div class="title">
        <span>{{ $t('common.repo') }}：</span>
        {{ getCodeCheckDetail.repoNameEn }}
        <el-divider direction="vertical" />
        <template v-if="getCodeCheckDetail.owner">
          <span>创建人：</span>{{ getCodeCheckDetail.owner }}
          <el-divider direction="vertical" />
        </template>
        <span>源分支：</span>{{ getCodeCheckDetail.sourceBranch }}
        <el-divider direction="vertical" />
        <span>目标分支：</span>{{ getCodeCheckDetail.targetBranch }}
        <template v-if="isIncrement">
          <el-divider direction="vertical" />
          <span>{{ $t('detail.request') }}：</span>
          <span @click="linkPr" class="jump">{{
            codeCheckTaskIncVo.prId
          }}</span>
        </template>
        <el-divider direction="vertical" />
        <span>{{ $t('staticCheck.list.executeTime') }}：</span>
        {{ getCodeCheckDetail.executeDate }}
      </div>
      <div class="date">
        {{ $t('statistic.tool') }}：
        <span style="font-weight: bold; color: #000;">{{ getTool }}</span>
      </div>
    </el-header>
    <section class="tabs">
      <el-tabs
        :model-value="routeToTabName"
        @tab-click="handleClick"
        class="tab-panel"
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
    </section>
  </div>
</template>

<style lang="less" scoped>
.detail-header {
  margin-top: -5px;
}
.header {
  padding-top: 10px;
  // margin-top: 10px;
  font-weight: 500;
  color: #000000;
  display: flex;
  align-items: center;
  justify-content: center;
  .goback {
    border: 1px solid #ccc;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    margin-right: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    &:hover {
      cursor: pointer;
      font-weight: bold;
      color: #4971ff;
      border-color: #4971ff;
    }
  }
  .title {
    font-size: 14px;
    line-height: 18px;
    span {
      color: #666;
    }
    .jump {
      color: #4971ff;
      text-decoration: underline;
      &:hover {
        cursor: pointer;
      }
    }
  }
  .date {
    color: #666;
    font-size: 12px;
    margin-left: auto;
  }
}
section {
  &.tabs {
    width: 100%;
    height: 60px;
    background: white;
    margin-top: 10px;
    border-radius: 12px;
    .tab-panel {
      width: 100%;
      .el-tabs__nav {
        background: red;
      }
    }
  }
}
</style>
<style lang="less">
.detail-header {
  .el-header {
    padding: 0;
  }
  .tab-panel {
    width: 100%;
    .el-tabs__header {
      margin: 0;
      padding: 0 10px;
      border: none;
    }
    .el-tabs__item {
      &:hover {
        color: #4971ff;
      }
      &.is-active {
        color: #4971ff;
      }
    }
    .el-tabs__active-bar {
      background-color: #4971ff;
    }
    .el-tabs__nav-scroll {
      display: flex;
      height: 60px;
      font-size: 16px;
    }
    .el-tabs__nav.is-top {
      padding-top: 10px;
    }
    .el-tabs__nav::after {
      display: none;
    }
    .el-tabs__item {
      font-size: 16px;
      font-weight: bold;
      line-height: 60px;
      .tab-title-label {
        position: relative;
        .dot {
          min-width: 16px;
          line-height: 12px;
          font-size: 12px;
          position: absolute;
          top: 10px;
          right: -13px;
          padding: 2px 3px;
          background-color: #fd1c00;
          color: white;
          border-radius: 8px;
          text-align: center;
          font-weight: normal;
        }
      }
    }
  }
}
</style>
