<template>
  <el-dialog
    v-if="showDialog"
    v-model="showDialog"
    :title="$t('platformRelease.decisionMake')"
    width="65%"
    class="releaseDialog"
    :close-on-click-modal="false"
    @close="showDialog = false"
  >
    <div class="review-content">
      <div class="review-field">
        <div class="title">
          <div class="icons">
            <span class="blue"></span>
            <span class="lightBlue"></span>
          </div>
          {{ $t('platformRelease.reviewContent') }}
        </div>
        <template v-for="(item, index) in dataList">
          <div
            v-if="item.fieldItemList.length"
            :key="index"
            class="field"
          >
            <div class="field-title">
              {{ item.fieldName }}
              <span
                @click="toggleShow(item.fieldName)"
                class="iconfont icon-zhankai"
                :class="{ rotate: isHidden[item.fieldName] }"
              ></span>
            </div>
            <div v-if="!isHidden[item.fieldName]" class="table">
              <platform-table
                :tableData="item.fieldItemList"
                :columns="columns"
                :showPagination="false"
              />
            </div>
          </div>
        </template>
      </div>
      <div class="decision-input">
        <div class="title">
          <div class="icons">
            <span class="blue"></span>
            <span class="lightBlue"></span>
          </div>
          {{ $t('platformRelease.decisionMake') }}
          <div class="user-name">{{ roundDetail.decisionMakerName || '--' }}</div>
        </div>
        <el-input
          type="textarea"
          v-model="approvalContent"
          maxlength="500"
          :rows="4"
          show-word-limit
        ></el-input>
      </div>
    </div>
    <div class="dialogBtns">
      <template v-if="roundDetail.haveApproval === '1' && roundDetail.approvalStatus !== '1'">
        <el-button type="primary" @click="confirm('1')">{{
          $t('platformRelease.pass')
        }}</el-button>
        <el-button type="" class="cancel" @click="confirm('2')">{{
          $t('platformRelease.reject')
        }}</el-button>
      </template>
    </div>
  </el-dialog>
</template>

<script>
import PlatformTable from '@/views/Publish/platformRelease/updateComponents/platformTable.vue';
import { reviewAndDecisionColumns } from '@/views/Publish/platformRelease/ltsComponents/columns.js';
import {
  saveFiledDecision,
} from '@/api/PlatformRelease/api';

export default {
  name: 'reviewCommentDialog',
  props: {},
  data () {
    return {
      showDialog: false,
      columns: reviewAndDecisionColumns,
      dataList: [],
      decisionContent: '',
      isHidden: {
        'issue解决': false,
        '需求管理': false,
        '构建及AT冒烟': false,
        '安全扫描': false,
      },
      roundDetail: {},
      approvalContent: ''
    }
  },
  components: {
    PlatformTable
  },
  computed: {},
  mounted () {},
  created () {},
  watch: {},
  methods: {
    openDialog(data) {
      this.roundDetail = { ...data }
      this.dataList = data.fieldRoundList || []
      this.approvalContent = data.approvalContent || ''
      this.showDialog = true
    },
    confirm(status) {
      const data = {
        approvalContent: this.approvalContent,
        dataId: this.roundDetail.id,
        approvalStatus: status
      }
      saveFiledDecision(
        {
          data
        }
      ).then(res => {
        if(res.code === 200) {
          this.$message.success(this.$t('platformRelease.SubmittedSuccessfully'))
          this.showDialog = false
          this.$emit('refresh', this.roundDetail.id)
        } else {
          this.$message.error(res.message)
        }
      })
      .catch(error => {
        this.$message.error(error.response.data.message)
      })
    },
    toggleShow(prop) {
      this.isHidden[prop] = !this.isHidden[prop]
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../../updateComponents/common.less';
.review-content{
  .title{
    font-size: 16px;
    color: #000;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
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
  .field{
    margin-bottom: 20px;
    padding-bottom: 20px;
    border-bottom: 2px dashed #CFD5E3;
    &:last-child{
      border-bottom: 0;
    }
    .field-title{
      margin-bottom: 10px;
      color: #666;
      .iconfont {
        cursor: pointer;
        color: #4971ff;
        display: inline-block;
        &.rotate {
          transform: rotate(180deg);
        }
      }
    }
  }
  .decision-input{
    .user-name{
      color: #000;
      background-color: #f2f4fc;
      border-radius: 4px;
      padding: 8px 16px;
      margin-left: 15px;
      font-size: 14px;
    }
  }
}
</style>
