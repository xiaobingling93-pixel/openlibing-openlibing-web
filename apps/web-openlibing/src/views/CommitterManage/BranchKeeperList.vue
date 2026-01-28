<template>
  <div class="branchKeeper-list">
    <div class="tabs-button">
      <el-button
        v-if="
          canHandle('branchKeeper:edit') &&
          departmentData?.cmcId &&
          editPermission
        "
        v-uem-record="{ operationModule: `新增branchKeeper` }"
        type="primary"
        @click="addBranchKeeper"
        >新增branchKeeper</el-button
      >
    </div>
    <el-table
      :data="branchKeepersList"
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
        v-if="canHandle('branchKeeper:edit')"
        label="操作"
        width="100"
      >
        <template v-if="editPermission" #default="scope">
          <template v-if="scope.row.branchKeeperId">
            <el-tooltip
              :hide-after="0"
              effect="dark"
              content="编辑branchKeeper"
              placement="top"
            >
              <el-button
                style="padding: 2px"
                v-uem-record="{ operationModule: `编辑branchKeeper` }"
                @click="editBranchKeeper(scope.row)"
                :icon="Edit"
                link
              />
            </el-tooltip>
            <el-tooltip
              :hide-after="0"
              effect="dark"
              content="删除branchKeeper"
              placement="top"
            >
              <el-button
                v-uem-record="{ operationModule: `删除branchKeeper` }"
                style="padding: 2px; margin-left: 16px"
                @click="deleteBranchKeeperNotice(scope.row)"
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
      />
    </div>
    <BranchKeeperDialog
      v-if="branchKeeperVisible"
      :visible="branchKeeperVisible"
      :department-data="departmentData"
      @close="closeBranchKeeperDialog"
      :branch-keeper-data="branchKeeperData"
    />
  </div>
</template>

<script setup>
import { reactive, ref, toRefs, watch } from 'vue';
import Empty from '@/components/Empty.vue';
import { Delete, Edit } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import BranchKeeperDialog from '@/views/CommitterManage/BranchKeeperDialog.vue';
import {
  deleteBranchKeeperAxios,
  queryBranchKeeperAxios,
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
const branchKeeperVisible = ref(false);
const branchKeeperData = ref({});
const branchKeepersList = ref([]);
const pageInfo = reactive({
  pageSize: 10,
  pageNum: 1,
  total: 0,
});

watch(
  departmentData,
  (newValue) => {
    if (newValue?.cmcId) {
      queryBranchKeeperList();
    } else {
      branchKeepersList.value = [];
      pageInfo.total = 0;
    }
  },
  { immediate: true, deep: true },
);

function handleSizeChange(val) {
  pageInfo.pageSize = val;
  pageInfo.pageNum = 1;
  queryBranchKeeperList();
}

function handleCurrentChange(val) {
  pageInfo.pageNum = val;
  queryBranchKeeperList();
}

function queryBranchKeeperList() {
  const param = {
    cmcId: departmentData.value.cmcId,
    pageNum: pageInfo.pageNum,
    pageSize: pageInfo.pageSize,
    platform: departmentData.value.platform,
  };
  let api = queryBranchKeeperAxios;
  if (departmentData.value.platform === 'gitcode') {
    param.role = 'branch_keeper';
    api = queryCmcRoleList;
  }
  api({
    params: { ...param },
  }).then((res) => {
    const { code, data, msg } = res;
    branchKeepersList.value = code === 200 ? data.list : [];
    pageInfo.total = data?.total || 0;
  });
}

function addBranchKeeper() {
  branchKeeperData.value = {};
  branchKeeperVisible.value = true;
}

function editBranchKeeper(branchKeeper) {
  branchKeeperData.value = branchKeeper;
  branchKeeperVisible.value = true;
}

function deleteBranchKeeperNotice(branchKeeper) {
  ElMessageBox.alert(`确定删除branchKeeper:${branchKeeper.userName}`, '通知', {
    cancelButtonText: '取消',
    confirmButtonText: '确认',
    callback: (action) => {
      if (action === 'confirm') {
        doDelete(branchKeeper);
      }
    },
  });
}

function doDelete(branchKeeper) {
  deleteBranchKeeperAxios({
    params: {
      branchKeeperId: branchKeeper.branchKeeperId,
    },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage.success(`删除branchKeeper成功`);
      queryBranchKeeperList();
    }
  });
}

function closeBranchKeeperDialog(refresh) {
  branchKeeperVisible.value = false;
  if (!refresh) {
    return;
  }
  queryBranchKeeperList();
}
</script>

<style scoped lang="less">
.branchKeeper-list {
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
