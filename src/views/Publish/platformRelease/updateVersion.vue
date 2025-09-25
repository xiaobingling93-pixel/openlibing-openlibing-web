<template>
  <div class="platformRelease-main">
    <div class="main-top">
      <template v-for="item in topTabs">
        <div
          class="top-item"
          v-if="hasAuth(item)"
          :key="item.value"
          :class="{ active: checkedTab === item.value }"
          @click="checkTab(item.value)"
        >
          <span>{{ $t(item.label) }}</span>
        </div>
      </template>
    </div>
    <div class="main">
      <Release
        v-if="checkedTab === 'software'"
        :projectId="projectId"
        :isOpeneuler="isOpeneuler"
        :isMindspore="isMindspore"
        :hasReleaseAuth="hasReleaseAuth"
        @getProjectId="getProjectId"
      />
      <MultiArchitecture
        v-if="checkedTab === 'multiArch'"
        :projectId="projectId"
        :hasReleaseAuth="hasReleaseAuth"
      />
      <PublishingView
        v-if="checkedTab === 'publishingView'"
        :hasReleaseAuth="hasReleaseAuth"
      />
      <Review
        v-if="checkedTab === 'review'"
        :projectId="projectId"
        :hasReleaseAuth="hasReleaseAuth"
        />
    </div>
  </div>
</template>

<script>
import Review from './updateComponents/review'
import Release from './updateComponents/release'
import MultiArchitecture from './updateComponents/multiArchitecture'
import PublishingView from './updateComponents/publishingView'
import { mapState } from 'pinia'
import { useAppStore } from '@/stores/app'
import { getPlatformReleaseRoleInformation } from '@/api/PlatformRelease/api'
export default {
  data () {
    return {
      topTabs: [
        {
          label: 'platformRelease.softwarePublishing',
          value: 'software',
          auth: 'platform_release_update_review'
        },
        {
          label: 'platformRelease.multiArchitectureRelease',
          value: 'multiArch',
          auth: 'platform_release_update_many',
        },
        {
          label: 'platformRelease.publishingView',
          value: 'publishingView',
          auth: 'platform_release_update_board',
        },
        {
          label: 'platformRelease.reviewSetting',
          value: 'review',
          auth: 'platform_release_update_config'
        }
      ],
      checkedTab: 'software',
      projectId: 'openeuler',  // 仅openEuler社区有此模块功能权限
      isOpeneuler: true,
      isMindspore: false,
      hasReleaseAuth: false,
    }
  },
  components: {
    Review,
    Release,
    MultiArchitecture,
    PublishingView
  },
  computed: {
    ...mapState(useAppStore, ['projectInfo'])
  },
  watch: {
    projectInfo: {
      deep: true,
      immediate: true,
      handler: function (nv, ov) {
        if (!nv?.projectName || ov?.projectName === nv.projectName) {
          return;
        }
        // this.projectId = nv.projectName
        // this.formatCommunity()
        // this.getAuth()
      }
    }
  },
  methods: {
    checkTab (tabName) {
      this.checkedTab = tabName
    },
    formatCommunity () {
      this.isOpeneuler = this.projectId === 'openEuler'
      this.isMindspore = this.projectId === 'mindspore'
    },
    getProjectId (val) {
      // this.projectId = val
      // this.formatCommunity()
    },
    getAuth () {
      getPlatformReleaseRoleInformation(
        {
          params: {
            projectName: this.projectId,
          }
        }
      ).then(res => {
        if (res.code === 200 && res.result.length) {
          // 判断当前用户是否有当前社区权限
          this.hasReleaseAuth = res.result.includes('version_manager')
        }
      }).catch(error => {
        this.$message.error(error.message)
      })
    },
    hasAuth(item) {
      const { auth } = item
      return !auth || (this.canHandle(auth) && this.hasReleaseAuth)
    }
  },
  mounted() {
    this.getAuth()
  }
}
</script>
<style lang="less" scoped>
.platformRelease-main {
  padding: 20px;
  background-color: #ffffff;
  min-height: calc(100% - 80px);
  .main-top {
    color: #191a35;
    display: flex;
    border-bottom: 1px solid #eef0f1;
    .top-item {
      cursor: pointer;
      margin-right: 40px;
      border-bottom: 2px solid transparent;
      font-size: 16px;
      padding: 5px 0 20px 0;
      text-align: center;
      &.active {
        color: #4971ff;
        border-bottom-color: #4971ff;
        font-weight: bolder;
      }
    }
  }
  .main {
    margin-top: 20px;
  }
}
</style>
