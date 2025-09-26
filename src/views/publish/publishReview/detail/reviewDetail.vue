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
        <div class="baseinfo-item">
          <div class="item-label">tag：</div>
          <el-input
            v-model="reviewTag"
            placeholder="请输入软件包路径，示例：25.09/firmware"
          ></el-input>
          <div class="icons">
            <el-tooltip
              class="box-item"
              effect="dark"
              content="取消"
              placement="top"
            >
              <el-button
                text
                v-uem-record="{ operationModule: '取消修改tag' }"
                @click="cancelReviewTag"
              >
                <i class="icon icon-forbid-2"></i>
              </el-button>
            </el-tooltip>
            <el-tooltip
              class="box-item"
              effect="dark"
              content="确定"
              placement="top"
            >
              <el-button
                text
                v-uem-record="{ operationModule: '确定修改tag' }"
                @click="saveTag"
              >
                <i class="icon icon-right"></i>
              </el-button>
            </el-tooltip>
          </div>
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
            <div class="legend-label">
              <statusIcon :status="getStatus('virusScanStatus')" />
              病毒扫描
            </div>
            <div v-if="canHandle('platform_release_safeScan')" class="legend-value">
              <el-button
                type="primary"
                v-uem-record="{ operationModule: '执行病毒扫描' }"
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
    <div v-if="dataList.haveReview === 1" class="detail-part">
      <reviewPartHeader 
        label="评审信息"
        prop="field"
        :isHide="isPartHide.field"
        @togglePart="togglePartShow"
      />
      <div v-if="!isPartHide.field" class="part">
        <fieldset class="fieldset">
          <legend class="legend">
            <div class="legend-label">
              <statusIcon :status="getStatus('releaseReviewStatus')" />
              发布评审
            </div>
          </legend>
          <div class="fieldset-content">
            <reviewField
              :dataList="dataList.fieldReviewDTOList"
              @refresh="getDetailData"
            />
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
            <div class="legend-label">发布决策</div>
            <div class="legend-value">
              <div v-if="dataList.decisionUserName" class="decision-user">
                决策仓库角色：<span>{{ dataList.decisionUserName }}</span>
              </div>
            </div>
          </legend>
          <div class="fieldset-content">
            <el-form
              ref="publishDecisionFormRef"
              :model="dataList"
              :rules="publishDecisionRules"
              :disabled="getStatus('reviewStatus') === 'execute_success'"
              label-width="auto"
            >
              <template v-if="dataList.releaseMethod === 2">
                <el-form-item label="tag 名称" prop="tagName">
                  <el-input
                    v-model="dataList.tagName"
                    placeholder="请输入tag名称"
                  />
                </el-form-item>
                <el-form-item label="Release 名称" prop="releaseName">
                  <el-input
                    v-model="dataList.releaseName"
                    placeholder="请输入Release名称"
                  />
                </el-form-item>
                <el-form-item label="Release 描述" prop="releaseDescription">
                  <el-input
                    v-model="dataList.releaseDescription"
                    placeholder="请输入Release描述"
                  />
                </el-form-item>
              </template>
              <el-form-item label="决策意见" prop="decisionContent">
                <el-input
                  type="textarea"
                  v-model="dataList.decisionContent"
                  :rows="4"
                  maxlength="200"
                  placeholder="请输入决策内容"
                ></el-input>
              </el-form-item>
              <runParameterConfiguration
                v-if="dataList.releaseMethod === 1"
                :data="dataList"
                @change="getRunParameter"
              />
            </el-form>
            <el-button
              v-if="getStatus('reviewStatus') !== 'execute_success'" 
              type="primary"
              v-uem-record="{ operationModule: '发布决策内容' }"
              @click="handlePublishDecision"
            >同意发布</el-button>
          </div>
        </fieldset>
        <fieldset class="fieldset">
          <legend class="legend">
            <div class="legend-label">
              <statusIcon :status="getStatus('reviewStatus')" />
              发布软件包
            </div>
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
import { ref, watch, onBeforeUnmount, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAppStore } from '@/stores/app';
const router = useRouter();
const route = useRoute();
const app = useAppStore();
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import reviewPartHeader from './components/reviewPartHeader.vue';
import statusIcon from './components/statusIcon.vue';
import publishTable from '../components/publishTable.vue';
import reviewField from './components/reviewField.vue';
import runParameterConfiguration from './components/runParameterConfiguration.vue';
import { goToNotice } from '@/utils/until.js';
import {
  baseInfoConfig,
  virusScanColumns,
  virusScanDialogColumns,
  publishWarehouseColumns,
  virusScanResultColors,
  virusScanStatusConfig,
  reviewStatusConfig,
  releaseReviewStatusConfig,
} from './config.ts';
import { 
  getPublishReviewDetailById,
  triggerPublishVirusScan,
  triggerReleaseDecision,
  savePublishReviewDetailTag,
} from '@/api/api';
const isPartHide = ref({
  baseInfo: false
});
import useRouterActive from '@/hooks/routerActive.js';

const active = useRouterActive();
const currentReview = ref({
  reviewId: null,
  templateId: null,
  runNumber: null,
  templateName: '',
  repoName: '',
  targetBranch: '',
  type: '',
  pipelineId: '',
  pipelineRunId: '',
});
const dataList = ref({
  decisionContent: '',
  scanVirusScanVoList: [],
  statusList: {},
  tagName: '',
  releaseName: '',
  releaseDescription: '',
  reviewTag: '',
  releaseMethod: null
});
const showVirusScanDialog = ref(false);
const releaseTimer = ref(null);
const runParameterList = ref([]);
const reviewTag = ref('');

const publishDecisionFormRef = ref<FormInstance>();
const publishDecisionRules = reactive<FormRules<any>>({
  tagName: [
    { required: true, message: '请输入', trigger: 'blur' }
  ],
  releaseName: [
    { required: true, message: '请输入', trigger: 'blur' }
  ],
  releaseDescription: [
    { required: true, message: '请输入', trigger: 'blur' }
  ],
});

const togglePartShow = (prop) => {
  isPartHide.value[prop] = !isPartHide.value[prop];
};
const getDetailData = () => {
  const { reviewId, pipelineId, pipelineRunId } = currentReview.value;
  getPublishReviewDetailById(
    {
      params: {
        projectId: app.projectInfo?.projectId,
        reviewId: reviewId,
        cicdPipelineId: pipelineId || '',
        cicdPipelineRunId: pipelineRunId || '',
      }
    },
    {
      enabledAuth: active.value,
    },
  ).then(res => {
    const { code, data } = res;
    if(code === 200) {
      const { id, templateId, scanVirusScanVoSum, releaseUrl, cicdPipelineId, cicdPipelineRunId } = data;
      data.virusScanTableData = scanVirusScanVoSum ? [scanVirusScanVoSum] : [];
      data.publishWarehouseTableData = releaseUrl ? formatReleaseUrl(releaseUrl) : [];
      dataList.value = data || {};
      reviewTag.value = data.reviewTag || '';
      currentReview.value = {
        ...currentReview.value,
        reviewId: id,
        templateId,
        pipelineId: cicdPipelineId,
        pipelineRunId: cicdPipelineRunId
      }
      formatTimer();
      router.push({
        path: route.path,
        query: { query: encodeURIComponent(JSON.stringify(currentReview.value)) }
      })
    }
  }).catch(err => {
    dataList.value = {
      decisionContent: '',
      scanVirusScanVoList: [],
      statusList: {},
      tagName: '',
      releaseName: '',
      releaseDescription: '',
      reviewTag: '',
      releaseMethod: null
    };
  });
};

const getStatus = (prop) => {
  const statusList = dataList.value?.statusList;
  return statusList?.[prop];
};

const formatTimer = () => {
  let statusList = {};
  const showStatusArray = [
    'virusScanStatus', 'reviewStatus', 'releaseReviewStatus'
  ];
  showStatusArray.forEach(arr => {
    const val = dataList.value?.[arr];
    statusList[arr] = getStatusValue(arr, val) || 'can_execute';
  });
  dataList.value.statusList = statusList;
  if(Object.values(statusList).includes('executing')) {
    startReleaseInterval();
  } else {
    clearReleaseInterval();
  }
};

const getStatusValue = (prop, val) => {
  if(prop === 'virusScanStatus') {
    return virusScanStatusConfig.value[val];
  } else if(prop === 'reviewStatus') {
    return reviewStatusConfig.value[val];
  } else if(prop === 'releaseReviewStatus') {
    return releaseReviewStatusConfig.value[val];
  } else {
    return '';
  }
};

// 开启定时器
const startReleaseInterval = () => {
  clearReleaseInterval();
  releaseTimer.value = setInterval(() => {
    getDetailData();
  }, 30 * 1000);
};

// 关闭定时器
const clearReleaseInterval = () => {
  if (releaseTimer.value) {
    clearInterval(releaseTimer.value);
    releaseTimer.value = null;
  }
};

const formatReleaseUrl = (data) => {
  let res = [];
  const arr = data.split(',');
  arr.forEach(item => {
    res.push({
      url: item
    })
  })
  return res;
};

// 病毒扫描
const handleVirusScanning = () => {
  triggerPublishVirusScan(
    {
      params: {
        projectId: app.projectInfo?.projectId,
        reviewId: currentReview.value.reviewId,
      }
    }
  ).then(res => {
    if(res.code === 200) {
      ElMessage({
        type: 'success',
        message: '执行成功',
      });
      getDetailData();
    }
  })
};

const getRunParameter = (value) => {
  runParameterList.value = value;
};

// 发布决策
const handlePublishDecision = () => {
  if(dataList.value.releaseMethod === 1) {
    handlePublishPipelineDecision();
  } else {
    handlePublishReleaseDecision();
  }
};

const handlePublishPipelineDecision = () => {
  const { decisionContent } = dataList.value;
  triggerReleaseDecision(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        decisionContent: decisionContent || '',
        reviewId: currentReview.value.reviewId,
        releasePipelineParams: runParameterList.value
      }
    }
  ).then(res => {
    if(res.code === 200) {
      ElMessage({
        type: 'success',
        message: '发布成功',
      });
      getDetailData();
    }
  })
};

const handlePublishReleaseDecision = () => {
  if (!publishDecisionFormRef.value) {
    return;
  }
  publishDecisionFormRef.value.validate((valid) => {
    if (valid) {
      const { decisionContent, tagName, releaseName, releaseDescription } = dataList.value;
      triggerReleaseDecision(
        {
          params: {
            projectId: app.projectInfo?.projectId,
          },
          data: {
            decisionContent: decisionContent || '',
            tagName,
            releaseName,
            releaseDescription,
            reviewId: currentReview.value.reviewId,
          }
        }
      ).then(res => {
        if(res.code === 200) {
          ElMessage({
            type: 'success',
            message: '发布成功',
          });
          getDetailData();
        }
      })
    }
  })
};

const functionsMap = {
  openVirusScanDialog: (prop, data) => {
    showVirusScanDialog.value = true;
    dataList.value.scanVirusScanVoList.forEach(item => {
      item.virusScanResultColor = virusScanResultColors.value[item.scanResult] || 'white';
    });
  },
  goPath: (prop, data) => {
    if(data.url) {
      goToNotice(data.url);
    };
  }
};

const handleCellClick = (fnName, { prop, data }) => {
  const func = functionsMap[fnName];
  if (typeof func === 'function') {
    func(prop, data);
  }
};

const getParams = () => {
  const { query } = route.query;
  const tmp = Array.isArray(query) ? query[0] : query || '';
  currentReview.value = tmp ? JSON.parse(decodeURIComponent(tmp)) : {};
  const { reviewId } = currentReview.value;
  currentReview.value.reviewId = (reviewId || reviewId === 0) ? reviewId : ''
};

const saveTag = () => {
  savePublishReviewDetailTag(
    {
      params: {
        projectId: app.projectInfo?.projectId,
        reviewId: currentReview.value.reviewId,
        reviewTag: reviewTag.value
      }
    }
  ).then(res => {
    if(res.code === 200) {
      getDetailData();
      ElMessage.success('已保存！');
    }
  })
};

const cancelReviewTag = () => {
  reviewTag.value = dataList.value.reviewTag || '';
};

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      getParams();
      getDetailData();
    }
  },
  {
    immediate: true,
  },
);

onBeforeUnmount(() => {
  clearReleaseInterval();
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
      margin-bottom: 25px;
      .legend{
        display: flex;
        align-items: center;
        padding: 0 15px;
        .legend-label{
          color: #333333;
          font-weight: 700;
          display: flex;
          align-items: center;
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
      .icons{
        display: flex;
        align-items: center;
        margin-left: 20px;
        .el-button{
          padding: 8px;
          .icon{
            font-size: 18px;
          }
        }
      }
    }
  }
}
</style>