<script setup>
import { ref, toRefs } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import DownloadCenter from '../DownloadCenter/index.vue';
import BuildProduct from './components/BuildProduct/BuildProduct.vue';
import BuildProductLabel from './components/BuildProduct/BuildProductLabel.vue';
import JobLog from './components/JobLog.vue';
import TestResult from './components/TestResult/TestResult.vue';
import TestResultLabel from './components/TestResult/TestResultLabel.vue';
import UtResult from './components/UtResult/UtResult.vue';
import UtResultLabel from './components/UtResult/UtResultLabel.vue';

const props = defineProps(['jobData', 'pipelineRunIdDetail']);
const router = useRouter();
const route = useRoute();
const { jobData, pipelineRunIdDetail } = toRefs(props);
const showLogDrawer = defineModel();
const activeName = ref('log');
const myExport = ref(null);
const currentExportId = ref('');
const openMyExport = (exportId) => {
  currentExportId.value = exportId;
  myExport.value?.open();
};

const closeDrawer = () => {
  showLogDrawer.value = false;
  const { jobRunId: _jobRunId, ...rest } = route.query;
  router.replace({ path: route.path, query: rest });
};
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
      <DownloadCenter
        ref="myExport"
        :export-id="currentExportId"
        :pipeline-id="pipelineRunIdDetail.pipeline_id"
        class="download-center"
      />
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
              <BuildProductLabel />
            </template>
            <BuildProduct
              variant="panel"
              :active="activeName === 'product'"
              :pipeline-id="pipelineRunIdDetail.pipeline_id"
              :pipeline-run-id="pipelineRunIdDetail.id"
              :step-run-ids="jobData.steps?.[0].id"
              :disabled-loading="true"
              :pipeline-status="pipelineRunIdDetail?.status"
            />
          </el-tab-pane>
          <el-tab-pane label="测试结果" name="test">
            <template #label>
              <TestResultLabel />
            </template>
            <TestResult
              variant="panel"
              :active="activeName === 'test'"
              :pipeline-id="pipelineRunIdDetail.pipeline_id"
              :pipeline-run-id="pipelineRunIdDetail.id"
              :step-run-ids="jobData.steps?.[0].id"
              :disabled-loading="true"
            />
          </el-tab-pane>
          <el-tab-pane label="UT门禁详情" name="ut">
            <template #label>
              <UtResultLabel />
            </template>
            <UtResult
              variant="panel"
              :active="activeName === 'ut'"
              :pipeline-id="pipelineRunIdDetail.pipeline_id"
              :pipeline-run-id="pipelineRunIdDetail.id"
              :step-run-ids="jobData.steps?.[0].id"
              :job-run-id="jobData.id"
              :disabled-loading="true"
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
