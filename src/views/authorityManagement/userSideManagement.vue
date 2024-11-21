<template>
  <div class="user-side-container backend-main">
    <div class="user-side-main">
      <div class="left-tree">
        <div class="treeNode">我的工作空间</div>
        <el-tree
          ref="userSideTree"
          :data="treeData"
          node-key="id"
          highlight-current
          :props="defaultProps"
          @node-click="treeSelect"
        >
          <template #default="{ data }">
            <div :title="data.label" class="tree-line">
              <span>{{ data.label }}</span>
            </div>
          </template>
        </el-tree>
      </div>
      <div class="right-table">
        <div class="header">
          <el-form class="user-form" :inline="true" :model="formInline">
            <el-form-item :label="$t('issueTrack.accountType')" style="width: 500px;">
              <ContactInformation 
                :userForm="formInline"
                @getFormInfor="getFormInline"
              />
            </el-form-item>
            <el-form-item :label="$t('common.userGroupManage')">
              <el-select
                v-model="formInline.userRole"
                size="small"
                :placeholder="$t('management.plzSelectRole')"
                clearable
                @change="searchUser"
              >
                <el-option
                  v-for="item in roleList[checkType]"
                  :key="item.id"
                  :label="item.roleName"
                  :value="item.role"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-form>
          <p>
            <el-button
              v-if="currentData && currentData.projectId"
              type="primary"
              @click="openRepoDialog"
              ><i class="el-icon-plus"></i>仓库成员管理</el-button
            >
            <el-button
              v-if="currentData && currentData.projectId && canHandle('project_user_manage:add')"
              type="primary"
              @click="openDialog('add', null)"
              ><i class="el-icon-plus"></i>添加项目成员</el-button
            >
          </p>
        </div>
        <div class="cl-table">
          <el-table :data="usersData" border class="list" ref="buildsRef">
            <template #empty>
              <Empty />
            </template>
            <el-table-column prop="userName" :label="$t('platformRelease.userName')">
            </el-table-column>
            <el-table-column prop="userEmail" :label="$t('platformRelease.email')"></el-table-column>
            <el-table-column :label="$t('common.userGroupManage')" prop="role">
              <template #default="scope">
                {{ getDsc(scope.row.role) }}
              </template>
            </el-table-column>
            <el-table-column prop="createTime" :label="$t('platformRelease.createTime')">
              <template #default="scope">
                {{
                  (scope.row.createTime &&
                    scope.row.createTime.split('.')[0].replace(/[A-Z]/, ' ')) ||
                  '--'
                }}
              </template>
            </el-table-column>
            <el-table-column :label="$t('platformRelease.operation')" width="100">
              <template #default="scope">
                <div class="center" style="color: #1387ff; cursor: pointer">
                  <el-button
                    @click="openDialog('update', scope.row)"
                    type="text"
                    size="small"
                    class="buttonIcon"
                    :disabled="!canHandle('project_user_manage:update')"
                  >
                    <i class="iconfont icon-bianji1-copy"></i>
                  </el-button>
                  <el-button
                    size="small"
                    type="text"
                    class="buttonIcon"
                    @click="deleteUser(scope.row)"
                    :disabled="!canHandle('project_user_manage:delete')"
                  >
                    <i class="iconfont icon-shanchu"></i>
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div class="cl-pagenation">
          <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pageNum"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="pageSize"
            :total="total"
            background
            layout="total ,sizes, prev, pager, next , jumper"
            class="pagination"
          >
          </el-pagination>
        </div>
        <div class="majun-dialog">
          <el-dialog
            :title="
              dialogType === 'add' ? '添加项目成员' : $t('management.ModifyUserInfor')
            "
            v-model="showDialog"
            v-if="showDialog"
            width="35%"
          >
            <el-form :model="userForm" label-width="100px" :rules="rules" ref="userSideElForm">
              <el-form-item
                v-if="dialogType === 'add'"
                :label="$t('issueTrack.accountType')"
                :required="true"
              >
                <ContactInformation 
                  :userForm="userForm"
                  @getFormInfor="(value) => { userForm = value }"
                />
              </el-form-item>
              <el-form-item :label="$t('common.userGroupManage')" prop="role">
                <el-select v-model="userForm.role" :placeholder="$t('management.plzSelectRole')">
                  <el-option
                    v-for="item in roleList[checkType]"
                    :key="item.id"
                    :label="item.roleName"
                    :value="item.role"
                  ></el-option>
                </el-select>
              </el-form-item>
            </el-form>
            <div class="dialogBtns">
              <el-button type="primary" size="small" @click="saveInfo()">{{
                $t('platformRelease.confirm')
              }}</el-button>
              <el-button size="small" plain @click="closeDialog()">{{
                $t('feedBack.cancel')
              }}</el-button>
            </div>
          </el-dialog>
        </div>
      </div>
    </div>
    <el-dialog
      v-model="repoDialogVisible"
      :title="currentData.projectName"
      destroy-on-close
      width="90%"
      style="height: 80%"
    >
      <repoMemberManagement :projectData="currentData" />
    </el-dialog>
  </div>
</template>

<script>
import {
  getCommunityUser,
  addCommunityUser,
  deleteCommunityUser,
  updateCommunityUser,
  getCommunityRoleList,
  getSpaceSelectApi,
} from '@/api/api';
import Empty from '@/majun/src/components/Empty.vue';
import { Search } from '@element-plus/icons-vue';
import repoMemberManagement from './repoMemberManagement.vue';
import ContactInformation from '@/components/ContactInformation';

export default {
  components: {
    Empty,
    Search,
    repoMemberManagement,
    ContactInformation,
  },
  data() {
    return {
      treeData: [],
      pageNum: 1,
      pageSize: 10,
      total: 0,
      showDialog: false,
      currentData: {},
      roleList: {},
      checkType: 'project',
      userForm: {
        userEmail: '',
        role: '',
        accountPlatform: 'email',
        accountLogin: '',
      },
      formInline: {
        userEmail: '',
        userRole: '',
        accountPlatform: 'email',
        accountLogin: '',
      },
      usersData: [],
      dialogType: '',
      defaultProps: {
        children: 'childrenList',
        label: 'label',
      },
      rules: {
        userEmail:[{ required: true, message: this.$t('feedBack.enter'), trigger: 'blur' }],
        accountLogin:[{ required: true, message: this.$t('feedBack.enter'), trigger: 'blur' }],
        role: [{ required: true, message: this.$t('common.pleaseSlect'), trigger: 'change' }],
      },
      repoDialogVisible: false,
    };
  },
  methods: {
    getDsc(name) {
      let data = this.roleList[this.checkType].find(item => item.role === name);
      return data ? data.roleName : name;
    },
    treeSelect(data) {
      if (data.projectId && data.projectId === this.currentData.projectId) {
        return;
      }
      this.currentData = { ...data };
      this.pageNum = 1;
      this.pageSize = 10;
      this.searchUser();
    },
    clearForm() {
      this.userForm.userEmail = '';
      this.userForm.role = '';
    },
    async getRoleList() {
      const { code, data } = await getCommunityRoleList();
      if (code == 200) {
        this.roleList = data;
      }
    },
    async openDialog(type, row) {
      this.dialogType = type;
      this.userForm = row
        ? { ...row }
        : {
            userEmail: '',
            role: '',
            accountPlatform: 'email',
            accountLogin: '',
          };
      this.showDialog = true;
    },
    deleteUser(row) {
      this.$alert(this.$t('ruleConfigure.confirmDelete'), this.$t('ruleConfigure.tipTitle'), {
        confirmButtonText: this.$t('platformRelease.confirm'),
        callback: action => {
          action === 'confirm' &&
            deleteCommunityUser({
              params: {
                id: row.id,
              },
            }).then(res => {
              if (res.code === 200) {
                this.searchUser();
                this.$message({
                  type: 'success',
                  message: this.$t('ruleConfigure.DeleteSuccessfully'),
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
      if (!this.currentData || !this.currentData.projectId) {
        this.$message.warning('请选择项目！');
        return;
      }
      this.pageNum = 1;
      this.getCommunityUserList();
    },
    saveInfo() {
      this.$refs.userSideElForm.validate(async valid => {
        if (valid) {
          let res = {};
          let msg = '';
          const { role, userEmail, id, accountLogin, accountPlatform } = this.userForm;
          if (this.dialogType === 'add') {
            msg = this.$t('ruleConfigure.AddedSuccessfully');
            res = await addCommunityUser({
              data: {
                userRole: role,
                userEmail,
                projectId: this.currentData.id,
                accountLogin,
                accountPlatform,
              },
            });
          } else {
            msg = this.$t('ruleConfigure.ModifiedSuccessfully');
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
    async getTreeData() {
      const { data } = await getSpaceSelectApi();
      this.treeData = this.formatTreeData(data);
      this.$nextTick(() => {
        // 默认高亮选中节点
        this.$refs.userSideTree.setCurrentKey(this.treeData[0].id);
        this.treeSelect(this.$refs.userSideTree.getCurrentNode());
      });
    },
    formatTreeData(data) {
      return data.map(item => {
        const {
          productlineId,
          productlineName,
          productId,
          productName,
          projectId,
          projectName,
          children,
          projectInfos,
          productList,
        } = item;
        let tempChildren = children || projectInfos || productList || [];

        return {
          label: projectName || productName || productlineName,
          id: projectId || productId || productlineId,
          childrenList: this.formatTreeData(tempChildren),
          ...item,
        };
      });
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
      const { userRole, userEmail, accountPlatform, accountLogin } = this.formInline;
      const { code, data } = await getCommunityUser({
        data: {
          pageSize: this.pageSize,
          pageNum: this.pageNum,
          userEmail,
          userRole,
          projectId: this.currentData.projectId,
          accountPlatform,
          accountLogin,
        },
      });
      if (code === 200) {
        this.total = data.total || 0;
        this.usersData = data.data || [];
      }
    },
    openRepoDialog() {
      this.repoDialogVisible = true;
    },
  },
  mounted() {
    this.getRoleList();
    this.getTreeData();
  },
};
</script>

<style lang="less" scoped>
.user-side-container {
  height: 100%;
  background-color: #e2e5f1;
  padding: 20px;
  .user-side-main {
    height: 100%;
    background-color: #ffffff;
    border-radius: 4px;
    display: flex;
    justify-content: space-between;
    padding: 20px 0;
  }

  .left-tree {
    overflow-y: auto;
    width: 350px;
    border-right: 1px solid #cfd5e3;
    padding: 0 20px;
    .treeNode {
      font-size: 16px;
      color: #333333;
      display: flex;
      align-items: center;
      font-weight: bold;
      margin-bottom: 16px;
    }
  }
  .right-table {
    width: calc(100% - 370px);
  }
}
.pointer {
  cursor: pointer;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 0 20px 0px 20px;
}
.tree-line {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  display: flex;
  align-items: center;
  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  img {
    margin-left: 6px;
    margin-right: 12px;
  }
}
.pagination {
  display: flex;
  justify-content: flex-end;
  width: 100%;
  height: 35px;
  margin-top: 35px;
  bottom: 10px;
  background: #fff;
}
.dialog {
  display: flex;
  justify-content: space-between;
  .left,
  .right {
    font-size: 12px;
    width: 48%;
    p {
      padding-left: 10px;
    }
    > div:nth-child(1) {
      display: flex;
      justify-content: space-between;
      align-items: center;
      > p {
        padding: 0;
        width: 50%;
      }
    }
    .options {
      border: 1px solid #f1f1f1;
      margin: 10px 0;
      .optionsHeader {
        background: #f2f5fc;
        line-height: 28px;
      }
      .option {
        height: 60px;
        border-top: 1px solid #f1f1f1;
      }
    }
  }
}
.footer {
  width: 100%;
  display: flex;
  justify-content: center;
  text-align: center;
}
</style>
<style lang="less">
@import '../../assets/css/backend.less';
.user-side-container {
  .el-tree {
    .el-tree-node {
      .el-tree-node__content {
        height: 40px;
        border-radius: 4px;
        color: #333333;
        &:hover {
          background-color: #edf0ff;
          color: #4971ff;
        }
      }
      &.is-current {
        & > .el-tree-node__content {
          background-color: #edf0ff;
          color: #4971ff;
          .treeNode {
            color: #4971ff;
          }
        }
      }
    }
  }
  .cl-table .el-table .el-table__body-wrapper {
    max-height: calc(100vh - 320px);
    overflow: auto;
  }
}
</style>
