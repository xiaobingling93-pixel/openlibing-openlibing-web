<template>
  <div class="management-user-card">
    <div class="management-header">
      <div class="txt">用户管理</div>
    </div>
    <div class="management-content">
      <div class="left-tree">
        <div
          class="tree-tab cursor"
          :class="{ active: currentData.type === 'user' && !isTree }"
          @click="userChange"
        >
          <img src="@/majun/src/assets/images/management/treeNode.png" alt="" />
          {{ $t('management.productUsers') }}
          <span class="tree-tab-toggle" @click.stop="toggleOrgTree">
            <el-icon v-if="showOrgTree"><ArrowDown /></el-icon>
            <el-icon v-else><ArrowRight /></el-icon>
          </span>
        </div>
        <el-tree
          v-show="showOrgTree"
          ref="userTree"
          accordion
          :data="treeData"
          node-key="key"
          highlight-current
          @node-click="treeSelect"
          style="padding-left: 10px"
        >
          <template #default="{ node, data }">
            <div :title="data.label" class="tree-line">
              <img
                v-if="node.level === 1"
                src="@/majun/src/assets/images/management/treeOrg.png"
                alt=""
              />
              <img
                v-else
                src="@/majun/src/assets/images/management/treeCode.png"
                alt=""
              />
              <span>{{ data.label }}</span>
            </div>
          </template>
        </el-tree>
        <div
          class="tree-tab cursor"
          :class="{ active: currentData.type === 'system' }"
          @click="tabChange('system')"
        >
          <img src="@/majun/src/assets/images/management/treeNode.png" alt="" />
          平台用户
        </div>
        <div
          class="tree-tab cursor"
          :class="{ active: currentData.type === 'black' }"
          @click="searchBlackUsers()"
        >
          <img src="@/majun/src/assets/images/management/treeNode.png" alt="" />
          黑名单用户
        </div>
      </div>
      <div class="right-table">
        <div class="header">
          <p>
            <el-button
              v-if="
                (currentData.level !== 1 && currentData.type === 'user') ||
                currentData.type === 'system' ||
                currentData.type === 'black'
              "
              type="primary"
              @click="openDialog('add', null)"
              :disabled="getAddStatus()"
              style="margin-right: 20px"
              ><i class="el-icon-plus"></i>
              {{ $t('management.AddUser') }}</el-button
            >
          </p>
          <el-form class="user-form" :inline="true" :model="formInline">
            <el-form-item
              :label="$t('issueTrack.accountType')"
              style="width: 500px"
            >
              <ContactInformation
                :userForm="formInline"
                :is-hybrid="true"
                @getFormInfor="getFormInline"
              />
            </el-form-item>
            <el-form-item
              v-if="currentData.type !== 'black'"
              :label="$t('common.userGroupManage')"
            >
              <el-select
                v-model="formInline.userRole"
                :placeholder="$t('management.plzSelectRole')"
                clearable
                @change="searchUser"
              >
                <el-option
                  v-for="item in roleList"
                  :key="item.role"
                  :label="item.roleName"
                  :value="item.role"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-form>
        </div>
        <div class="cl-table">
          <el-table :data="usersData" border class="list" ref="buildsRef">
            <template #empty>
              <Empty />
            </template>
            <el-table-column
              prop="userName"
              :label="$t('platformRelease.userName')"
            >
            </el-table-column>
            <el-table-column
              v-if="currentData.type === 'user'"
              prop="productName"
              label="组织"
            >
            </el-table-column>
            <el-table-column
              v-if="currentData.type !== 'black'"
              :label="$t('common.userGroupManage')"
            >
              <template #default="scope">
                {{ getDsc(scope.row.role) }}
              </template>
            </el-table-column>
            <el-table-column label="gitCode账号用户名" prop="gitcodeLogin" />
            <el-table-column label="gitee账号用户名" prop="giteeLogin" />
            <el-table-column label="openUBMC账号用户名" prop="openubmcLogin" />
            <el-table-column
              prop="createTime"
              :label="$t('platformRelease.createTime')"
            >
              <template #default="scope">
                {{
                  (scope.row.createTime &&
                    scope.row.createTime.split('.')[0].replace(/[A-Z]/, ' ')) ||
                  '--'
                }}
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('platformRelease.operation')"
              v-if="!currentData.repo"
              width="100"
            >
              <template #default="scope">
                <div class="center" style="color: #1387ff; cursor: pointer">
                  <el-button
                    v-if="currentData.type !== 'black'"
                    text
                    size="small"
                    class="buttonIcon"
                    :disabled="
                      !canHandle('user_manage:update') ||
                      disabledList.includes(scope.row.role)
                    "
                    @click="openDialog('update', scope.row)"
                  >
                    <i class="iconfont icon-bianji1-copy"></i>
                  </el-button>
                  <el-button
                    size="small"
                    text
                    class="buttonIcon"
                    @click="deleteUser(scope.row)"
                    :disabled="
                      getDeleteStatus() || disabledList.includes(scope.row.role)
                    "
                  >
                    <i class="iconfont icon-shanchu"></i>
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div v-if="usersData?.length">
          <el-pagination
            class="designed-pagination"
            style="padding-left: 20px"
            hide-on-single-page
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pageNum"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="pageSize"
            :total="total"
            background
            layout="total ,sizes, prev, pager, next , jumper"
          >
          </el-pagination>
        </div>
        <div class="majun-dialog">
          <el-dialog
            :title="
              dialogType === 'add'
                ? $t('management.AddUser')
                : $t('management.ModifyUserInfor')
            "
            v-model="showDialog"
            v-if="showDialog"
            width="40%"
          >
            <el-form
              :model="userForm"
              :rules="rules"
              ref="userElForm"
              label-width="100px"
            >
              <el-form-item
                v-if="dialogType === 'add'"
                :label="$t('issueTrack.accountType')"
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
              <el-form-item
                v-if="currentData.type !== 'black'"
                :label="$t('common.userGroupManage')"
                prop="role"
              >
                <el-select
                  v-model="userForm.role"
                  :placeholder="$t('management.plzSelectRole')"
                >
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
              <el-button type="primary" @click="saveInfo()">{{
                $t('platformRelease.confirm')
              }}</el-button>
              <el-button plain @click="closeDialog()">{{
                $t('feedBack.cancel')
              }}</el-button>
            </div>
          </el-dialog>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import {
  getProductSelect,
  getSystemUser,
  getSystemUserAll,
  addSystemUser,
  addProductUser,
  deleteSystemUser,
  deleteProductUser,
  updateSystemUser,
  updateProductUser,
  getSystemUserRoleList,
  getBlackUser,
  addBlackUser,
  deleteBlackUser,
  getProductUserRoleList,
  getProjectUserRoleList,
  getRepoUserRoleList,
} from '@/api/api';
import Empty from '@/majun/src/components/Empty.vue';
import { Search } from '@element-plus/icons-vue';
import { ArrowDown, ArrowRight } from '@element-plus/icons-vue';
import ContactInformation from '@/components/ContactInformation';

const disabledList = [
  'product_cmc',
  'committer_product',
  'super_admin',
  'visitor',
];

export default {
  components: {
    Empty,
    Search,
    ArrowDown,
    ArrowRight,
    ContactInformation,
  },
  data() {
    return {
      disabledList,
      treeData: [],
      pageNum: 1,
      pageSize: 10,
      total: 0,
      showDialog: false,
      currentData: {
        type: 'system', // user black system
      },
      productId: '',
      roleList: [],
      userForm: {
        role: '',
        accountPlatform: 'gitcode',
        accountLogin: '',
      },
      formInline: {
        userRole: '',
        accountLogin: '',
        accountPlatform: 'gitcode',
      },
      usersData: [],
      dialogType: '',
      rules: {
        accountLogin: [
          {
            required: true,
            message: this.$t('feedBack.enter'),
            trigger: 'blur',
          },
        ],
        role: [
          {
            required: true,
            message: this.$t('common.pleaseSlect'),
            trigger: 'change',
          },
        ],
      },
      isTree: false,
      showOrgTree: true,
    };
  },
  computed: {
    addRoleList() {
      let filterList = [];
      if (this.currentData.type === 'user') {
        filterList = ['product_cmc', 'committer_product'];
      } else if (this.currentData.type === 'system') {
        filterList = ['super_admin', 'visitor'];
      }
      return this.roleList.filter((item) => !filterList.includes(item.role));
    },
  },
  methods: {
    toggleOrgTree() {
      this.showOrgTree = !this.showOrgTree;
    },
    getDsc(name) {
      if (name) {
        const data = this.roleList.find((item) => item.role === name);
        return data ? data.roleName : name;
      } else {
        return '--';
      }
    },
    userChange() {
      this.isTree = false;
      this.tabChange('user', false, 1);
    },
    tabChange(type, notReset, level, notResetTree) {
      this.currentData = { ...this.currentData, type };

      if (level) {
        this.currentData.level = level;
      }

      this.formInline.userRole = '';
      if (!notReset) {
        this.productId = '';
      }
      if (!notResetTree) {
        this.$refs.userTree.setCurrentKey();
      }
      this.getRoleList();
      this.searchUser();
    },
    treeSelect(data) {
      this.isTree = true;
      this.currentData = { ...data };

      if (data.level === 1) {
        this.productId = '';
        this.tabChange('user', true, null, true);
      } else {
        this.productId = data.key;
        this.tabChange('user', true, null, true);
      }
    },
    clearForm() {
      this.userForm.role = '';
    },
    async getRoleList() {
      const resMap = {
        user: getProductUserRoleList,
        system: getSystemUserRoleList,
      };

      if (!resMap[this.currentData.type]) return;

      const { code, data } = await resMap[this.currentData.type]();
      if (code === 200) {
        this.roleList = data || [];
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
      const delMap = {
        user: deleteProductUser,
        system: deleteSystemUser,
      };
      const delFunc = delMap[this.currentData.type];

      this.$alert(
        this.$t('ruleConfigure.confirmDelete'),
        this.$t('ruleConfigure.tipTitle'),
        {
          confirmButtonText: this.$t('platformRelease.confirm'),
          callback: async (action) => {
            if (action === 'confirm') {
              let res = {};
              this.currentData.type === 'black'
                ? (res = await deleteBlackUser({
                    params: {
                      id: row.id,
                    },
                  }))
                : (res = await delFunc({
                    params: {
                      id: row.id,
                    },
                  }));
              if (res.code === 200) {
                this.searchUser();
                this.$message({
                  type: 'success',
                  message: this.$t('ruleConfigure.DeleteSuccessfully'),
                });
              }
            }
          },
        },
      );
    },
    getFormInline(value) {
      this.formInline = value;
      this.searchUser();
    },
    searchUser() {
      this.pageNum = 1;
      this.usersData = [];

      const resMap = {
        black: this.getBlackUsers,
        system: this.getUsers,
        user: this.getUsersAll,
      };

      resMap[this.currentData.type]();
    },
    saveInfo() {
      this.$refs.userElForm.validate((valid) => {
        if (valid) {
          if (this.currentData.type === 'black') {
            this.saveBlackUserInfo();
          } else {
            this.saveUserInfo();
          }
        }
      });
    },
    async saveUserInfo() {
      const { role, id, accountPlatform, accountLogin } = this.userForm;
      let res = {};
      let message = '';

      const addMap = {
        user: addProductUser,
        system: addSystemUser,
      };

      const updateMap = {
        user: updateProductUser,
        system: updateSystemUser,
      };
      if (this.dialogType === 'add') {
        message = this.$t('ruleConfigure.AddedSuccessfully');
        res = await addMap[this.currentData.type]({
          data: {
            userRole: role,
            productId: this.currentData.key,
            accountPlatform,
            accountLogin,
          },
        });
      } else {
        message = this.$t('ruleConfigure.ModifiedSuccessfully');
        res = await updateMap[this.currentData.type]({
          params: {
            id,
            userRole: role,
          },
        });
      }
      if (res.code === 200) {
        this.showDialog = false;
        this.$message({
          type: 'success',
          message,
        });
        this.clearForm();
        this.searchUser();
      }
    },
    closeDialog() {
      this.showDialog = false;
    },
    formatTreeData(data) {
      return data.map((d) => {
        return {
          label: d.productName,
          product: d.productName,
          key: d.productId,
          level: 2,
          type: 'product',
        };
      });
    },
    handleSizeChange(val) {
      this.pageSize = val;
      this.searchUser();
    },
    handleCurrentChange(val) {
      this.pageNum = val;
      this.usersData = [];
      const resMap = {
        black: this.getBlackUsers,
        system: this.getUsers,
        user: this.getUsersAll,
      };
      resMap[this.currentData.type]();
    },
    async getUsersAll() {
      const { userRole, accountLogin, accountPlatform } =
        this.formInline;
      const { code, data } = await getSystemUserAll({
        data: {
          pageSize: this.pageSize,
          pageNum: this.pageNum,
          productId: this.productId,
          userRole,
          accountLogin,
          accountPlatform,
        },
      });
      if (code === 200) {
        this.total = data?.total || 0;
        this.usersData = data?.data || [];
      }
    },
    // 获取平台用户列表
    async getUsers() {
      const { userRole, accountLogin, accountPlatform } =
        this.formInline;
      const { code, data } = await getSystemUser({
        data: {
          pageSize: this.pageSize,
          pageNum: this.pageNum,
          userRole,
          accountLogin,
          accountPlatform,
        },
      });
      if (code === 200) {
        this.total = data.total || 0;
        this.usersData = data.data || [];
      }
    },
    // 点击黑名单用户
    searchBlackUsers() {
      this.$refs.userTree.setCurrentKey();
      this.currentData = { type: 'black' };
      this.pageNum = 1;
      this.usersData = [];
      this.getBlackUsers();
    },
    // 获取黑名单用户列表
    async getBlackUsers() {
      const { accountLogin, accountPlatform } = this.formInline;
      const { code, data } = await getBlackUser({
        data: {
          pageSize: this.pageSize,
          pageNum: this.pageNum,
          accountLogin,
          accountPlatform,
        },
      });
      if (code === 200) {
        this.total = data.total || 0;
        this.usersData = data.data || [];
      }
    },
    saveBlackUserInfo() {
      const { accountLogin, accountPlatform } = this.userForm;
      addBlackUser({
        data: {
          accountLogin,
          accountPlatform,
        },
      }).then((res) => {
        if (res.code === 200) {
          this.showDialog = false;
          this.$message({
            type: 'success',
            message: this.$t('ruleConfigure.AddedSuccessfully'),
          });
          this.clearForm();
          this.searchUser();
        }
      });
    },
    getAddStatus() {
      if (this.currentData.type === 'black') {
        return !this.canHandle('blacklist_user:add');
      } else {
        return !this.canHandle('user_manage:add');
      }
    },
    getDeleteStatus() {
      if (this.currentData.type === 'black') {
        return !this.canHandle('blacklist_user:delete');
      } else {
        return !this.canHandle('user_manage:delete');
      }
    },
  },
  async mounted() {
    this.getRoleList();
    const { data } = await getProductSelect();
    this.treeData = this.formatTreeData(data);
    this.searchUser();
  },
};
</script>

<style lang="less" scoped>
@import '../../assets/css/shared/designed/designed_pagination.less';
.management-user-card {
  height: 100%;
  background-color: #ffffff;
  border-radius: 4px;
  padding: 16px 0;
  display: flex;
  flex-direction: column;
  .management-header {
    display: flex;
    align-items: center;
    margin-bottom: 18px;
    padding: 0 20px 16px 20px;
    border-bottom: 1px solid #cfd5e3;
    .txt {
      height: 36px;
      line-height: 36px;
      font-size: 16px;
      color: #191a36;
    }
  }
  .management-content {
    display: flex;
    flex: 1 1 auto;
    justify-content: space-between;
    .left-tree {
      overflow-y: auto;
      width: 280px;
      border-right: 1px solid #cfd5e3;
      padding: 0 20px;
      .tree-tab {
        font-size: 16px;
        color: #333333;
        display: flex;
        align-items: center;
        margin: 10px 0 10px 30px;
        img {
          margin-right: 10px;
        }
        .tree-tab-toggle {
          margin-left: 5px;
          display: flex;
          margin-top: -1px;
        }
        &.cursor {
          cursor: pointer;
          margin-top: 30px;
        }
        &.active {
          color: #4971ff;
        }
      }
    }
    .right-table {
      width: calc(100% - 300px);
    }
  }
}
.pointer {
  cursor: pointer;
}
.header {
  display: flex;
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
.management-user-card {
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
