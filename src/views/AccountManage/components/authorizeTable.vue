<template>
  <div class="authorize-table-container">
    <div class="header">
      <div
        class="tab"
        :class="{ active: activeTab === 'user' }"
        v-uem-record="{ operationModule: '查看个人授权列表' }"
        @click="tabChange('user')"
      >
        个人
      </div>
      <div
        class="tab"
        :class="{ active: activeTab === 'role' }"
        v-uem-record="{ operationModule: '查看角色授权列表' }"
        @click="tabChange('role')"
      >
        角色
      </div>
    </div>
    <div class="cl-table">
      <el-table
        :data="tableData"
        border
      >
        <template #empty>
          <Empty />
        </template>
        <template v-if="activeTab === 'user'">
          <el-table-column prop="name" label="被授权人ID">
            <template #default="scope">
              <span>{{ scope.row.userId || '--' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="被授权人">
            <template #default="scope">
              {{ scope.row.userName || '--' }}
            </template>
          </el-table-column>
          <el-table-column label="被授权人邮箱">
            <template #default="scope">
              {{ scope.row.email || '--' }}
            </template>
          </el-table-column>
        </template>
        <template v-else>
          <el-table-column prop="role" label="被授权角色">
            <template #default="scope">
              <span>{{ scope.row.role || '--' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="被授权角色描述">
            <template #default="scope">
              <span>{{ getRoleDesc(scope.row.role)}}</span>
            </template>
          </el-table-column>
        </template>
        <el-table-column label="授权时间">
          <template #default="scope">
            {{ scope.row.createTime || '--' }}
          </template>
        </el-table-column>
        <el-table-column label="到期时间">
          <template #default="scope">
            {{ scope.row.validity_time || '--' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template #default="scope">
            <div class="center">
              <el-button
                v-if="canHandle('iam_manager_grants_update')"
                text
                class="button-text"
                v-uem-record="{ operationModule: '更新授权信息' }"
                @click="openDialog(scope.row)"
              >
                更新
              </el-button>
              <el-button
                v-if="canHandle('iam_manager_grants_delete')"
                text
                class="button-text"
                v-uem-record="{ operationModule: '删除授权信息' }"
                @click="handleDelete(scope.row)"
              >
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-dialog
      v-if="showDialog"
      title="更新授权"
      v-model="showDialog"
      :close-on-click-modal="false"
      width="500px"
      append-to-body
      class="authorizeDialog"
    >
      <div class="content-box">
        <div class="content-item">
          <div class="label">{{ activeTab === 'user' ? '被授权人' : '被授权人角色' }}</div>
          <div class="value">{{ activeTab === 'user' ? currentAuthorize.userName : currentAuthorize.role }}</div>
        </div>
        <div class="content-item">
          <div class="label">授权时间</div>
          <div class="value">{{ currentAuthorize.createTime }}</div>
        </div>
        <div class="content-item">
          <div class="label">当前到期时间</div>
          <div class="value">{{ currentAuthorize.validity_time }}</div>
        </div>
        <div class="content-item">
          <div class="label">有效期</div>
          <el-select
            style="width: 250px"
            v-model="currentAuthorize.expirationDate"
            placeholder="请选择"
            clearable
            @change="getNewExpirationDate"
          >
            <el-option
              v-for="(item, index) in expirationDateList"
              :key="index"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </div>
        <div class="content-item">
          <div class="label">预计到期时间</div>
          <el-date-picker
            style="width: 250px"
            v-model="currentAuthorize.newExpirationDate"
            type="datetime"
            disabled
            placeholder="请选择日期"
          />
        </div>
      </div>
      <div class="dialog-btns">
        <el-button
          type="primary"
          v-uem-record="{ operationModule: '保存更新授权信息' }"
          @click="handleUpdate"
        >
          确定
        </el-button>
        <el-button
          v-uem-record="{ operationModule: '取消更新授权信息' }"
          @click="cancel"
        >
          取消
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, defineExpose, toRefs, onMounted } from 'vue';
import { useAppStore } from '@/stores/app';
import useRouterActive from '@/hooks/routerActive.js';
const app = useAppStore();
const active = useRouterActive();
const props = defineProps([
  'accountInfor',
  'roleList',
]);
const {
  accountInfor,
  roleList,
} = toRefs(props);

import { 
 getAccountAuthorizeData,
 updateAccountAuthorizeData,
 deleteAccountAuthorizeData
} from '@/api/api';
import Empty from '@/majun/src/components/Empty.vue';
import { expirationDateList } from '../config.ts';
import { ElMessage, ElMessageBox } from 'element-plus';

const allData = ref({
  grantUsers: [],
  grantRoles: []
});
const tableData = ref([]);
const showDialog = ref(false);
const currentAuthorize = ref({
  expirationDate: '',
  newExpirationDate: '',
  createTime: '',
  id: null
});
const activeTab = ref('user');
import dayjs from 'dayjs';

const tabChange = (tab) => {
  activeTab.value = tab;
  if(tab === 'user') {
    tableData.value = allData.value.grantUsers;
  } else {
    tableData.value = allData.value.grantRoles;
  }
};

const getTableData = () => {
  getAccountAuthorizeData(
    {
      params: {
        resource_id: accountInfor.value.resourceId,
      },
    },
    {
      enabledAuth: active.value,
    },
  ).then(res => {
    const { code, data } = res;
    if(code === 200) {
      allData.value = data || {};
      tabChange(activeTab.value);
    } else {
      allData.value = {
        grantUsers: [],
        grantRoles: []
      };
      tableData.value = [];
    }
  }).catch(() => {
    allData.value = {
      grantUsers: [],
      grantRoles: []
    };
    tableData.value = [];
  });
};

const getRoleDesc = (role) => {
  if(!role) {
    return '--';
  } else {
    const tmp = roleList.value.find(item => item.role === role);
    return tmp ? tmp.roleName : role;
  }
};

const openDialog = (val) => {
  showDialog.value = true;
  currentAuthorize.value = { ...val };
};

const getNewExpirationDate = () => {
  const dateFormat = ['year', 'month', 'day', 'hour', 'minute', 'second'];
  const { expirationDate, createTime } = currentAuthorize.value;
  let resDate = '';
  if(expirationDate && expirationDate !== 'null') {
    const index = parseInt(expirationDate.split('-')[0]);
    const type = dateFormat[index];
    const val = parseInt(expirationDate.split('-')[1]);
    resDate = dayjs(createTime).add(val, type).format('YYYY-MM-DD HH:mm:ss')
  }
  currentAuthorize.value.newExpirationDate = resDate;
};

const getExpirationDate = (date) => {
  if(!date || date === 'null') {
    return null;
  }
  let expirationDate = [0, 0, 0, 0, 0, 0,];
  const index = parseInt(date.split('-')[0]);
  const val = parseInt(date.split('-')[1]);
  expirationDate[index] = val;
  return expirationDate;
};

const handleUpdate = () => {
  const { id, expirationDate } = currentAuthorize.value
  updateAccountAuthorizeData(
    {
      data: {
        id,
        validityTimePeriod: getExpirationDate(expirationDate),
        grantType: activeTab.value,
      }
    },
  ).then(res => {
    if(res.code === 200) {
      ElMessage({
        type: 'success',
        message: '修改成功',
      });
      showDialog.value = false;
      getTableData();
    }
  })
};

const cancel = () => {
  showDialog.value = false;
  currentAuthorize.value = {
    expirationDate: '',
    newExpirationDate: '',
    createTime: '',
    id: null
  };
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
      deleteAccountAuthorizeData(
        {
          params: {
            id: row.id,
            grantType: activeTab.value,
          },
        }
      ).then(res => {
        if(res.code === 200) {
          ElMessage({
            type: 'success',
            message: '删除成功',
          });
          getTableData();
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

onMounted(() => {
  getTableData();
});

defineExpose({
  getTableData
});

</script>

<style lang="less" scoped>
.authorize-table-container{
  .header {
    display: flex;
    align-items: center;
    margin-bottom: 14px;
    .tab{
      font-size: 14px;
      color: #191A36;
      padding: 6px 30px;
      background-color: #e9edfa;
      cursor: pointer;
      &.active{
        background-color: #5e7ce0;
        color: #ffffff;
      }
    }
  }
  .button-text{
    cursor: pointer;
    padding: 0;
    color: #5e7ce0;
  }
}
</style>

<style lang="less">
.el-dialog.authorizeDialog{
  .content-box{
    .content-item{
      height: 32px;
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      .label{
        color: #606266;
        width: 120px;
      }
      .value{
        color: #191A36;
      }
    }
  }
  .dialog-btns{
    text-align: center;
    margin-top: 30px;
  }
}
</style>
