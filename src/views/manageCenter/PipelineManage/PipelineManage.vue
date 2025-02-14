<template>
  <div class="pipeline-container">
    <div class="top">
      <h3>流水线</h3>
    </div>
    <div style="margin-bottom: 10px">
      <el-form :model="form" label-width="auto" inline>
        <el-form-item label="项目">
          <el-select
            v-model="form.projectId"
            placeholder="请选择项目"
            filterable
            @change="getPipelineWhiteData"
          >
            <el-option
              v-for="(item, index) in projectOptions"
              :label="item.projectName"
              :value="item.projectId"
            />
          </el-select>
        </el-form-item>
      </el-form>
    </div>
    <el-table :data="tableData" stripe max-height="calc(100vh - 280px)" style="width: 100%">
      <template #empty>
        <Empty />
      </template>
      <el-table-column label="名称" prop="pipelineName"></el-table-column>
      <el-table-column label="操作者" prop="updateUser">
        <template #default="scope">
          <div>{{ scope.row.updateUser || '--' }}</div>
        </template>
      </el-table-column>
      <el-table-column label="更新时间" prop="updateTime">
        <template #default="scope">
          <div>{{ scope.row.updateTime || '--' }}</div>
        </template>
      </el-table-column>
      <el-table-column label="状态">
        <template #default="scope">
          <el-switch
            v-model="scope.row.status"
            :active-value="1"
            :inactive-value="0"
            @change="changeStatus($event, scope.row)"
          />
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      background
      style="margin-top: 20px; float: right"
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :page-sizes="[10, 20, 30, 50]"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import {
  getHwProjectAxios,
  getPipelineWhitelistAxios,
  postPipelineWhitelistStatusAxios,
} from '@/api/api';
import { ElMessage, ElMessageBox } from 'element-plus';
import Empty from '@/majun/src/components/Empty.vue';

const tableData = ref([]);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const form = ref({
  projectId: '',
});
const projectOptions = ref([]);

onMounted(() => {
  getHwProject();
});

const getHwProject = () => {
  getHwProjectAxios().then(res => {
    projectOptions.value = res.data || [];
  });
};

const getPipelineWhiteData = reset => {
  if (reset) {
    currentPage.value = 1;
  }

  getPipelineWhitelistAxios(
    {
      data: {
        offset: (currentPage.value - 1) * pageSize.value,
        limit: pageSize.value,
      },
    },
    {
      restfulParams: {
        projectId: form.value.projectId,
      },
    },
  )
    .then(res => {
      tableData.value = res?.data?.pipelines || [];
      total.value = res?.data?.total || 0;
    })
    .catch(() => {
      tableData.value = [];
      total.value = 0;
    });
};

const changeStatus = (status, row) => {
  postPipelineWhitelistStatusAxios(
    {
      params: {
        pipelineId: row.pipelineId,
        status,
      },
    },
    {
      restfulParams: {
        projectId: form.value.projectId,
      },
    },
  )
    .then(res => {
      if (res.code === 200) {
        ElMessage.success('状态更新成功');
      }
    })
    .finally(() => {
      getPipelineWhiteData();
    });
};

const handleSizeChange = val => {
  currentPage.value = 1;
  pageSize.value = val;
  getPipelineWhiteData();
};

const handleCurrentChange = val => {
  currentPage.value = val;
  getPipelineWhiteData();
};
</script>

<style lang="less" scoped>
.pipeline-container {
  padding: 20px;
  background-color: #ffffff;
  height: 100%;
  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }
}
</style>
