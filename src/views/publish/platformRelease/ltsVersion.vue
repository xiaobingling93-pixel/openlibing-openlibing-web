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
import { getPlatformReleaseRoleInformation } from '@/api/apiPlatformRelease'
import ltsRelease from './ltsComponents/ltsRelease.vue'
import ltsSettings from './ltsComponents/ltsSettings.vue'
export default {
  data () {
    return {
      topTabs: [
        {
          label: 'platformRelease.softwarePublishing',
          value: 'software'
        },
        {
          label: 'platformRelease.reviewSetting',
          value: 'review',
          auth: 'publish:lts:config'
        }
      ],
      checkedTab: 'software',
      projectId: '',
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
  mounted () {},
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
        this.projectId = nv.projectName
        this.getAuth()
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
            projectId: this.projectId,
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
  }
}
</script>
<style lang="less" scoped>
.platformRelease-main {
  padding: 20px;
  background-color: #ffffff;
  min-height: calc(100% - 80px);
  height: 100%;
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
