<template>
  <div class="account-container">
    <div class="account-header">
      <div class="txt">机机接口账号管理</div>
      <div class="queryList">
        <el-form
          class="container-header center"
          label-width="auto"
          :model="queryForm"
          inline
        >
          <el-form-item label="机机账号ID">
            <el-input
              v-model="queryForm.accountId"
              placeholder="请输入机机账号ID"
              @change="search"
              clearable
              style="width: 200px"
            ></el-input>
          </el-form-item>
          <el-form-item label="机机账号说明">
            <el-input
              v-model="queryForm.description"
              placeholder="请输入机机账号说明"
              @change="search"
              clearable
              style="width: 200px"
            ></el-input>
          </el-form-item>
        </el-form>
        <div class="btns">
          <el-button @click="handleDelete('')">批量删除</el-button>
          <el-button type="primary" @click="openDialog">新增</el-button>
        </div>
      </div>
    </div>
    <div class="cl-table">
      <el-table
        border
        :data="tableData"
        @selection-change="selectionChange"
        style="width: 100%"
        max-height="calc(100vh - 280px)"
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column type="selection"></el-table-column>
        <el-table-column label="机机账号ID">
          <template #default="{ row }">
            <span class="link" @click="cellClick(row)">{{
              row.accountId
            }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="description"
          label="机机账号说明"
        ></el-table-column>
        <el-table-column
          prop="timeout"
          label="超时时间(毫秒)"
        ></el-table-column>
        <el-table-column prop="enabled" label="是否启用">
          <template #default="{ row }">
            <span
              class="icon-btn"
              :class="row.enabled === true ? 'use-bg' : 'not-use-bg'"
            >
              {{ row.enabled === true ? '已启用' : '未启用' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="operated" label="操作" width="150">
          <template #default="{ row }">
            <el-tooltip content="编辑">
              <el-button @click="handleEdit(row)" text class="buttonIcon">
                <i class="iconfont icon-bianji1-copy"></i>
              </el-button>
            </el-tooltip>
            <el-tooltip content="删除">
              <el-button @click="handleDelete(row)" text class="buttonIcon">
                <i class="iconfont icon-shanchu"></i>
              </el-button>
            </el-tooltip>
            <el-tooltip content="更新账号密钥">
              <el-button @click="handleUpdateKey(row)" text class="buttonIcon">
                <i class="iconfont icon-edit"></i>
              </el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div v-if="tableData?.length">
      <el-pagination
        background
        class="designed-pagination"
        style="padding-left: 20px;"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
      >
      </el-pagination>
    </div>
    <div class="cl-dialog">
      <el-dialog
        v-if="dialogVisible"
        :title="isEdit ? '编辑' : '新增'"
        v-model="dialogVisible"
        :close-on-click-modal="false"
        @close="handleCloseDialog"
        custom-class="backendDialog"
        width="600px"
      >
        <el-form
          :model="formInfor"
          :rules="formRules"
          ref="formInfor"
          label-width="auto"
          label-position="left"
        >
          <el-form-item label="机机账号说明" prop="description">
            <el-input v-model="formInfor.description"></el-input>
          </el-form-item>
          <el-form-item label="超时时间(毫秒)" prop="timeout">
            <el-input v-model="formInfor.timeout"></el-input>
          </el-form-item>
          <el-form-item label="是否启用" prop="enabled" class="alignRight">
            <el-switch
              v-model="formInfor.enabled"
              :active-value="true"
              :inactive-value="false"
            ></el-switch>
          </el-form-item>
        </el-form>
        <div class="dialogBtns">
          <el-button type="primary" @click="submitForm">确定</el-button>
          <el-button @click="handleCloseDialog">取消</el-button>
        </div>
      </el-dialog>
    </div>
    <promptDialog ref="promptDialog" @refresh="submitSuccessful" />
    <permissionDrawer ref="permissionDrawer" />
  </div>
</template>

<script>
import Empty from '@/components/Empty.vue';
import promptDialog from './promptDialog.vue';
import permissionDrawer from './permissionDrawer.vue';
import {
  addMachineInterfaceAccount,
  queryMachineInterfaceAccountList,
  updateMachineInterfaceAccount,
  batchDeleteMachineInterfaceAccount,
  updateAccountSecretKey,
} from '@/api/api.ts';

export default {
  name: 'machineAccount',
  data() {
    return {
      dialogVisible: false,
      isEdit: false,
      tableData: [],
      formInfor: {
        id: '',
        description: '',
        timeout: '',
        enabled: false,
      },
      queryForm: {
        accountId: '',
        description: '',
      },
      total: 0,
      currentPage: 1,
      pageSize: 10,
      formRules: {
        description: [
          { required: true, message: '请输入机机账号说明', trigger: 'blur' },
        ],
        timeout: [
          { required: true, message: '请输入超时时间(毫秒)', trigger: 'blur' },
        ],
      },
      selectedRows: [],
    };
  },

  components: {
    Empty,
    promptDialog,
    permissionDrawer,
  },

  computed: {},

  mounted() {
    this.search();
  },

  methods: {
    openDialog() {
      this.isEdit = false;
      this.dialogVisible = true;
    },
    resetForm() {
      if (this.$refs['formInfor']) {
        this.$refs['formInfor'].resetFields();
      }
      this.formInfor = {
        id: '',
        accountId: '',
        timeout: '',
        enabled: false,
      };
    },
    handleCloseDialog() {
      this.resetForm();
      this.dialogVisible = false;
    },
    handleDelete(row) {
      if (!row && !this.selectedRows.length) {
        this.$message.warning('请选择数据！');
        return;
      }
      this.$confirm('是否确认删除？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        const ids = row
          ? row.id
          : this.selectedRows.map((item) => item.id).join(',');
        batchDeleteMachineInterfaceAccount({ params: { ids } }).then((res) => {
          if (res.code === 200) {
            this.$message.success('success');
            this.currentPage = 1;
            this.search();
          } else {
            this.$message.error('error');
          }
        });
      });
    },
    handleEdit(row) {
      this.formInfor = { ...row };
      this.isEdit = true;
      this.dialogVisible = true;
    },
    handleUpdateKey(row) {
      this.$confirm('是否确认更新机机账号密钥？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        updateAccountSecretKey({
          params: {
            id: row.id,
          },
        }).then((res) => {
          if (res.code === 200) {
            this.$refs.promptDialog.openDialog(res.data.data);
          } else {
            this.$message.error('error');
          }
        });
      });
    },
    addAccount() {
      addMachineInterfaceAccount({ data: this.formInfor }).then((res) => {
        if (res.code === 200) {
          this.$refs.promptDialog.openDialog(res.data.data);
        } else {
          this.$message({ type: 'error', message: res.msg });
        }
      });
    },
    updateAccount() {
      updateMachineInterfaceAccount({ data: this.formInfor }).then((res) => {
        if (res.code === 200) {
          this.handleCloseDialog();
          this.search();
          this.$message.success('success');
        }
      });
    },
    getDataList() {
      const { accountId, description } = this.queryForm;
      const data = {
        accountId,
        description,
      };
      const params = {
        pageNum: this.currentPage,
        pageSize: this.pageSize,
      };
      queryMachineInterfaceAccountList({ data, params }).then((res) => {
        if (res.code === 200) {
          const { data, total } = res.data;
          this.total = total;
          this.tableData = data;
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    handleSizeChange(val) {
      this.pageSize = val;
      this.search();
    },
    handleCurrentChange(val) {
      this.currentPage = val;
      this.getDataList();
    },
    search() {
      this.currentPage = 1;
      this.getDataList();
    },
    submitForm() {
      this.$refs['formInfor'].validate((valid) => {
        if (valid) {
          this.isEdit ? this.updateAccount() : this.addAccount();
        } else {
          return;
        }
      });
    },
    selectionChange(val) {
      this.selectedRows = val;
    },
    submitSuccessful() {
      this.handleCloseDialog();
      this.search();
    },
    cellClick(row) {
      this.$refs.permissionDrawer.getMachineAccount(row);
    },
  },
};
</script>
<style lang="less" scoped>
@import '../../../assets/css/shared/designed/designed_pagination.less';
.account-container {
  background-color: #ffffff;
  border-radius: 4px;
  padding: 16px 0;
  height: 100%;
  .account-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    padding: 0 20px 16px 20px;
    border-bottom: 1px solid #cfd5e3;
    .queryList {
      display: flex;
      align-items: center;
    }
    .txt {
      font-size: 16px;
      color: #191a36;
    }
    .btns {
      margin-left: 25px;
      .el-button {
        padding: 10px 12px;
        font-size: 14px;
      }
    }
  }
  .alignRight {
    .el-form-item__content {
      text-align: right;
    }
  }
}


.icon-btn {
  padding: 2px 7px;
  font-size: 14px;
  border-radius: 12px;
  color: #fff;
  &.use-bg {
    background-color: #6ecc82;
  }
  &.not-use-bg {
    background-color: #bfc4d3;
  }
}
</style>
