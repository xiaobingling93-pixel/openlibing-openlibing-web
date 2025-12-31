<script setup>
import { reactive, ref, toRefs } from 'vue';

import { whenever } from '@vueuse/core';

import { getPipelineVars } from '#/api/api';
import Empty from '#/components/Empty.vue';
import { useAppStore } from '#/stores/app';

const props = defineProps({
  pipelineId: { type: String, required: true },
  pipelineRunId: { type: String, required: true },
});
const { pipelineId, pipelineRunId } = toRefs(props);

const visible = defineModel();
const app = useAppStore();
const activeParamName = ref('define');
const paramData = reactive({
  define: [],
  system: [],
  common: [],
});

const showParams = () => {
  activeParamName.value = 'define';
  getPipelineVars(
    {
      params: {
        pipelineId: pipelineId.value,
        pipelineRunId: pipelineRunId.value,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  ).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      paramData.common = data.common || [];
      paramData.define = data.define || [];
      paramData.system = data.system || [];
    } else {
      ElMessage({ message: msg || '获取流水线参数信息失败', type: 'error' });
    }
  });
};
whenever(
  () => visible.value,
  () => {
    showParams();
  },
);
</script>
<template>
  <el-dialog
    title="参数列表"
    v-model="visible"
    destroy-on-close
    append-to-body
    width="1200"
    class="dialog-common"
  >
    <div>
      <el-tabs v-model="activeParamName" type="card" class="pipeline-tab">
        <el-tab-pane name="define" label="自定义参数" />
        <el-tab-pane name="system" label="系统预定参数" />
        <el-tab-pane name="common" label="通用参数组" />
      </el-tabs>
      <el-table
        :data="paramData[activeParamName]"
        stripe
        style="width: 100%"
        class="table-common"
        max-height="450px"
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column label="名称" prop="name" show-overflow-tooltip />
        <el-table-column
          label="类型"
          prop="type"
          width="100"
          show-overflow-tooltip
        />
        <el-table-column label="值" prop="value" show-overflow-tooltip />
        <el-table-column
          label="描述"
          prop="description"
          show-overflow-tooltip
        />
      </el-table>
    </div>
    <template #footer> </template>
  </el-dialog>
</template>
<style lang="less" scoped>
:deep(.pipeline-tab) {
  .el-tabs__header {
    width: 100%;
    height: 60px;
    background-color: #ffffff;
    border-radius: 4px;
    border: none;
    padding-left: 20px;
    .el-tabs__nav {
      border: none;
    }
    .el-tabs__item {
      font-size: 16px;
      font-weight: bold;
      line-height: 60px;
      height: 58px;
      border-left: none;
      border-bottom: 2px solid transparent;
      padding: 0px !important;
      margin-right: 60px;
      &:hover {
        color: #5e7ce0;
      }
      &.is-active {
        color: #5e7ce0;
        border-color: #5e7ce0;
      }
    }
  }
}
</style>
