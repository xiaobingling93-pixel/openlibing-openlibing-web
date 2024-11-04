<template>
  <div class="notification-content">
    <el-tabs
      v-model="activeName"
      type="card"
      class="notificationModule"
      @tab-click="handleClick"
    >
      <el-tab-pane
        v-for="item in tabList"
        :key="item.props"
        :label="item.label"
        :name="item.props"
      >
        <template v-slot:label>
<span >
          <el-badge
            v-if="['review', 'confirm'].includes(item.props)"
            :hidden="statisticsNum(item.props) === 0"
            :value="statisticsNum(item.props)"
            :max="99"
            class="item"
          >
            <span>{{ item.label }}</span>
          </el-badge>
          <span v-else>{{ item.label }}</span>
        </span>
</template>
        <div>
          <notificateInfors
            v-if="activeName === item.props"
            :active-type="activeName"
          />
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script>
import { mapGetters } from 'pinia'
import util from '@/sca/src/utils/UtilCompent'
import notificateInfors from './components/notificateInfors'
import mixinReqs from '@/sca/src/minixs/mixinReqs'
export default {
  name: 'NotificateCom',
  components: {
    notificateInfors
  },
  mixins: [mixinReqs],
  data() {
    return {
      activeName: 'review',
      tabList: [
        { label: '我的申请', props: 'confirm' },
        { label: '待我审核', props: 'review' },
        { label: '审批历史', props: 'history' }
      ],
      isThirdPart: false
    }
  },
  computed: {
    ...mapGetters(['examineStatistics']),
    statisticsNum(key) {
      return (key) => {
        let val = 0
        if (!util.isEmptyValue(this.examineStatistics)) {
          val =
            key === 'confirm'
              ? this.examineStatistics.applyNum
              : this.examineStatistics.reviewNum
        }
        return Number(val)
      }
    }
  },

  created() {
    this.initParams()
  },
  methods: {
    handleClick() {
      if (this.isThirdPart) {
        this.req = { ...this.req, reviewId: '' }
        this.updateReq('reviewId', 'community')
      }
    },

    // 第三方链接跳转过来需要获取对应的链接参数信息
    initParams() {
      // 判断是否是第三方嵌套
      if (!util.isEmptyValue(this.$route.query)) {
        this.isThirdPart = util.getQueryVariable('thirdParty') === '1'
        const community = this.$route.query.community
        this.$store.dispatch('user/setversionName', community)
      } else {
        const req = this.parseReq()
        if (req && req.thirdParty === '1') {
          this.isThirdPart = true
        }
        if (req && req.community) {
          const community = req.community
          this.$store.dispatch('user/setversionName', community)
        }
      }

      if (this.isThirdPart) {
        // 如果是第三方嵌套 如果默认展示审核历史页面并查询是否reviewId是否有值
        this.activeName = this.$route.query.tabName || 'history'
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.notification-content {
  width: 100%;
  height: auto;
  min-height: 100%;
  padding: 15px 20px;
  border-radius: 12px;
  background-color: #fff;
}
</style>
<style lang="scss">
.notification-content {
  .el-tabs.notificationModule {
    .el-tabs__header {
      margin-bottom: 16px;
    }
    .el-tabs__item {
      height: 50px;
      line-height: 48px;
      padding: 0 25px;
      font-size: 14px;
      font-weight: bold;
      color: #000000;
      border-color: #eef0f1;
      border-top: 3px solid #fff;
      &.is-active {
        border-top: 3px solid #4971ff;
        color: #4971ff;
        border-bottom-color: #fff;
      }
    }
  }
  .el-badge__content.is-fixed {
    position: absolute;
    top: 7px;
    right: 5px;
  }
}
</style>
