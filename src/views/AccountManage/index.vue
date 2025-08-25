<template>
  <div class="account-manage-container">
    <div class="header">
      <div class="txt">账号纳管</div>
      <el-button
        type="primary"
        v-uem-record="{ operationModule: '添加账号' }"
        @click="openDialog('add', '添加账号', null)"
      >
        <i class="el-icon-plus"></i> 
        添加账号
      </el-button>
    </div>
    <div class="cl-table">
      <el-table
        :data="tableData"
        border
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column prop="name" label="账号名称">
            <template #default="scope">
              <span
                v-if="scope.row.name"
                class="link"
                v-uem-record="{ operationModule: '查看账号详情' }"
                @click="openDrawer(scope.row)"
              >
                {{ scope.row.name }}
              </span>
              <span v-else>--</span>
            </template>
        </el-table-column>
        <el-table-column label="租户名">
          <template #default="scope">
            {{ scope.row.domainName || '--' }}
          </template>
        </el-table-column>
        <el-table-column label="IAM用户名">
          <template #default="scope">
            {{ scope.row.userName || '--' }}
          </template>
        </el-table-column>
        <el-table-column label="区域">
          <template #default="scope">
            {{ scope.row.endpoint || '--' }}
          </template>
        </el-table-column>
        <el-table-column label="描述">
          <template #default="scope">
            {{ scope.row.description || '--' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250">
          <template #default="scope">
            <div class="center">
              <el-button
                text
                class="button-text"
                v-uem-record="{ operationModule: '一键登录' }"
                @click="oneClickLogin(scope.row)"
              >
                一键登录
              </el-button>
              <el-button
                text
                class="button-text"
                v-uem-record="{ operationModule: '账号授权' }"
                @click="openDialog('authorize', '授权', scope.row)"
              >
                授权
              </el-button>
              <el-button
                text
                class="button-text"
                v-uem-record="{ operationModule: '修改账号' }"
                @click="openDialog('update', '修改账号', scope.row)"
              >
                修改
              </el-button>
              <el-button
                text
                class="button-text"
                v-uem-record="{ operationModule: '删除账号' }"
                @click="handleDelete(scope.row)"
              >
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="cl-pagenation">
      <el-pagination
        @size-change="sizeChange"
        @current-change="currentPageChange"
        :current-page="pagination.pageNum"
        :page-sizes="pagination.pageSizes"
        :page-size="pagination.pageSize"
        :total="pagination.total"
        background
        layout="total ,sizes, prev, pager, next , jumper"
        class="pagination"
      >
      </el-pagination>
    </div>
    <el-dialog
      v-if="showDialog"
      :title="dialogTitle"
      v-model="showDialog"
      :close-on-click-modal="false"
      width="50%"
      custom-class="backendDialog"
    >
      <accountFormInfor
        v-if="dialogType === 'add' || dialogType === 'update'"
        :accountInfor="currentAccount"
        :isEdit="dialogType === 'update'"
        @refresh="search"
        @cancel="handleCloseDialog"
      />

      <accountAuthorize
        v-if="dialogType === 'authorize'"
        :accountInfor="currentAccount"
        @refresh="search"
        @cancel="handleCloseDialog"
      />
    </el-dialog>

    <el-drawer
      v-model="showDrawer"
      :title="`账号${currentAccount.name}详情`"
      size="50%"
      direction="rtl"
      class="account-drawer"
    >
      <accountDetail
        :accountInfor="currentAccount"
        @cancel="showDrawer = false"
        @oneClickLogin="oneClickLogin"
      />
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useAppStore } from '@/stores/app';
import useRouterActive from '@/hooks/routerActive.js';
const app = useAppStore();
const active = useRouterActive();
import { ElMessage, ElMessageBox } from 'element-plus';

import { 
 getAccountData,
 deleteAccountData
} from '@/api/api';
import Empty from '@/majun/src/components/Empty.vue';
import accountFormInfor from './accountFormInfor.vue';
import accountAuthorize from './accountAuthorize.vue';
import accountDetail from './accountDetail.vue';
import { huaweiCloudHref } from './config.ts';
import { goToNotice } from '@/utils/until.js';

const tableData = ref([
  { name:'111', userName: '222', domainName: '333', password: '444' }
]);
const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});
const showDialog = ref(false);
const dialogTitle = ref('');
const dialogType = ref('');
const currentAccount = ref({});
const showDrawer = ref(false);

const getTableData = () => {
  const { pageNum, pageSize } = pagination.value;
  getAccountData(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        pageNum,
        pageSize,
      }
    },
    {
      enabledAuth: active.value,
    },
  ).then(res => {
    const { code, data } = res;
    if(code === 200) {
      const { list, total } = data;
      tableData.value = list || [];
      pagination.value.total = total || 0;
    } else {
      tableData.value = [];
      pagination.value.total = 0;
    }
  }).catch(() => {
    tableData.value = [];
    pagination.value.total = 0;
  });
};

const search = () => {
  pagination.value.pageNum = 1;
  getTableData();
};

const currentPageChange = (val) => {
  pagination.value.pageNum = val;
  getTableData();
};

const sizeChange = (val) => {
  pagination.value.pageSize = val;
  search();
};

const openDialog = (type, title, val) => {
  dialogType.value = type;
  dialogTitle.value = title;
  showDialog.value = true;
  currentAccount.value = { ...val };
};

const openDrawer = (row) => {
  showDrawer.value = true;
  currentAccount.value = { ...row };
};

const handleDelete = (row) => {
  ElMessageBox.confirm(
    '是否确定删除？',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(() => {
      deleteAccountData(
        {
          params: {
            projectId: app.projectInfo?.projectId,
          },
          data: {
            id: row.id
          }
        }
      ).then(res => {
        if(res.code === 200) {
          ElMessage({
            type: 'success',
            message: '删除成功',
          });
          search();
        }
      })
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消',
      })
    })
};

const oneClickLogin = (row) => {
  goToNotice(huaweiCloudHref.value);
};

const handleCloseDialog = () => {
  showDialog.value = false;
};

</script>

<style lang="less" scoped>
.account-manage-container{
  background-color: #ffffff;
  border-radius: 4px;
  padding: 20px;
  min-height: 100%;
  overflow: auto;
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    .txt{
      font-size: 16px;
      color: #191A36;
    }
    .el-button{
      padding: 10px 12px;
      font-size: 14px;
    }
  }
  .link{
    cursor: pointer;
    color: #5e7ce0;
  }
  .button-text{
    cursor: pointer;
    padding: 0;
    color: #5e7ce0;
  }
  .cl-pagenation {
    margin-top: 30px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>

<style lang="less">
.el-drawer.account-drawer{
  .el-drawer__header{
    color: #191A36;
    font-weight: bold;
    font-size: 16px;
    border-bottom: 1px solid #dfe1e6;
    margin-bottom: 0px;
    padding-bottom: 20px;
  }
  .el-drawer__body{
  }
}
</style>
