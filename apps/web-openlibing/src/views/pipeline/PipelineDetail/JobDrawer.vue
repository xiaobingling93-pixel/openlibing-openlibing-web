<script setup>
import { reactive, ref, toRefs, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { getPinelineObsProductAxios } from '@/api/api';
import Empty from '@/components/Empty.vue';
import { useAppStore } from '@/stores/app';
import { QuestionFilled } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

import DownloadCenter from '../DownloadCenter/index.vue';
import pipelineTestResult from '../pipelineTestResult.vue';
import JobLog from './components/JobLog.vue';

const props = defineProps(['jobData', 'pipelineRunIdDetail']);
const app = useAppStore();
const router = useRouter();
const route = useRoute();
const { jobData, pipelineRunIdDetail } = toRefs(props);
const showLogDrawer = defineModel();
const activeName = ref('log');
const myExport = ref(null);

const openMyExport = () => {
  myExport.value?.open();
};

const productData = reactive({
  obs_products: [],
  total: 0,
  success: 0,
  failure: 0,
  message: '',
});
const getPinelineObsProduct = () => {
  getPinelineObsProductAxios(
    {
      params: {
        pipelineId: pipelineRunIdDetail.value.pipeline_id,
        pipelineRunId: pipelineRunIdDetail.value.id,
        stepRunIds: jobData.value.steps?.[0].id,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
      disabledLoading: true,
    },
  ).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      if (data === null) {
        productData.message = msg;
        return;
      }
      const productList = data.obs_products.map((item) => ({
        taskName: item.task_name,
        productName: item.product_name,
        url: item.url,
        type: item.type,
      }));
      productData.obs_products = productList;
      productData.total = data.total || 0;
      productData.success = data.success || 0;
      productData.failure = data.failure || 0;
      productData.message =
        productData.total === 0
          ? msg
          : `构建任务数${productData.total}，分析中${productData.total - productData.success - productData.failure}，已分析${productData.success}，失败${productData.failure}`;
    } else {
      ElMessage({
        message: msg || '获取流水线构建产物信息失败',
        type: 'error',
      });
    }
  });
};

const closeDrawer = () => {
  showLogDrawer.value = false;
  const { jobRunId, ...rest } = route.query;
  router.replace({ path: route.path, query: rest });
};

watch(
  [() => activeName.value, () => showLogDrawer.value],
  ([tab, show]) => {
    if (!show) {
      return;
    }
    if (tab === 'log') {} else if (tab === 'product') {
      getPinelineObsProduct();
    }
  },
  { immediate: true },
);
</script>

<template>
  <el-drawer
    v-model="showLogDrawer"
    class="job-drawer-container"
    size="90%"
    destroy-on-close
    @close="closeDrawer"
  >
    <template #header>
      <div class="task-name">{{ jobData.name }}</div>
      <DownloadCenter ref="myExport" class="download-center" />
    </template>
    <template #default>
      <div>
        <el-tabs v-model="activeName">
          <el-tab-pane label="任务日志" name="log">
            <JobLog
              v-if="activeName === 'log'"
              :job-data="jobData"
              :pipeline-run-id-detail="pipelineRunIdDetail"
              @export-success="openMyExport"
            />
          </el-tab-pane>
          <el-tab-pane label="构建产物" name="product">
            <template #label>
              <span>
                <span>构建产物</span>
                <el-tooltip placement="right">
                  <template #content>
                    <div>
                      1.
                      产物下载地址支持单文件（旧）和批量（新）两种适配方式获取
                    </div>
                    <div>
                      2.
                      PR级流水线后台自动轮询分析产物，其他流水线需打开流水线页面后触发
                    </div>
                    <div>
                      <a
                        href="/helpCenter?id=135"
                        target="_blank"
                        class="link-text"
                      >
                        <el-icon>
                          <Paperclip />
                        </el-icon>
                        <span style="position: relative; left: 2px"
                          >帮助文档</span
                        ></a
                      >
                    </div>
                  </template>
                  <el-icon style="position: relative; top: 2px; left: 2px">
                    <QuestionFilled />
                  </el-icon>
                </el-tooltip>
              </span>
            </template>
            <el-alert
              v-if="productData.message && productData.message !== 'success'"
              type="primary"
              :closable="false"
              style="background: #e8eeff"
              :title="productData.message"
            />
            <el-table
              :data="productData.obs_products"
              style="width: 100%; margin-top: 12px"
              class="table-common"
            >
              <template #empty>
                <Empty />
              </template>
              <el-table-column
                label="产物名称"
                prop="productName"
                min-width="400"
                show-overflow-tooltip
              >
                <template #default="scope">
                  <a :href="scope.row.url" download class="link-text">{{
                    scope.row.productName
                  }}</a>
                </template>
              </el-table-column>
              <el-table-column
                label="来源任务"
                prop="taskName"
                min-width="200"
                show-overflow-tooltip
              />
              <el-table-column
                label="产物类型"
                prop="type"
                min-width="200"
                show-overflow-tooltip
              >
                <template #default="scope">
                  <span>{{ scope.row.type ?? '未定义' }}</span>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane label="测试结果" name="test">
            <template #label>
              <span>
                <span>测试结果</span>
                <el-tooltip placement="right">
                  <template #content>
                    <div>
                      1. 根据日志关键字Test Cases OBS Upload
                      Url:获取结果文件下载地址
                    </div>
                    <div>
                      2.
                      PR级流水线后台自动轮询分析测试用例，其他流水线需打开流水线页面后触发，分析进度与【构建产物】一致
                    </div>
                    <div>
                      <a
                        href="/helpCenter?id=134"
                        target="_blank"
                        class="link-text"
                      >
                        <el-icon>
                          <Paperclip />
                        </el-icon>
                        <span style="position: relative; left: 2px"
                          >帮助文档</span
                        ></a
                      >
                    </div>
                  </template>
                  <el-icon style="position: relative; top: 2px; left: 2px">
                    <QuestionFilled />
                  </el-icon>
                </el-tooltip>
              </span>
            </template>
            <pipelineTestResult
              v-if="activeName === 'test'"
              :pipeline-id="pipelineRunIdDetail.pipeline_id"
              :pipeline-run-id="pipelineRunIdDetail.id"
              :step-run-ids="jobData.steps?.[0].id"
            />
          </el-tab-pane>
        </el-tabs>
      </div>
    </template>
  </el-drawer>
</template>

<style lang="less" scoped>
:deep(.el-tree-node__content) {
  height: 36px;
}
.link-text {
  color: var(--el-color-primary, #526ecc);
  &:hover {
    text-decoration: underline;
  }
}
.job-drawer-container {
  .task-name {
    font-size: 20px;
    font-weight: 700;
    color: #252b3a;
    line-height: 28px;
  }
  .download-center {
    margin-right: 20px;
  }
}
</style>
