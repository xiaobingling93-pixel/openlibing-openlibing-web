<template>
  <div class="detail-header">
    <el-header class="header center" style="height: 35px">
      <div class="goback" @click="goback">
        <i class="el-icon-arrow-left"></i>
      </div>
      <div class="title">
        <span>{{ $t('common.project') }}：</span
        >{{ renameProjectName(getCodeCheckDetail.projectName) }}
        <el-divider direction="vertical"></el-divider>
        <span>{{ $t('common.repo') }}：</span>
        {{ getCodeCheckDetail.repoNameEn }}
        <el-divider direction="vertical"></el-divider>
        <span>{{ $t('common.branch') }}：</span>
        {{ getCodeCheckDetail.git_branch }}
        <template v-if="isIncrement">
          <el-divider direction="vertical"></el-divider>
          <span>{{ $t('detail.request') }}:</span>
          <span @click="linkPr" class="jump">{{
            codeCheckTaskIncVo.prId
          }}</span>
        </template>
        <el-divider direction="vertical"></el-divider>
        <span>{{ $t('statistic.tool') }}：</span>
        {{ getTool }}
      </div>
      <div class="date">
        {{ $t('staticCheck.list.executeTime') }}：{{
          getCodeCheckDetail.executeDate
        }}
      </div>
    </el-header>
    <section class="tabs">
      <el-tabs v-model="pathName" @tab-click="handleClick" class="tab-panel">
        <el-tab-pane
          name="summary"
          :label="$t('common.overview')"
        ></el-tab-pane>
        <el-tab-pane
          v-for="tab in tabList"
          :key="tab.name"
          :name="tab.name"
        >
          <div slot="label" class="tab-title-label">
            {{ $t(tab.label) }}
            <div class="dot" v-if="getIssueCount[tab.countProp]">
              {{ getIssueCount[tab.countProp] > 99 ? '99+' : getIssueCount[tab.countProp] }}
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </section>
  </div>
</template>

<script>
import { windowOpenNewTab } from '@/majun/src/utils/until'
import { mapGetters } from 'pinia'
const tabList = [
  { label: 'common.codeIssues', name: 'detail', countProp: 'codeNum' },
  { label: 'common.openScanning', name: 'scanning', countProp: 'fossNum' },
  { label: 'common.sensitiveIssues', name: 'sensitive', countProp: 'sensitiveNum' },
]
export default {
  props: {
    isIncrement: {
      type: Boolean,
      default: true
    },
    getCodeCheckDetail: {
      type: Object,
      default: () => {}
    },
    codeCheckTaskIncVo: {
      type: Object,
      default: () => {}
    }
  },
  computed: {
    ...mapGetters(['getIssueCount']),
    getTool () {
      let tool = ''
      if (this.$route.path.includes('')) {
        tool = 'CodeCheck'
      }
      if (this.$route.path.includes('anti-poisoning')) {
        tool = 'AntiPoison'
      }
      if (this.$route.path.includes('scanning')) {
        tool = 'FossScan'
      }
      return tool
    }
  },
  watch: {
    $route: {
      immediate: true,
      handler (route) {
        if (route.path.includes('staticSeverity')) {
          this.pathName = 'staticSeverity'
        }
      }
    }
  },
  data () {
    return {
      pathName: '',
      tabList
    }
  },
  mounted () {
    this.pathName = this.$route.path.split('/').pop()
    this.getUnresolvedNum(this.isIncrement ? 'inc' : 'full')
  },
  methods: {
    // 跳转gitee pr
    linkPr () {
      windowOpenNewTab(this.codeCheckTaskIncVo.mrUrl)
    },
    // 返回
    goback () {
      let path = this.isIncrement
        ? '/code/incrementchecks'
        : '/code/dailychecks'
      this.$router.replace(path)
    },
    // 切换页面
    handleClick (node) {
      const { paneName } = node
      if (this.isIncrement) {
        const data = {
          taskid: this.$route.params.taskid,
          uuid: this.$route.params.uuid
        }
        this.$router.push({
          path: `/code/incrementchecks/inc/${data.taskid}/reports/${data.uuid}/${paneName}`,
          params: data
        })
      } else {
        this.$router.push({
          path: `/code/dailychecks/dailycheck/${this.$route.params.id}/${this.$route.params.taskid}/${paneName}`
        })
      }
    },
  }
}
</script>

<style lang="less" scoped>
.detail-header {
  margin-top: -5px;
}
.header {
  padding-top: 10px;
  // margin-top: 10px;
  font-weight: 500;
  color: #000000;
  .goback {
    font-size: 12px;
    font-weight: bold;
    border: 1px solid #ccc;
    width: 26px;
    line-height: 24px;
    text-align: center;
    border-radius: 50%;
    > i {
      font-weight: bolder;
    }
    &:hover {
      cursor: pointer;
      font-weight: bold;
      color: #4971ff;
      border-color: #4971ff;
    }
  }
  .title {
    font-size: 14px;
    margin-left: 10px;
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
    .el-tabs__nav::after {
      display: none;
    }
    .el-tabs__item {
      font-size: 16px;
      font-weight: bold;
      line-height: 60px;
      .tab-title-label{
        position: relative;
        .dot{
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
