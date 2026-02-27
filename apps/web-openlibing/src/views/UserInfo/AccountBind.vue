<script setup lang="ts">
import { ref, onMounted } from 'vue';
import {
  getAccountBindList,
  unbindAccountPlatform,
  setCheckPlatform,
} from '@/api/api';
import { ElMessage } from 'element-plus';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();
const tableData = ref([]);
const loginUrl = ref({
  gitee: '/gateway/platform/account/bind/gitee',
  gitcode: '/gateway/platform/account/bind/gitcode',
  uniportal: '/gateway/platform/account/bind/uniportal',
  openubmc: '/gateway/platform/account/bind/openubmc',
});

function goLogin(key) {
  const hasBind = tableData.value.some((item) => item.accountPlatform === key);
  if (hasBind) {
    ElMessage.warning(
      `当前账户已绑定${key}平台账户，若需切换绑定，请先解绑再绑定`,
    );
    return;
  }
  window.location.href = loginUrl.value[key];
}

const currentUserInfo = ref({});

async function getAccountList() {
  const res = await getAccountBindList();

  if (res?.data?.currentUserInfo?.[0]) {
    res.data.currentUserInfo[0].current = true;
    currentUserInfo.value = res.data.currentUserInfo[0];
  }

  tableData.value = [...res?.data?.currentUserInfo, ...res?.data?.userInfos];
}

async function unbindAccount(scope) {
  const platform = scope.row.accountPlatform;
  const unbindAccountId = scope.row.accountId;

  await unbindAccountPlatform({ params: { platform, unbindAccountId } });

  window.location.reload();
}

function changeCheckPlatform(row) {
  setCheckPlatform({
    params: {
      checkPlatform: row.accountPlatform,
    },
  }).then(() => {
    getAccountList();
  });
}

getAccountList();

onMounted(() => {
  if (route.query?.platformBindAccountFlag === 'success') {
    ElMessage.success(`第三方账号绑定成功`);
    router.replace({ name: 'accountBind' });
  }
});
</script>

<template>
  <div class="account-bind">
    <div class="ow-container">
      <div class="title">账号绑定</div>
      <el-table
        border
        :data="tableData"
        style="width: 100%"
        class="table-common"
      >
        <el-table-column type="index" label="序号" width="80" />
        <el-table-column prop="accountLogin" label="用户名" width="180" />
        <el-table-column prop="accountPlatform" label="详情" width="150" />
        <el-table-column prop="createTime" label="绑定时间" width="180" />
        <el-table-column label="操作" min-width="120">
          <template #default="scope">
            <el-tooltip
              :disabled="!scope.row.current"
              class="box-item"
              effect="dark"
              content="当前登录账号不支持解除绑定"
              placement="top"
            >
              <el-link
                :disabled="scope.row.current"
                :underline="false"
                type="danger"
                @click="unbindAccount(scope)"
              >
                <el-icon style="margin-right: 3px"><CloseBold /></el-icon>
                解除绑定
              </el-link>
            </el-tooltip>
            <el-button
              v-if="
                (scope.row.accountPlatform === 'gitee' ||
                  scope.row.accountPlatform === 'gitcode') &&
                currentUserInfo?.accountPlatform !== 'gitee' &&
                currentUserInfo?.accountPlatform !== 'gitcode'
              "
              :disabled="!!scope.row.checkPlatformFlag"
              :type="scope.row.checkPlatformFlag ? 'success' : 'warning'"
              size="small"
              @click="changeCheckPlatform(scope.row)"
              >{{
                scope.row.checkPlatformFlag ? '当前门禁账户' : '设为门禁账户'
              }}</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <h4>你还可以绑定以下第三方账号</h4>

      <div class="account-list">
        <div @click="goLogin('gitee')">
          <img src="@/assets/img/login/gitee-active.png" alt="" />
          <br />
          <span>gitee</span>
        </div>
        <div @click="goLogin('gitcode')">
          <img src="@/assets/img/login/gitlib-active.png" alt="" />
          <br />
          <span>gitcode</span>
        </div>
        <div @click="goLogin('uniportal')">
          <img src="@/assets/img/login/uniport_active.png" alt="" />
          <br />
          <span>uniportal</span>
        </div>
        <div @click="goLogin('openubmc')">
          <img src="@/assets/img/login/u_active.png" alt="" />
          <br />
          <span>openubmc</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.account-bind {
  padding: 20px;
  height: 100%;
  .ow-container {
    background-color: #ffffff;
    padding: 20px;
    height: 100%;
    overflow: auto;
  }
  .title {
    font-size: 16px;
    color: #191919;
    font-weight: 500;
    margin-bottom: 12px;
  }
  h4 {
    margin: 20px 0;
  }

  .account-list {
    display: flex;

    & > div {
      text-align: center;
      padding: 0 20px;
      cursor: pointer;

      &:hover {
        span {
          color: #5e7ce0;
        }
      }

      img {
        width: 30px;
      }
    }
  }
}
</style>
