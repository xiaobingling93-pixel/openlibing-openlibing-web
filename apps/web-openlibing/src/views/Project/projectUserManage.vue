<template>
  <div class="user-side-container backend-main">
    <div class="designed-breadcrumb">
      <div class="dbc-arrow" @click="returnProject">
        <el-icon
          v-uem-record="{ operationModule: '返回' }"
          size="20"
        >
          <Back />
        </el-icon>
      </div>
      <div class="dbc-nav">
        <span>项目管理&nbsp;&nbsp;/&nbsp;&nbsp;</span>
        <span class="dbc-current">成员管理：{{ currentProject?.projectName || '-' }}</span>
      </div>
    </div>
    <div class="user-side-main">
      <div class="right-table">
        <div class="header">
          <div class="nj-flex-center">
            <div class="mr-16">
              <el-button
                v-if="canHandle('project_user_manage:add')"
                type="primary"
                v-uem-record="{ operationModule: '添加项目成员' }"
                @click="$refs.batchAddMemberDialogRef?.openDialog()"
                >添加项目成员
              </el-button>
              <el-button
                v-uem-record="{ operationModule: '同步项目成员' }"
                v-if="currentProject?.syncProjectUser == '1'"
                class="ml-16"
                type="primary"
                @click="syncProjectUser()"
              >同步项目成员
              </el-button>
            </div>

            <div class="nj-flex-center">
              <el-form class="user-form" inline :model="formInline">
                <el-form-item label="账号" style="width: 500px">
                  <ContactInformation
                    :userForm="formInline"
                    :is-hybrid="true"
                    @getFormInfor="getFormInline"
                  />
                </el-form-item>
                <el-form-item label="角色">
                  <el-select
                    v-model="formInline.userRole"
                    placeholder="请选择角色"
                    clearable
                    style="width: 250px"
                    @change="searchUser"
                  >
                    <el-option
                      v-for="item in roleListFilterUBMC"
                      :key="item.id"
                      :label="item.roleName"
                      :value="item.role"
                    ></el-option>
                  </el-select>
                </el-form-item>
              </el-form>
            </div>
          </div>

          <div>
            <el-button
              link
              :icon="Refresh"
              @click="searchUser"
              v-uem-record="{ operationModule: '刷新仓库成员' }"
            >刷新</el-button>
          </div>
        </div>
        <div class="cl-table">
          <el-table
            :data="usersData"
            class="list"
            :max-height="tHeight"
            ref="userTable"
            :header-cell-style="{
              background: '#f4f6fa',
              height: '40px',
              borderBottom: '1px solid #f0f0f0',
              fontSize: '14px',
              color: '#191919',
              fontWeight: 'bold',
              lineHeight: '20px',
            }"
            :row-style="{
              height: '40px',
              fontSize: '14px',
              color: '#191919',
            }"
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
                  <el-button
                    @click="openDialog('update', scope.row)"
                    text
                    size="small"
                    class="buttonIcon"
                    v-uem-record="{ operationModule: '编辑' }"
                    :disabled="
                      !canHandle('project_user_manage:update') ||
                      committerList.includes(scope.row.role) ||
                      judgeSyncFlag(scope.row.syncFlag)
                    "
                  >
                    <i class="iconfont icon-bianji1-copy"></i>
                  </el-button>
                  <el-button
                    size="small"
                    text
                    class="buttonIcon"
                    v-uem-record="{ operationModule: '删除' }"
                    @click="deleteUser(scope.row)"
                    :disabled="
                      !canHandle('project_user_manage:delete') ||
                      committerList.includes(scope.row.role) ||
                      judgeSyncFlag(scope.row.syncFlag)
                    "
                  >
                    <i class="iconfont icon-shanchu"></i>
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <el-pagination
          v-show="total > 0"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pageNum"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pageSize"
          :total="total"
          background
          layout="sizes,total,prev,pager,next"
          class="designed-pagination"
        />
        <div class="majun-dialog">
          <el-dialog
            :title="dialogType === 'add' ? '添加项目成员' : '修改用户信息'"
            v-model="showDialog"
            v-if="showDialog"
            width="35%"
          >
            <el-form
              :model="userForm"
              label-width="100px"
              :rules="rules"
              ref="userSideElForm"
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
                    v-for="item in addRoleList"
                    :key="item.id"
                    :label="item.roleName"
                    :value="item.role"
                  ></el-option>
                </el-select>
              </el-form-item>
            </el-form>
            <div class="dialogBtns">
              <el-button
                v-uem-record="{ operationModule: '添加项目成员' }"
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
      title="添加项目成员"
      type="project"
      :roles="addRoleList"
      @refresh="getCommunityUserList"
    />
  </div>
</template>

<script>
import {
  getCommunityUser,
  addCommunityUser,
  deleteCommunityUser,
  updateCommunityUser,
  getCommunityRoleList,
  getCommunityRoleListAll,
  getSpaceSelectApi,
  syncProjectUserAxios,
} from '@/api/api';
import Empty from '@/majun/src/components/Empty.vue';
import ContactInformation from '@/components/ContactInformation';
import BatchAddMemberDialog from '#/components/BatchAddMemberDialog.vue';
import { Back, Refresh } from '@element-plus/icons-vue';
import { useAppStore } from '@/stores/app';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getRoleListApproverRemoved } from '@/utils/common.ts';
import { useVhRemoveBroadcast } from '#/hooks/useVhRemoveBroadcast.ts';

const PROJECT_MANAGER_ROLE_KEY = 'project_manager';
const DEFAULT_ROLES = [{
  id: 0,
  role: PROJECT_MANAGER_ROLE_KEY,
  roleName: '项目管理者',
  type: 'project',
}];
const committerList = ['project_cmc', 'committer_project'];

export default {
  setup() {
    const { vhNoBc: tHeight } = useVhRemoveBroadcast('-300px');
    return {
      tHeight,
    }
  },
  components: {
    Empty,
    Back,
    BatchAddMemberDialog,
    ContactInformation,
  },
  props: {
    currentProject: {
      type: Object,
    },
  },
  computed: {
    Refresh() {
      return Refresh
    },
    roleListFilterUBMC() {
      const isUbmc = this.appStore.projectInfo?.isOpenubmc === '1';
      if (isUbmc) {
        return this.roleList;
      }
      return getRoleListApproverRemoved(this.roleList);
    },
    addRoleList() {
      return this.roleListFilterUBMC.filter(
        (item) => !committerList.includes(item.role),
      );
    },
  },
  data() {
    return {
      committerList,
      pageNum: 1,
      pageSize: 10,
      total: 0,
      showDialog: false,
      roleList: DEFAULT_ROLES,
      checkType: 'project',
      userForm: {
        role: '',
        accountPlatform: 'gitcode',
        accountLogin: '',
      },
      formInline: {
        userRole: '',
        accountPlatform: 'gitcode',
        accountLogin: '',
      },
      usersData: [],
      dialogType: '',
      rules: {
        accountLogin: [{ required: true, message: '请输入', trigger: 'blur' }],
        role: [{ required: true, message: '请选择', trigger: 'change' }],
      },
      appStore: useAppStore(),
    };
  },
  methods: {
    getDsc(name) {
      let tempRoleList = this.roleList || [];
      let data = tempRoleList.find((item) => item.role === name);
      return data ? data.roleName : name;
    },
    async getRoleList() {
      const { code, data } = await getCommunityRoleListAll();
      if (code == 200) {
        this.roleList = data;
      }
    },
    async openDialog(type, row) {
      this.dialogType = type;
      this.userForm = row
        ? { ...row }
        : {
            role: '',
            accountPlatform: 'gitcode',
            accountLogin: '',
          };
      this.showDialog = true;
    },
    deleteUser(row) {
      this.$alert('确定删除此条数据', '提示', {
        confirmButtonText: '确定',
        callback: (action) => {
          action === 'confirm' &&
            deleteCommunityUser({
              params: {
                id: row.id,
              },
            }).then((res) => {
              if (res.code === 200) {
                this.searchUser();
                this.$message({
                  type: 'success',
                  message: '删除成功',
                });
              }
            });
        },
      });
    },
    getFormInline(value) {
      this.formInline = value;
      this.searchUser();
    },
    searchUser() {
      this.total = 0;
      this.usersData = [];
      this.pageNum = 1;
      this.getCommunityUserList();
    },
    saveInfo() {
      this.$refs.userSideElForm.validate(async (valid) => {
        if (valid) {
          let res = {};
          let msg = '';
          const { role, id, accountLogin, accountPlatform } =
            this.userForm;
          if (this.dialogType === 'add') {
            msg = '添加成功';
            res = await addCommunityUser({
              data: {
                userRole: role,
                projectId: this.currentProject.projectId,
                accountLogin,
                accountPlatform,
              },
            });
          } else {
            msg = '修改成功';
            res = await updateCommunityUser({
              params: {
                id,
                userRole: role,
              },
            });
          }
          const { code } = res;
          if (code === 200) {
            this.searchUser();
            this.showDialog = false;
            this.$message.success(msg);
          }
        }
      });
    },
    closeDialog() {
      this.showDialog = false;
    },
    handleSizeChange(val) {
      this.pageSize = val;
      this.searchUser();
    },
    handleCurrentChange(val) {
      this.pageNum = val;
      this.getCommunityUserList();
    },
    async getCommunityUserList() {
      const { userRole, accountPlatform, accountLogin } =
        this.formInline;
      const { code, data } = await getCommunityUser({
        data: {
          pageSize: this.pageSize,
          pageNum: this.pageNum,
          userRole,
          projectId: this.currentProject.projectId,
          accountPlatform,
          accountLogin,
        },
      });
      if (code === 200) {
        this.total = data.total || 0;
        this.usersData = data.data || [];
      }
    },
    returnProject() {
      this.$emit('returnProject');
    },
    async syncProjectUser() {
      try {
        const { code, data } = await syncProjectUserAxios({
          params: {
            projectId: this.currentProject.projectId,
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
        this.searchUser();
      }
    },
    judgeSyncFlag(value) {
      // 额外处理 "0" 这种特殊情况
      if (value === '0') return false;
      return !!value;
    },
  },
  mounted() {
    if (this.$route.query?.showCurrentProjectManagers === 'true') {
      // 有需求要从某些位置跳转过来后直接显示当前project的仓库人员列表并筛选管理员
      this.formInline.userRole = PROJECT_MANAGER_ROLE_KEY;
    }
    this.getRoleList();
    this.searchUser();
  },
  watch: {
    'appStore.projectInfo': {
      handler(newValue) {
        this.returnProject();
      },
      deep: true,
    },
  },
};
</script>

<style lang="less" scoped>
@import '../../assets/css/backend.less';
@import '../../assets/css/shared/designed/designed_breadcrumb.less';
@import '../../assets/css/shared/designed/designed_pagination.less';

.user-side-container {
  height: 100%;
  background-color: #f1f3f6;
  padding: 20px;

  .user-side-main {
    height: calc(100% - 40px);
    background-color: #ffffff;
    border-radius: 6px;
    padding: 20px 0;

    .back-icon {
      margin: 0 0 20px 15px;
      font-size: 18px;
      font-weight: 700;
      width: 70px;
    }
  }

  .right-table {
    width: 100%;

    .header {
      margin-bottom: 12px;
    }
  }
}

.pointer {
  cursor: pointer;
}

.nj-flex-center {
  display: flex;
  align-items: center;
}

.header {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  padding: 0 20px;
  justify-content: space-between;
}

.mr-16 {
  margin-right: 16px;
}

.ml-16 {
  margin-left: 16px;
}

.el-form.user-form .el-form-item {
  margin-right: 16px;
}

.designed-pagination {
  padding: 0 20px;
}
</style>
