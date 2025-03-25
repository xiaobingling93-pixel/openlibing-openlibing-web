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
          <div class="item-value">{{ dataList[item.prop] || '--' }}</div>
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
        <fieldset v-if="dataList.haveVirusScan === 1" class="fieldset">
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
              @handleCellClick="handleCellClick"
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
              <div class="decision-user">决策人：<span>{{ dataList.decisionUserName }}</span></div>
            </div>
          </legend>
          <div class="fieldset-content">
            <el-input
              type="textarea"
              v-model="dataList.decisionContent"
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
              @handleCellClick="handleCellClick"
            />
          </div>
        </fieldset>
      </div>
    </div>
    <el-dialog
      title="病毒扫描结果"
      v-model="showVirusScanDialog"
      destroy-on-close
      append-to-body
      width="1100px"
    >
      <publishTable
        :data-list="dataList.scanVirusScanVoList"
        :columns="virusScanDialogColumns"
        :hidePagination="true"
      ></publishTable>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, toRefs } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAppStore } from '@/stores/app';
const router = useRouter();
const route = useRoute();
const app = useAppStore();
import reviewPartHeader from './components/reviewPartHeader.vue';
import publishTable from '../components/publishTable.vue';
import {
  baseInfoConfig,
  virusScanColumns,
  virusScanDialogColumns,
  publishWarehouseColumns,
  virusScanResultColors,
} from './config.ts';
import { 
  getPublishReviewDetailById,
} from '@/api/api';
const isPartHide = ref({
  baseInfo: false
});

const currentReview = ref({
  id: null,
  runNumber: null,
  templateName: '',
  repoName: '',
  targetBranch: '',
  type: ''
});
const dataList = ref({
  decisionContent: '',
  scanVirusScanVoList: []
});
const showVirusScanDialog = ref(false);

const togglePartShow = (prop) => {
  isPartHide.value[prop] = !isPartHide.value[prop];
};
const getDetailData = () => {
  getPublishReviewDetailById(
    {
      params: {
        projectId: '100141' || app.projectInfo?.projectId,
        reviewId: 5 || currentReview.value.id,
      }
    },
  ).then(res => {
    const { code, data } = res;
    if(code === 200) {
      const { scanVirusScanVoSum, releaseUrl } = data;
      data.virusScanTableData = scanVirusScanVoSum ? [scanVirusScanVoSum] : [];
      data.publishWarehouseTableData = releaseUrl ? formatObjectToArray(JSON.parse(releaseUrl)) : [];
      dataList.value = data || {};
    }
  });
};

const formatObjectToArray = (data) => {
  let result = [];
  for (const [key, value] of Object.entries(data)) {
    result.push({ label: key, url: value });
  }
  return result;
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

const functionsMap = {
  openVirusScanDialog: (prop, data) => {
    showVirusScanDialog.value = true;
    dataList.value.scanVirusScanVoList.forEach(item => {
      item.virusScanResultColor = virusScanResultColors.value[item.scanResult] || 'white';
    });
  },
  goPath: (prop, data) => {
    
  }
};

const handleCellClick = (fnName, { prop, data }) => {
  const func = functionsMap[fnName];
  if (typeof func === 'function') {
    func(prop, data);
  }
};


onMounted(() => {
  const { query } = route.query;
  const tmp = Array.isArray(query) ? query[0] : query || '';
  currentReview.value = JSON.parse(decodeURIComponent(tmp));
  getDetailData();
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