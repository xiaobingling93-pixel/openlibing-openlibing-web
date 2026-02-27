<template>
  <div class="review-detail-container">
    <div class="detail-part">
      <reviewPartHeader
        label="基本信息"
        prop="baseInfo"
        :is-hide="isPartHide.baseInfo"
        @toggle-part="togglePartShow"
      />
      <div v-if="!isPartHide.baseInfo" class="part">
        <basicInformation
          :data-list="dataList"
          @data-change="dataChange"
          @field-data-change="fieldDataChange"
          @template-id-change="templateIdChange"
        />
      </div>
    </div>
    <div
      v-if="dataList.haveReview === 1 && dataList.reviewStatus !== -1"
      class="detail-part"
    >
      <reviewPartHeader
        label="评审信息"
        prop="field"
        :is-hide="isPartHide.field"
        @toggle-part="togglePartShow"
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
              :data-list="dataList.fieldItemList"
              @refresh="getDetailData"
            />
          </div>
        </fieldset>
      </div>
    </div>
    <div
      v-if="dataList.reviewStatus !== -1 && dataList.reviewStatus !== 0"
      class="detail-part"
      v-loading="isPublishing"
      element-loading-text="发布中，请稍候..."
    >
      <reviewPartHeader
        label="发布信息"
        prop="publishInfo"
        :is-hide="isPartHide.publishInfo"
        @toggle-part="togglePartShow"
      />
      <div v-if="!isPartHide.publishInfo" class="part">
        <fieldset
          v-if="dataList.reviewStatus === 1 && !isPublishing"
          class="fieldset"
        >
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
              :disabled="getStatus('reviewStatus') === 'execute_success'"
              label-width="auto"
              label-position="top"
            >
              <el-form-item label="决策意见" prop="decisionContent">
                <el-input
                  type="textarea"
                  v-model="dataList.decisionContent"
                  :rows="4"
                  maxlength="200"
                  placeholder="请输入决策内容"
                />
              </el-form-item>
              <runParameterConfiguration
                v-if="dataList.releaseMethodList.includes('1')"
                :data="dataList"
                @change="getRunParameter"
              />
            </el-form>
            <el-button
              v-if="getStatus('reviewStatus') !== 'execute_success'"
              type="primary"
              v-uem-record="{ operationModule: '发布决策内容' }"
              @click="handlePublishDecision"
            >
              同意发布
            </el-button>
          </div>
        </fieldset>
        <fieldset
          v-if="
            isPublishing
            || dataList.reviewStatus === 2
            || dataList.reviewStatus === 3
          "
          class="fieldset"
        >
          <legend class="legend">
            <div class="legend-label">
              <statusIcon :status="getStatus('reviewStatus')" />
              发布软件包
            </div>
          </legend>
          <div class="fieldset-content">
            <publishTable
              :data-list="dataList.releaseResultList"
              :columns="publishWarehouseColumns"
              :hide-pagination="true"
              @handle-cell-click="handleCellClick"
            />
          </div>
        </fieldset>
      </div>
    </div>
    <div class="buttons" v-if="isDataOwner && dataList.reviewStatus === -1">
      <el-tooltip
        effect="dark"
        :disabled="!isVirusScanning"
        content="软件包扫描进行中"
        placement="top"
      >
        <el-button
          type="primary"
          v-uem-record="{ operationModule: '保存发布评审' }"
          @click="saveReview"
          :loading="saveLoading"
          :disabled="submitLoading || isVirusScanning"
        >
          保存
        </el-button>
      </el-tooltip>
      <el-tooltip
        effect="dark"
        :disabled="!isVirusScanning"
        content="软件包扫描进行中"
        placement="top"
      >
        <el-button
          type="primary"
          v-uem-record="{ operationModule: '发起评审' }"
          @click="submitReview"
          :loading="submitLoading"
          :disabled="saveLoading || isVirusScanning"
        >
          发起评审
        </el-button>
      </el-tooltip>
    </div>
  </div>
</template>
<script setup lang="ts">
import type { FormInstance } from 'element-plus';

import { computed, onBeforeUnmount, ref, watch, provide, readonly } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import {
  getPublishReviewDetailById,
  submitPublishReview,
  triggerReleaseDecision,
  updatePublishReview,
} from '@/api/api';
import useRouterActive from '@/hooks/routerActive.js';
import { useAppStore } from '@/stores/app';
import { goToNotice } from '@/utils/until.js';
import { ElMessage } from 'element-plus';

import publishTable from '../components/publishTable.vue';
import {
  publishWarehouseColumns,
  releaseReviewStatusConfig,
  reviewStatusConfig,
  virusScanStatusConfig,
} from '../config.ts';
import basicInformation from './components/basicInformation.vue';
import publishReviewField from './components/publishReviewField.vue';
import reviewPartHeader from './components/reviewPartHeader.vue';
import runParameterConfiguration from './components/runParameterConfiguration.vue';
import statusIcon from './components/statusIcon.vue';

const releaseMethodMap = {
  '1': '自定义发布方式(华为云流水线)',
  '2': '代码仓发行版',
  '3': 'PYPI',
};

const router = useRouter();
const route = useRoute();
const app = useAppStore();
const isPartHide = ref({
  baseInfo: false,
});

const active = useRouterActive();
const dataList = ref({
  decisionContent: '',
  statusList: {},
  releaseMethod: '',
  releaseMethodList: [],
});
const releaseTimer = ref(null);
const runParameterList = ref([]);

const publishDecisionFormRef = ref<FormInstance>();
const fieldData = ref([]);

const togglePartShow = (prop) => {
  isPartHide.value[prop] = !isPartHide.value[prop];
};
const getDetailData = () => {
  const { reviewId, pipelineId, pipelineRunId } = route.query;
  if (!reviewId && !pipelineId) {
    clearReleaseInterval();
    return;
  }
  getPublishReviewDetailById(
    {
      params: {
        projectId: app.projectInfo?.projectId,
        reviewId,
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
        const { id, releaseResultList, cicdPipelineId, cicdPipelineRunId } = data;
        data.releaseResultList =
          releaseResultList?.map((item) => {
            return {
              ...item,
              releaseMethod: releaseMethodMap[item.releaseMethod],
            };
          }) || [];
        data.releaseMethodList = data.releaseMethod?.split(',') || [];
        data.softwareDownloadType = data.softwareDownloadType || 1;
        data.tagSource = data.tagSource || 1;
        if (data.virusScanStatus === 3) {
          // status=3表示扫描失败，若子项中没有scanResult则默认该项失败
          (data.scanVirusScanVoList || []).forEach((v) => {
            if (!v.scanResult) {
              v.scanResult = 'failed';
            }
          });
        }
        dataList.value = data || {};
        formatTimer(); // dataList.value.statusList 在这里赋值
        if (!reviewId) {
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
    .catch(() => {
      dataList.value = {
        decisionContent: '',
        statusList: {},
        releaseMethod: '',
        releaseMethodList: [],
      };
    });
};

const getStatus = (prop) => {
  const statusList = dataList.value?.statusList;
  return statusList?.[prop];
};

const formatTimer = () => {
  const statusList = {};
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
  switch (prop) {
    case 'releaseReviewStatus': {
      return releaseReviewStatusConfig.value[val];
    }
    case 'reviewStatus': {
      return reviewStatusConfig.value[val];
    }
    case 'virusScanStatus': {
      return virusScanStatusConfig.value[val];
    }
    default: {
      return '';
    }
  }
};

// 开启定时器
const startReleaseInterval = () => {
  clearReleaseInterval();
  releaseTimer.value = setInterval(() => {
    getDetailData();
  }, 20 * 1000);
};

// 关闭定时器
const clearReleaseInterval = () => {
  if (releaseTimer.value) {
    clearInterval(releaseTimer.value);
    releaseTimer.value = null;
  }
};

const getRunParameter = (value) => {
  runParameterList.value = value;
};

const isPublishRequested = ref(false);
// 发布决策
const handlePublishDecision = () => {
  if (dataList.value.releaseMethodList.includes('1')) {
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
      isPublishRequested.value = true;
      ElMessage({
        type: 'success',
        message: '发布成功',
        duration: 2000,
        onClose() {
          getDetailData();
        },
      });
    }
  });
};

const handlePublishReleaseDecision = () => {
  if (!publishDecisionFormRef.value) {
    return;
  }
  publishDecisionFormRef.value.validate((valid) => {
    if (valid) {
      const { decisionContent } = dataList.value;
      triggerReleaseDecision({
        params: {
          projectId: app.projectInfo?.projectId,
          userId: '0573028e21854971bc7930cd84acc09e',
        },
        data: {
          decisionContent: decisionContent || '',
          reviewId: route.query.reviewId || '',
        },
      }).then((res) => {
        if (res.code === 200) {
          isPublishRequested.value = true;
          ElMessage({
            type: 'success',
            message: '发布成功',
            duration: 2000,
            onClose() {
              getDetailData();
            },
          });
        }
      });
    }
  });
};

const functionsMap = {
  goPath: (prop, data) => {
    if (data.softwareReleaseUrl) {
      goToNotice(data.softwareReleaseUrl);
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
    ...data,
  };
};

const fieldDataChange = (data) => {
  fieldData.value = data;
};

const templateIdChange = (templateInfo) => {
  const {
    releaseMethod,
    id,
    pipelineId,
    haveVirusScan,
    haveReview,
    softwareDownloadType,
    obsBucketName,
    repoId,
  } = templateInfo;
  const pipelineName =
    templateInfo.pipelineName || templateInfo.pipelineId || '';
  const tmp = {
    pipelineId,
    pipelineName,
    haveVirusScan,
    haveReview,
    softwareDownloadType,
    obsBucketName,
    repoId,
    releaseMethod,
    releaseMethodList: releaseMethod?.split(',') || [],
    templateId: id,
  };
  dataList.value = {
    ...dataList.value,
    ...tmp,
  };
};

const saveLoading = ref(false);
const saveReview = async () => {
  if (saveLoading.value) {
    return;
  }
  saveLoading.value = true;
  const fieldList = JSON.parse(JSON.stringify(fieldData.value));
  const data = {
    ...dataList.value,
    fieldItemList: fieldList,
    softwareUrls:
      (dataList.value?.scanVirusScanVoList || []).map(v => v.filePath),
  };
  updatePublishReview({
    params: {
      projectId: app.projectInfo?.projectId,
    },
    data,
  }).then(res => {
    if (res.code === 200) {
      ElMessage({
        type: 'success',
        message: `已保存评审！${
          data.scanVirusScanVoList?.length > 0 ? '开始进行软件包扫描，请稍候' : ''
        }`,
        duration: 2000,
        onClose() {
          saveLoading.value = false;
          getDetailData();
        },
      });
    } else {
      saveLoading.value = false;
    }
  }).catch(() => {
    saveLoading.value = false;
  });
};

const submitLoading = ref(false);
const submitReview = async () => {
  if (submitLoading.value) {
    return;
  }
  submitLoading.value = true;
  const fieldList = JSON.parse(JSON.stringify(fieldData.value));
  submitPublishReview({
    params: {
      projectId: app.projectInfo?.projectId,
    },
    data: {
      ...dataList.value,
      fieldItemList: fieldList,
      softwareUrls:
        (dataList.value?.scanVirusScanVoList || []).map(v => v.filePath),
    },
  }).then(res => {
    if (res.code === 200) {
      ElMessage({
        type: 'success',
        message: '已发起评审！',
        duration: 2000,
        onClose() {
          submitLoading.value = false;
          getDetailData();
        },
      });
    } else {
      submitLoading.value = false;
    }
  }).catch(() => {
    submitLoading.value = false;
  });
};

const isVirusScanning = computed(
  () => dataList.value?.virusScanStatus === 1
);

const isPublishing = computed(() => {
  if (dataList.value.releaseMethodList.includes('1')) {
    // 自定义发布目前会自动发布，直接无视decisionStatus
    return dataList.value.reviewStatus === 1;
  }
  return (dataList.value.decisionStatus === 1 || isPublishRequested.value) &&
    dataList.value.reviewStatus === 1;
});

const isDataOwner = computed(
  () => dataList.value?.creatorId === app?.user?.userId
);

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

provide('reviewSaveLoadingInjectionKey', readonly(saveLoading));
provide('reviewSubmitLoadingInjectionKey', readonly(submitLoading));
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
