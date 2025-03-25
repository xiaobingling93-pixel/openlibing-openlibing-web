<template>
  <div class="publish-review-detail-container">
    <div class="detail-header flex-center">
      <div class="header-left">
        <el-icon class="back-icon" size="18" @click="goBack">
          <Back />
        </el-icon>
        <div class="header-c">
          <div class="flex-center">
            <i class="icon icon-right-o header-status-icon" style="color: #50d4ab"></i>
            <span class="title">
              #{{ currentReview.runNumber }}
              {{ currentReview.templateName }}
            </span>
          </div>
          <div class="flex-center" style="margin-top: 12px">
            <span class="txt1">仓库和分支：</span>
            <span class="txt2">{{ currentReview.repoName }}</span>
            <img src="@/assets/images/pipeline/Branches.svg" class="subtitle-item-icon" alt="" />
            <span class="txt2">{{ currentReview.targetBranch }}</span>
          </div>
        </div>
      </div>
      <div>
        <el-button type="primary">执行</el-button>
      </div>
    </div>
    <el-tabs
      v-model="activeName"
      type="card"
      class="review-detail-tab"
    >
      <el-tab-pane name="detail" label="发布评审详情">
        <reviewDetail
          :currentReview="currentReview"
        />
      </el-tab-pane>
      <el-tab-pane name="history" label="执行历史">
        <executionHistory
          :currentReview="currentReview"
        />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Back } from '@element-plus/icons-vue';
import executionHistory from './executionHistory.vue';
import reviewDetail from './reviewDetail.vue';
const router = useRouter();
const route = useRoute();

const activeName = ref('');
const currentReview = ref({
  id: null,
  runNumber: null,
  templateName: '',
  repoName: '',
  targetBranch: '',
  type: ''
});

const goBack = () => {
  router.push({
    name: 'publishReview'
  })
};

onMounted(() => {
  const { query } = route.query;
  const tmp = Array.isArray(query) ? query[0] : query || '';
  currentReview.value = JSON.parse(decodeURIComponent(tmp));
  activeName.value = currentReview.value.type;
});

</script>

<style lang="less" scoped>
.publish-review-detail-container{
  height: 100%;
  padding: 16px 20px;
  .flex-center{
    display: flex;
    align-items: center;
  }
  .detail-header{
    justify-content: space-between;
    margin-bottom: 20px;
    .header-left{
      display: flex;
      align-items: baseline;
      .back-icon{
        cursor: pointer;
        margin-right: 6px;
        &:hover{
          color: #4971ff;
        }
      }
      .icon{
        margin-right: 6px;
      }
      .title{
        font-size: 16px;
        color: #000;
      }
      .txt1{
        color: #666;
      }
      .txt2{
        color: #333;
      }
      img{
        height: 16px;
        width: auto;
        margin-left: 5px;
        margin-right: 5px;
      }
    }
  }
}
</style>
<style lang="less">
.publish-review-detail-container{
  .review-detail-tab{
    .el-tabs__header{
      width: 100%;
      height: 60px;
      background-color: #ffffff;
      border-radius: 4px;
      border: none;
      padding-left: 20px;
      .el-tabs__nav {
        border: none;
      }
      .el-tabs__item {
        font-size: 16px;
        font-weight: bold;
        line-height: 60px;
        height: 58px;
        border-left: none;
        border-bottom: 2px solid transparent;
        padding: 0px !important;
        margin-right: 60px;
        &:hover {
          color: #4971ff;
        }
        &.is-active {
          color: #4971ff;
          border-color: #4971ff;
        }
      }
    }
    .el-tabs__content{
      padding: 20px;
      background-color: #ffffff;
      border-radius: 4px;
    }
  }
}
</style>