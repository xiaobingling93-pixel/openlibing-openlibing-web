<template>
  <div class="reviewer-list">
    <div class="tabs-button">
      <el-button
        v-if="
          canHandle('reviewer:edit') && departmentData?.cmcId && editPermission
        "
        v-uem-record="{ operationModule: `新增reviewer` }"
        type="primary"
        @click="addReviewer"
        >新增reviewer</el-button
      >
    </div>
    <el-table
      :data="reviewersList"
      max-height="calc(100vh - 400px)"
      fit
      stripe
      :tooltip-options="{
        popperClass: 'max-popper',
      }"
      :header-cell-style="{
        background: '#f4f6fa',
        fontSize: '14px',
        color: '#191919',
        fontWeight: 'bold',
      }"
    >
      <template #empty>
        <Empty />
      </template>
      <el-table-column label="账号名" prop="userName" show-overflow-tooltip />
      <el-table-column label="已绑定三方平台" show-overflow-tooltip>
        <template #default="scope">
          {{ (scope.row?.userPlatform || []).join(',') }}
        </template>
      </el-table-column>
      <el-table-column label="备注" prop="name" show-overflow-tooltip />
      <el-table-column label="任命人" prop="operator" show-overflow-tooltip />
      <el-table-column
        label="任命时间"
        prop="operation_time"
        show-overflow-tooltip
      />
      <el-table-column label="工作语言" prop="language" show-overflow-tooltip />
      <el-table-column
        v-if="departmentData?.platform === 'gitee'"
        label="sig组"
        show-overflow-tooltip
      >
        <template #default="scope">
          {{
            scope.row?.fieldInfoList?.map((field) => field.fieldName).join('，')
          }}
        </template>
      </el-table-column>
      <el-table-column v-else label="归属sig组" show-overflow-tooltip>
        <template #default="scope">
          {{ scope.row?.sigNameList?.join('，') }}
        </template>
      </el-table-column>
      <el-table-column label="描述" prop="description" show-overflow-tooltip />
      <el-table-column
        v-if="canHandle('reviewer:edit')"
        label="操作"
        width="100"
      >
        <template v-if="editPermission" #default="scope">
          <template v-if="scope.row.reviewerId">
            <el-tooltip
              :hide-after="0"
              effect="dark"
              content="编辑reviewer"
              placement="top"
            >
              <el-button
                style="padding: 2px"
                v-uem-record="{ operationModule: `编辑reviewer` }"
                @click="editReviewer(scope.row)"
                :icon="Edit"
                link
              />
            </el-tooltip>
            <el-tooltip
              :hide-after="0"
              effect="dark"
              content="删除reviewer"
              placement="top"
            >
              <el-button
                v-uem-record="{ operationModule: `删除reviewer` }"
                style="padding: 2px; margin-left: 16px"
                @click="deleteReviewerNotice(scope.row)"
                :icon="Delete"
                link
              />
            </el-tooltip>
          </template>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination" v-if="pageInfo.total > 0">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pageInfo.pageNum"
        :page-size="pageInfo.pageSize"
        :total="pageInfo.total"
        background
        layout="total, sizes, prev, pager, next, jumper"
      >
      </el-pagination>
    </div>
    <ReviewerDialog
      v-if="reviewerVisible"
      :visible="reviewerVisible"
      :department-data="departmentData"
      @close="closeReviewerDialog"
      :reviewerData="reviewerData"
    />
  </div>
</template>

<script setup>
import { reactive, ref, toRefs, watch } from 'vue';
import Empty from '@/components/Empty.vue';
import { Delete, Edit } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import ReviewerDialog from '@/views/CommitterManage/ReviewerDialog.vue';
import {
  deleteReviewerAxios,
  queryCmcRoleList,
  queryReviewerAxios,
} from '@/api/api';

const props = defineProps({
  departmentData: {
    type: Object,
  },
  editPermission: {
    type: Boolean,
    default: false,
  },
});
const { departmentData } = toRefs(props);
const reviewerVisible = ref(false);
const reviewerData = ref({});
const reviewersList = ref([]);
const pageInfo = reactive({
  pageSize: 10,
  pageNum: 1,
  total: 0,
});

watch(
  departmentData,
  (newValue) => {
    if (newValue?.cmcId) {
      queryReviewerList();
    } else {
      reviewersList.value = [];
      pageInfo.total = 0;
    }
  },
  { immediate: true, deep: true },
);

function handleSizeChange(val) {
  pageInfo.pageSize = val;
  pageInfo.pageNum = 1;
  queryReviewerList();
}

function handleCurrentChange(val) {
  pageInfo.pageNum = val;
  queryReviewerList();
}

function queryReviewerList() {
  const param = {
    cmcId: departmentData.value.cmcId,
    pageNum: pageInfo.pageNum,
    pageSize: pageInfo.pageSize,
    platform: departmentData.value.platform,
  };
  let api = queryReviewerAxios;
  if (departmentData.value.platform === 'gitcode') {
    param.role = 'reviewer';
    api = queryCmcRoleList;
  }
  api({
    params: { ...param },
  }).then((res) => {
    const { code, data, msg } = res;
    reviewersList.value = code === 200 ? data.list : [];
    pageInfo.total = data?.total || 0;
  });
}

function addReviewer() {
  reviewerData.value = {};
  reviewerVisible.value = true;
}

function editReviewer(reviewer) {
  reviewerData.value = reviewer;
  reviewerVisible.value = true;
}

function deleteReviewerNotice(reviewer) {
  const userPlatFormNotice =
    reviewer.userPlatform.length > 1
      ? `reviewer ${reviewer.userName}具备多平台权限，删除该成员会影响其余平台的数据，请谨慎删除。`
      : `确定删除reviewer ${reviewer.userName}。`;
  ElMessageBox.alert(`${userPlatFormNotice}`, '通知', {
    cancelButtonText: '取消',
    confirmButtonText: '确认',
    callback: (action) => {
      if (action === 'confirm') {
        doDelete(reviewer);
      }
    },
  });
}

function doDelete(reviewer) {
  deleteReviewerAxios({
    params: {
      reviewerId: reviewer.reviewerId,
    },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage.success(`删除reviewer成功`);
      queryReviewerList();
    }
  });
}

function closeReviewerDialog(refresh) {
  reviewerVisible.value = false;
  if (!refresh) {
    return;
  }
  queryReviewerList();
}
</script>

<style scoped lang="less">
.reviewer-list {
  margin-top: 10px;
  .tabs-button {
    margin-bottom: 10px;
  }
  .pagination {
    margin-top: 10px;
    display: flex;
  }
  :deep(.max-popper) {
    max-width: 300px;
    max-height: 300px;
    overflow-y: scroll;
    &::-webkit-scrollbar {
      height: 0;
      width: 0;
    }
  }
}
</style>
