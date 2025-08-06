<template>
  <div>
    <div class="form-header">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="申请角色">
          <el-select
            style="width: 180px"
            v-model="formInline.role"
            placeholder="请选择申请角色"
            clearable
            @change="handleSearch"
          >
            <el-option
              v-for="(item, index) in roleOptions || []"
              :key="index"
              :label="item.roleName"
              :value="item.role"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="审批结果">
          <el-select
            style="width: 180px"
            v-model="formInline.reviewResult"
            placeholder="请选择审批结果"
            clearable
            @change="handleSearch"
          >
            <el-option
              v-for="(item, key, index) in reviewResultMap"
              :key="index"
              :label="item.label"
              :value="key"
            ></el-option>
          </el-select>
        </el-form-item>
      </el-form>
    </div>
    <el-table
      ref="applyTableRef"
      :data="applyTableData"
      stripe
      style="width: 100%"
      :header-cell-style="{
        background: '#eff3f8',
        height: '48px',
      }"
      :row-style="{
        height: '48px',
        borderColor: '#DFE1E6',
      }"
      max-height="calc(100vh - 350px)"
      show-overflow-tooltip
      v-loading="tableLoading"
    >
      <template #empty>
        <Empty />
      </template>

      <el-table-column
        v-for="columnItem in applyTableColumn"
        :column-key="columnItem.prop"
        :label="columnItem.label"
        :prop="columnItem.prop"
        :min-width="columnItem.width"
      >
        <template #default="{ row }">
          <div v-if="columnItem.prop === 'operate' && row.reviewResult === '0'">
            <el-popconfirm
              title="确定要撤销申请吗？"
              width="200"
              placement="left"
              @confirm="revokeApplication(row)"
            >
              <template #reference>
                <div>
                  <el-tooltip effect="dark" content="撤销" placement="top" show-after="1000">
                    <el-button link v-uem-record="{ operationModule: '权限申请撤销' }">
                      <img
                        src="@/assets/images/feedback/revocationBill.png"
                        style="height: 14px; cursor: pointer"
                        alt=""
                      />
                    </el-button>
                  </el-tooltip>
                </div>
              </template>
            </el-popconfirm>
          </div>
          <div v-else-if="columnItem.prop === 'reviewResult'">
            <el-tag
              :style="{ width: '60px' }"
              :type="reviewResultMap[row.reviewResult].type"
              effect="light"
            >
              {{ reviewResultMap[row.reviewResult].label }}
            </el-tag>
          </div>
          <div v-else-if="columnItem.prop === 'reviewerName'">
            {{ row?.reviewerUniportalName || row?.reviewerName }}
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
import { ref, onMounted, onUnmounted, watch, reactive, onBeforeMount } from 'vue';
import Empty from '@/components/Empty.vue';
import { applyListAxios, getRoleAxios, cancelApplyAxios } from '@/api/api';
import { ElMessage } from 'element-plus';

const applyTableRef = ref(null);
const applyTableData = ref([]);
const tableLoading = ref(false);
const applyTableColumn = ref([
  {
    label: '产线',
    prop: 'productlineName',
    width: '50px',
  },
  {
    label: '产品',
    prop: 'productName',
    width: '50px',
  },
  {
    label: '项目',
    prop: 'projectName',
    width: '80px',
  },
  {
    label: '仓库',
    prop: 'repoName',
    width: '120px',
  },
  {
    label: '角色',
    prop: 'roleName',
    width: '80px',
  },
  {
    label: '申请日期',
    prop: 'applyDate',
    width: '80px',
  },
  {
    label: '审批人',
    prop: 'reviewerName',
    width: '80px',
  },
  {
    label: '审批日期',
    prop: 'reviewDate',
    width: '80px',
  },
  {
    label: '审批结果',
    prop: 'reviewResult',
    width: '60px',
  },
  {
    label: '审批意见',
    prop: 'reviewComments',
    width: '120px',
  },
  {
    label: '操作',
    prop: 'operate',
    width: '40px',
  },
]);

const reviewResultMap = ref({
  0: {
    label: '待审批',
    type: 'info',
  },
  1: {
    label: '通过',
    type: 'success',
  },
  2: {
    label: '未通过',
    type: 'danger',
  },
});

const formInline = ref({
  role: '',
  reviewResult: '',
});

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});

const handleSizeChange = val => {
  pagination.value.pageNum = 1;
  pagination.value.pageSize = val;
  getApplyTableData();
};

const handleCurrentChange = val => {
  pagination.value.pageNum = val;
  getApplyTableData();
};

const handleSearch = () => {
  pagination.value.pageNum = 1;
  getApplyTableData();
};

const getApplyTableData = () => {
  tableLoading.value = true;
  applyTableData.value = [];
  applyListAxios({
    data: {
      pageNum: pagination.value.pageNum,
      pageSize: pagination.value.pageSize,
      role: formInline.value.role,
      reviewResult: formInline.value.reviewResult,
    },
  })
    .then(res => {
      applyTableData.value =
        res?.data?.data?.map(item => {
          return {
            roleName: getRoleName(item.role),
            ...item,
          };
        }) || [];
      pagination.value.total = res?.data?.total || 0;
    })
    .finally(() => {
      tableLoading.value = false;
    });
};

// 撤销申请
const revokeApplication = row => {
  cancelApplyAxios({
    params: {
      id: row.id,
    },
  }).then(res => {
    if (res.code === 200) {
      ElMessage.success('申请已撤销');
      pagination.value.pageNum = 1;
      getApplyTableData();
    }
  });
};

const roleOptions = ref([]);

const getRoleOptions = () => {
  getRoleAxios().then(res => {
    if (res?.data) {
      roleOptions.value = [...res.data?.projectRole, ...res.data?.repoRole];
    } else {
      roleOptions.value = [];
    }
    getApplyTableData();
  });
};

const getRoleName = roleParam => {
  const roleItem = roleOptions.value.find(item => item.role === roleParam);
  if (roleItem) {
    return roleItem.roleName;
  } else {
    return '';
  }
};

onBeforeMount(() => {
  getRoleOptions();
});
</script>

<style lang="less" scoped>
.cl-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
