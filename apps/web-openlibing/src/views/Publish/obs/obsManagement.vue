<template>
  <div class="bucket-whitelist-container">
    <div class="top back-icon pointer" @click="returnBucketList">
      <el-icon size="20" style="margin-right: 5px"> <Back /> </el-icon>返回
    </div>
    <div class="bucket-whitelist-main">
      <el-table
        :data="tableData"
        max-height="calc(100vh - 220px)"
        show-overflow-tooltip
        style="width: 100%"
        class="table-common"
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column
          v-for="columnItem in tableColumn"
          :key="columnItem.prop"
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
                active-text="已开启"
                inactive-text="已关闭"
                @change="changeStatus($event, row)"
              />
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="pagination.total > 0" class="pagination-common">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.pageNum"
          :page-sizes="pagination.pageSizes"
          :page-size="pagination.pageSize"
          :total="pagination.total"
          layout="sizes, total, prev, pager, next"
        >
        </el-pagination>
      </div>
    </div>
  </div>
</template>

<script setup>
import {
  ref,
  onMounted,
  onUnmounted,
  watch,
  nextTick,
  reactive,
  computed,
} from 'vue';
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
    label: '是否开启桶白名单',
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
  ).then((res) => {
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

const handleSizeChange = (val) => {
  pagination.value.pageNum = 1;
  pagination.value.pageSize = val;
  getBucketWhiteData();
};

const handleCurrentChange = (val) => {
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
  height: 100%;

  .top {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin-bottom: 12px;
  }
  .bucket-whitelist-main {
    padding: 20px;
    background-color: #ffffff;
    border-radius: 4px;
    height: calc(100% - 32px);
  }

  .back-icon {
    display: flex;
    font-size: 14px;
    width: 70px;
    cursor: pointer;
    margin-bottom: 12px;
    &:hover {
      color: #5e7ce0;
    }
  }
}

.pointer {
  cursor: pointer;
}
</style>
