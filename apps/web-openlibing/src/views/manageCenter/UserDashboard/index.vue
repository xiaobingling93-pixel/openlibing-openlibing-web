<template>
  <div class="userDashboard-container">
    <div class="userDashboard-header">
      <div class="txt">用户数据看板</div>
    </div>
    <div class="userDashboard-content">
      <div class="btns">
        <el-button type="primary" :loading="btnLoading" @click="handleDownload">
          导出
        </el-button>
      </div>
      <el-form class="user-form" :inline="true" :model="formInfo">
        <el-form-item
          :label="$t('issueTrack.accountType')"
          style="width: 500px"
        >
          <ContactInformation
            :userForm="formInfo"
            :is-hybrid="true"
            @getFormInfor="getFormInfor"
          />
        </el-form-item>
        <el-form-item label="是否绑定三方账号">
          <el-select v-model="bindFlag" placeholder="请选择" @change="search">
            <el-option
              v-for="item in options"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
      </el-form>
    </div>
    <el-table
      border
      :data="tableData"
      style="width: 100%; padding: 0 20px"
      max-height="calc(100vh - 240px)"
      class="table-common"
    >
      <template #empty>
        <Empty />
      </template>
      <el-table-column
        v-for="column in columns"
        :key="column.prop"
        :prop="column.prop"
        :label="column.label"
        :min-width="column.width || 180"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          {{ row[column.prop] || '--' }}
        </template>
      </el-table-column>
    </el-table>
    <div v-if="totalNum > 0" style="padding-left: 20px">
      <el-pagination
        background
        hide-on-single-page
        class="designed-pagination"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="totalNum"
      >
      </el-pagination>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import Empty from '@/components/Empty.vue';
import { getUserDashboard, downloadUserDashboard } from '@/api/api';
import ContactInformation from '@/components/ContactInformation';
import { exportFile } from '@/utils/until.js';
import dayjs from 'dayjs';
import { ElMessage, ElMessageBox } from 'element-plus';

const columns = ref([
  { label: '账号标识', prop: 'userId', width: 300 },
  { label: '用户名', prop: 'userName' },
  { label: 'uniportal用户名', prop: 'uniportalAccountLogin' },
  { label: 'uniportal用户昵称', prop: 'uniportalAccountName' },
  { label: 'openUBMC用户名', prop: 'openubmcAccountLogin' },
  { label: 'openUBMC用户昵称', prop: 'openubmcAccountName' },
  { label: 'gitee用户名', prop: 'giteeAccountLogin' },
  { label: 'gitee用户昵称', prop: 'giteeAccountName' },
  { label: 'gitCode用户名', prop: 'gitcodeAccountLogin' },
  { label: 'gitCode用户昵称', prop: 'gitcodeAccountName' },
]);
const tableData = ref([]);
const totalNum = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const formInfo = ref({
  accountPlatform: 'gitcode',
});
const options = ref([
  { label: '全部', value: 0 },
  { label: '邮箱已绑定三方账号', value: 1 },
  { label: '邮箱未绑定三方账号', value: 2 },
]);
const bindFlag = ref(0);
const btnLoading = ref(false);

const search = () => {
  currentPage.value = 1;
  getTableData();
};

const getTableData = () => {
  getUserDashboard({
    data: {
      pageNum: currentPage.value,
      pageSize: pageSize.value,
      ...formInfo.value,
    },
    params: {
      bindFlag: bindFlag.value,
    },
  })
    .then((res) => {
      if (res.code === 200) {
        const { data, count } = res.data;
        tableData.value = data || [];
        totalNum.value = count || 0;
      } else {
        tableData.value = [];
        totalNum.value = 0;
      }
    })
    .catch(() => {
      tableData.value = [];
      totalNum.value = 0;
    });
};

const handleSizeChange = (val) => {
  pageSize.value = val;
  search();
};

const handleCurrentChange = (val) => {
  currentPage.value = val;
  getTableData();
};

const getFormInfor = (value) => {
  formInfo.value = value;
  search();
};

const handleDownload = () => {
  ElMessageBox.confirm(
    '导出数据中包含个人数据，需要正确使用并且提供安全的保护措施，是否确定导出？',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    },
  )
    .then(() => {
      btnLoading.value = true;
      downloadUserDashboard({
        data: {
          ...formInfo.value,
        },
        params: {
          bindFlag: bindFlag.value,
        },
        responseType: 'blob',
      }).then((res) => {
        exportFile(res, `用户数据报表${dayjs().format('YYYYMMDDHHmmss')}.xls`);
        btnLoading.value = false;
      });
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消',
      });
    });
};

onMounted(() => {
  search();
});
</script>

<style lang="less" scoped>
@import '../../../assets/css/shared/designed/designed_pagination.less';

.userDashboard-container {
  background-color: #ffffff;
  border-radius: 4px;
  padding: 16px 0;
  height: 100%;
  .userDashboard-header {
    display: flex;
    align-items: center;
    margin-bottom: 18px;
    padding: 0 20px 16px 20px;
    border-bottom: 1px solid #cfd5e3;
    .txt {
      font-size: 16px;
      color: #191a36;
      height: 36px;
      line-height: 36px;
    }
  }

  .userDashboard-content {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
  }
  .userDashboard-content {
    display: flex;
    align-items: center;
    margin: 0 0 20px 20px;
    .btns {
      margin-right: 20px;
    }
  }
}
</style>
