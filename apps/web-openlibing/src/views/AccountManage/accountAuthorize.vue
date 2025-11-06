<template>
  <div class="account-authorize-container">
    <div class="authorize-content">
      <div class="part">
        <div class="title">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          授权至个人
        </div>
        <el-form class="user-form" :inline="true" :model="authorizeInfo">
          <el-form-item label="个人" style="width: 500px">
            <ContactInformation
              :userForm="authorizeInfo"
              @getFormInfor="getAuthorizeInfo"
            />
          </el-form-item>
          <el-form-item label="有效期">
            <el-select
              style="width: 180px"
              v-model="authorizeInfo.personalExpirationDate"
              placeholder="请选择"
              clearable
            >
              <el-option
                v-for="(item, index) in expirationDateList"
                :key="index"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button
              v-if="canHandle('iam_manager_grants_create')"
              type="primary"
              v-uem-record="{ operationModule: '授权个人账号' }"
              @click="handlePersonalAuthorize('user')"
            >
              确认授权
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <div class="part">
        <div class="title">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          授权至角色
        </div>
        <el-form class="user-form" :inline="true" :model="authorizeInfo">
          <el-form-item label="角色" style="margin-right: 64px">
            <el-select
              style="width: 430px"
              v-model="authorizeInfo.userRole"
              placeholder="请选择"
              clearable
            >
              <el-option
                v-for="item in roleList"
                :key="item.role"
                :label="item.roleName"
                :value="item.role"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="有效期">
            <el-select
              style="width: 180px"
              v-model="authorizeInfo.roleExpirationDate"
              placeholder="请选择"
              clearable
            >
              <el-option
                v-for="(item, index) in expirationDateList"
                :key="index"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button
              v-if="canHandle('iam_manager_grants_create')"
              type="primary"
              v-uem-record="{ operationModule: '授权角色' }"
              @click="handleRoleAuthorize('role')"
            >
              确认授权
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <div class="part">
        <div class="title">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          授权列表
        </div>
        <authorizeTable
          ref="authorizeTableRef"
          :accountInfor="accountInfor"
          :roleList="roleList"
        />
      </div>
    </div>
    <div class="dialog-btns">
      <!-- <el-button
        type="primary"
        v-uem-record="{ operationModule: '添加账号' }"
        @click="saveInfo"
      >
        确定
      </el-button> -->
      <el-button
        v-uem-record="{ operationModule: '关闭更新授权弹窗' }"
        @click="cancel"
      >
        关闭
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, toRefs, onMounted } from 'vue';
import { useAppStore } from '@/stores/app';
const emit = defineEmits(['refresh', 'cancel']);
const props = defineProps(['accountInfor']);
const { accountInfor } = toRefs(props);
import { ElMessage } from 'element-plus';
const app = useAppStore();
import { getCommunityRoleListAll, addAccountAuthorizeData } from '@/api/api';
import ContactInformation from '@/components/ContactInformation';
import authorizeTable from './components/authorizeTable';
import { expirationDateList } from './config.ts';

const authorizeInfo = ref({
  accountPlatform: '',
  accountLogin: '',
  userEmail: '',
  userRole: '',
  personalExpirationDate: '',
  roleExpirationDate: '',
});

const roleList = ref([]);
const authorizeTableRef = ref(null);

const getRoleList = async () => {
  const { code, data } = await getCommunityRoleListAll();
  if (code == 200) {
    roleList.value = data;
  }
};

const getAuthorizeInfo = (value) => {
  authorizeInfo.value = value;
};

const handlePersonalAuthorize = (type) => {
  const { accountPlatform, accountLogin, userEmail, personalExpirationDate } =
    authorizeInfo.value;
  const params = {
    accountPlatform,
    accountLogin,
    userEmail,
    validityTimePeriod: getExpirationDate(personalExpirationDate),
    grantType: type,
  };
  handleAuthorize(params);
};

const getExpirationDate = (date) => {
  if (!date || date === 'null') {
    return null;
  }
  let expirationDate = [0, 0, 0, 0, 0, 0];
  const index = parseInt(date.split('-')[0]);
  const val = parseInt(date.split('-')[1]);
  expirationDate[index] = val;
  return expirationDate;
};

const handleRoleAuthorize = (type) => {
  const { userRole, roleExpirationDate } = authorizeInfo.value;
  const params = {
    userRole,
    validityTimePeriod: getExpirationDate(roleExpirationDate),
    grantType: type,
  };
  handleAuthorize(params);
};

const handleAuthorize = (data) => {
  addAccountAuthorizeData({
    data: {
      resourceId: accountInfor.value.resourceId,
      ...data,
    },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage({
        type: 'success',
        message: '已授权',
      });
      authorizeTableRef.value.getTableData();
    }
  });
};

const saveInfo = () => {
  //
};

const cancel = () => {
  emit('cancel');
};

onMounted(() => {
  getRoleList();
});
</script>

<style lang="less" scoped>
.account-authorize-container {
  .authorize-content {
    .part {
      margin-bottom: 30px;
      .title {
        font-size: 14px;
        font-weight: 700;
        color: #191a35;
        display: flex;
        align-items: center;
        margin-bottom: 16px;
        .icons {
          display: flex;
          margin-right: 8px;
          span {
            display: inline-block;
            height: 14px;
            width: 14px;
            border-radius: 50%;
            &.blue {
              background-color: #4971ff;
            }
            &.black {
              background-color: #aab8ff;
              margin-left: -7px;
            }
          }
        }
        &.line {
          border-top: 2px dashed #cfd5e3;
          margin-top: 20px;
          padding-top: 18px;
        }
      }
    }
  }
  .dialog-btns {
    text-align: center;
    margin-top: 30px;
  }
}
</style>
<style lang="less">
.account-authorize-container {
  .authorize-content {
    .el-form--inline .el-form-item {
      margin-bottom: 0;
    }
  }
}
</style>
