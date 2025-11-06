<template>
  <div class="run-parameter-configuration">
    <div class="title">发布流水线运行参数配置</div>
    <el-table :data="tableData" fit class="table-common">
      <el-table-column label="名称">
        <template #default="{ row }">
          <el-input v-model="row.paramName" @change="handleChange"></el-input>
        </template>
      </el-table-column>
      <el-table-column label="类型">
        <template #default="{ row }">
          <el-select v-model="type" disabled>
            <el-option
              v-for="typeItem in executionTypeOptions"
              :key="typeItem.value"
              :label="typeItem.label"
              :value="typeItem.value"
            />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="默认值" min-width="200">
        <template #default="{ row }">
          <el-input v-model="row.paramValue" @change="handleChange" />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150">
        <template #default="scope">
          <el-icon
            style="
              color: #409eff;
              font-size: 18px;
              margin: 0 5px;
              cursor: pointer;
            "
            ><CirclePlus @click="addParameter(scope.$index)"
          /></el-icon>
          <el-icon style="color: #f78686; font-size: 18px; cursor: pointer"
            ><Remove
              @click="subParameter(scope.$index)"
              v-if="tableData.length > 1"
          /></el-icon>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref, toRefs, watch } from 'vue';
const props = defineProps(['data']);
const { data } = toRefs(props);
const emit = defineEmits(['change']);
import { CirclePlus, Remove } from '@element-plus/icons-vue';
const executionTypeOptions = ref([
  {
    label: '字符串',
    value: 'string',
  },
]);
const tableData = ref([]);
const type = ref('string');

const addParameter = (index) => {
  const tmp = {
    paramName: '',
    paramValue: '',
  };
  tableData.value.splice(index + 1, 0, tmp);
};

const subParameter = (index) => {
  tableData.value.splice(index, 1);
};

const handleChange = () => {
  emit('change', tableData.value);
};

watch(
  () => data,
  () => {
    const { releasePipelineParams } = data.value;
    tableData.value =
      releasePipelineParams && releasePipelineParams.length
        ? releasePipelineParams
        : [
            {
              paramName: '',
              paramValue: '',
            },
          ];
  },
  {
    immediate: true,
    deep: true,
  },
);
</script>

<style lang="less" scoped>
.run-parameter-configuration {
  .title {
    margin-bottom: 12px;
  }
  .el-table {
    margin-bottom: 18px;
  }
}
</style>
