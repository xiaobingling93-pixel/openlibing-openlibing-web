<template>
  <div class="userGroup-container">
    <div class="header">
      <div class="txt">{{ $t('platformRelease.roleManagement') }}</div>
      <el-button
        v-if="canHandle('role_manage:add')"
        size="small"
        type="primary"
        @click="openDialog('add', null)"
        ><i class="el-icon-plus"></i> {{ $t('CVETable.add') }}
      </el-button>
    </div>
    <div class="cl-table">
      <el-table :data="userGroup" border ref="buildsRef">
        <template #empty>
          <Empty />
        </template>
        <el-table-column
          prop="role"
          :label="$t('platformRelease.name')"
          sortable
        >
          <template #default="scope">
            {{ scope.row.role || '--' }}
            <span
              v-if="scope.row.isDefault"
              style="
                color: #999;
                padding: 0 4px;
                margin-left: 4px;
                background-color: #eee;
                border-radius: 4px;
              "
              >默认</span
            >
          </template>
        </el-table-column>
        <el-table-column :label="$t('daily.description')">
          <template #default="scope">
            {{ scope.row.roleName || '--' }}
          </template>
        </el-table-column>
        <el-table-column :label="$t('management.RoleType')">
          <template #default="scope">
            {{ getTypeName(scope.row.type) }}
          </template>
        </el-table-column>
        <el-table-column
          prop="createTime"
          :label="$t('platformRelease.createTime')"
          sortable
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
          :label="$t('vulnerabilityScanning.operate')"
          width="150"
        >
          <template #default="scope">
            <div class="center">
              <el-button
                @click="openDialog('update', scope.row)"
                text
                :disabled="
                  !canHandle('role_manage:update') ||
                  scope.row.role === 'super_admin'
                "
                class="buttonIcon"
              >
                <i class="iconfont icon-bianji1-copy"></i>
              </el-button>
              <el-button
                :disabled="
                  formatDisabled(scope.row.role) ||
                  !canHandle('role_manage:delete') ||
                  scope.row.isDefault
                "
                @click="delUserGroup(scope.row)"
                text
                class="buttonIcon"
              >
                <i class="iconfont icon-shanchu"></i>
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="majun-dialog">
      <el-dialog
        :title="
          dialogType === 'add'
            ? $t('management.addRoleInfor')
            : $t('management.ModifyingRoleInfor')
        "
        v-model="showDialog"
        v-if="showDialog"
        width="40%"
        custom-class="backendDialog"
      >
        <el-form
          :model="userGroupForm"
          :rules="userRules"
          ref="userGroupForm"
          label-width="80px"
        >
          <div class="subTitle">
            <div class="icons">
              <span class="blue"></span>
              <span class="black"></span>
            </div>
            {{ $t('management.RoleInfor') }}
          </div>
          <el-form-item :label="$t('management.RoleName')" prop="role">
            <el-input
              size="small"
              v-model="userGroupForm.role"
              :disabled="dialogType === 'update' || userGroupForm.isDefault"
            ></el-input>
          </el-form-item>
          <el-form-item
            :label="$t('management.RoleDescription')"
            prop="roleName"
          >
            <el-input
              size="small"
              :disabled="userGroupForm.isDefault"
              type="textarea"
              v-model="userGroupForm.roleName"
              :placeholder="$t('management.plzEnterRoleDescription')"
            ></el-input>
          </el-form-item>
          <el-form-item :label="$t('management.RoleType')" prop="type">
            <el-radio-group @change="getSubMenu" v-model="userGroupForm.type">
              <template v-for="option in typeList" :key="option.value">
                <el-radio
                  v-if="
                    option.label !== '通用' ||
                    (option.label === '通用' &&
                      userGroupForm.type === 'general')
                  "
                  :label="option.value"
                  :value="option.value"
                  :disabled="
                    !!option.isDisabled || userGroupForm.isDefault === 1
                  "
                >
                  {{ option.label }}
                </el-radio>
              </template>
            </el-radio-group>
          </el-form-item>
          <div class="subTitle line">
            <div class="icons">
              <span class="blue"></span>
              <span class="black"></span>
            </div>
            {{ $t('management.RolePermission') }}
          </div>
          <el-form-item :label="$t('management.PermissionSettings')">
            <div
              style="
                height: 350px;
                width: 100%;
                border: 1px solid #cfd5e3;
                border-radius: 4px;
                overflow: auto;
                padding: 20px 15px;
              "
            >
              <el-tree
                ref="menuTree"
                :data="menuTreeData"
                show-checkbox
                node-key="id"
                :default-expand-all="true"
                :default-checked-keys="userGroupForm.menuIds"
                :check-strictly="true"
              >
              </el-tree>
            </div>
          </el-form-item>
        </el-form>
        <div class="dialogBtns">
          <el-button @click="saveInfo" type="primary" size="small">{{
            $t('platformRelease.confirm')
          }}</el-button>
          <el-button @click="closeDialog" size="small">{{
            $t('feedBack.cancel')
          }}</el-button>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import {
  getRoles,
  addUserGroup,
  updateUserGroup,
  getOpretionPermission,
  deleteUserGroup,
  getOpretionPermissionType,
} from '@/api/api';
import Empty from '@/majun/src/components/Empty.vue';
export default {
  components: {
    Empty,
  },
  data() {
    return {
      showDialog: false,
      GroupManageDialogVisible: false,
      searchData: '',
      userGroupForm: {
        id: '',
        role: '',
        roleName: '',
        menuIds: [],
        type: 'general',
      },
      userRules: {
        role: [
          {
            required: true,
            message: this.$t('feedBack.enter'),
            trigger: 'blur',
          },
        ],
        roleName: [
          {
            required: true,
            message: this.$t('feedBack.enter'),
            trigger: 'blur',
          },
        ],
        type: [
          {
            required: true,
            message: this.$t('common.pleaseSlect'),
            trigger: 'change',
          },
        ],
      },
      menuTreeData: [],
      userGroup: [],
      dialogType: '',
      typeList: [
        { label: '平台', value: 'system' },
        { label: '组织', value: 'product' },
        { label: '项目', value: 'project' },
        { label: '仓库', value: 'repo' },
        { label: '通用', value: 'general', isDisabled: true },
      ],
    };
  },
  methods: {
    getTypeName(type) {
      if (type) {
        const tmp = this.typeList.find((item) => item.value === type);
        return tmp ? tmp.label : type;
      } else {
        return '--';
      }
    },
    clearForm() {
      this.userGroupForm = {
        id: '',
        role: '',
        roleName: '',
        menuIds: [],
        type: '',
      };
    },
    getUserGroup() {
      getRoles().then((res) => {
        if (res.code === 200) {
          res.data.forEach((i) => (i.isDefault = Number(i.isDefault)));

          this.userGroup = res.data || [];
        }
      });
    },
    async getSubMenu() {
      const { code, data } = await getOpretionPermissionType({
        params: { roleType: this.userGroupForm.type },
      });
      if (code === 200) {
        this.menuTreeData = this.fomatTree(data);
      }
    },
    async openDialog(type, row) {
      this.dialogType = type;
      this.clearForm();
      this.showDialog = true;
      if (row) {
        this.userGroupForm = { ...row };
        this.$nextTick(() => {
          this.$refs.menuTree.setCheckedKeys(row.menuIds || []);
        });
      } else {
        this.userGroupForm.type = 'repo';
        this.$nextTick(() => {
          this.$refs.menuTree.setCheckedKeys([]);
        });
      }

      this.getSubMenu();
    },
    async saveInfo() {
      const { roleName, role, id, type } = this.userGroupForm;
      const menuIds = this.$refs.menuTree.getCheckedKeys();
      this.$refs['userGroupForm'].validate(async (valid) => {
        if (valid) {
          let res = {};
          let msg = '';
          if (this.dialogType === 'add') {
            msg = this.$t('ruleConfigure.AddedSuccessfully');
            res = await addUserGroup({
              data: {
                role,
                roleName,
                type,
                menuIds,
              },
            });
          } else {
            msg = this.$t('ruleConfigure.ModifiedSuccessfully');
            res = await updateUserGroup({
              data: {
                id,
                roleName,
                type,
                menuIds,
              },
            });
          }
          const { code } = res;
          if (code === 200) {
            this.getUserGroup();
            this.showDialog = false;
            this.$message.success(msg);
          }
        } else {
          return false;
        }
      });
    },
    closeDialog() {
      this.showDialog = false;
    },
    delUserGroup(row) {
      this.$alert(
        this.$t('ruleConfigure.confirmDelete'),
        this.$t('ruleConfigure.tipTitle'),
        {
          confirmButtonText: this.$t('platformRelease.confirm'),
          callback: (action) => {
            action === 'confirm' &&
              deleteUserGroup({
                params: {
                  id: row.id,
                },
              }).then((res) => {
                if (res.code === 200) {
                  this.getUserGroup();
                  this.$message({
                    type: 'success',
                    message: this.$t('ruleConfigure.DeleteSuccessfully'),
                  });
                }
              });
          },
        },
      );
    },
    fomatTree(data) {
      data.forEach((item) => {
        item.label = item.menuName;
        if (Array.isArray(item.children)) {
          this.fomatTree(item.children);
        }
      });
      return data.sort((pre, cur) => ~~pre.number - ~~cur.number);
    },
    formatDisabled(name) {
      const names = ['visitor', 'admin', 'super_admin'];
      return names.includes(name);
    },
  },
  async mounted() {
    this.getUserGroup();
  },
};
</script>

<style lang="less" scoped>
.userGroup-container {
  background-color: #ffffff;
  border-radius: 4px;
  padding: 16px 0;
  min-height: 100%;
  overflow: auto;
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    padding: 0 20px 16px 20px;
    border-bottom: 1px solid #cfd5e3;
    .txt {
      font-size: 16px;
      color: #191a36;
    }
    .el-button {
      padding: 10px 12px;
      font-size: 14px;
    }
  }
  .subTitle {
    font-size: 16px;
    font-weight: bold;
    color: #000000;
    margin-bottom: 20px;
    .icons {
      display: inline-block;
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
          margin-left: -10px;
        }
      }
    }
    &.line {
      border-top: 2px dashed #cfd5e3;
      margin-top: 20px;
      padding-top: 18px;
    }
  }
  .el-tree {
    color: #010101;
    font-size: 14px;
  }
}
</style>
<style lang="less">
.userGroup-container {
  .el-tree-node__content > label.el-checkbox {
    margin-right: 12px;
    .el-checkbox__inner {
      border: 1px solid #c0c6da;
      border-radius: 2px;
      width: 16px;
      height: 16px;
      &::after {
        top: 2px;
        left: 5px;
      }
    }
  }
}
</style>
