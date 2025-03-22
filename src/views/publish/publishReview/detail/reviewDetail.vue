<template>
  <div class="review-detail-container">
    <div class="detail-part">
      <reviewPartHeader 
        label="基本信息"
        prop="baseInfo"
        :isHide="isPartHide.baseInfo"
        @togglePart="togglePartShow"
      />
      <div v-if="!isPartHide.baseInfo" class="part baseinfo-content">
        <div
          v-for="(item, index) in baseInfoConfig"
          :key="index"
          class="baseinfo-item"
        >
          <div class="item-label">{{ item.label }}：</div>
          <div class="item-value">{{ dataList[item.prop] }}</div>
        </div>
        <div class="baseinfo-item">
          <div class="item-label">参数：</div>
          <div class="item-value link">查看详情</div>
        </div>
      </div>
    </div>
    <div class="detail-part">
      <reviewPartHeader 
        label="质量信息"
        prop="quality"
        :isHide="isPartHide.quality"
        @togglePart="togglePartShow"
      />
      <div v-if="!isPartHide.quality" class="part">
        <fieldset class="fieldset">
          <legend class="legend">
            <div class="legend-label">病毒扫描</div>
            <div class="legend-value">
              <el-button
                type="primary"
                @click="handleVirusScanning"
              >执行</el-button>
            </div>
          </legend>
          <div class="fieldset-content">
            <publishTable 
              :data-list="dataList.virusScanTableData"
              :columns="virusScanColumns"
              :hidePagination="true"
            />
          </div>
        </fieldset>
      </div>
    </div>
    <div class="detail-part">
      <reviewPartHeader 
        label="评审信息"
        prop="reviewInfo"
        :isHide="isPartHide.reviewInfo"
        @togglePart="togglePartShow"
      />
      <div v-if="!isPartHide.reviewInfo" class="part">
        <fieldset class="fieldset">
          <legend class="legend">
            <div class="legend-label">发布决策</div>
            <div class="legend-value">
              <div class="decision-user">决策人：<span>{{ dataList.decisionUser }}</span></div>
            </div>
          </legend>
          <div class="fieldset-content">
            <el-input
              type="textarea"
              v-model="dataList.decisionInfo"
              :rows="4"
              maxlength="200"
              placeholder="请输入决策内容"
            ></el-input>
            <el-button
              type="primary"
              @click="handleDecisionMake"
            >同意发布</el-button>
          </div>
        </fieldset>
      </div>
    </div>
    <div class="detail-part">
      <reviewPartHeader 
        label="发布信息"
        prop="publishInfo"
        :isHide="isPartHide.publishInfo"
        @togglePart="togglePartShow"
      />
      <div v-if="!isPartHide.publishInfo" class="part">
        <fieldset class="fieldset">
          <legend class="legend">
            <div class="legend-label">发布仓地址</div>
          </legend>
          <div class="fieldset-content">
            <publishTable 
              :data-list="dataList.publishWarehouseTableData"
              :columns="publishWarehouseColumns"
              :hidePagination="true"
              @goPath="goPath"
            />
          </div>
        </fieldset>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
const router = useRouter();
const route = useRoute();
import reviewPartHeader from './components/reviewPartHeader.vue';
import publishTable from '../components/publishTable.vue';
import { 
  getPublishReviewDetailById,
} from '@/api/api';
const isPartHide = ref({
  baseInfo: false
});
const baseInfoConfig = ref([
  { label: '仓库', prop: 'repo' },
  { label: '分支', prop: 'branch' },
  { label: '触发来源', prop: 'source' },
  { label: '开始时间', prop: 'startTime' },
  { label: '执行时长', prop: 'time' },
]);
const virusScanColumns = ref([
  { label: '总数', prop: 'total' },
  { label: '成功', prop: 'pass' },
  { label: '失败', prop: 'fail' },
]);
const publishWarehouseColumns = ref([
  { label: 'URL', prop: 'url', fnName: 'goPath' },
]);
const currentReviewId = ref('');
const dataList = ref({
  repo: 'infrastructure',
  branch: 'main',
  source: '手动触发 codearts',
  startTime: '2025-03-03 22:16:32',
  time: '0h 2m 43s',
  virusScanTableData: [],
  decisionUser: '2222',
  decisionInfo: '',
  publishWarehouseTableData: []
});

const togglePartShow = (prop) => {
  isPartHide.value[prop] = !isPartHide.value[prop];
};
const getDetailData = () => {
  getPublishReviewDetailById(
    {
      params: {
        reviewId: currentReviewId.value,
      }
    },
  ).then(res => {
    const { code, data } = res;
    if(code === 200) {
      dataList.value = data || {};
    }
  });
};
// 病毒扫描
const handleVirusScanning = () => {
  //
};
// 发布决策
const handleDecisionMake = () => {
  //
};
const goPath = () => {
  //
};

onMounted(() => {
  const { id } = route.query;
  currentReviewId.value = Array.isArray(id) ? id[0] : id || '';
});

</script>

<style lang="less" scoped>
.review-detail-container{
  .detail-part{
    margin-bottom: 20px;
    &:last-child{
      margin-bottom: 0;
    }
    .part{
      padding-left: 28px;
    }
    .fieldset{
      width: 100%;
      padding: 15px 20px;
      border: 1px solid #d9d9d9;
      border-radius: 4px;
      .legend{
        display: flex;
        align-items: center;
        padding: 0 15px;
        .legend-label{
          color: #333333;
          font-weight: 700;
        }
        .legend-value{
          margin-left: 12px;
          .decision-user{
            color: #666666;
            background-color: #f2f4fc;
            border-radius: 4px;
            padding: 8px 13px;
            span{
              color: #333333;
            }
          }
        }
      }
      .fieldset-content{
        .el-textarea{
          margin-bottom: 12px;
        }
      }
    }
  }
  .baseinfo-content{
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    .baseinfo-item{
      height: 40px;
      width: calc(50% - 10px);
      display: flex;
      align-items: center;
      .item-label{
        color: #666666;
        width: 70px;
        text-align: right;
      }
      .item-value{
        color: #333333;
        &.link{
          cursor: pointer;
          color: #4971ff;
        }
      }
    }
  }
}
</style>