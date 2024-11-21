<template>
  <div class="repo-member-mamagement-container backend-main">
    <div class="repo-main">
      <div class="left-tree">
        <div class="treeNode">项目仓库</div>
        <el-tree
          ref="repoTreeRef"
          :data="repoTreeData"
          node-key="repoId"
          highlight-current
          @node-click="treeSelect"
        >
          <template #default="{ data }">
            <div :title="data.repoName" class="tree-line">
              <span>{{ data.repoName }}</span>
            </div>
          </template>
        </el-tree>
      </div>
      <div class="right-table">
        <div class="header">
          <el-form class="user-form" :inline="true" :model="formInline">
            <el-form-item
              :label="$t('issueTrack.accountType')"
              style="width: 500px; margin-bottom: 0; margin-right: 20px"
            >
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
                  v-for="item in roleList['repo'] || []"
                  :key="item.id"
                  :label="item.roleName"
                  :value="item.role"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-form>
          <p>
            <el-button
              v-if="canHandle('project_user_manage:add')"
              type="primary"
              @click="openDialog('add', null)"
              ><i class="el-icon-plus"></i>添加仓库成员</el-button
            >
          </p>
        </div>
        <div class="cl-table" v-loading="tableLoading">
          <el-table :data="repoUserData" border class="list" ref="userTableRef">
            <template #empty>
              <Empty />
            </template>
            <el-table-column prop="userName" :label="$t('platformRelease.userName')">
            </el-table-column>
            <el-table-column prop="userEmail" :label="$t('platformRelease.email')"> </el-table-column>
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
            :current-page="paginationOption.pageNum"
            :page-sizes="[1, 2, 5, 10]"
            :page-size="paginationOption.pageSize"
            :total="paginationOption.total"
            background
            layout="total ,sizes, prev, pager, next , jumper"
            class="pagination"
          >
          </el-pagination>
        </div>
        <div class="majun-dialog">
          <el-dialog
            v-if="showDialog"
            :title="
              dialogType === 'add' ? $t('management.AddUser') : $t('management.ModifyUserInfor')
            "
            v-model="showDialog"
            width="40%"
          >
            <el-form :model="userForm" label-width="100px" :rules="rules" ref="userDialogFormRef">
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
                    v-for="item in roleList['repo']"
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
  </div>
</template>

<script setup>
import { ref, onMounted, toRefs, nextTick } from 'vue';
import {
  getRepoSelectApi,
  getRepoUser,
  addRepoUser,
  deleteRepoUser,
  updateRepoUser,
  getCommunityRoleList,
} from '@/api/api';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Search } from '@element-plus/icons-vue';
import Empty from '@/majun/src/components/Empty.vue';
import ContactInformation from '@/components/ContactInformation';

const props = defineProps(['projectData']);
const { projectData } = toRefs(props);

const repoTreeData = ref([]);
const currentRepoData = ref({});
const paginationOption = ref({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});
const repoUserData = ref([]);
const formInline = ref({
  userEmail: '',
  userRole: '',
  accountPlatform: 'email',
  accountLogin: '',
});
const roleList = ref({});
const repoTreeRef = ref(null);

const getRepoSelect = async () => {
  let { data } = await getRepoSelectApi({
    params: {
      projectId: projectData.value.projectId,
    },
  });

  repoTreeData.value = data;

  nextTick(() => {
    repoTreeRef.value.setCurrentKey(repoTreeData.value[0].repoId);
    treeSelect(repoTreeRef.value.getCurrentNode());
  });
};

const getRoleList = async () => {
  const { code, data } = await getCommunityRoleList();
  if (code == 200) {
    roleList.value = data;
  }
};

const handleSizeChange = val => {
  paginationOption.value.pageNum = 1;
  paginationOption.value.pageSize = val;
  getRepoUserList();
};

const handleCurrentChange = val => {
  paginationOption.value.pageNum = val;
  getRepoUserList();
};

const tableLoading = ref(false);

const getRepoUserList = async () => {
  tableLoading.value = true;
  const { userRole, userEmail, accountPlatform, accountLogin } = formInline.value;
  try {
    const { code, data } = await getRepoUser({
      data: {
        pageSize: paginationOption.value.pageSize,
        pageNum: paginationOption.value.pageNum,
        userEmail,
        userRole,
        repoId: currentRepoData.value.repoId,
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

const getFormInline = (value) => {
    formInline.value = value;
    searchUser();
  }
const searchUser = () => {
  paginationOption.value.pageNum = 1;
  getRepoUserList();
};

const treeSelect = data => {
  if (data.repoId && data.repoId === currentRepoData.value.repoId) {
    return;
  }
  currentRepoData.value = { ...data };
  searchUser();
};

const getDsc = name => {
  let data = roleList.value['repo'].find(item => item.role === name);
  return data ? data.roleName : name;
};

const dialogType = ref('');
const userForm = ref({
  userEmail: '',
  userRole: '',
  accountPlatform: 'email',
  accountLogin: '',
});
const showDialog = ref(false);
const rules = {
  userEmail:[{ required: true, message: '请输入', trigger: 'blur' }],
  accountLogin:[{ required: true, message: '请输入', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
};
const userDialogFormRef = ref(null);

const openDialog = async (type, row) => {
  dialogType.value = type;
  userForm.value = row
    ? { ...row }
    : {
        userEmail: '',
        role: '',
        accountPlatform: 'email',
        accountLogin: '',
      };
  showDialog.value = true;
};

const saveInfo = () => {
  userDialogFormRef.value.validate(async valid => {
    if (valid) {
      let res = {};
      let msg = '';
      const { role, userEmail, id, accountLogin, accountPlatform } = userForm.value;
      if (dialogType.value === 'add') {
        msg = '添加成功';
        res = await addRepoUser({
          data: {
            userRole: role,
            userEmail,
            repoId: currentRepoData.value.repoId,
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

const deleteUser = row => {
  ElMessageBox.confirm('确定删除此条数据？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      deleteRepoUser({
        params: {
          id: row.id,
        },
      }).then(res => {
        if (res.code === 200) {
          searchUser();

          ElMessage({
            type: 'success',
            message: '删除成功',
          });
        }
      });
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '删除失败',
      });
    });
};

const closeDialog = () => {
  showDialog.value = false;
};

onMounted(() => {
  getRepoSelect();
  getRoleList();
});
</script>

<style lang="less" scoped>
.repo-member-mamagement-container {
  height: 100%;

  .repo-main {
    height: 650px;
    background-color: #ffffff;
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

    .search-icon {
      cursor: pointer;
    }

    .cl-table {
      .list {
        max-height: 480px;
      }
    }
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

.repo-member-mamagement-container {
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
}
</style>
