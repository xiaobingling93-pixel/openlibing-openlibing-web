<template>
  <div class="repo-member-mamagement-container backend-main">
    <div class="designed-breadcrumb">
      <div class="dbc-arrow" @click="returnRepo">
        <el-icon size="20">
          <Back />
        </el-icon>
      </div>
      <div class="dbc-nav">
        <span>仓库管理&nbsp;&nbsp;/&nbsp;&nbsp;</span>
        <span class="dbc-current">成员管理：{{ currentRepo?.repoName || '-' }}</span>
      </div>
    </div>
    <div class="repo-main">
      <div class="right-table">
        <div class="header">
          <div class="header-left">
            <el-button
              v-uem-record="{ operationModule: '同步仓库成员' }"
              v-if="currentRepo.syncRepoUser == '1'"
              type="primary"
              @click="syncRepoUser()"
            >
              同步仓库成员
            </el-button>
            <el-button
              v-uem-record="{ operationModule: '添加仓库成员' }"
              v-if="canHandle('repo_user_manage:add')"
              type="primary"
              @click="$refs.batchAddMemberDialogRef?.openDialog()"
            >
              添加仓库成员
            </el-button>
            <el-form class="user-form" :inline="true" :model="formInline">
              <el-form-item
                label="账号"
                style="width: 500px; margin-bottom: 0; margin-right: 16px"
              >
                <ContactInformation
                  :userForm="formInline"
                  :is-hybrid="true"
                  @getFormInfor="getFormInline"
                />
              </el-form-item>
              <el-form-item label="角色">
                <el-select
                  style="width: 180px"
                  v-model="formInline.userRole"
                  placeholder="请选择角色"
                  clearable
                  @change="searchUser"
                >
                  <el-option
                    v-for="item in roleList || []"
                    :key="item.id"
                    :label="item.roleName"
                    :value="item.role"
                  ></el-option>
                </el-select>
              </el-form-item>
            </el-form>
          </div>

          <el-button
            link
            :icon="Refresh"
            @click="searchUser"
            v-uem-record="{ operationModule: '刷新' }"
          >刷新</el-button>
        </div>
        <div class="cl-table">
          <el-table
            :data="repoUserData"
            class="list"
            ref="userTableRef"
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
            <el-table-column prop="userName" label="用户名"> </el-table-column>
            <el-table-column label="角色" prop="role">
              <template #default="scope">
                {{ getDsc(scope.row.role) }}
              </template>
            </el-table-column>
            <el-table-column label="gitCode账号信息">
              <template #default="{ row }">
                {{
                  row.gitcodeLogin
                    ? `用户名: ${row.gitcodeLogin} 昵称: ${row.gitcodeName}`
                    : '--'
                }}
              </template>
            </el-table-column>
            <el-table-column label="gitee账号信息">
              <template #default="{ row }">
                {{
                  row.giteeLogin
                    ? `用户名: ${row.giteeLogin} 昵称: ${row.giteeName}`
                    : '--'
                }}
              </template>
            </el-table-column>
            <el-table-column label="openUBMC账号信息">
              <template #default="{ row }">
                {{
                  row.openubmcLogin
                    ? `用户名: ${row.openubmcLogin} 昵称: ${row.openubmcName}`
                    : '--'
                }}
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间">
              <template #default="scope">
                {{
                  (scope.row.createTime &&
                    scope.row.createTime.split('.')[0].replace(/[A-Z]/, ' ')) ||
                  '--'
                }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
              <template #default="scope">
                <div class="center" style="color: #1387ff; cursor: pointer">
                  <el-tooltip
                    :disabled="
                      canHandle('repo_user_manage:update') &&
                      !judgeSyncFlag(scope.row.syncFlag)
                    "
                    content="同步数据, 不可操作"
                    placement="top"
                    effect="light"
                  >
                    <el-button
                      v-uem-record="{ operationModule: '编辑仓库' }"
                      @click="openDialog('update', scope.row)"
                      text
                      size="small"
                      class="buttonIcon"
                      :disabled="
                        !canHandle('repo_user_manage:update') ||
                        judgeSyncFlag(scope.row.syncFlag)
                      "
                    >
                      <i class="iconfont icon-bianji1-copy"></i>
                    </el-button>
                  </el-tooltip>
                  <el-tooltip
                    :disabled="
                      canHandle('repo_user_manage:update') &&
                      !judgeSyncFlag(scope.row.syncFlag)
                    "
                    content="同步数据, 不可操作"
                    placement="top"
                    effect="light"
                  >
                    <el-button
                      v-uem-record="{ operationModule: '删除仓库' }"
                      size="small"
                      text
                      class="buttonIcon"
                      @click="deleteUser(scope.row)"
                      :disabled="
                        !canHandle('repo_user_manage:delete') ||
                        judgeSyncFlag(scope.row.syncFlag)
                      "
                    >
                      <i class="iconfont icon-shanchu"></i>
                    </el-button>
                  </el-tooltip>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <el-pagination
          v-show="paginationOption.total > 0"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="paginationOption.pageNum"
          :page-sizes="[10, 20, 30, 50]"
          :page-size="paginationOption.pageSize"
          :total="paginationOption.total"
          background
          layout="sizes,total,prev,pager,next"
          class="pagination"
        />
        <div class="majun-dialog">
          <el-dialog
            v-if="showDialog"
            :title="dialogType === 'add' ? '添加用户' : '修改用户信息'"
            v-model="showDialog"
            width="40%"
          >
            <el-form
              :model="userForm"
              label-width="100px"
              :rules="rules"
              ref="userDialogFormRef"
            >
              <el-form-item
                v-if="dialogType === 'add'"
                label="账号类型"
                :required="true"
              >
                <ContactInformation
                  :userForm="userForm"
                  @getFormInfor="
                    (value) => {
                      userForm = value;
                    }
                  "
                />
              </el-form-item>
              <el-form-item label="角色" prop="role">
                <el-select v-model="userForm.role" placeholder="请选择角色">
                  <el-option
                    v-for="item in roleList"
                    :key="item.id"
                    :label="item.roleName"
                    :value="item.role"
                  ></el-option>
                </el-select>
              </el-form-item>
            </el-form>
            <div class="dialogBtns">
              <el-button
                v-uem-record="{ operationModule: '添加仓库' }"
                type="primary"
                size="small"
                @click="saveInfo()"
                >确认</el-button
              >
              <el-button size="small" plain @click="closeDialog()"
                >关闭</el-button
              >
            </div>
          </el-dialog>
        </div>
      </div>
    </div>
    <BatchAddMemberDialog
      ref="batchAddMemberDialogRef"
      title="添加仓库成员"
      type="repo"
      :roles="roleList || []"
      :repo-id="currentRepo.repoId"
      @refresh="getRepoUserList"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, toRefs, nextTick } from 'vue';
import {
  getRepoUser,
  addRepoUser,
  deleteRepoUser,
  updateRepoUser,
  getCommunityRoleList,
  syncRepoUserAxios,
} from '@/api/api';
import { ElMessage, ElMessageBox } from 'element-plus';
import Empty from '@/components/Empty.vue';
import BatchAddMemberDialog from '#/components/BatchAddMemberDialog.vue';
import ContactInformation from '@/components/ContactInformation';
import { Back, Refresh } from '@element-plus/icons-vue';
import { useVhRemoveBroadcast } from '#/hooks/useVhRemoveBroadcast.ts';

const props = defineProps(['currentRepo']);
const { currentRepo } = toRefs(props);
const emit = defineEmits(['returnRepo']);

const paginationOption = ref({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});
const repoUserData = ref([]);
const formInline = ref({
  userRole: '',
  accountPlatform: 'gitcode',
  accountLogin: '',
});
const roleList = ref([]);

const judgeSyncFlag = (value) => {
  // 额外处理 "0" 这种特殊情况
  if (value === '0') return false;
  return !!value;
};

const getRoleList = async () => {
  const { code, data } = await getCommunityRoleList();
  if (code == 200) {
    roleList.value = data;
  }
};

const handleSizeChange = (val) => {
  paginationOption.value.pageNum = 1;
  paginationOption.value.pageSize = val;
  getRepoUserList();
};

const handleCurrentChange = (val) => {
  paginationOption.value.pageNum = val;
  getRepoUserList();
};

const tableLoading = ref(false);
const { vhNoBc: tableHeight } = useVhRemoveBroadcast('-305px');

const getRepoUserList = async () => {
  tableLoading.value = true;
  const { userRole, accountPlatform, accountLogin } = formInline.value;
  try {
    const { code, data } = await getRepoUser({
      data: {
        pageSize: paginationOption.value.pageSize,
        pageNum: paginationOption.value.pageNum,
        userRole,
        repoId: currentRepo.value.repoId,
        accountPlatform,
        accountLogin,
      },
    });
    tableLoading.value = false;
    if (code === 200) {
      paginationOption.value.total = data.total || 0;
      repoUserData.value = data.data || [];
    }
  } catch (e) {
    tableLoading.value = false;
    paginationOption.value.total = 0;
    repoUserData.value = [];
  }
};

const syncRepoUser = async () => {
  try {
    const { code, data } = await syncRepoUserAxios({
      params: {
        repoId: currentRepo.value.repoId,
      },
    });
    if (code === 200) {
      ElMessage({
        message: '正在同步成员, 请稍后刷新查看',
        type: 'success',
      });
    } else {
      ElMessage({
        message: '同步失败',
        type: 'error',
      });
    }
  } catch (e) {
    ElMessage({
      message: '同步失败',
      type: 'error',
    });
  } finally {
    searchUser();
  }
};
const getFormInline = (value) => {
  formInline.value = value;
  searchUser();
};
const searchUser = () => {
  paginationOption.value.pageNum = 1;
  getRepoUserList();
};

const getDsc = (name) => {
  let data = roleList.value.find((item) => item.role === name);
  return data ? data.roleName : name;
};

const dialogType = ref('');
const userForm = ref({
  userRole: '',
  accountPlatform: 'gitcode',
  accountLogin: '',
});
const showDialog = ref(false);
const rules = {
  accountLogin: [{ required: true, message: '请输入', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
};
const userDialogFormRef = ref(null);

const openDialog = async (type, row) => {
  dialogType.value = type;
  userForm.value = row
    ? { ...row }
    : {
        role: '',
        accountPlatform: 'gitcode',
        accountLogin: '',
      };
  showDialog.value = true;
};

const saveInfo = () => {
  userDialogFormRef.value.validate(async (valid) => {
    if (valid) {
      let res = {};
      let msg = '';
      const { role, id, accountLogin, accountPlatform } =
        userForm.value;
      if (dialogType.value === 'add') {
        msg = '添加成功';
        res = await addRepoUser({
          data: {
            userRole: role,
            repoId: currentRepo.value.repoId,
            accountLogin,
            accountPlatform,
          },
        });
      } else {
        msg = '修改成功';
        res = await updateRepoUser({
          params: {
            id,
            userRole: role,
          },
        });
      }
      const { code } = res;
      if (code === 200) {
        searchUser();
        showDialog.value = false;
        ElMessage({
          message: msg,
          type: 'success',
        });
      }
    }
  });
};

const deleteUser = (row) => {
  ElMessageBox.confirm('确定删除此条数据？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    deleteRepoUser({
      params: {
        id: row.id,
      },
    }).then((res) => {
      if (res.code === 200) {
        searchUser();

        ElMessage({
          type: 'success',
          message: '删除成功',
        });
      }
    });
  });
};

const closeDialog = () => {
  showDialog.value = false;
};

const returnRepo = () => {
  emit('returnRepo');
};

onMounted(() => {
  getRoleList();
  searchUser();
});
</script>

<style lang="less" scoped>
@import '../../assets/css/backend.less';
@import '#/assets/css/shared/designed/designed_breadcrumb.less';

.repo-member-mamagement-container {
  height: 100%;

  &.backend-main {
    padding: 0;
  }

  .repo-main {
    height: calc(100% - 40px);
    background-color: #ffffff;
    border-radius: 4px;
    padding: 20px 0;
  }

  .right-table {
    width: 100%;
  }
}

.flex-center {
  display: flex;
  align-items: center;
}

.pointer {
  cursor: pointer;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding: 0 20px;

  &-left {
    display: flex;
    justify-content: flex-start;
    align-items: center;

    .el-button {
      --el-button-bg-color: #006be6;
      --el-button-font-weight: normal;
      margin: 0 16px 0 0;
      height: 32px;
    }
  }
}

.pagination {
  display: flex;
  --el-pagination-button-bg-color: transparent;
  --el-disabled-bg-color: transparent;
  width: 100%;
  height: 35px;
  margin-top: 12px;
  padding: 0 20px;
  background: #fff;
  justify-content: flex-start;
  :deep(li.is-active) {
    background-color: #e6eeff;
    color: #000;
    font-weight: normal;
    border-radius: 4px;
  }
}

.user-form {
  margin-left: 0;
}

.el-table.list {
  --el-table-border: 1px solid #dbdbdb;
  --el-table-border-color: #dbdbdb;
  --el-table-text-color: #000;
}

.el-button.buttonIcon {
  --el-button-text-color: #000;
  --el-button-hover-link-text-color: #000;
  --el-button-hover-bg-color: transparent;
  --el-button-hover-border-color: transparent;
  --el-button-active-bg-color: transparent;
  --el-button-active-border-color: transparent;
  padding: 0;
}
</style>
