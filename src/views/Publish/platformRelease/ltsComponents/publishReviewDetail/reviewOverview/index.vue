<template>
  <div class="publishReviewDetail-overview-container">
    <div
      v-for="item in configList"
      :key="item.prop"
      class="overview-item"
    >
      <div class="title">
        <div class="icons">
          <span class="blue"></span>
          <span class="lightBlue"></span>
        </div>
        {{ $t(item.label) }}
      </div>
      <div class="overview-content">
        <WangEditor
          v-if="item.prop === 'releaseDescription'"
          ref="LTSReleaseEditorRef"
          v-model="reviewInfo.releaseDescription"
          :height="200"
          id="wang-editor-LTSRelease-detail"
          :disabled="true"
        >
        </WangEditor>
        <div
          v-else-if="item.prop === 'reviewSigs'"
          class="sig-content"
        >
          <template v-if="reviewInfo.reviewSigs && reviewInfo.reviewSigs.length">
            <div
              v-for="(sig, index) in reviewInfo.reviewSigs"
              :key="index"
              class="item"
            >
              <i class="dot"></i> {{ sig }}
            </div>
          </template>
          <div v-else>---</div>
        </div>
        <div v-else class="content">
          {{ reviewInfo[item.prop] || '---' }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>

const configList = [
  { label: 'platformRelease.reviewFormName', prop: 'reviewName' },
  { label: 'platformRelease.decisionMaker', prop: 'decisionMakerName' },
  { label: 'platformRelease.reviewSigGroup', prop: 'reviewSigs' },
  { label: 'platformRelease.richTextEditing', prop: 'releaseDescription' },
]

import WangEditor from '@/components/WangEditor.vue';
import {
  getLtsReviewByReviewId
} from '@/api/PlatformRelease/api';

export default {
  name: 'reviewOverview',
  data () {
    return {
      configList,
      reviewInfo: {},
      query: {}
    }
  },
  components: {
    WangEditor
  },
  computed: {},
  mounted () {
    this.query = this.$route.query.query ? JSON.parse(decodeURIComponent(this.$route.query.query)) : {}
    this.getLtsReviewInfo()
  },
  created () {},
  watch: {},
  methods: {
    getLtsReviewInfo() {
      getLtsReviewByReviewId(
        {
          params: {
            reviewId: this.query.reviewId
          }
        }
      ).then(res => {
        if(res.code === 200) {
          this.reviewInfo = { ...res.result }
        } else {
          this.$message.error(res.message)
        }
      })
    }
  }
}
</script>
<style lang="less" scoped>
.publishReviewDetail-overview-container {
  height: 100%;
  .overview-item{
    margin-bottom: 20px;
    .title{
      font-size: 16px;
      font-weight: bold;
      color: #191A35;
      margin-bottom: 16px;
      height: 40px;
      flex: none;
      line-height: 40px;
      .icons{
        display: inline-block;
        margin-right: 7px;
        span{
          display: inline-block;
          border-radius: 50%;
          width: 14px;
          height: 14px;
          &.blue{
            background-color: #4971FF;
          }
          &.lightBlue{
            margin-left: -10px;
            background-color: #AAB8FF;
          }
        }
      }
    }
    .overview-content{
      padding: 0 35px;
      .content{
        color: #666666;
      }
      .sig-content{
        display: flex;
        align-items: center;
        .item{
          text-align: center;
          color: #000000;
          border-radius: 8px;
          border: 1px solid #E5E5E5;
          padding: 7px 10px;
          margin-right: 15px;
          .dot{
            width: 8px;
            height: 8px;
            display: inline-block;
            background-color: #626CD9;
            border-radius: 50%;
            margin-right: 2px;
          }
        }
      }
    }
  }
}
</style>

<style lang="less">
  #wang-editor-LTSRelease-detail{
    .w-e-toolbar,
    .w-e-text-container,
    .w-e-content-mantle {
      z-index: 10 !important;
    }
  }
</style>
