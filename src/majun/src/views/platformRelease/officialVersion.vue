<template>
  <div class="platformRelease-main">
    <div class="main-top">
      <template v-for="item in topTabs">
        <div
          class="top-item"
          v-if="!item.auth || (!canHandle(item.auth) && hasReleaseAuth)"
          :key="item.value"
          :class="{ active: checkedTab === item.value }"
          @click="checkTab(item.value)"
        >
          <span>{{ $t(item.label) }}</span>
        </div>
      </template>
    </div>
    <div class="main">
      <officialRelease
        v-if="checkedTab === 'software'"
        :projectId="projectId"
        :hasReleaseAuth="hasReleaseAuth"
      />
      <officialSettings
        v-if="checkedTab === 'review'"
        :projectId="projectId"
        :hasReleaseAuth="hasReleaseAuth"
      />
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'pinia'
import { getPlatformReleaseInfo } from '@/majun/src/api/home'
import officialRelease from './officialVersionComponents/officialRelease.vue'
import officialSettings from './officialVersionComponents/officialSettings.vue'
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
          auth: 'publish:set'
        }
      ],
      checkedTab: 'software',
      projectId: '',
      hasReleaseAuth: false
    }
  },
  components: {
    officialRelease,
    officialSettings
  },
  computed: {
    ...mapGetters(['getUser', 'getCommunity'])
  },
  mounted () {
    this.projectId = this.getCommunity[1]
    this.getAuth()
  },
  created () {},
  destroyed () {},
  watch: {},
  methods: {
    checkTab (tabName) {
      this.checkedTab = tabName
    },
    getAuth () {
      const url = '/publish/review/queryRoleInformation'
      const param = {
        projectName: this.projectId
      }
      getPlatformReleaseInfo(url, 'POST', {}, param).then(res => {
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
