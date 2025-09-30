<template>
  <div class="publishReviewDetail-container cve-container">
    <div class="goback">
      <div class="goback-button" @click="goback">
        <el-icon><ArrowLeft /></el-icon>
      </div>
      <div>LTS</div>
    </div>
    <div class="main cve-main">
      <div class="topPart">
        <div class="detail-title">
          {{ query.reviewName }} {{ this.$t('platformRelease.reviewTitleTip') }}
        </div>
        <div class="tabs">
          <div
            v-for="tab in tabList"
            :key="tab.value"
            class="tab"
            :class="{active: activeName === tab.value}"
            @click="goPage(tab)"
          >
            {{ $t(tab.label) }}
          </div>
        </div>
      </div>
      <div class="main-content">
        <div class="content-box">
          <reviewOverview
            v-if="activeName === 'reviewOverview'"
          />
          <transferTesting 
            v-if="activeName === 'transferTesting'"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script>

const tabList = [
  { label: 'platformRelease.reviewInforOverview', value: 'reviewOverview' },
  { label: 'platformRelease.transferTestInfor', value: 'transferTesting' }
]

import { mapState } from 'pinia'
import { useAppStore } from '@/stores/app'
import { ArrowLeft } from '@element-plus/icons-vue'
import reviewOverview from './reviewOverview/index.vue'
import transferTesting from './transferTesting/index.vue'

export default {
  name: 'officialReviewDetail',
  data () {
    return {
      tabList,
      activeName: 'reviewOverview',
      query: {}
    }
  },
  components: {
    reviewOverview,
    transferTesting
  },
  computed: {
    ...mapState(useAppStore, ['projectInfo'])
  },
  mounted () {
    this.query = this.$route.query.query ? JSON.parse(decodeURIComponent(this.$route.query.query)) : {}
  },
  created () {},
  watch: {
    projectInfo: {
      handler: function (nv, ov) {
        if (!nv?.projectName || ov?.projectName === nv.projectName) {
          return;
        }
        const flag = this.$route.meta.isOpeneulerPublishPlatform;
        if(nv.projectName !== 'openEuler' && flag) {
          this.$router.push({ name: 'publishReview' })
        }
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    goback() {
      this.$router.push({
        name: 'openeulerPublishReview',
        query: {
          activeName: 'lts'
        }
      })
    },
    goPage(tab) {
      this.activeName = tab.value
    }
  }
}
</script>
<style lang="less" scoped>
.publishReviewDetail-container {
  padding: 20px;
  .goback {
    display: flex;
    align-items: center;
    padding-bottom: 15px;
    font-weight: 500;
    .goback-button {
      background: white;
      font-size: 12px;
      font-weight: bold;
      border: 1px solid #ccc;
      width: 26px;
      line-height: 24px;
      text-align: center;
      border-radius: 50%;
      margin-right: 10px;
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
  }
  .main.cve-main{
    background-color: #ffffff;
    border-radius: 4px;
    .topPart{
      display: block;
      .detail-title{
        font-weight: bold;
        font-size: 16px;
        color: #333333;
        margin-bottom: 20px;
      }
    }
  }
  
}
</style>
