<template>
  <div>
    <el-form class="user-form" :inline="true" :model="formInline">
      <el-form-item label="申请人" style="width: 500px">
        <ContactInformation :userForm="formInline" @getFormInfor="handleSearch" />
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
      max-height="calc(100vh - 500px)"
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
          <div v-if="columnItem.prop === 'operate'">
            <el-tooltip effect="dark" content="审批" placement="top" show-after="1000">
              <el-button
                link
                @click="reviewApplication(row)"
                v-uem-record="{ operationModule: '权限审批' }"
              >
                <el-icon size="18">
                  <View />
                </el-icon>
              </el-button>
            </el-tooltip>
          </div>
          <div v-else-if="columnItem.prop === 'applyUserName'">
            {{ row?.applUniportalName || row?.applyUserName }}
          </div>
          <div v-else-if="columnItem.prop === 'thirdPartyAccount'">
            <div v-if="row.applGiteeLogin">
              <span>gitee用户名:</span>{{ row.applGiteeLogin }} <span>昵称:</span
              >{{ row.applGiteeName }}
            </div>
            <div v-if="row.applGitcodeLogin">
              <span>gitcode用户名:</span>{{ row.applGitcodeLogin }} <span>昵称:</span
              >{{ row.applGitcodeName }}
            </div>
            <div v-if="row.applOpenubmcLogin">
              <span>openubmc用户名:</span>{{ row.applOpenubmcLogin }} <span>昵称:</span
              >{{ row.applOpenubmcName }}
            </div>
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
        <el-form-item label="审批结论">
          <el-radio-group v-model="reviewForm.result">
            <el-radio :value="1">同意</el-radio>
            <el-radio :value="2">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审批意见" prop="comment">
          <el-input
            v-model="reviewForm.comment"
            type="textarea"
            :autosize="{ minRows: 2, maxRows: 4 }"
            maxlength="240"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div>
          <el-button type="primary" @click="confirmReview"> 确认 </el-button>
          <el-button @click="cancelReview">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, reactive, onBeforeMount } from 'vue';
import Empty from '@/components/Empty.vue';
import { reviewListAxios, getRoleAxios, reviewPermissionAxios } from '@/api/api';
import { ElMessage } from 'element-plus';
import ContactInformation from '@/components/ContactInformation';
import { useAppStore } from '@/stores/app';

const app = useAppStore();
const reviewTableRef = ref(null);
const reviewTableData = ref([]);
const tableLoading = ref(false);
const reviewTableColumn = ref([
  {
    label: '产线',
    prop: 'productlineName',
    width: '60px',
  },
  {
    label: '产品',
    prop: 'productName',
    width: '60px',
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
    width: '100px',
  },
  {
    label: '申请人邮箱',
    prop: 'applEmail',
    width: '120px',
  },
  {
    label: '申请人第三方关联账号',
    prop: 'thirdPartyAccount',
    width: '240px',
  },
  {
    label: '申请日期',
    prop: 'applyDate',
    width: '100px',
  },
  {
    label: '操作',
    prop: 'operate',
    width: '40px',
  },
]);
const formInline = ref({
  userEmail: '',
  accountPlatform: 'email',
  accountLogin: '',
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
  const { userEmail, accountPlatform, accountLogin } = formInline.value;

  reviewListAxios({
    data: {
      pageNum: pagination.value.pageNum,
      pageSize: pagination.value.pageSize,
      reviewResult: '0', // 待我审批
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

const currentReviewItem = ref({});
const showReviewDialog = ref(false);

const reviewApplication = row => {
  currentReviewItem.value = row;
  showReviewDialog.value = true;
  reviewFormRef.value?.resetFields();
};

const reviewFormRef = ref(null);
const reviewForm = ref({
  result: 1,
  comment: '',
});

const formRules = ref({
  comment: [{ required: true, message: '请填写审批意见', trigger: 'blur' }],
});

const cancelReview = () => {
  showReviewDialog.value = false;
  reviewForm.value = {
    result: 1,
    comment: '',
  };
};

const confirmReview = () => {
  if (!reviewFormRef.value) return;
  reviewFormRef.value.validate((valid, fields) => {
    if (valid) {
      reviewPermissionAxios({
        data: {
          id: currentReviewItem.value.id,
          reviewResult: reviewForm.value.result,
          reviewComments: reviewForm.value.comment,
        },
      }).then(res => {
        if (res.code === 200) {
          ElMessage.success('审批成功');
          pagination.value.pageNum = 1;
          getReviewTableData();
          if (app.pendingReviewCount > 0) {
            app.setPendingReviewCount(app.pendingReviewCount - 1);
          }
          if (app.permissionCount > 0) {
            app.setPermissionCount(app.permissionCount - 1);
          }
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
