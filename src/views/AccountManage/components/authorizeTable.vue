<template>
  <div class="authorize-table-container">
    <div class="header">
      <div
        class="tab"
        :class="{ active: activeTab === 'personal' }"
        v-uem-record="{ operationModule: '查看个人授权列表' }"
        @click="tabChange('personal')"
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
        <template v-if="activeTab === 'personal'">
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
        </template>
        <template v-else>
          <el-table-column prop="name" label="被授权角色">
            <template #default="scope">
              <span>{{ scope.row.role || '--' }}</span>
            </template>
          </el-table-column>
        </template>
        <el-table-column label="授权时间">
          <template #default="scope">
            {{ scope.row.time || '--' }}
          </template>
        </el-table-column>
        <el-table-column label="到期时间">
          <template #default="scope">
            {{ scope.row.endTime || '--' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250">
          <template #default="scope">
            <div class="center">
              <el-button
                text
                class="button-text"
                v-uem-record="{ operationModule: '修改授权信息' }"
                @click="openDialog(scope.row)"
              >
                修改
              </el-button>
              <el-button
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
          <div class="label">被授权人</div>
          <div class="value">{{ currentAuthorize.userName }}</div>
        </div>
        <div class="content-item">
          <div class="label">授权时间</div>
          <div class="value">{{ currentAuthorize.time }}</div>
        </div>
        <div class="content-item">
          <div class="label">当前到期时间</div>
          <div class="value">{{ currentAuthorize.endTime }}</div>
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
          @click="saveInfo"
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
import { ref, watch, toRefs } from 'vue';
import { useAppStore } from '@/stores/app';
import useRouterActive from '@/hooks/routerActive.js';
const app = useAppStore();
const active = useRouterActive();
const props = defineProps([
  'accountInfor',
]);
const {
  accountInfor,
} = toRefs(props);

import { 
 getAccountAuthorizeData,
 updateAccountAuthorizeData,
 deleteAccountAuthorizeData
} from '@/api/api';
import Empty from '@/majun/src/components/Empty.vue';
import { expirationDateList } from '../config.ts';
import { ElMessage, ElMessageBox } from 'element-plus';

const tableData = ref([
  { name:'111', userName: '222', time: '2025-08-19 10:10:23', endTime: '2025-08-22 10:10:23' }
]);
const showDialog = ref(false);
const currentAuthorize = ref({
  expirationDate: '',
  newExpirationDate: '',
  time: ''
});
const activeTab = ref('personal');
import dayjs from 'dayjs';

const tabChange = (tab) => {
  activeTab.value = tab;
  getTableData();
};

const getTableData = () => {
  getAccountAuthorizeData(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {}
    },
    {
      enabledAuth: active.value,
    },
  ).then(res => {
    const { code, data } = res;
    if(code === 200) {
      tableData.value = data || [];
    } else {
      tableData.value = [];
    }
  }).catch(() => {
    tableData.value = [];
  });
};

const openDialog = (val) => {
  showDialog.value = true;
  currentAuthorize.value = { ...val };
};

const getNewExpirationDate = () => {
  const dateFormat = ['year', 'month', 'day', 'hour', 'minute', 'second'];
  const { expirationDate, time } = currentAuthorize.value;
  let resDate = '';
  if(expirationDate && expirationDate !== 'null') {
    const index = parseInt(expirationDate.split('-')[0]);
    const type = dateFormat[index];
    const val = parseInt(expirationDate.split('-')[1]);
    resDate = dayjs(time).add(val, type).format('YYYY-MM-DD HH:mm:ss')
  }
  currentAuthorize.value.newExpirationDate = resDate;
};

const saveInfo = () => {
  updateAccountAuthorizeData(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        ...currentAuthorize.value
      }
    },
  ).then(res => {
    if(res.code === 200) {
      ElMessage({
        type: 'success',
        message: '修改成功',
      });
      getTableData();
    }
  })
};

const cancel = () => {
  showDialog.value = false;
  currentAuthorize.value = {
    expirationDate: '',
    newExpirationDate: '',
    time: ''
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
