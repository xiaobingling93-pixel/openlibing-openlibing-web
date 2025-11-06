<script setup>
import { computed, onMounted, ref, toRefs, watch } from 'vue';

const props = defineProps({
  pipelineDetailData: {
    type: Object,
  },
});
const { pipelineDetailData } = toRefs(props);
const labelInputs = ref([
  {
    status: 'RUNNING',
    statusName: '运行',
    label: '',
  },
  {
    status: 'COMPLETED',
    statusName: '成功',
    label: '',
  },
  {
    status: 'FAILED',
    statusName: '失败',
    label: '',
  },
]);
const prLabels = computed(() => {
  return labelInputs.value.map(v => ({ status: v.status, label: v.label }));
});
watch(
  () => pipelineDetailData.value,
  val => {
    const labelList = val?.prLabels ?? [];
    const mergedLabels = labelInputs.value.map(item => ({
      ...item,
      ...labelList.find(a => a.status === item.status),
    }));
    labelInputs.value = mergedLabels;
  },
  {
    immediate: true,
  },
);
onMounted(() => {});
defineExpose({ prLabels });
</script>

<template>
  <div class="settings-container">
    <el-card shadow="never">
      <div class="wrapper">
        <div class="title-wrapper">
          <div class="title">状态标签</div>
          <div class="desc">
            <span>根据流水线运行状态设置PR标签，多个标签请使用英文逗号隔开；</span>
            <span>标签配置未生效时，请检查是否已在代码仓创建相应标签</span>
          </div>
        </div>
        <div class="label">
          <el-input
            v-for="input in labelInputs"
            :key="input.status"
            v-model="input.label"
            style="max-width: 600px"
            placeholder=""
            clearable
          >
            <template #prepend>{{ input.statusName }}</template>
          </el-input>
        </div>
      </div>
    </el-card>
  </div>
</template>

<style lang="less" scoped>
.settings-container {
  padding: 15px;
  background-color: #f6f6f8;

  :deep .el-card__body {
    padding: 0;
  }

  .wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
    min-height: 650px;
    padding: 12px;
    .title-wrapper {
      padding: 12px 8px;
      .title {
        height: 22px;
        font-size: 16px;
        font-weight: 700;
        color: #252b3a;
        line-height: 22px;
      }
      .desc {
        margin-top: 4px;
        span {
          font-size: 14px;
          line-height: 20px;
          color: #71757f;
        }
      }
    }
    .label {
      display: flex;
      flex-direction: column;
      padding: 4px;
      gap: 12px;
      :deep .el-input-group__append,
      :deep .el-input-group__prepend {
        background-color: #fff;
      }
    }
  }
}
</style>
