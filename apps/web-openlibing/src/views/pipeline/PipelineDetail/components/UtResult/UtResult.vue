<script setup>
import { reactive, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import Empty from '#/components/Empty.vue';
import { useAppStore } from '#/stores/app';
import { utResultList } from '@/api/pipeline/api';
import ObsProduct from '../BuildProduct/ObsProduct.vue';
const app = useAppStore();
const props = defineProps({
  pipelineId: { type: String, required: true },
  pipelineRunId: { type: String, required: true },
  jobRunId: { type: String, default: '' },
  stepRunIds: { type: String, default: '' },
  variant: { type: String, default: 'dialog' },
  active: { type: Boolean, default: true },
  disabledLoading: { type: Boolean, default: false },
  tableMaxHeight: { type: [String, Number], default: '' },
});
let data = ref([]);
const loadData = () => {
  let params = {
    projectId: app.projectInfo?.projectId,
    pipelineId: props.pipelineId,
    pipelineRunId: props.pipelineRunId,
    jobRunId: props.jobRunId,
  };
  utResultList({
    data: params,
  })
    .then((res) => {
      if (res.code === 200) {
        downLoadUrl.value = res.data.metricsData?.utReportDownloadUrl;
        data.value = res.data.metricsData?.utResult || [];
      }
    })
    .catch((err) => {});
};
watch(
  () => props.active,
  (val) => {
    if (val) loadData();
  },
  { immediate: props.active },
);
const updateData = () => {
  loadData();
};
const downLoadUrl = ref('');
const download = (url, type) => {
  if (!type && !url) {
    return;
  }
  if (url) {
    triggerDownloadByAnchor(url);
  } else {
    ElMessage.error('暂未配置下载链接');
  }
};
/**
 * a 标签触发下载：不新开 tab
 * - download：同源更有效；跨域可能被忽略
 * - 时间戳：防止同 URL 重复点击不触发
 */
function triggerDownloadByAnchor(url, filename) {
  const a = document.createElement('a');
  a.style.display = 'none';

  const sep = url.includes('?') ? '&' : '?';
  a.href = `${url}${sep}_t=${Date.now()}`;

  if (filename) a.setAttribute('download', filename);
  else a.setAttribute('download', '');

  document.body.append(a);
  a.click();
  a.remove();
}
</script>
<template>
  <div class="ut-box">
    <ObsProduct
      @updateData="updateData"
      :active="active"
      :variant="variant"
      :step-run-ids="stepRunIds"
      :disabled-loading="true"
      :pipeline-id="pipelineId"
      :pipeline-run-id="pipelineRunId"
      :pipeline-status="pipelineRunDetail?.status"
    />
    <el-table class="table-common ut-table" :data="data" style="width: 100%">
      <template #empty>
        <Empty />
      </template>
      <el-table-column label="名称" prop="name_en" :filters="filters">
        <template #default="{ row }">
          {{ row.name_en + '&nbsp;/&nbsp;' + row.name_cn }}
        </template>
      </el-table-column>
      <el-table-column
        label="实际值(%)"
        prop="actual_value"
        width="150"
        class="column-center"
      ></el-table-column>
      <el-table-column
        label="校验关系"
        prop="comparison"
        width="120"
        class="column-center"
      >
      </el-table-column>
      <el-table-column
        label="门禁阈值(%)"
        prop="target_value"
        width="150"
        class="column-center"
      ></el-table-column>
      <el-table-column
        width="150"
        label="是否通过"
        prop="access"
        class="column-center"
      >
        <template #default="{ row }">
          <el-icon v-if="row.status === 'PASS'" color="#67C23A"
            ><SuccessFilled
          /></el-icon>
          <el-tooltip
            v-else-if="row.status === 'UNKNOWN'"
            effect="dark"
            content="解析失败，请检查本指标配置项"
            placement="top"
          >
            <el-icon color="#E6A23C"><WarnTriangleFilled /></el-icon>
          </el-tooltip>

          <el-icon v-else color="#F56C6C"><CircleCloseFilled /></el-icon>
        </template>
      </el-table-column>
      <el-table-column width="150" align="center">
        <template #header>
          <el-button
            type="text"
            size="small"
            @click="download(downLoadUrl, 'all')"
            >下载总报告文件</el-button
          >
        </template>
        <template #default="{ row }">
          <el-tooltip
            effect="dark"
            :content="
              row.reportDownloadUrl ? '下载指标报告文件' : '未配置下载链接'
            "
            placement="top"
          >
            <div class="column-center">
              <el-icon
                :color="row.reportDownloadUrl ? '' : '#999999'"
                @click="download(row.reportDownloadUrl)"
                class="down-icon"
                ><Download
              /></el-icon>
            </div>
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
<style lang="less" scoped>
:deep(.ut-table) {
  .el-table__column-filter-trigger {
    margin-left: 10px;
  }
  .el-table__row > td:last-child > div {
    justify-content: center;
  }
}
.down-icon {
  cursor: pointer;
}
</style>
