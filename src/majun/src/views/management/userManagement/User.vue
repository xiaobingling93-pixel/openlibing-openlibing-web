<template>
  <div class="management-user-card">
    <div class="left-tree">
      <div class="treeNode" style="margin-left: 30px;margin-bottom: 10px;margin-top:10px">
        <img src="@/majun/src/assets/images/management/treeNode.png" alt="">
        {{ $t('management.CommunityUsers') }}
      </div>
      <el-tree
        ref="eltree"
        accordion
        :data="treeData"
        node-key="key"
        highlight-current
        @node-click="treeSelect"
      >
        <div
          slot-scope="{ node, data }"
          :title="renameProjectName(data.label)"
          class="tree-line"
          :class="{ treeNode: node.label === '平台用户' }"
        >
          <img
            v-if="node.label === '平台用户'"
            src="@/majun/src/assets/images/management/treeNode.png"
            alt=""
          />
          <img
            v-else-if="node.level === 1"
            src="@/majun/src/assets/images/management/treeOrg.png"
            alt=""
          />
          <img
            v-else
            src="@/majun/src/assets/images/management/treeCode.png"
            alt=""
          />
          <span>{{ getLabel(data.label) }}</span>
        </div>
      </el-tree>
    </div>
    <div class="right-table">
      <div class="header">
        <el-form class="user-form" :inline="true" :model="formInline">
          <el-form-item :label="$t('platformRelease.userName')">
            <el-input
              size="small"
              :placeholder="$t('management.plzEnterUserName')"
              v-model="formInline.userName"
              @change="searchUser"
              clearable
            >
              <i
                slot="suffix"
                @click="searchUser"
                class="el-icon-search pointer"
              ></i>
            </el-input> </el-form-item
          ><el-form-item :label="$t('management.giteeUniqueIdentifier')">
            <el-input
              size="small"
              :placeholder="$t('management.plzEnterGiteeUniqueIdentifier')"
              v-model="formInline.userLogin"
              @change="searchUser"
              clearable
            >
              <i
                slot="suffix"
                @click="searchUser"
                class="el-icon-search pointer"
              ></i>
            </el-input>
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
                v-for="item in userGroup"
                :key="item.name"
                :label="item.description"
                :value="item.name"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-form>
        <p>
          <el-button
            v-if="currentData.nodeType && currentData.nodeType === 'project' && currentData.project !== '平台用户'"
            type="info"
            @click="getCommunityMembers"
            :disabled="canHandle('user:update')"
            ><i class="el-icon-plus"></i> {{ $t('management.SynchronizeCommunity') }}</el-button
          >
          <el-button
            v-if="!currentData.repo"
            type="primary"
            @click="addUser"
            :disabled="canHandle('user:update')"
            ><i class="el-icon-plus"></i> {{ $t('management.AddUser') }}</el-button
          >
          <el-button v-else type="primary" @click="getGiteeUsers"
            ><i class="el-icon-plus"></i> {{ $t('management.SynchronizeGitee') }}</el-button
          >
        </p>
      </div>
      <div class="cl-table">
        <el-table
          :data="usersData"
          border
          class="list"
          ref="buildsRef"
        >
          <template slot="empty">
            <Empty />
          </template>
          <el-table-column prop="userId" :label="$t('platformRelease.userId')"> </el-table-column>
          <el-table-column prop="userName" :label="$t('platformRelease.userName')"> </el-table-column>
          <el-table-column :label="$t('common.userGroupManage')" prop="type">
            <template slot-scope="scope">
              {{ getDsc(scope.row.type) }}
            </template>
          </el-table-column>
          <el-table-column prop="userLogin" :label="$t('management.giteeUniqueIdentifier')">
          </el-table-column>
          <el-table-column prop="createTime" :label="$t('platformRelease.createTime')">
            <template slot-scope="scope">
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
            <template slot-scope="scope">
              <div class="center" style="color:#1387FF;cursor: pointer;">
                <el-button
                  @click="updateUser(scope.row)"
                  type="text"
                  size="small"
                  class="buttonIcon"
                  v-if="currentData.project === '平台用户'"
                  :disabled="canHandle('user:update')"
                >
                  <i class="iconfont icon-bianji1-copy"></i>
                </el-button>
                <el-button
                  size="small"
                  type="text"
                  class="buttonIcon"
                  @click="deleteUser(scope.row)"
                  :disabled="canHandle('user:delete')"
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
          class="pagination "
        >
        </el-pagination>
      </div>
      <div class="majun-dialog">
        <el-dialog
          :title="$t('management.ModifyUserInfor')"
          :visible.sync="userGroupDialogVisible"
          width="30%"
          custom-class="backendDialog"
        >
          <el-form :model="userForm" label-width="100px">
            <el-form-item :label="$t('management.giteeUniqueIdentifier')">
              <el-input
                size="small"
                :value="userForm.userLogin"
                disabled
              ></el-input>
            </el-form-item>
            <el-form-item :label="$t('common.userGroupManage')">
              <el-select
                v-model="userForm.role"
                size="small"
                :placeholder="$t('management.plzSelectRole')"
              >
                <el-option
                  v-for="item in platformRoles"
                  :key="item.name"
                  :label="item.description"
                  :value="item.name"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-form>
          <div class="dialogBtns">
            <el-button type="primary" size="small" @click="sureUpdate()"
              >{{ $t('platformRelease.confirm') }}</el-button
            >
            <el-button size="small" plain @click="cancelUpdate()"
              >{{ $t('feedBack.cancel') }}</el-button
            >
          </div>
        </el-dialog>
        <el-dialog
          :title="$t('management.AddUser')"
          :visible.sync="addUserDialogVisible"
          width="30%"
          custom-class="backendDialog"
        >
          <el-form :model="userForm" label-width="100px">
            <el-form-item :label="$t('management.giteeUniqueIdentifier')">
              <el-input
                size="small"
                type="text"
                :placeholder="$t('management.plzEnterGiteeUniqueIdentifier')"
                v-model="userForm.userLogin"
              />
            </el-form-item>
            <el-form-item :label="$t('common.userGroupManage')">
              <el-select
                size="small"
                type="text"
                v-model="userForm.role"
                :placeholder="$t('management.plzSelectRole')"
              >
                <el-option
                  v-for="item in platformRoles"
                  :key="item.name"
                  :label="item.description"
                  :value="item.name"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-form>
          <div class="dialogBtns">
            <el-button type="primary" @click="sureAdd()"
              >{{ $t('platformRelease.confirm') }}</el-button
            >
            <el-button plain @click="cancelAdd()"
              >{{ $t('feedBack.cancel') }}</el-button
            >
          </div>
        </el-dialog>
      </div>
    </div>
  </div>
</template>

<script>
import {
  getGiteeRepos,
  getUsers,
  addUser,
  deleteUser,
  updateUser,
  getUserGroup,
  getGiteeUsers,
  getPlatformRoles,
  getCommunityMembers
} from '../../../api/home'
import Empty from '@/majun/src/components/Empty.vue'

export default {
  components: {
    Empty
  },
  data () {
    return {
      test: true,
      treeData: [],
      otherUsers: [{ label: '所有用户', key: '平台用户' }],
      searchOption: '',
      pageNum: 1,
      pageSize: 10,
      total: 0,
      userGroupDialogVisible: false,
      addUserDialogVisible: false,
      currentData: {},
      userGroup: [],
      userForm: {
        id: '',
        userLogin: '',
        userName: '',
        userId: '',
        role: ''
      },
      formInline: {
        userName: '',
        userLogin: '',
        userRole: ''
      },
      usersData: [],
      platformRoles: []
    }
  },
  methods: {
    getDsc (name) {
      let data = this.userGroup.find(item => item.name === name)
      return data ? data.description : name
    },
    // 添加用户
    addUser () {
      this.getPlatformRoles()
      this.clearForm()
      this.addUserDialogVisible = true
    },
    async getGiteeUsers () {
      let projectName = this.currentData.project
      let repoName = this.currentData.repo
      const { code } = await getGiteeUsers(projectName, repoName)
      if (code === 200) {
        this.$message({
          type: 'success',
          message: this.$t('management.SyncSuccessful')
        })
      }
      await this.getUsers()
    },
    async getCommunityMembers () {
      let projectName = this.currentData.project
      const { code } = await getCommunityMembers(projectName)
      if (code === 200) {
        this.$message({
          type: 'success',
          message: this.$t('management.SyncSuccessful')
        })
      }
      await this.getUsers()
    },
    getProjectName () {
      return this.currentData.project === '平台用户'
        ? ''
        : this.currentData.project
    },
    sureAdd () {
      let userLogin = this.userForm.userLogin
      let projectName = this.getProjectName()
      let role = this.userForm.role
      const remark = `添加${userLogin}为${this.getDsc(role) || '社区管理员'}`
      addUser({ userLogin, projectName, role }, { remark }).then(res => {
        if (res.code === 200) {
          this.$message({
            type: 'success',
            message: this.$t('ruleConfigure.AddedSuccessfully')
          })
          this.addUserDialogVisible = false
          this.clearForm()
          this.getUsers()
        } else {
          this.$message({
            type: 'error',
            message: this.$t('management.AddFailed')
          })
        }
      })
      this.addUserDialogVisible = false
    },
    cancelAdd () {
      this.addUserDialogVisible = false
    },
    treeSelect (data) {
      this.currentData = data
      this.pageNum = 1
      this.pageSize = 10
      this.getUsers()
    },
    isShow (data) {
      if (Array.isArray(data) && data.length) {
        return true
      }
    },
    clearForm () {
      this.userForm.userName = this.userForm.id = this.userForm.userLogin = this.userForm.role =
        ''
    },
    getPlatformRoles () {
      getPlatformRoles().then(res => {
        if (res.code === 200) {
          if (this.currentData.project === '平台用户') {
            this.platformRoles = res.result && res.result.systemRole
          } else {
            this.platformRoles = res.result && res.result.communityRole
          }
        }
      })
    },
    async getUserGroup () {
      const { result } = await getUserGroup({
        name: '',
        pageNum: 1,
        pageSize: 1000
      })
      this.userGroup = result.data
    },
    async updateUser (row) {
      this.userForm.userLogin = row.userLogin
      this.userForm.id = row.id
      await this.getPlatformRoles()
      this.userForm.role = row.type
      this.userGroupDialogVisible = true
    },
    deleteUser (row) {
      this.$alert(this.$t('ruleConfigure.confirmDelete'), this.$t('ruleConfigure.tipTitle'), {
        confirmButtonText: this.$t('platformRelease.confirm'),
        callback: action => {
          action === 'confirm' &&
            deleteUser(row.id, {
              remark: `删除用户${row.userName}，并移除其${this.getDsc(
                row.type
              )}的权限`,
              projectName: this.currentData.project
            }).then((res) => {
              if(res.code === 200) {
                this.getUsers()
                this.$message({
                  type: 'success',
                  message: this.$t('ruleConfigure.DeleteSuccessfully')
                })
              } else {
                this.$message({
                  type: 'error',
                  message: res.message
                })
              }

            })
        }
      })
    },
    clear () {},
    async searchUser () {
      this.pageNum = 1
      await this.getUsers()
    },
    async sureUpdate () {
      let id = this.userForm.id
      let type = this.userForm.role
      const remark = `将${this.userForm.userName}的权限改为${this.getDsc(type)}`
      updateUser({ id, type, remark }).then(res => {
        this.userGroupDialogVisible = false
        this.$message({
          type: 'success',
          message: this.$t('ruleConfigure.ModifiedSuccessfully')
        })
        this.clearForm()
        this.getUsers()
      })
    },
    cancelUpdate () {
      this.userGroupDialogVisible = false
    },
    formatTreeData (data) {
      let arr = Object.keys(data).sort((a, b) => b - a)
      return arr.map(item => {
        let children = data[item].map(element => {
          return {
            label: element,
            project: item,
            repo: element,
            key: item + element,
            level: 2
          }
        })
        return {
          label: item,
          project: item,
          children,
          key: item,
          nodeType: 'project'
        }
      })
    },
    handleSizeChange (val) {
      this.pageNum = 1
      this.pageSize = val
      this.getUsers()
    },
    handleCurrentChange (val) {
      this.pageNum = val
      this.getUsers()
    },
    async getUsers () {
      let { pageSize, pageNum } = this
      let { userName, userRole, userLogin } = this.formInline
      let projectName =
        this.currentData.project === '平台用户' ? '' : this.currentData.project
      let repoName = this.currentData.repo
      let { result } = await getUsers({
        pageSize,
        pageNum,
        userName,
        userLogin,
        userRole,
        projectName,
        repoName
      })
      this.total = result.total || 0
      this.usersData = result.list || []
    },
    getLabel (label) {
      if (this.label === '平台用户') {
        return this.$t('management.PlatformUsers')
      } else {
        return this.renameProjectName(label)
      }
    }
  },
  async mounted () {
    this.getUserGroup()
    const { result } = await getGiteeRepos()
    this.treeData = this.formatTreeData(result)
    this.$nextTick(() => {
      // 默认高亮选中节点
      this.$refs.eltree.setCurrentKey(this.treeData[0].key)
      this.treeSelect(this.$refs.eltree.getCurrentNode())
    })
  }
}
</script>

<style lang="less" scoped>
.management-user-card {
  height: 100%;
  background-color: #ffffff;
  border-radius: 4px;
  padding: 20px 0;
  display: flex;
  justify-content: space-between;
  .left-tree {
    overflow-y: auto;
    width: 280px;
    border-right: 1px solid #CFD5E3;
    padding: 0 20px;
    .treeNode{
      font-size: 16px;
      color:#333333;
      display: flex;
      align-items: center;
      img{
        margin-right: 10px;
      }
    }
  }
  .right-table{
    width:calc(100% - 300px);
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
  img{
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
.management-user-card{
  .el-tree {
    .el-tree-node{
      .el-tree-node__content{
        height: 40px;
        border-radius: 4px;
        color: #333333;
        &:hover{
          background-color: #EDF0FF;
          color: #4971FF;
        }
      }
      &.is-current{
        &>.el-tree-node__content{
          background-color: #EDF0FF;
          color: #4971FF;
          .treeNode{
            color: #4971FF;
          }
        }
      }
    }
  }
  .cl-table .el-table .el-table__body-wrapper{
    max-height: calc(100vh - 320px);
    overflow: auto;
  }
}
</style>
