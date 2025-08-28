<template>
  <div class="test-manage-container">
    <div class="test-top">
      <div class="top-button">
        <el-button
          type="primary"
          v-uem-record="{ operationModule: '查看选择账号列表' }"
          @click="openDialog"
        >
          进入项目
        </el-button>
      </div>
    </div>
    <div
      class="test-main"
      v-uem-record="{ operationModule: '查看选择账号列表' }"
      @click="openDialog"
    >
      <div class="img">
        <img src="@/assets/images/testPlan.png" alt="">
      </div>
    </div>
    <el-dialog
      v-if="showDialog"
      title="选择账号"
      v-model="showDialog"
      :close-on-click-modal="false"
      width="800px"
      append-to-body
      class="testPlanDialog"
    >
      <div class="cl-table">
        <div class="top">
          <el-button
            type="primary"
            v-uem-record="{ operationModule: '跳转至账号纳管' }"
            @click="goPath"
          >
            账号管理
          </el-button>
        </div>
        <el-table
          :data="tableData"
          border
        >
          <template #empty>
            <Empty />
          </template>
          <el-table-column prop="name" label="账号名称">
            <template #default="scope">
              {{ scope.row.name || '--' }}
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
          <el-table-column v-if="canHandle('iam_manager_login')" label="操作" width="200">
            <template #default="scope">
              <div class="center">
                <el-button
                  text
                  class="button-text"
                  v-uem-record="{ operationModule: '测试管理一键登录' }"
                  @click="oneClickLogin(scope.row)"
                >
                  一键登录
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
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useAppStore } from '@/stores/app';
import useRouterActive from '@/hooks/routerActive.js';
import { useRouter } from 'vue-router';
const router = useRouter();
const app = useAppStore();
const active = useRouterActive();
import { goToNotice } from '@/utils/until.js';
import Empty from '@/majun/src/components/Empty.vue';
import { 
 getAccountData,
 handleHuaweiCloudLogin
} from '@/api/api';

const showDialog = ref(false);
const tableData = ref([]);
const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});

const openDialog = () => {
  showDialog.value = true;
  search();
};

const getTableData = () => {
  const { pageNum, pageSize } = pagination.value;
  getAccountData(
    {
      data: {
        projectId: app.projectInfo?.projectId,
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
      const { accounts, total } = data;
      tableData.value = accounts || [];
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

const oneClickLogin = (row) => {
  handleHuaweiCloudLogin(
    {
      data: {
        resourceId: row.resourceId,
        projectId: row.projectId,
        scene: 'testplan',
        serviceUrl: ''
      }
    }
  ).then(res => {
    if(res.code === 200) {
      if(res.data.federationProxyUrl) {
        goToNotice(res.data.federationProxyUrl);
      }
    }
  })
};

const goPath = () => {
  showDialog.value = false;
  router.push({
    name: 'accountManage'
  });
};

</script>

<style lang="less" scoped>
.test-manage-container{
  background-color: #ffffff;
  border-radius: 4px;
  padding: 20px;
  min-height: 100%;
  overflow: auto;
  .test-top{
    display: flex;
    justify-content: flex-end;
  }
  .test-main{
    cursor: pointer;
    img{
      width: 100%;
      height: auto;
    }
  }
}
</style>
<style lang="less">
.el-dialog.testPlanDialog{
  .cl-table{
    .top{
      margin-bottom: 16px;
      text-align: right;
    }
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
