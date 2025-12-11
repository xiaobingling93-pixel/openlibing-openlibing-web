<template>
  <div class="review-detail-container">
    <div class="detail-part">
      <reviewPartHeader
        label="基本信息"
        prop="baseInfo"
        :isHide="isPartHide.baseInfo"
        @togglePart="togglePartShow"
      />
      <div v-if="!isPartHide.baseInfo" class="part">
        <basicInformation
          :dataList="dataList"
          @dataChange="dataChange"
          @fieldDataChange="fieldDataChange"
          @templateIdChange="templateIdChange"
        />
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
            <div class="legend-label">
              <statusIcon :status="getStatus('virusScanStatus')" />
              病毒扫描
            </div>
            <div
              v-if="canHandle('platform_release_safeScan')"
              class="legend-value"
            >
              <el-button
                type="primary"
                v-uem-record="{ operationModule: '执行病毒扫描' }"
                @click="handleVirusScanning"
                >执行</el-button
              >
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
            <publishReviewField
              :dataList="dataList.fieldItemList"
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
              label-position="top"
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
              >同意发布</el-button
            >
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
    <div class="buttons" v-if="dataList.reviewStatus === -1">
      <el-button
        type="primary"
        v-uem-record="{ operationModule: '保存发布评审' }"
        @click="saveReview"
      >
        保存
      </el-button>
      <el-button
        type="primary"
        v-uem-record="{ operationModule: '发起评审' }"
        @click="submitReview"
      >
        发起评审
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount, reactive, computed } from 'vue';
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
import publishReviewField from './components/publishReviewField.vue';
import runParameterConfiguration from './components/runParameterConfiguration.vue';
import basicInformation from './components/basicInformation.vue';
import { goToNotice } from '@/utils/until.js';
import {
  virusScanColumns,
  publishWarehouseColumns,
  virusScanResultColors,
  virusScanStatusConfig,
  reviewStatusConfig,
  releaseReviewStatusConfig,
} from '../config.ts';
import {
  getPublishReviewDetailById,
  triggerPublishVirusScan,
  triggerReleaseDecision,
  updatePublishReview,
  submitPublishReview,
  getPublishReviewBasicInfoByTemplateId,
} from '@/api/api';
const isPartHide = ref({
  baseInfo: false,
});
import useRouterActive from '@/hooks/routerActive.js';

const active = useRouterActive();
const dataList = ref({
  decisionContent: '',
  statusList: {},
  tagName: '',
  releaseName: '',
  releaseDescription: '',
  releaseMethod: null,
});
const releaseTimer = ref(null);
const runParameterList = ref([]);

const publishDecisionFormRef = ref<FormInstance>();
const publishDecisionRules = reactive<FormRules<any>>({
  tagName: [{ required: true, message: '请输入', trigger: 'blur' }],
  releaseName: [{ required: true, message: '请输入', trigger: 'blur' }],
  releaseDescription: [{ required: true, message: '请输入', trigger: 'blur' }],
});
const fieldData = ref([]);

const togglePartShow = (prop) => {
  isPartHide.value[prop] = !isPartHide.value[prop];
};
const getDetailData = () => {
  const { reviewId, pipelineId, pipelineRunId } = route.query;
  if(!reviewId && !pipelineId) {
    clearReleaseInterval();
    return;
  };
  getPublishReviewDetailById(
    {
      params: {
        projectId: app.projectInfo?.projectId,
        reviewId: reviewId,
        cicdPipelineId: pipelineId || '',
        cicdPipelineRunId: pipelineRunId || '',
      },
    },
    {
      enabledAuth: active.value,
    },
  )
    .then((res) => {
      const { code, data } = res;
      if (code === 200) {
        const {
          id,
          scanVirusScanVoList,
          releaseUrl,
          cicdPipelineId,
          cicdPipelineRunId,
        } = data;
        data.virusScanTableData = scanVirusScanVoList
          ? scanVirusScanVoList.map(item => {
              return {
                ...item,
                virusScanResultColor: virusScanResultColors.value[item.scanResult] || 'lightBlue'
              }
            })
          : [];
        data.publishWarehouseTableData = releaseUrl
          ? formatReleaseUrl(releaseUrl)
          : [];
        dataList.value = data || {};
        formatTimer();
        if(!reviewId) {
          router.push({
            path: route.path,
            query: {
              reviewId: id,
              pipelineId: cicdPipelineId,
              pipelineRunId: cicdPipelineRunId,
            },
          });
        }
      }
    })
    .catch((err) => {
      dataList.value = {
        decisionContent: '',
        statusList: {},
        tagName: '',
        releaseName: '',
        releaseDescription: '',
        releaseMethod: null,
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
    'virusScanStatus',
    'reviewStatus',
    'releaseReviewStatus',
  ];
  showStatusArray.forEach((arr) => {
    const val = dataList.value?.[arr];
    statusList[arr] = getStatusValue(arr, val) || 'can_execute';
  });
  dataList.value.statusList = statusList;
  if (Object.values(statusList).includes('executing')) {
    startReleaseInterval();
  } else {
    clearReleaseInterval();
  }
};

const getStatusValue = (prop, val) => {
  if (prop === 'virusScanStatus') {
    return virusScanStatusConfig.value[val];
  } else if (prop === 'reviewStatus') {
    return reviewStatusConfig.value[val];
  } else if (prop === 'releaseReviewStatus') {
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
  arr.forEach((item) => {
    res.push({
      url: item,
    });
  });
  return res;
};

// 病毒扫描
const handleVirusScanning = () => {
  triggerPublishVirusScan({
    params: {
      projectId: app.projectInfo?.projectId,
      reviewId: route.query.reviewId || '',
    },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage({
        type: 'success',
        message: '执行成功',
      });
      getDetailData();
    }
  });
};

const getRunParameter = (value) => {
  runParameterList.value = value;
};

// 发布决策
const handlePublishDecision = () => {
  if (dataList.value.releaseMethod === 1) {
    handlePublishPipelineDecision();
  } else {
    handlePublishReleaseDecision();
  }
};

const handlePublishPipelineDecision = () => {
  const { decisionContent } = dataList.value;
  triggerReleaseDecision({
    params: {
      projectId: app.projectInfo?.projectId,
    },
    data: {
      decisionContent: decisionContent || '',
      reviewId: route.query.reviewId || '',
      releasePipelineParams: runParameterList.value,
    },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage({
        type: 'success',
        message: '发布成功',
      });
      getDetailData();
    }
  });
};

const handlePublishReleaseDecision = () => {
  if (!publishDecisionFormRef.value) {
    return;
  }
  publishDecisionFormRef.value.validate((valid) => {
    if (valid) {
      const { decisionContent, tagName, releaseName, releaseDescription } =
        dataList.value;
      triggerReleaseDecision({
        params: {
          projectId: app.projectInfo?.projectId,
        },
        data: {
          decisionContent: decisionContent || '',
          tagName,
          releaseName,
          releaseDescription,
          reviewId: route.query.reviewId || '',
        },
      }).then((res) => {
        if (res.code === 200) {
          ElMessage({
            type: 'success',
            message: '发布成功',
          });
          getDetailData();
        }
      });
    }
  });
};

const functionsMap = {
  goPath: (prop, data) => {
    if (data.url) {
      goToNotice(data.url);
    }
  },
};

const handleCellClick = (fnName, { prop, data }) => {
  const func = functionsMap[fnName];
  if (typeof func === 'function') {
    func(prop, data);
  }
};

const dataChange = (data) => {
  dataList.value = {
    ...dataList.value,
    ...data
  };
};

const fieldDataChange = (data) => {
  fieldData.value = data;
};

const templateIdChange = (templateId) => {
  getPublishReviewBasicInfoByTemplateId(
    {
      params: {
        projectId: app.projectInfo?.projectId,
        templateId: templateId,
      },
    }
  ).then(res => {
    if(res.code === 200) {
      dataList.value = {
        ...dataList.value,
        ...res.result
      };
    }
  });
};

const saveReview = () => {
  const fieldList = JSON.parse(JSON.stringify(fieldData.value));
  updatePublishReview(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        ...dataList.value,
        fieldItemList: fieldList,
      },
    }
  ).then(res => {
    if(res.code === 200) {
      ElMessage({
        type: 'success',
        message: '已保存评审！',
      });
      getDetailData();
    }
  })
};

const submitReview = () => {
  const fieldList = JSON.parse(JSON.stringify(fieldData.value));
  submitPublishReview(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        ...dataList.value,
        fieldItemList: fieldList,
      },
    }
  ).then(res => {
    if(res.code === 200) {
      ElMessage({
        type: 'success',
        message: '已发起评审！',
      });
    }
  })
};

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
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
.review-detail-container {
  .detail-part {
    margin-bottom: 20px;
    &:last-child {
      margin-bottom: 0;
    }
    .part {
      padding-left: 28px;
    }
    .fieldset {
      width: 100%;
      padding: 15px 20px;
      border: 1px solid #d9d9d9;
      border-radius: 4px;
      margin-bottom: 25px;
      .legend {
        display: flex;
        align-items: center;
        padding: 0 15px;
        .legend-label {
          color: #333333;
          font-weight: 700;
          display: flex;
          align-items: center;
        }
        .legend-value {
          margin-left: 12px;
          .decision-user {
            color: #666666;
            background-color: #f2f4fc;
            border-radius: 4px;
            padding: 8px 13px;
            span {
              color: #333333;
            }
          }
        }
      }
      .fieldset-content {
        .el-textarea {
          margin-bottom: 12px;
        }
      }
    }
  }
  .buttons{
    display: flex;
    justify-content: center;
    .el-button{
      width: 88px;
    }
  }
}
</style>
