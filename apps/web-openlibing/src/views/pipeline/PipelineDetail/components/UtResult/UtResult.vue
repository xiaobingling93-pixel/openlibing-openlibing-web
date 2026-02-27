<script setup>
import { reactive, ref, watch } from 'vue';
import Empty from '#/components/Empty.vue';
import { useAppStore } from '#/stores/app';
import { utResultList } from '@/api/pipeline/api';
import ObsProduct from '../BuildProduct/ObsProduct.vue';
const app = useAppStore();
const props = defineProps({
  pipelineId: { type: String, required: true },
  pipelineRunId: { type: String, required: true },
  stepRunIds: { type: String, default: '' },
  variant: { type: String, default: 'dialog' },
  active: { type: Boolean, default: true },
  disabledLoading: { type: Boolean, default: false },
  tableMaxHeight: { type: [String, Number], default: '' },
});
const comparisonDic = reactive({
  LT: '<',
  LE: '≤',
  EQ: '==',
  NE: '≠',
  GE: '≥',
  GT: '>',
});
let data = ref([]);
const loadData = () => {
  let params = {
    projectId: app.projectInfo?.projectId,
    pipelineId: props.pipelineId,
    pipelineRunId: props.pipelineRunId,
    jobId: props.stepRunIds,
    // disabledLoading: props.disabledLoading,
  };
  // let params = {
  //   projectId: app.projectInfo?.projectId,
  //   pipelineId: '1',
  //   pipelineRunId: '1',
  //   jobId: '1',
  // };
  utResultList({
    data: params,
  })
    .then((res) => {
      if (res.code === 200) {
        data.value = res.data.metricsData;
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
    <el-table
      class="table-common ut-table"
      :data="data"
      style="width: 100%"
      @sort-change="sortChange"
    >
      <template #empty>
        <Empty />
      </template>
      <el-table-column
        label="名称"
        prop="name_en"
        :filters="filters"
      ></el-table-column>
      <el-table-column
        label="描述"
        prop="name_cn"
        :filters="filters"
      ></el-table-column>
      <el-table-column label="实际值(%)" prop="actual_value"></el-table-column>
      <el-table-column label="校验关系" prop="comparison">
        <template #default="{ row }">
          {{ comparisonDic[row.comparison] }}
        </template>
      </el-table-column>
      <el-table-column
        label="门禁阈值(%)"
        prop="target_value"
      ></el-table-column>
      <el-table-column label="是否通过" prop="access">
        <template #default="{ row }">
          <el-icon v-if="row.status === 'PASS'" color="#67C23A"
            ><SuccessFilled
          /></el-icon>
          <el-icon v-else color="#F56C6C"><CircleCloseFilled /></el-icon>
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
}
</style>
