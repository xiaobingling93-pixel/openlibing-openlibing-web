<template>
  <div class="userGroup-container">
    <div class="header">
      <div class="txt">{{ $t('platformRelease.roleManagement') }}</div>
    </div>
    <div class="cl-table">
      <el-table
        :data="userGroup"
        border
        ref="buildsRef"
      >
        <template slot="empty">
          <Empty />
        </template>
        <el-table-column prop="name" :label="$t('platformRelease.name')" sortable> </el-table-column>
        <el-table-column :label="$t('daily.description')">
          <template slot-scope="scope">
            {{ scope.row.description || '--' }}
          </template>
        </el-table-column>
        <el-table-column prop="createTime" :label="$t('platformRelease.createTime')" sortable>
          <template slot-scope="scope">
            {{
              (scope.row.createTime &&
                scope.row.createTime.split('.')[0].replace(/[A-Z]/, ' ')) ||
                '--'
            }}
          </template>
        </el-table-column>
        <el-table-column :label="$t('platformRelease.operator')" width="150">
          <template slot-scope="scope">
            <div class="center">
              <el-button
                @click="updateUserGroup(scope.row)"
                type="text"
                :disabled="canHandle('group:update')"
                class="buttonIcon"
              >
                <i class="iconfont icon-bianji1-copy"></i>
              </el-button>
              <el-button
                :disabled="
                  formatDisabled(scope.row.name) ||
                    canHandle('group:delete')
                "
                @click="delUserGroup(scope.row)"
                type="text"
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
        :title="$t('management.ModifyingRoleInfor')"
        :visible.sync="updateGroupDialogVisible"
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
          <el-form-item :label="$t('management.RoleName')" prop="userGroupName">
            <el-input
              size="small"
              v-model="userGroupForm.userGroupName"
              disabled
            ></el-input>
          </el-form-item>
          <el-form-item :label="$t('management.RoleDescription')" prop="userGroupDescribe">
            <el-input
              size="small"
              type="textarea"
              v-model="userGroupForm.userGroupDescribe"
              :placeholder="$t('management.plzEnterRoleDescription')"
            ></el-input>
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
              style="height:350px;
              border:1px solid #CFD5E3;
              border-radius:4px;
              overflow:auto;
              padding:20px 15px"
            >
              <el-tree
                ref="updateTree"
                :data="data"
                show-checkbox
                node-key="id"
                :default-expand-all="true"
                :default-checked-keys="userGroupForm.permissionIds"
                :check-strictly="true"
              >
              </el-tree>
            </div>
          </el-form-item>
        </el-form>
        <div class="dialogBtns">
          <el-button @click="sureUpdate" type="primary" size="small"
            >{{ $t('platformRelease.confirm') }}</el-button
          >
          <el-button @click="cancelUpdate" size="small">{{ $t('feedBack.cancel') }}</el-button>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import {
  getRoles,
  updateUserGroup,
  getOpretionPermission,
  deleteUserGroup
} from '../../../api/home'
import Empty from '@/majun/src/components/Empty.vue'
export default {
  components: {
    Empty
  },
  data () {
    return {
      updateGroupDialogVisible: false,
      GroupManageDialogVisible: false,
      searchData: '',
      userGroupForm: {
        id: '',
        userGroupName: '',
        userGroupDescribe: '',
        permissionIds: [],
      },
      userRules: {
        userGroupName: [{ required: true, message: this.$t('feedBack.enter'), trigger: 'blur' }],
        userGroupDescribe: [{ required: true, message: this.$t('feedBack.enter'), trigger: 'blur' }]
      },
      data: [],
      userGroup: []
    }
  },
  methods: {
    clearForm () {
      this.userGroupForm.userGroupName = this.userGroupForm.userGroupDescribe =
        ''
    },
    getUserGroup () {
      getRoles({ pageSize: 100, pageNum: 1, name: '' }).then(res => {
        this.userGroup = res.result && res.result.data
      })
    },
    userGroupManage (row) {
      this.GroupManageDialogVisible = true
    },
    updateUserGroup (row) {
      this.userGroupForm.id = row.id
      this.userGroupForm.userGroupName = row.name
      this.userGroupForm.userGroupDescribe = row.description
      this.updateGroupDialogVisible = true
      this.$nextTick(() => {
        this.$refs.updateTree.setCheckedKeys(row.permissionIds || [])
      })
    },
    async sureUpdate () {
      let description = this.userGroupForm.userGroupDescribe
      let permissionIds = this.$refs.updateTree.getCheckedKeys()
      let id = this.userGroupForm.id
      const remark = `修改角色_${description}`
      this.$refs['userGroupForm'].validate(async (valid) => {
        if (valid) {
          const { code, message } =  await updateUserGroup({ id, description, permissionIds, remark })
          if(code === 200) {
            this.getUserGroup()
            this.updateGroupDialogVisible = false
          } else {
            this.$message.error(message)
          }
        } else {
          return false;
        }
      });
    },
    cancelUpdate () {
      this.updateGroupDialogVisible = false
    },
    delUserGroup (row) {
      this.$alert(this.$t('ruleConfigure.confirmDelete'), this.$t('ruleConfigure.tipTitle'), {
        confirmButtonText: this.$t('platformRelease.confirm'),
        callback: action => {
          action === 'confirm' &&
          deleteUserGroup(row.name, `删除角色_${row.description}`).then(() => {
            this.getUserGroup()
            this.$message({
              type: 'success',
              message: this.$t('ruleConfigure.DeleteSuccessfully')
            })
          })
        }
      })
    },
    fomatTree (data) {
      data.forEach(item => {
        item.label = item.menuName
        if (Array.isArray(item.children)) {
          this.fomatTree(item.children)
        }
      })
      return data.sort((pre, cur) => ~~pre.number - ~~cur.number)
    },
    formatDisabled (name) {
      const names = ['visitor', 'version_manager', 'export', 'community_manager', 'admin', 'feedback_manager']
      return names.includes(name)
    }
  },
  async mounted () {
    this.getUserGroup()
    const { result } = await getOpretionPermission()
    if (result) {
      const index = result.findIndex(item => item.identification === 'general_config')
      result.splice(index, 1)
      this.data = this.fomatTree(result)
    }
  }
}
</script>

<style lang="less" scoped>
.userGroup-container{
  background-color: #ffffff;
  border-radius: 4px;
  padding: 16px 0;
  height: 100%;
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    padding: 0 20px 16px 20px;
    border-bottom: 1px solid #CFD5E3;
    .txt{
      font-size: 16px;
      color: #191A36;
    }
    .el-button{
      padding: 10px 12px;
      font-size: 14px;
    }
  }
  .subTitle{
    font-size: 16px;
    font-weight: bold;
    color: #000000;
    margin-bottom: 20px;
    .icons{
      display: inline-block;
      span{
        display: inline-block;
        height: 14px;
        width: 14px;
        border-radius: 50%;
        &.blue{
          background-color: #4971FF;
        }
        &.black{
          background-color: #AAB8FF;
          margin-left: -10px;
        }
      }
    }
    &.line{
      border-top: 2px dashed #CFD5E3;
      margin-top: 20px;
      padding-top: 18px;
    }
  }
  .el-tree{
    color: #010101;
    font-size: 14px;
  }
}
</style>
<style lang="less">
.userGroup-container{
  .el-tree-node__content>label.el-checkbox{
    margin-right: 12px;
    .el-checkbox__inner{
      border: 1px solid #C0C6DA;
      border-radius: 2px;
      width: 16px;
      height: 16px;
      &::after{
        top: 2px;
        left: 5px;
      }
    }
  }
}
</style>
