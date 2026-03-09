import { reactive } from 'vue';

import { ElMessage } from 'element-plus';

import { getPinelineObsProductAxios } from '#/api/api';

type BuildProductParams = {
  disabledLoading?: boolean;
  pipelineId?: string;
  pipelineRunId?: string;
  projectId?: string;
  stepRunIds?: string;
};
type BuildProductQuery = {
  pipelineId?: string;
  pipelineRunId?: string;
  projectId?: string;
  stepRunIds?: string;
};

export const useBuildProductData = () => {
  const productData = reactive({
    obs_products: [],
    totalCount: 0,
    successCount: 0,
    failCount: 0,
    analizingCount: 0,
    initializedCount: 0,
    message: '',
    errorMessage: '',
  });

  const getStatusLabel = (status: string) => {
    const statusMap: Record<string, string> = {
      ANALYZED: '分析成功',
      ANALYZING: '分析中',
      ANALYZE_FAILED: '分析失败',
      INITIALIZED: '等待分析',
    };
    return statusMap[status] ?? status ?? '--';
  };

  const loadBuildProducts = ({
    disabledLoading,
    pipelineId,
    pipelineRunId,
    projectId,
    stepRunIds,
  }: BuildProductParams) => {
    const params: BuildProductQuery = {
      pipelineId,
      pipelineRunId,
      projectId,
    };

    if (stepRunIds) {
      params.stepRunIds = stepRunIds;
    }

    return getPinelineObsProductAxios(
      {
        params,
      },
      {
        disabledLoading: !!disabledLoading,
      },
    ).then((res) => {
      const { code, data, msg } = res;
      if (code === 200) {
        productData.errorMessage = '';
        if (data === null) {
          productData.message = msg;
          productData.obs_products = [];
          productData.totalCount = 0;
          productData.successCount = 0;
          productData.failCount = 0;
          productData.analizingCount = 0;
          productData.initializedCount = 0;
          return;
        }
        const productList = data.obs_products.map(
          (item: Record<string, any>) => ({
            taskName: item.task_name,
            productName: item.product_name,
            url: item.url,
            type: item.type,
            status: item.status,
            statusLabel: getStatusLabel(item.status),
            notice: item.notice,
            id: item.id,
          }),
        );
        productData.obs_products = productList;
        productData.totalCount = data.total_count || 0;
        productData.successCount = data.success_count || 0;
        productData.failCount = data.fail_count || 0;
        productData.analizingCount = data.analyzing_count || 0;
        productData.initializedCount = data.initialized_count || 0;
        productData.message = msg;
      } else {
        productData.errorMessage = msg || '获取流水线构建产物信息失败';
        ElMessage({
          message: msg || '获取流水线构建产物信息失败',
          type: 'error',
        });
      }
    });
  };

  return {
    productData,
    loadBuildProducts,
  };
};
