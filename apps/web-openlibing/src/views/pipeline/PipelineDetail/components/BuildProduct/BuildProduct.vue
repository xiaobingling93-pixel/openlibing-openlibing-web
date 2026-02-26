<script setup>
import { computed, onBeforeUnmount, ref, toRefs, watch } from 'vue';

import {
  CaretBottom,
  CaretRight,
  CircleCheckFilled,
  CircleCloseFilled,
  Clock,
  InfoFilled,
  Loading,
  WarnTriangleFilled,
} from '@element-plus/icons-vue';

import { useAppStore } from '#/stores/app';

import BuildProductLabel from './BuildProductLabel.vue';
import BuildProductTable from './BuildProductTable.vue';
import { useBuildProductData } from './useBuildProductData';
import { retryObsProduct } from '@/api/pipeline/api';

const props = defineProps({
  pipelineId: { type: String, required: true },
  pipelineRunId: { type: String, required: true },
  stepRunIds: { type: String, default: '' },
  variant: { type: String, default: 'dialog' },
  active: { type: Boolean, default: true },
  disabledLoading: { type: Boolean, default: true },
  pipelineStatus: { type: String, default: '' },
  tableMaxHeight: { type: [String, Number], default: '' },
});
const { tableMaxHeight, variant } = toRefs(props);
const visible = defineModel({ default: false });
const app = useAppStore();
const { productData, loadBuildProducts } = useBuildProductData();
const isRefreshing = ref(false);
const pollTimer = ref(null);
const showStatusDetails = ref(false);
const isInitialLoading = ref(true);
const hasLoaded = ref(false);
const statusLabelMap = {
  ANALYZED: '分析成功',
  ANALYZING: '分析中',
  ANALYZE_FAILED: '分析失败',
  INITIALIZED: '等待分析',
};
const displayData = computed(() => ({
  message: productData.message || '',
  errorMessage: productData.errorMessage || '',
  totalCount: productData.totalCount || 0,
  successCount: productData.successCount || 0,
  failCount: productData.failCount || 0,
  analizingCount: productData.analizingCount || 0,
  initializedCount: productData.initializedCount || 0,
  obs_products: productData.obs_products || [],
}));

const pipelineRunning = computed(() => props.pipelineStatus === 'RUNNING');
const shouldPoll = computed(
  () =>
    pipelineRunning.value ||
    (displayData.value.analizingCount || 0) +
      (displayData.value.initializedCount || 0) >
      0,
);
const totalCount = computed(() => displayData.value.totalCount || 0);
const doneCount = computed(
  () =>
    (displayData.value.successCount || 0) + (displayData.value.failCount || 0),
);
const validProducts = computed(() =>
  (displayData.value.obs_products || []).filter(
    (item) => item?.productName && item?.url,
  ),
);
const statusInfo = computed(() => {
  const total = totalCount.value;
  const successCount = displayData.value.successCount || 0;
  const failCount = displayData.value.failCount || 0;
  const analizingCount = displayData.value.analizingCount || 0;
  const initializedCount = displayData.value.initializedCount || 0;
  const errorMessage = displayData.value.errorMessage || '';

  if (errorMessage) {
    return {
      type: 'failed',
      message: errorMessage,
      alertType: 'error',
    };
  }

  if (total === 0) {
    return {
      type: 'empty',
      message: pipelineRunning.value
        ? '暂无分析任务，运行中的任务待结束后分析'
        : '暂无分析任务',
      alertType: 'info',
    };
  }

  if (initializedCount === total) {
    return {
      type: 'waiting',
      message: displayData.value.message || '等待分析中，请稍候...',
      alertType: 'warning',
    };
  }

  if (analizingCount + initializedCount > 0) {
    return {
      type: 'running',
      message: pipelineRunning.value
        ? `任务分析中 ${doneCount.value} / ${total}，运行中的任务待结束后分析`
        : `任务分析中 ${doneCount.value} / ${total}`,
      alertType: 'info',
    };
  }

  const analyzedText =
    validProducts.value.length === 0
      ? '未检出产物'
      : `检出产物${validProducts.value.length}个`;

  const runningSuffix = pipelineRunning.value
    ? '，运行中的任务待结束后分析'
    : '';

  if (successCount === total) {
    return {
      type: 'success',
      message: `成功分析${successCount}个任务${runningSuffix}`,
      alertType: 'success',
    };
  }

  if (failCount === total) {
    return {
      type: 'failed',
      message: `${failCount}个任务分析失败${runningSuffix}`,
      alertType: 'error',
    };
  }

  return {
    type: 'warning',
    message: `任务分析完毕，成功${successCount}个，失败${failCount}个，${analyzedText}${runningSuffix}`,
    alertType: 'warning',
  };
});
const statusTypeMap = {
  ANALYZED: 'success',
  ANALYZING: 'running',
  ANALYZE_FAILED: 'failed',
  INITIALIZED: 'waiting',
};
const statusDetails = computed(() => {
  const map = new Map();
  const products = displayData.value.obs_products || [];
  products.forEach((item) => {
    const key = item?.taskName || '--';
    if (!map.has(key)) {
      map.set(key, {
        id: item?.id,
        taskName: key,
        statusLabel: item?.statusLabel || '--',
        notice: item?.notice || '',
        statusType: statusTypeMap[item?.status] || 'empty',
        analyzedCount: 0,
        status: item?.status,
      });
    }
    if (item?.status === 'ANALYZED' && item?.productName && item?.url) {
      map.get(key).analyzedCount += 1;
    }
  });
  return [...map.values()];
});
const statusIconMap = {
  waiting: Clock,
  running: Loading,
  success: CircleCheckFilled,
  failed: CircleCloseFilled,
  warning: WarnTriangleFilled,
  empty: InfoFilled,
};
const statusIcon = computed(
  () => statusIconMap[statusInfo.value.type] || InfoFilled,
);

const updatePolling = () => {
  if (shouldPoll.value) {
    if (pollTimer.value) return;
    pollTimer.value = window.setInterval(() => {
      loadBuildProducts({
        projectId: app.projectInfo?.projectId,
        pipelineId: props.pipelineId,
        pipelineRunId: props.pipelineRunId,
        stepRunIds: props.stepRunIds,
        disabledLoading: true,
      }).then(() => {
        if (!shouldPoll.value) {
          clearInterval(pollTimer.value);
          pollTimer.value = null;
        }
      });
    }, 5000);
  } else if (pollTimer.value) {
    clearInterval(pollTimer.value);
    pollTimer.value = null;
  }
};

const loadData = (options = {}) => {
  if (!hasLoaded.value) {
    isInitialLoading.value = true;
  }
  return loadBuildProducts({
    projectId: app.projectInfo?.projectId,
    pipelineId: props.pipelineId,
    pipelineRunId: props.pipelineRunId,
    stepRunIds: props.stepRunIds,
    disabledLoading: options.disabledLoading ?? props.disabledLoading,
  })
    .then(updatePolling)
    .finally(() => {
      if (!hasLoaded.value) {
        isInitialLoading.value = false;
        hasLoaded.value = true;
      }
    });
};

const refreshNow = () => {
  isRefreshing.value = true;
  loadData({ disabledLoading: props.disabledLoading }).finally(() => {
    isRefreshing.value = false;
  });
};
// 重试
const retryLoading = ref(false);
const retry = (row) => {
  retryLoading.value = true;
  let params = {
    id: row.id,
  };
  retryObsProduct({
    data: {
      projectId: app.projectInfo?.projectId,
    },
    params: params,
  })
    .then((res) => {
      retryLoading.value = false;
      if (res.code === 200) {
        refreshNow();
      }
    })
    .catch((err) => {
      retryLoading.value = false;
    });
};

if (props.variant === 'dialog') {
  watch(
    () => visible.value,
    (val) => {
      if (val) {
        loadData();
      } else if (pollTimer.value) {
        clearInterval(pollTimer.value);
        pollTimer.value = null;
      }
    },
  );
} else {
  watch(
    () => props.active,
    (val) => {
      if (val) {
        loadData();
      } else if (pollTimer.value) {
        clearInterval(pollTimer.value);
        pollTimer.value = null;
      }
    },
    { immediate: props.active },
  );
}

onBeforeUnmount(() => {
  if (pollTimer.value) {
    clearInterval(pollTimer.value);
    pollTimer.value = null;
  }
});
</script>
<template>
  <el-dialog
    v-if="variant === 'dialog'"
    title="产物列表"
    v-model="visible"
    destroy-on-close
    append-to-body
    width="1200"
    class="dialog-common"
  >
    <template #title>
      <span class="el-dialog__title">
        <BuildProductLabel />
      </span>
    </template>
    <el-skeleton :loading="isInitialLoading" animated>
      <template #template>
        <el-skeleton-item variant="rect" class="skeleton-card" />
        <el-skeleton-item variant="rect" class="skeleton-table" />
      </template>
      <template #default>
        <div
          class="build-product-card"
          :class="{ expanded: showStatusDetails }"
        >
          <el-alert
            class="build-product-header"
            :type="statusInfo.alertType"
            :closable="false"
          >
            <template #default>
              <div class="alert-content">
                <div class="status">
                  <el-button
                    v-if="totalCount > 0"
                    class="status-toggle"
                    text
                    size="small"
                    :icon="showStatusDetails ? CaretBottom : CaretRight"
                    @click="showStatusDetails = !showStatusDetails"
                  />
                  <el-icon class="status-icon" :class="statusInfo.type">
                    <component :is="statusIcon" />
                  </el-icon>
                  <span class="status-text">{{ statusInfo.message }}</span>
                </div>
                <div class="header-actions">
                  <el-button
                    type="primary"
                    size="small"
                    :loading="isRefreshing"
                    @click="refreshNow"
                  >
                    刷新
                  </el-button>
                </div>
              </div>
            </template>
          </el-alert>
          <div v-show="showStatusDetails" class="status-details">
            <el-table
              :data="statusDetails"
              size="small"
              class="status-details-table"
              :show-header="true"
              :max-height="220"
            >
              <el-table-column label="分析任务" prop="taskName" min-width="400">
                <template #default="scope">
                  <span class="status-details-task">
                    <el-tooltip placement="top" effect="dark">
                      <template #content>
                        <span>{{ scope.row.statusLabel }}</span>
                      </template>
                      <el-icon
                        class="status-icon"
                        :class="scope.row.statusType"
                      >
                        <component
                          :is="
                            statusIconMap[scope.row.statusType] || InfoFilled
                          "
                        />
                      </el-icon>
                    </el-tooltip>
                    <span>{{ scope.row.taskName }}</span>
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="分析结果" prop="notice" min-width="200">
                <template #default="scope">
                  <span v-if="scope.row.statusType === 'success'">
                    {{
                      scope.row.analyzedCount === 0
                        ? '未检出产物'
                        : `检出${scope.row.analyzedCount}个产物`
                    }}
                  </span>
                  <span v-else>{{ scope.row.notice || '--' }}</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" min-width="200">
                <template #default="{ row }">
                  <!-- <el-icon style="font-size: 16px" @click="retry(row)"
                    ><Refresh
                  /></el-icon> -->
                  <!-- <el-icon><RefreshRight /></el-icon> -->
                  <el-button
                    :loading="retryLoading"
                    size="small"
                    v-if="row.status === 'ANALYZE_FAILED'"
                    type="primary"
                    @click="retry(row)"
                    >重试</el-button
                  >
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
        <BuildProductTable
          :products="validProducts"
          :max-height="tableMaxHeight || '450px'"
        />
      </template>
    </el-skeleton>
  </el-dialog>
  <div v-else>
    <el-skeleton :loading="isInitialLoading" animated>
      <template #template>
        <el-skeleton-item variant="rect" class="skeleton-card" />
        <el-skeleton-item variant="rect" class="skeleton-table" />
      </template>
      <template #default>
        <div
          class="build-product-card"
          :class="{ expanded: showStatusDetails }"
        >
          <el-alert
            class="build-product-header"
            :type="statusInfo.alertType"
            :closable="false"
          >
            <template #default>
              <div class="alert-content">
                <div class="status">
                  <el-button
                    v-if="totalCount > 0"
                    class="status-toggle"
                    text
                    size="small"
                    :icon="showStatusDetails ? CaretBottom : CaretRight"
                    @click="showStatusDetails = !showStatusDetails"
                  />
                  <el-icon class="status-icon" :class="statusInfo.type">
                    <component :is="statusIcon" />
                  </el-icon>
                  <span class="status-text">{{ statusInfo.message }}</span>
                </div>
                <div class="header-actions">
                  <el-button
                    type="primary"
                    size="small"
                    :loading="isRefreshing"
                    @click="refreshNow"
                  >
                    刷新
                  </el-button>
                </div>
              </div>
            </template>
          </el-alert>
          <div v-show="showStatusDetails" class="status-details">
            <el-table
              :data="statusDetails"
              size="small"
              class="status-details-table"
              :show-header="true"
              :max-height="220"
            >
              <el-table-column label="分析任务" prop="taskName" min-width="400">
                <template #default="scope">
                  <span class="status-details-task">
                    <el-tooltip placement="top" effect="dark">
                      <template #content>
                        <span>{{ scope.row.statusLabel }}</span>
                      </template>
                      <el-icon
                        class="status-icon"
                        :class="scope.row.statusType"
                      >
                        <component
                          :is="
                            statusIconMap[scope.row.statusType] || InfoFilled
                          "
                        />
                      </el-icon>
                    </el-tooltip>
                    <span>{{ scope.row.taskName }}</span>
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="分析结果" prop="notice" min-width="200">
                <template #default="scope">
                  <span v-if="scope.row.statusType === 'success'">
                    {{
                      scope.row.analyzedCount === 0
                        ? '未检出产物'
                        : `检出${scope.row.analyzedCount}个产物`
                    }}
                  </span>
                  <span v-else>{{ scope.row.notice || '--' }}</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" min-width="200">
                <template #default="{ row }">
                  <!-- <el-icon style="font-size: 16px" @click="retry(row)"
                    ><Refresh
                  /></el-icon> -->
                  <!-- <el-icon><RefreshRight /></el-icon> -->
                  <el-button
                    :loading="retryLoading"
                    size="small"
                    v-if="row.status === 'ANALYZE_FAILED'"
                    type="primary"
                    @click="retry(row)"
                    >重试</el-button
                  >
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
        <BuildProductTable
          :products="validProducts"
          :max-height="tableMaxHeight"
        />
      </template>
    </el-skeleton>
  </div>
</template>
<style lang="less" scoped>
.build-product-header {
  margin-top: 0;
  :deep(.el-alert__content) {
    width: 100%;
  }
}
.build-product-card {
  margin-top: 4px;
  border-radius: 6px;
  border: 1px solid #e8eeff;
  background: #fff;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(37, 43, 58, 0.06);
}
.build-product-card.expanded .build-product-header {
  border-bottom: 1px solid #e8eeff;
}
.skeleton-card {
  height: 68px;
  border-radius: 6px;
  margin-top: 4px;
}
.skeleton-table {
  height: 220px;
  border-radius: 6px;
  margin-top: 8px;
}
.alert-content {
  display: flex;
  align-items: center;
  gap: 12px;
}
.status-toggle {
  flex-shrink: 0;
  padding: 0 4px;
  :deep(.el-icon) {
    font-size: 12px;
  }
}
.status-details {
  margin-top: 4px;
  background: #f7f9ff;
}
.status-details-table {
  width: 100%;
  :deep(.el-table__header-wrapper th.el-table__cell),
  :deep(th.el-table__cell) {
    background-color: rgb(248, 248, 250) !important;
  }
}
.status-details-task {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.header-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
.status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #252b3a;
}
.header-actions {
  margin-left: auto;
}
.status-text {
  font-size: 14px;
}
.status-icon {
  font-size: 16px;
  &.waiting {
    color: #b4b7bd;
  }
  &.running {
    color: #faad14;
    animation: status-spin 1s linear infinite;
  }
  &.success {
    color: #3ac295;
  }
  &.failed {
    color: #f66f6a;
  }
  &.warning {
    color: #e6a23c;
  }
  &.empty {
    color: #c0c4cc;
  }
}
@keyframes status-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
