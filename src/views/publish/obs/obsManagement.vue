<template>
  <div class="bucket-whitelist-container">
    <div class="top back-icon pointer" @click="returnBucketList">
      <el-icon size="20" style="margin-right: 5px"> <Back /> </el-icon>返回
    </div>
    <el-table
      :data="tableData"
      stripe
      :header-cell-style="{
        background: '#eff3f8',
        height: '48px',
      }"
      :row-style="{
        height: '48px',
        borderColor: '#DFE1E6',
      }"
      max-height="calc(100vh - 220px)"
      show-overflow-tooltip
      style="width: 100%"
    >
      <template #empty>
        <Empty />
      </template>
      <el-table-column
        v-for="columnItem in tableColumn"
        :column-key="columnItem.prop"
        :label="columnItem.label"
        :prop="columnItem.prop"
        :min-width="columnItem.width"
      >
        <template #default="{ row }">
          <div v-if="columnItem.prop === 'status'">
            <el-switch
              v-model="row.status"
              active-value="1"
              inactive-value="0"
              inline-prompt
              active-text="开启"
              inactive-text="关闭"
              @change="changeStatus($event, row)"
            />
          </div>
        </template>
      </el-table-column>
    </el-table>
    <div class="cl-pagination">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pagination.pageNum"
        :page-sizes="pagination.pageSizes"
        :page-size="pagination.pageSize"
        :total="pagination.total"
        background
        layout="total, sizes , prev, pager, next , jumper"
      >
      </el-pagination>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick, reactive, computed } from 'vue';
import { obsInfoQueryBucketAxios, obsInfoEditAxios } from '@/api/api';
import { ElMessage, ElMessageBox } from 'element-plus';
import Empty from '@/majun/src/components/Empty.vue';
import { Back } from '@element-plus/icons-vue';
import { useAppStore } from '@/stores/app';
import { useRoute, useRouter } from 'vue-router';
import useRouterActive from '@/hooks/routerActive.js';
import { formatUtcDate } from '@/utils/tools.ts';

const emits = defineEmits(['returnBucketList']);
const router = useRouter();
const route = useRoute();
const app = useAppStore();
const active = useRouterActive();
const tableData = ref([]);
const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});
const tableColumn = ref([
  {
    label: '桶名称',
    prop: 'bucketName',
  },
  {
    label: '操作者',
    prop: 'createdBy',
  },
  {
    label: '更新时间',
    prop: 'updateTime',
  },
  {
    label: '桶白名单',
    prop: 'status',
  },
]);

const getBucketWhiteData = () => {
  obsInfoQueryBucketAxios(
    {
      data: {
        pageSize: pagination.value.pageSize,
        pageNum: pagination.value.pageNum,
        projectId: app.projectInfo.projectId,
        type: 'white',
      },
    },
    {
      enabledAuth: active.value,
    },
  ).then(res => {
    if (res.code === 200) {
      pagination.value.total = res.data?.count || 0;
      tableData.value = res.data?.data || [];
    }
  });
};

const changeStatus = (status, row) => {
  obsInfoEditAxios({
    data: {
      projectId: app.projectInfo.projectId,
      bucketName: row.bucketName,
      status: status,
      id: row.id,
    },
  }).finally(() => {
    getBucketWhiteData();
  });
};

const handleSizeChange = val => {
  pagination.value.pageNum = 1;
  pagination.value.pageSize = val;
  getBucketWhiteData();
};

const handleCurrentChange = val => {
  pagination.value.pageNum = val;
  getBucketWhiteData();
};

const returnBucketList = () => {
  emits('returnBucketList');
};

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      pagination.value.pageNum = 1;
      getBucketWhiteData();
    }
  },
  {
    immediate: true,
  },
);
</script>

<style lang="less" scoped>
.bucket-whitelist-container {
  padding: 20px;
  background-color: #ffffff;
  height: 100%;

  .top {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin-bottom: 16px;
  }

  .back-icon {
    font-size: 18px;
    font-weight: 700;
    width: 70px;
  }

  .cl-pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }
}

.pointer {
  cursor: pointer;
}
</style>
