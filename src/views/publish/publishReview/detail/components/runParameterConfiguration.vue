<template>
  <div class="run-parameter-configuration">
    <div class="title">运行参数配置</div>
    <el-table
      :data="tableData"
      fit
    >
      <el-table-column label="名称">
        <template #default="{ row }">
          <el-input v-model="row.name" @change="handleChange"></el-input>
        </template>
      </el-table-column>
      <el-table-column label="类型">
        <template #default="{ row }">
          <el-select v-model="row.type" @change="handleChange">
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
          <el-select
            v-if="row.name === 'repo'"
            v-model="row.value"
            @change="handleChange"
          >
            <el-option
              v-for="typeItem in repoList"
              :key="typeItem"
              :label="typeItem"
              :value="typeItem"
            />
          </el-select>
          <el-input v-else v-model="row.value" @change="handleChange" />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150">
        <template #default="scope">
          <el-icon
            style="color: #409eff; font-size: 18px; margin: 0 5px; cursor: pointer"
          ><CirclePlus @click="addParameter(scope.$index)"
          /></el-icon>
          <el-icon style="color: #f78686; font-size: 18px; cursor: pointer"
          ><Remove @click="subParameter(scope.$index)" v-if="tableData.length > 1"
          /></el-icon>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref, toRefs, onMounted } from 'vue';
import { useAppStore } from '@/stores/app';
const props = defineProps(['data']);
const { data } = toRefs(props);
import { getRepoList } from '@/api/api';
const emit = defineEmits(['change']);
import { CirclePlus, Remove } from '@element-plus/icons-vue';
const app = useAppStore();
const executionTypeOptions = ref([
  {
    label: '字符串',
    value: 'string',
  },
]);
const tableData = ref([
  { name: 'repo', type: '', value: '' }
]);
const repoList = ref([]);

const queryRepoList = async () => {
  const res = await getRepoList(
    {},
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  );

  repoList.value = res?.data || [];
};

const addParameter = (index) => {
  const tmp = {
    name: '',
    type: 'string',
    value: '',
  };
  tableData.value.splice(index + 1, 0, tmp);
};

const subParameter = (index) => {
  tableData.value.splice(index, 1);
};

const handleChange = () => {
  emit('change', tableData.value);
};

onMounted(() => {
  queryRepoList();
});

</script>

<style lang="less" scoped>
.run-parameter-configuration{
  .title{
    margin-bottom: 12px;
  }
  .el-table{
    margin-bottom: 18px;
  }
}
</style>