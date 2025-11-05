<template>
  <div class="detail-container">
    <el-drawer
      v-model="drawerShow"
      size="1000px"
      :destroy-on-close="true"
      :show-close="false"
      @close="close"
    >
      <template v-slot:header>
        <div class="drawer-header">
          <p class="drawer-title">服务详情</p>
          <div class="notice" v-if="currentRecord.status === 1">
            <div>
              <img src="@/assets/images/feedback/time.png" alt="" />
              <span v-if="closeSupportListTime(currentRecord.waitVerifyTime)"
                >距离关闭服务单：还剩
                <span style="color: #fab623">{{
                  closeSupportListTime(currentRecord.waitVerifyTime)
                }}</span
                >天
              </span>
              <span v-else>服务单即将关闭!!!</span>
            </div>
          </div>
        </div>
      </template>
      <div class="serviceRecordDetail-drawer">
        <div class="detail">
          <div class="step">
            <p class="title">服务进度</p>
            <el-steps
              class="step-content"
              :active="currentRecord.status"
              align-center
              finish-status="success"
            >
              <el-step
                title="待处理"
                :description="currentRecord.createTime"
              ></el-step>
              <el-step
                title="处理中"
                :description="currentRecord.startTime"
              ></el-step>
              <el-step
                title="待验证"
                :description="currentRecord.waitVerifyTime"
              ></el-step>
              <el-step
                title="已关闭"
                :description="currentRecord.endTime"
              ></el-step>
            </el-steps>
          </div>
          <div class="main">
            <div class="title">
              <p>服务单标题</p>
              <p>{{ currentRecord.title }}</p>
            </div>
            <div>
              <div>
                <p>问题类型</p>
                <p>{{ currentRecord.problemType }}</p>
              </div>
              <div>
                <p>开单时间</p>
                <p>{{ currentRecord.createTime }}</p>
              </div>
              <div>
                <p>用户</p>
                <p>{{ currentRecord.creator }}</p>
              </div>
              <div>
                <p>联系方式</p>
                <p>{{ currentRecord.contact || '--' }}</p>
              </div>
              <div>
                <p>责任人</p>
                <p>{{ currentRecord.handler || '--' }}</p>
              </div>
            </div>
            <div>
              <p>服务单描述</p>
              <p
                v-html="handleBillDes(currentRecord.content)"
                style="color: #000"
              ></p>
            </div>
            <div>
              <p>处理结果</p>
              <p style="color: #000">
                <span>【问题原因】:</span>
                <span>{{ currentRecord.cause }}</span>
              </p>
              <p style="margin-top: 10px; color: #000">
                <span>【解决方案】:</span>
                <span>{{ currentRecord.solution }}</span>
              </p>
              <p style="margin-top: 10px; color: #000">
                <span>【处理结果】:</span>
                <span>{{ currentRecord.resolved }}</span>
              </p>
            </div>

            <div v-if="currentRecord.serviceLevel !== null">
              <p>服务评价</p>
              <p class="star">
                <span>本次服务，您的综合评价是：</span>
                <el-rate
                  v-model="currentRecord.serviceLevel"
                  disabled
                ></el-rate>
              </p>
            </div>
          </div>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { handleContent } from '@/utils/until.js';
import { ref, defineProps, onMounted } from 'vue';
import dayjs from 'dayjs';

const drawerShow = ref(false);
const props = defineProps({
  currentRecord: {
    type: Object,
  },
  detailDialog: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close']);
const close = () => {
  emit('close');
};
const closeSupportListTime = (time) => {
  let closeTime = dayjs(time).add(3, 'day').format('YYYY-MM-DD HH:mm:ss');
  return dayjs(closeTime).diff(dayjs().format('YYYY-MM-DD HH:mm:ss'), 'day');
};
const handleBillDes = (des) => {
  return handleContent(des);
};
onMounted(() => {
  drawerShow.value = props.detailDialog;
});
</script>

<style lang="less" scoped>
.serviceRecordDetail-drawer {
  padding: 0 20px;
  font-size: 14px;
  overflow-x: hidden;
  .detail {
    padding: 10px 0;
    box-sizing: border-box;
  }
  .step {
    margin-bottom: 20px;
    .title {
      color: #999999;
      padding-bottom: 20px;
    }
    .step-content {
      margin: 5px -60px;
    }
  }
  .evaluate {
    text-align: center;
    margin: 20px 0;
    > span {
      color: #ff9500;
      cursor: pointer;
    }
  }
  .main {
    > div {
      margin-bottom: 20px;
      > p:first-child {
        color: #999999;
        padding-bottom: 10px;
      }

      > .star {
        margin: 10px;
        display: flex;
        align-items: center;
      }
    }
    .title {
      > p:nth-child(2) {
        line-height: 24px;
        background: #f2f4fc;
        border-left: 5px solid #4971ff;
        padding: 20px;
        font-size: 16px;
        color: #000;
        border-radius: 2px 12px 12px 2px;
      }
    }
    > div:nth-child(n + 3) {
      padding-top: 20px;
      border-top: 1px dashed #eee;
    }
    > div:nth-child(2) {
      display: flex;
      > div {
        width: 25%;
        color: #000;
        > p:first-child {
          color: #999999;
          padding-bottom: 10px;
        }
      }
    }
  }
}
</style>
<style lang="less">
.detail-container {
  background: #ffffff;
  width: calc(100% - 80px);
  top: 0;
  display: flex;
  align-items: center;
  .close {
    flex: 1;
    display: flex;
    justify-content: right;
    p {
      width: 20px;
      height: 20px;
      background: rgb(134, 134, 134);
      text-align: center;
      line-height: 15px;
      border-radius: 50%;
      color: white;
      font-weight: 500;
      font-size: 16px;
      cursor: pointer;
    }
  }
  .drawer-title {
    font-size: 16px;
    font-weight: bold;
    color: #000;
  }
  .notice {
    margin-top: 10px;
    > div {
      display: flex;
      align-items: center;
      box-sizing: border-box;
      color: #fab623;
      background: #fab6231e;
      border-radius: 8px;
      padding: 10px;
      margin-left: 20px;
      img {
        width: 14px;
        margin-right: 8px;
      }
    }
  }
  .serviceRecordDetail-drawer {
    .el-step__icon.is-text {
      border-width: 1px;
    }
    .el-step__head.is-success {
      color: #4971ff;
      border-color: #4971ff;
    }
    .el-step__title,
    .el-step__description {
      color: #666666;
      font-weight: 500;
      font-size: 14px;
      &.is-process {
        color: #000;
      }
      &.is-success {
        color: #666666;
      }
    }
    .el-step__head.is-process {
      .el-step__icon.is-text {
        color: white;
        border-color: #4971ff;
        background: #4971ff;
      }
    }
    .el-step__line {
      height: 0;
      background: transparent;
      border-bottom: 1px dashed #e5e5e5;
      left: 58%;
      right: -42%;
      i {
        display: none;
      }
    }
    .w-e-text {
      background: #f5f6f8;
    }
  }
}
</style>
