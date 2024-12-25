<template>
  <div class="serviceRecordDetail-drawer">
    <div class="detail">
      <div class="step">
        <p class="title">{{ $t('feedBack.ServiceProgress') }}</p>
        <el-steps class="step-content" :active="currentRecord.status + 1" align-center finish-status="success">
          <el-step :title="$t('feedBack.PendingProcessing')" :description="currentRecord.createDate"></el-step>
          <el-step :title="$t('feedBack.Processing')" :description="currentRecord.startTime"></el-step>
          <el-step :title="$t('feedBack.ToBeVerified')" :description="currentRecord.waitVerifyTime"></el-step>
          <el-step :title="$t('feedBack.Closed')" :description="currentRecord.endDate"></el-step>
        </el-steps>
      </div>
      <div class="main">
        <div class="title">
          <p>{{ $t('feedBack.ServiceOrderTitle') }}</p>
          <p>{{ currentRecord.title }}</p>
        </div>
        <div>
          <div>
            <p>{{ $t('workbench.questionType') }}</p>
            <p>{{ currentRecord.problemType }}</p>
          </div>
          <div>
            <p>{{ $t('feedBack.InvoiceTime') }}</p>
            <p>{{ currentRecord.createDate }}</p>
          </div>
          <div>
            <p>{{ $t('common.userManage') }}</p>
            <p>{{ currentRecord.createrName }}</p>
          </div>
          <div>
            <p>{{ $t('feedBack.contact') }}</p>
            <p>{{ currentRecord.contactWay || '--' }}</p>
          </div>
          <div>
            <p>{{ $t('CVETable.person') }}</p>
            <p>{{ currentRecord.header || '--' }}</p>
          </div>
        </div>
        <div>
          <p>{{ $t('feedBack.ServiceOrderDescription') }}</p>
          <p v-html="handleBillDes(currentRecord.content)" style="color: #000"></p>
        </div>
        <div>
          <p>{{ $t('feedBack.ProcessingResults') }}</p>
          <p  style="color: #000">
            <span>【{{ $t('feedBack.problemReason') }}】:</span>
            <span>{{ currentRecord.cause }}</span>
          </p>
          <p style="margin-top: 10px; color: #000">
            <span>【{{ $t('feedBack.Solution') }}】:</span>
            <span>{{ currentRecord.solution }}</span>
          </p>
          <p style="margin-top: 10px; color: #000">
            <span>【{{ $t('feedBack.ProcessingResults') }}】:</span>
            <span>{{ currentRecord.resolved }}</span>
          </p>
        </div>

        <div v-if="currentRecord.serviceLevel !== null">
          <p>{{ $t('feedBack.ServiceEvaluation') }}</p>
          <p class="star">
            <span>{{ $t('feedBack.ServiceEvaluationTip') }}</span>
            <el-rate v-model="currentRecord.serviceLevel" disabled>
            </el-rate>
          </p>
        </div>
        <div>
          <p>{{ $t('feedBack.UserComments') }}</p>
          <comment :commentContents.sync="currentRecord.commentContents" :id="currentRecord.id" />
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import Comment from './Comment.vue'
import { handleContent } from '@/majun/src/utils/until.js'
export default {
  props: {
    currentRecord: {
      type: Object,
      default: () => {
        return {
          commentContents: []
        }
      }
    }
  },
  data () {
    return {}
  },
  components: {
    Comment
  },
  computed: {

  },
  watch: {
  },
  methods: {
    handleBillDes (des) {
      const filterHtml = handleContent(des)
      return filterHtml
    }

  }
}
</script>

<style lang="less" scoped>
.serviceRecordDetail-drawer {
  padding: 0 20px;
  // height: 100%;
  // overflow-y: auto;
  font-size: 14px;
  overflow-x: hidden;
  .detail {
    // margin-top: 60px;
    padding: 10px 0;
    box-sizing: border-box;
  }
  .step {
    margin-bottom: 20px;
    .title {
      // font-size: 12px;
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
      // padding: 0 16px;
      margin-bottom: 20px;
      > p:first-child {
        // font-size: 12px;
        color: #999999;
        padding-bottom: 10px;
      }

      > .star {
        margin: 10px;
        display: flex;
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
        border-bottom-right-radius: 12px;
        border-top-right-radius: 12px;
        border-bottom-left-radius: 2px;
        border-top-left-radius: 2px;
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
          // font-size: 12px;
          color: #999999;
          padding-bottom: 10px;
        }
      }
    }
  }
}
</style>
<style lang="less">
.serviceRecordDetail-drawer {
  .el-step__icon.is-text {
    border-width: 1px;
    // padding: 5px;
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
    &.is-process{
      color: #000;
    }
    &.is-success{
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
</style>
