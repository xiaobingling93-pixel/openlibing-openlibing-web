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
import Review from './components/review'
import Release from './components/release'
import MultiArchitecture from './components/multiArchitecture'
import { mapGetters } from 'pinia'
import { INIT_CODE_CHECK_LIST } from '@/majun/src/utils/ebus'
import { getPlatformReleaseInfo } from '@/majun/src/api/home'
export default {
  data () {
    return {
      topTabs: [
        {
          label: 'platformRelease.softwarePublishing',
          value: 'software'
        },
        {
          label: 'platformRelease.multiArchitectureRelease',
          value: 'multiArch'
        },
        {
          label: 'platformRelease.reviewSetting',
          value: 'review',
          auth: 'publish:set'
        }
      ],
      checkedTab: 'software',
      projectId: '',
      isOpeneuler: false,
      isMindspore: false,
      hasReleaseAuth: false
    }
  },
  components: {
    Review,
    Release,
    MultiArchitecture
  },
  computed: {
    ...mapGetters(['getUser', 'getCommunity'])
  },
  mounted () {
    this.$ebus.$on(INIT_CODE_CHECK_LIST, value => {
      this.setCommunity(value)
    })
    this.getAuth()
  },
  created () {
    this.setCommunity(this.getCommunity)
  },
  destroyed () {
    this.$ebus.$off(INIT_CODE_CHECK_LIST)
  },
  provide () {
    return {
      isOpeneuler: this.isOpeneuler,
      isMindspore: this.isMindspore
    }
  },
  watch: {},
  methods: {
    checkTab (tabName) {
      this.checkedTab = tabName
    },
    setCommunity (value) {
      if (value.length) {
        this.projectId = value[1]
        this.formatCommunity()
      }
    },
    formatCommunity () {
      this.isOpeneuler = this.projectId === 'openeuler'
      this.isMindspore = this.projectId === 'mindspore'
    },
    getProjectId (val) {
      this.projectId = val
      this.formatCommunity()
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
  height: auto;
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
