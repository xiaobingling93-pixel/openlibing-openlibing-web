<template>
  <div class="account-manage-container">
    <div class="account-manage-main">
      <div class="header">
        <el-button
          v-if="canHandle('iam_manager_account_add')"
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
          class="table-common"
          :data="tableData"
          :header-cell-style="{
              background: '#f4f6fa',
              height: '40px',
              borderBottom: '1px solid #f0f0f0',
              fontSize: '14px',
              color: '#191919',
              fontWeight: 'bold',
              lineHeight: '20px',
            }"
          :row-style="{ height: '40px', color: '#191919' }"
          :max-height="tableHeight"
        >
          <template #empty>
            <Empty />
          </template>
          <el-table-column prop="name" label="账号名称" show-overflow-tooltip>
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
          <el-table-column label="来源" width="400">
            <template #default="scope">
              <span v-if="scope.row.source && scope.row.source.personal">
                个人创建
              </span>
              <div v-else-if="scope.row.source && !scope.row.source.personal">
                <div>
                  授权人邮箱：{{ scope.row.source.authorizedUserEmail }}
                </div>
                <div>
                  授权人用户名：{{ scope.row.source.authorizedUserName }}
                </div>
              </div>
              <span v-else>--</span>
            </template>
          </el-table-column>
          <el-table-column label="区域">
            <template #default="scope">
              {{ getEndpoint(scope.row.endpoint) }}
            </template>
          </el-table-column>
          <el-table-column label="描述" show-overflow-tooltip>
            <template #default="scope">
              {{ scope.row.description || '--' }}
            </template>
          </el-table-column>
          <el-table-column label="创建时间" show-overflow-tooltip>
            <template #default="scope">
              {{ scope.row.createTime }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="250">
            <template #default="scope">
              <div class="center">
                <el-tooltip
                  v-if="canHandle('iam_manager_login')"
                  placement="top"
                  content="一键登录"
                >
                  <el-icon>
                    <el-button
                      text
                      class="button-text"
                      v-uem-record="{ operationModule: '账号纳管一键登录' }"
                      @click="oneClickLogin(scope.row)"
                    >
                      <Pointer />
                    </el-button>
                  </el-icon>
                </el-tooltip>
                <el-tooltip
                  v-if="canHandle('iam_manager_grants_create')"
                  placement="top"
                  content="授权"
                >
                  <el-icon>
                    <el-button
                      text
                      class="button-text"
                      v-uem-record="{ operationModule: '账号授权' }"
                      :disabled="isDisabled(scope.row)"
                      @click="openDialog('authorize', '授权', scope.row)"
                    >
                      <Operation />
                    </el-button>
                  </el-icon>
                </el-tooltip>
                <el-tooltip
                  v-if="canHandle('iam_manager_account_update')"
                  placement="top"
                  content="更新"
                >
                  <el-icon>
                    <el-button
                      text
                      class="button-text"
                      v-uem-record="{ operationModule: '更新账号' }"
                      :disabled="isDisabled(scope.row)"
                      @click="openDialog('update', '更新账号', scope.row)"
                    >
                      <Edit />
                    </el-button>
                  </el-icon>
                </el-tooltip>
                <el-tooltip
                  v-if="canHandle('iam_manager_account_delete')"
                  placement="top"
                  content="删除"
                >
                  <el-icon>
                    <el-button
                      text
                      class="button-text"
                      :disabled="isDisabled(scope.row)"
                      v-uem-record="{ operationModule: '删除账号' }"
                      @click="handleDelete(scope.row)"
                    >
                      <Delete />
                    </el-button>
                  </el-icon>
                </el-tooltip>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div v-if="pagination.total > 0" class="pagination-common">
        <el-pagination
          @size-change="sizeChange"
          @current-change="currentPageChange"
          :current-page="pagination.pageNum"
          :page-sizes="pagination.pageSizes"
          :page-size="pagination.pageSize"
          :total="pagination.total"
          layout="sizes, total, prev, pager, next"
          class="pagination"
        >
        </el-pagination>
      </div>
    </div>
    <el-dialog
      v-if="showDialog"
      :title="dialogTitle"
      v-model="showDialog"
      :close-on-click-modal="false"
      width="50%"
      class="dialog-common"
    >
      <accountFormInfor
        v-if="dialogType === 'add' || dialogType === 'update'"
        :accountInfor="currentAccount"
        :regionOptions="regionOptions"
        :isEdit="dialogType === 'update'"
        @refresh="refresh"
        @cancel="handleCloseDialog"
      />

      <accountAuthorize
        v-if="dialogType === 'authorize'"
        :accountInfor="currentAccount"
        @refresh="refresh"
        @cancel="handleCloseDialog"
      />
    </el-dialog>

    <el-drawer
      v-if="showDrawer"
      v-model="showDrawer"
      :title="`账号详情: ${currentAccount.name}`"
      size="50%"
      direction="rtl"
      class="account-drawer"
      @close="sendUem({ operationModule: '关闭账号详情窗口' })"
    >
      <accountDetail
        :accountInfor="currentAccount"
        :regionOptions="regionOptions"
        @cancel="showDrawer = false"
        @oneClickLogin="oneClickLogin"
      />
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { useAppStore } from '@/stores/app';
import useRouterActive from '@/hooks/routerActive.js';

import { ElMessage, ElMessageBox } from 'element-plus';
import { Operation, Delete, Edit, Pointer } from '@element-plus/icons-vue';

import {
  getRegion,
  getAccountData,
  deleteAccountData,
  handleHuaweiCloudLogin,
} from '@/api/api';
import Empty from '@/components/Empty.vue';
import accountFormInfor from './accountFormInfor.vue';
import accountAuthorize from './accountAuthorize.vue';
import accountDetail from './accountDetail.vue';
import { goToNotice } from '@/utils/until.js';
import sendUem from '#/directive/uemRecord.ts';
import { useVbenMainContentHeight } from '#/hooks/useVbenMainContentHeight.ts';

const app = useAppStore();
const active = useRouterActive();

const tableData = ref([]);
const { computedHeight: tableHeight } = useVbenMainContentHeight(170);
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
const regionOptions = ref([]);

const getRegionData = () => {
  getRegion().then((res) => {
    if (res.code === 200) {
      regionOptions.value = res.data;
    }
  });
};

const getEndpoint = (endpoint) => {
  if (!endpoint) {
    return '--';
  } else {
    const tmp = regionOptions.value.find((item) => item.value === endpoint);
    return tmp ? tmp.label : endpoint;
  }
};

const getTableData = () => {
  const { pageNum, pageSize } = pagination.value;
  getAccountData(
    {
      data: {
        projectId: app.projectInfo?.projectId,
        pageNum,
        pageSize,
      },
    },
    {
      enabledAuth: active.value,
    },
  )
    .then((res) => {
      const { code, data } = res;
      if (code === 200) {
        const { accounts, total } = data;
        tableData.value = accounts || [];
        pagination.value.total = total || 0;
      } else {
        tableData.value = [];
        pagination.value.total = 0;
      }
    })
    .catch(() => {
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
  ElMessageBox.confirm('是否确定删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      deleteAccountData({
        params: {
          resource_id: row.resourceId,
        },
      }).then((res) => {
        if (res.code === 200) {
          ElMessage({
            type: 'success',
            message: '删除成功',
          });
          search();
        }
      });
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消',
      });
    });
};

const oneClickLogin = (row) => {
  handleHuaweiCloudLogin({
    data: {
      resourceId: row.resourceId,
      projectId: row.projectId,
      scene: 'codearts',
      serviceUrl: '',
    },
  }).then((res) => {
    if (res.code === 200) {
      if (res.data.federationProxyUrl) {
        goToNotice(res.data.federationProxyUrl);
      }
    }
  });
};

const handleCloseDialog = () => {
  showDialog.value = false;
};

const refresh = () => {
  showDialog.value = false;
  search();
};

const isDisabled = (row) => {
  return row.source && !row.source.personal;
};

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      search();
    }
  },
  {
    immediate: true,
  },
);

onMounted(() => {
  getRegionData();
});
</script>

<style lang="less" scoped>
.account-manage-container {
  padding: 20px;
  height: 100%;
  .account-manage-main {
    background-color: #ffffff;
    border-radius: 4px;
    padding: 20px;
    height: 100%;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    .el-button {
      width: 88px;
      font-size: 14px;
    }
  }
  .link {
    cursor: pointer;
    color: #5e7ce0;
  }
  .center {
    display: flex;
    align-items: center;
    .el-icon {
      margin-right: 15px;
    }
    .button-text {
      cursor: pointer;
      padding: 0;
      font-size: 16px;
      &:hover {
        color: #5e7ce0;
      }
      &.is-disabled {
        color: #a8abb2;
        cursor: not-allowed;
      }
    }
  }
}
</style>

<style lang="less">
.el-drawer.account-drawer {
  .el-drawer__header {
    color: #191a36;
    font-weight: bold;
    font-size: 16px;
    border-bottom: 1px solid #dfe1e6;
    margin-bottom: 0px;
    padding-bottom: 20px;
  }
}
</style>
