<script setup>
import { reactive, toRefs } from 'vue';

import { whenever } from '@vueuse/core';

import { getPinelineObsProductAxios } from '#/api/api';
import Empty from '#/components/Empty.vue';
import { useAppStore } from '#/stores/app';

const props = defineProps({
  pipelineId: { type: String, required: true },
  pipelineRunId: { type: String, required: true },
});
const { pipelineId, pipelineRunId } = toRefs(props);

const visible = defineModel();
const app = useAppStore();
const productData = reactive({
  obs_products: [],
  total: 0,
  success: 0,
  failure: 0,
  message: '',
});
const showObsProduct = () => {
  getPinelineObsProductAxios(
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
      if (data === null) {
        productData.message = msg;
        showObsProductDialog.value = true;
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
          : `构建任务数 ${productData.total}，分析中 ${productData.total - productData.success - productData.failure}，已分析 ${productData.success}，失败 ${productData.failure}`;
    } else {
      ElMessage({
        message: msg || '获取流水线构建产物信息失败',
        type: 'error',
      });
    }
  });
};
whenever(
  () => visible.value,
  () => {
    showObsProduct();
  },
);
</script>
<template>
  <el-dialog
    title="产物列表"
    v-model="visible"
    destroy-on-close
    append-to-body
    width="1200"
    class="dialog-common"
  >
    <template #title>
      <span class="el-dialog__title">
        <span>构建产物</span>
        <el-tooltip placement="right">
          <template #content>
            <div>
              1. 产物下载地址支持单文件（旧）和批量（新）两种适配方式获取
            </div>
            <div>
              2.
              PR级流水线后台自动轮询分析产物，其他流水线需打开流水线页面后触发
            </div>
            <div>
              <a href="/apps/helpCenter?id=135" target="_blank" class="link-text">
                <el-icon>
                  <Paperclip />
                </el-icon>
                <span style="position: relative; left: 2px">帮助文档</span></a>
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
      max-height="450px"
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
  </el-dialog>
</template>
<style lang="less" scoped>
.link-text {
  color: var(--el-color-primary, #526ecc);
  &:hover {
    text-decoration: underline;
  }
}
</style>
