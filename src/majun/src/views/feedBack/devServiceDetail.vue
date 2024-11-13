<template>
  <div class="devServiceDetail-container">
    <span class="column">{{ $t('issueTrack.serviceOrderDetails') }}</span>
    <el-divider></el-divider>
    <div class="service-detail">
      <div class="service">
        <span class="font-color">{{ $t('feedBack.ServiceOrderTitle') }}</span>
        <div class="service-tl-cn">
          <span class="txt">{{ serviceListDetails.title || $t('CVETable.None') }}</span>
        </div>
      </div>
      <div class="service-submit">
        <ul>
          <li>
            <span class="font-color">{{ $t('issueTrack.submitter') }}</span>
            <span class="txt">{{ serviceListDetails.createrName }}</span>
          </li>
          <li>
            <span class="font-color">{{ $t('feedBack.contact') }}</span>
            <span class="txt">{{ serviceListDetails.contactWay || '--' }}</span>
          </li>
          <li>
            <span class="font-color">{{ $t('platformRelease.time') }}</span>
            <span class="txt">{{ serviceListDetails.createDate }}</span>
          </li>
          <li>
            <span class="font-color">{{ $t('platformRelease.status') }}</span>
            <span class="txt">{{
              serviceListDetails.status
                | formatStatus({
                  '0': $t('feedBack.ToBeAllocated'),
                  '1': $t('cve.progressing'),
                  '2': $t('feedBack.ToBeVerified'),
                  '3': $t('cve.completed')
                })
            }}</span>
          </li>
        </ul>
      </div>
      <div class="service-des">
        <span class="font-color">{{ $t('feedBack.ServiceOrderDescription') }}</span>
        <div class="service-ds-cn">
          <span v-html="handleBillDes(serviceListDetails.content)" @click.stop="enlargeImages($event)"></span>
        </div>
      </div>
      <div class="service-des">
        <span class="font-color">{{ $t('feedBack.ProcessingResults') }}</span>
        <div class="service-ds-cn">
          <p>
            <span>【{{ $t('feedBack.problemReason') }}】:</span>
            <span>{{ serviceListDetails.cause }}</span>
          </p>
          <p style="margin-top: 10px;">
            <span>【{{ $t('feedBack.Solution') }}】:</span>
            <span>{{ serviceListDetails.solution }}</span>
          </p>
          <p style="margin-top: 10px;">
            <span>【{{ $t('feedBack.ProcessingResults') }}】:</span>
            <span>{{ serviceListDetails.resolved }}</span>
          </p>
        </div>
      </div>
    </div>
    <span class="column" style="margin-top:10px;">{{ $t('feedBack.UserComments') }}</span>
    <el-divider></el-divider>
    <div style="margin-top:15px">
      <comment :commentContents.sync="serviceListDetails.commentContents" :id="serviceListDetails.id" />
    </div>
  </div>
</template>
<script>
import dayjs from 'dayjs'

import Comment from './Comment.vue'
import DownLoad from './DownLoad.vue'
import { handleContent } from '@/majun/src/utils/until.js'
import { mapState } from 'pinia'
export default {
  props: {
    serviceListDetails: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data () {
    return {

    }
  },

  components: { Comment, DownLoad },

  computed: {},
  watch: {

  },
  methods: {
    handleBillDes (des) {
      const filterHtml = handleContent(des)
      return filterHtml
    },
    enlargeImages (e) {
      if (e.target.tagName === 'IMG') {
        this.imgPreview.imgUrl = e.target.src
        this.imgPreview.show = true
      }
    }
  },
  async mounted () {

  }
}
</script>
<style lang="less" scoped>
.devServiceDetail-container {
  width: 100%;
  padding: 20px;
  box-sizing: border-box;
  .el-divider {
    margin: 5px 0;
  }
  .column {
    font-size: 16px;
    font-weight: bold;
    color: #000000;
  }
  .font-color {
    color: #999;
  }
  .service-detail {
    .service {
      margin: 15px 0;
      box-sizing: border-box;
      .service-tl-cn {
        margin-top: 10px;
      }
    }
    .service-submit {
      margin-top: 10px;
      padding: 10px 0px;
      border-top: 1px dashed #ccc;
      border-bottom: 1px dashed #ccc;
    }
    .service-des {
      margin: 5px 0;
      padding: 10px 0px;
      .service-ds-cn {
        margin-top: 10px;
        color: #000000;
      }
    }
    .txt{
      color: #000000;
      font-size: 16px;
    }
  }
  ul {
    list-style: none;
    display: flex;
    li {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      span {
        width: 100%;
        margin: 5px 0;
        padding-left: 5px;
      }
    }
  }
}
</style>
