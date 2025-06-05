<template>
  <div>
    <el-form class="user-form" :inline="true" :model="formInline">
      <el-form-item label="申请人" style="width: 500px">
        <ContactInformation :userForm="formInline" @getFormInfor="handleSearch" />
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
    <el-table
      ref="reviewTableRef"
      :data="reviewTableData"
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
      max-height="calc(100vh - 300px)"
      show-overflow-tooltip
      v-loading="tableLoading"
    >
      <template #empty>
        <Empty />
      </template>

      <el-table-column
        v-for="columnItem in reviewTableColumn"
        :column-key="columnItem.prop"
        :label="columnItem.label"
        :prop="columnItem.prop"
        :min-width="columnItem.width"
      >
        <template #default="{ row }">
          <div v-if="columnItem.prop === 'reviewResult'">
            <el-tag
              :style="{ width: '60px' }"
              :type="reviewResultMap[row.reviewResult].type"
              effect="light"
            >
              {{ reviewResultMap[row.reviewResult].label }}
            </el-tag>
          </div>
          <div v-if="columnItem.prop === 'operate'">
            <el-tooltip effect="dark" content="撤销" placement="top" show-after="1000">
              <el-button link @click="revokeReview(row)">
                <el-icon size="18">
                  <CircleClose />
                </el-icon>
              </el-button>
            </el-tooltip>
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
    <el-dialog v-model="showReviewDialog" width="500" center>
      <el-form
        ref="reviewFormRef"
        :rules="formRules"
        :model="reviewForm"
        label-width="auto"
        style="max-width: 500px"
      >
        <el-form-item label="撤销理由" prop="cancelReviewComments">
          <el-input
            v-model="reviewForm.cancelReviewComments"
            type="textarea"
            :autosize="{ minRows: 2, maxRows: 4 }"
            maxlength="240"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div>
          <el-button @click="cancelReview">取消</el-button>
          <el-button type="primary" @click="confirmReview"> 确认 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, reactive, onBeforeMount } from 'vue';
import Empty from '@/components/Empty.vue';
import { reviewListAxios, getRoleAxios, cancelReviewAxios } from '@/api/api';
import { ElMessage } from 'element-plus';
import ContactInformation from '@/components/ContactInformation';

const reviewTableRef = ref(null);
const reviewTableData = ref([]);
const tableLoading = ref(false);
const reviewTableColumn = ref([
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
    label: '申请人',
    prop: 'applyUserName',
    width: '80px',
  },
  {
    label: '申请日期',
    prop: 'applyDate',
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
  userEmail: '',
  accountPlatform: 'email',
  accountLogin: '',
  reviewResultMap: '',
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
  getReviewTableData();
};

const handleCurrentChange = val => {
  pagination.value.pageNum = val;
  getReviewTableData();
};

const handleSearch = () => {
  pagination.value.pageNum = 1;
  getReviewTableData();
};

const getReviewTableData = () => {
  tableLoading.value = true;
  reviewTableData.value = [];
  const { reviewResult, userEmail, accountPlatform, accountLogin } = formInline.value;

  reviewListAxios({
    data: {
      pageNum: pagination.value.pageNum,
      pageSize: pagination.value.pageSize,
      reviewResult,
      userEmail,
      accountPlatform,
      accountLogin,
    },
  })
    .then(res => {
      reviewTableData.value =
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

const roleOptions = ref([]);

const getRoleOptions = () => {
  getRoleAxios().then(res => {
    if (res?.data) {
      roleOptions.value = [...res.data?.projectRole, ...res.data?.repoRole];
    } else {
      roleOptions.value = [];
    }
    getReviewTableData();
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
const showReviewDialog = ref(false);
const currentReviewItem = ref({});
const reviewFormRef = ref(null);
const reviewForm = ref({
  cancelReviewComments: '',
});
const formRules = ref({
  cancelReviewComments: [{ required: true, message: '请填写撤销理由', trigger: 'blur' }],
});

const revokeReview = row => {
  currentReviewItem.value = row;
  showReviewDialog.value = true;
  reviewFormRef.value?.resetFields();
};

const cancelReview = () => {
  showReviewDialog.value = false;
  reviewForm.value = {
    cancelReviewComments: '',
  };
};

const confirmReview = () => {
  if (!reviewFormRef.value) return;
  reviewFormRef.value.validate((valid, fields) => {
    if (valid) {
      cancelReviewAxios({
        data: {
          id: currentReviewItem.value.id,
          cancelReviewComments: reviewForm.value.cancelReviewComments,
        },
      }).then(res => {
        if (res.code === 200) {
          ElMessage.success('撤销成功');
          pagination.value.pageNum = 1;
          getReviewTableData();
        }
        cancelReview();
      });
    }
  });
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
