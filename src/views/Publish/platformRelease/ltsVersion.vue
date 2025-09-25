<template>
  <div class="platformRelease-main">
    <div class="main-top">
      <template v-for="item in topTabs">
        <div
          class="top-item"
          v-if="!item.auth || (canHandle(item.auth) && hasReleaseAuth)"
          :key="item.value"
          :class="{ active: checkedTab === item.value }"
          @click="checkTab(item.value)"
        >
          <span>{{ $t(item.label) }}</span>
        </div>
      </template>
    </div>
    <div class="main">
      <ltsRelease
        v-if="checkedTab === 'software'"
        :projectId="projectId"
        :hasReleaseAuth="hasReleaseAuth"
      />
      <ltsSettings
        v-if="checkedTab === 'review'"
        :projectId="projectId"
        :hasReleaseAuth="hasReleaseAuth"
      />
    </div>
  </div>
</template>

<script>
import { mapState } from 'pinia'
import { useAppStore } from '@/stores/app'
import { getPlatformReleaseRoleInformation } from '@/api/PlatformRelease/api'
import ltsRelease from './ltsComponents/ltsRelease.vue'
import ltsSettings from './ltsComponents/ltsSettings.vue'
export default {
  data () {
    return {
      topTabs: [
        {
          label: 'platformRelease.softwarePublishing',
          value: 'software',
          auth: 'platform_release_lts_review'
        },
        {
          label: 'platformRelease.reviewSetting',
          value: 'review',
          auth: 'platform_release_lts_config'
        }
      ],
      checkedTab: 'software',
      projectId: 'openeuler', // 仅openEuler社区有此模块功能权限
      hasReleaseAuth: false
    }
  },
  components: {
    ltsRelease,
    ltsSettings
  },
  computed: {
    ...mapState(useAppStore, ['projectInfo'])
  },
  created () {},
  unmounted () {},
  watch: {
    projectInfo: {
      deep: true,
      immediate: true,
      handler: function (nv, ov) {
        if (!nv?.projectName || ov?.projectName === nv.projectName) {
          return;
        }
        // this.projectId = nv.projectName
        // this.getAuth()
      }
    },
  },
  methods: {
    checkTab (tabName) {
      this.checkedTab = tabName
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
