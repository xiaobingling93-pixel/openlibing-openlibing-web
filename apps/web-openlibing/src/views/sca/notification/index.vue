<template>
  <div class="notification-content">
    <el-tabs v-model="activeName" type="card" class="notificationModule">
      <el-tab-pane
        v-for="item in tabList"
        :key="item.props"
        :label="item.label"
        :name="item.props"
      >
        <template #label>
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
import notificateInfors from './components/notificateInfors';
import { useAppStore } from '@/stores/app';

const app = useAppStore();

export default {
  name: 'NotificateCom',
  components: {
    notificateInfors,
  },
  data() {
    return {
      activeName: 'review',
      tabList: [
        { label: '我的申请', props: 'confirm' },
        { label: '待我审核', props: 'review' },
        { label: '审批历史', props: 'history' },
      ],
    };
  },
  computed: {
    statisticsNum(key) {
      return (key) => {
        let val = 0;

        if (key === 'confirm') {
          val = app.scaNoticeData.applyNum;
        } else if (key === 'review') {
          val = app.scaNoticeData.reviewNum;
        }

        return Number(val);
      };
    },
  },
  created() {},
  methods: {},
};
</script>

<style lang="less" scoped>
.notification-content {
  width: 100%;
  height: auto;
  min-height: 100%;
  padding: 15px 20px;
  border-radius: 4px;
  background-color: #fff;
}
</style>

<style lang="less">
.notification-content {
  .el-tabs.notificationModule {
    .el-tabs__header {
      height: auto;
      margin-bottom: 16px;
    }
    .el-tabs__item {
      height: 50px;
      line-height: 48px;
      padding: 0 25px;
      font-size: 14px;
      font-weight: bold;
      color: #191919;
      border-color: #eef0f1;
      border-top: 3px solid #fff;
      &.is-active {
        border-top: 3px solid #5e7ce0;
        color: #5e7ce0;
        border-bottom-color: #fff;
      }
    }
  }
  .el-badge__content.is-fixed {
    position: absolute;
    top: 12px;
    right: 5px;
  }
}
</style>
