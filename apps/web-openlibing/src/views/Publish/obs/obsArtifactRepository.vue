<template>
  <div style="height: 100%">
    <div
      v-if="!showBucketManage"
      :class="[
        'obs-container',
        { isPublishReview: isPublishReview }
      ]"
    >
      <div class="obs-main">
        <div class="top-content">
          <el-form :inline="true" :model="formInline" @submit.prevent>
            <el-form-item label="">
              <el-input
                v-model="formInline.bucketName"
                placeholder="请输入桶名称"
                clearable
                @change="handleSearch"
                style="width: 300px"
              ></el-input>
            </el-form-item>
          </el-form>
          <el-button
            v-if="canHandle('bucket_white') && !isPublishReview"
            text
            class="has-icon"
            @click="handleShowBucketManage"
            v-uem-record="{ operationModule: 'OBS桶白名单管理' }"
          >
            <el-icon><Document /></el-icon>
            白名单管理
          </el-button>
        </div>
        <el-table
          :data="bucketTableData"
          max-height="calc(100vh - 230px)"
          show-overflow-tooltip
          class="table-common"
        >
          <template #empty>
            <Empty />
          </template>

          <el-table-column
            v-for="columnItem in bucketTableColumn"
            :key="columnItem.prop"
            :column-key="columnItem.prop"
            :label="columnItem.label"
            :prop="columnItem.prop"
            :min-width="columnItem.width"
          >
            <template #default="{ row }">
              <div v-if="columnItem.prop === 'bucketName'">
                <el-button
                  type="text"
                  @click="showDetail(row)"
                  v-uem-record="{ operationModule: '查询桶对象' }"
                >{{ row.bucketName }}</el-button
                >
              </div>
              <div v-if="columnItem.prop === 'objectNum'">
                {{ row.objectNum || '-' }}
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
    <obsManagement v-else @returnBucketList="returnBucketList"></obsManagement>
  </div>
</template>

<script setup>
import {
  ref,
  onMounted,
  onUnmounted,
  watch,
  reactive,
  onBeforeMount,
  computed,
  toRefs,
} from 'vue';
import Empty from '@/components/Empty.vue';
import { obsInfoQueryBucketAxios } from '@/api/api';
import { ElMessage } from 'element-plus';
import { useRouter } from 'vue-router';
import { useAppStore } from '@/stores/app';
import useRouterActive from '@/hooks/routerActive.js';
import obsManagement from './obsManagement.vue';
import { formatBytes } from '@/utils/tools.ts';
import { Document } from '@element-plus/icons-vue';

const router = useRouter();
const app = useAppStore();
const active = useRouterActive();
const emit = defineEmits(['getBucketName']);
const props = defineProps(['isPublishReview']);
const { isPublishReview } = toRefs(props);

const bucketTableData = ref([]);
const bucketTableColumn = ref([
  {
    label: '桶名称',
    prop: 'bucketName',
  },
  {
    label: '存储类别',
    prop: 'storageClass',
  },
  {
    label: '存储用量',
    prop: 'storageSize',
  },
  {
    label: '对象数量',
    prop: 'objectNum',
  },
  {
    label: '创建时间',
    prop: 'createdTime',
  },
]);
const storageClassEnum = {
  STANDARD: '标准存储',
  WARM: '低频访问存储',
  COLD: '归档存储',
  DEEP_ARCHIVE: '深度归档存储',
};

const formInline = ref({
  bucketName: '',
});

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});

const handleSizeChange = (val) => {
  pagination.value.pageNum = 1;
  pagination.value.pageSize = val;
  getBucketTableData();
};

const handleCurrentChange = (val) => {
  pagination.value.pageNum = val;
  getBucketTableData();
};

const handleSearch = () => {
  pagination.value.pageNum = 1;
  getBucketTableData();
};

const getBucketTableData = () => {
  bucketTableData.value = [];

  obsInfoQueryBucketAxios(
    {
      data: {
        pageSize: pagination.value.pageSize,
        pageNum: pagination.value.pageNum,
        projectId: app.projectInfo.projectId,
        bucketName: formInline.value.bucketName,
      },
    },
    {
      enabledAuth: active.value,
    },
  ).then((res) => {
    if (res.code === 200) {
      pagination.value.total = res.data?.count || 0;
      bucketTableData.value = res.data?.data.map((item) => {
        return {
          ...item,
          storageClass: storageClassEnum[item.storageClass] || '-',
          storageSize: formatBytes(item.storageSize) || '-',
        };
      });
    }
  });
};

const showBucketManage = ref(false);

const handleShowBucketManage = () => {
  showBucketManage.value = true;
};

const returnBucketList = () => {
  showBucketManage.value = false;
  getBucketTableData();
};

const showDetail = (rowData) => {
  if(isPublishReview.value) {
    emit('getBucketName', rowData.bucketName);
    return;
  }
  router.push({
    name: 'obsDetails',
    query: {
      bucketName: rowData.bucketName,
    },
  });
};

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      handleSearch();
    }
  },
  {
    immediate: true,
  },
);
</script>

<style lang="less" scoped>
.obs-container {
  padding: 20px;
  height: 100%;
  .obs-main {
    background-color: #ffffff;
    padding: 20px;
    height: 100%;
    border-radius: 4px;
  }
  .el-form-item {
    margin-bottom: 12px;
  }

  .top-content {
    display: flex;
    justify-content: space-between;
  }
  &.isPublishReview{
    padding: 0;
    .obs-main {
      padding: 0;
    }
  }
}

.pointer {
  cursor: pointer;
}
</style>
