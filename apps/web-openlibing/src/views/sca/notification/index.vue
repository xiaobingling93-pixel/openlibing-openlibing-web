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
            class="label"
          >
            <span>{{ item.label }}</span>
          </el-badge>
          <span v-else class="label">{{ item.label }}</span>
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
      margin-bottom: 20px;
      background-color: #f6f6f8ff;
      border-radius: 4px 4px 0 0;
      box-shadow: inset 0px -1px 0px rgba(238,240,245,1);
      border: none;
    }
    .el-tabs__nav{
      border: none;
    }
    .el-tabs__item {
      height: 36px;
      line-height: 34px;
      padding: 0 20px;
      font-size: 14px;
      color: #252b3a;
      text-align: center;
      border: none;
      .label{
        border-bottom: 2px solid transparent;
      }
      &.is-active {
        color: #71757f;
        background-color: #ffffff;
        .label{
          border-color:#409eff;
        }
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
