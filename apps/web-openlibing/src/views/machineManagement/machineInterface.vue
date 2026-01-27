<template>
  <div class="interface-container">
    <div class="interface-header">
      <div class="txt">机机接口管理</div>
      <div class="queryList">
        <el-form
          class="container-header center"
          label-width="auto"
          :model="queryForm"
          inline
        >
          <el-form-item label="所属模块">
            <el-input
              v-model="queryForm.module"
              placeholder="请输入所属模块"
              clearable
              @change="search"
              style="width: 200px"
            ></el-input>
          </el-form-item>
          <el-form-item label="接口名称">
            <el-input
              v-model="queryForm.name"
              placeholder="请输入接口名称"
              clearable
              @change="search"
              style="width: 200px"
            ></el-input>
          </el-form-item>
          <el-form-item label="接口Url">
            <el-input
              v-model="queryForm.url"
              placeholder="请输入接口Url"
              clearable
              @change="search"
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
        <el-table-column prop="module" label="所属模块"></el-table-column>
        <el-table-column prop="name" label="接口名称"></el-table-column>
        <el-table-column
          prop="url"
          label="接口Url"
          min-width="200"
        ></el-table-column>
        <el-table-column
          prop="whiteIps"
          label="接口白名单"
          class-name="urlList"
        >
          <template #default="{ row }">
            <template v-if="Array.isArray(row.whiteIps) && row.whiteIps.length">
              <p v-for="(item, index) in row.whiteIps" :key="index">
                {{ item }}
              </p>
            </template>
            <template v-else> -- </template>
          </template>
        </el-table-column>
        <el-table-column prop="operated" label="操作" width="100">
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
          <el-form-item label="所属模块" prop="module">
            <el-input v-model="formInfor.module"></el-input>
          </el-form-item>
          <el-form-item label="接口名称" prop="name">
            <el-input v-model="formInfor.name"></el-input>
          </el-form-item>
          <el-form-item label="接口Url">
            <el-input v-model="formInfor.url"></el-input>
          </el-form-item>
          <el-form-item label="设置">
            <div class="time-item">
              <el-input-number
                size="small"
                v-model.number="formInfor.failTimePeriod"
                :min="0"
                placeholder="请输入"
              >
              </el-input-number>
              <span style="margin: 0 10px; color: #000">分钟内允许失败</span>
              <el-input-number
                size="small"
                v-model="formInfor.failCount"
                :min="0"
                placeholder="请输入"
              >
              </el-input-number>
              <span style="margin-left: 10px; color: #000">次</span>
            </div>
          </el-form-item>
          <el-form-item label="接口白名单">
            <div
              v-for="(item, index) in ipList"
              :key="index"
              class="con-item"
              style="width: 100%"
            >
              <el-input size="small" v-model="item.ip" placeholder="请输入IP">
              </el-input>
              <el-icon
                style="
                  color: #409eff;
                  font-size: 18px;
                  margin: 0 5px;
                  cursor: pointer;
                "
                ><CirclePlus @click="addIp(index)"
              /></el-icon>
              <el-icon style="color: #f78686; font-size: 18px; cursor: pointer"
                ><Remove @click="subIp(index)" v-if="ipList.length > 1"
              /></el-icon>
            </div>
          </el-form-item>
        </el-form>
        <div class="dialogBtns">
          <el-button type="primary" @click="submitForm">确定</el-button>
          <el-button @click="handleCloseDialog">取消</el-button>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import Empty from '@/components/Empty.vue';
import {
  addMachineInterface,
  queryMachineInterfaceList,
  updateMachineInterface,
  batchDeleteMachineInterface,
} from '@/api/api.ts';
import { CirclePlus, Remove } from '@element-plus/icons-vue';

export default {
  name: 'machineInterface',
  data() {
    return {
      dialogVisible: false,
      isEdit: false,
      tableData: [],
      formInfor: {
        id: '',
        module: '',
        name: '',
        url: '',
        failTimePeriod: 0,
        failCount: 0,
        whiteIps: [],
      },
      queryForm: {
        module: '',
        name: '',
        url: '',
      },
      total: 0,
      currentPage: 1,
      pageSize: 10,
      formRules: {
        module: [
          { required: true, message: '请输入所属模块', trigger: 'blur' },
        ],
        name: [{ required: true, message: '请输入接口名称', trigger: 'blur' }],
      },
      ipList: [{ ip: '' }],
      selectedRows: [],
    };
  },

  components: { Empty, CirclePlus, Remove },

  computed: {},

  mounted() {
    this.getDataList();
  },

  methods: {
    openDialog() {
      this.isEdit = false;
      this.dialogVisible = true;
    },
    resetForm() {
      this.$refs['formInfor'].resetFields();
      this.formInfor = {
        id: '',
        module: '',
        name: '',
        url: '',
        failTimePeriod: 0,
        failCount: 0,
        whiteIps: [],
      };
      this.ipList = [{ ip: '' }];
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
        batchDeleteMachineInterface({
          params: {
            ids,
          },
        }).then((res) => {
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
      const { whiteIps } = row;
      this.ipList =
        whiteIps && whiteIps.length
          ? whiteIps.map((ip) => {
              return {
                ip: ip,
              };
            })
          : [{ ip: '' }];
      this.formInfor = { ...row };
      this.isEdit = true;
      this.dialogVisible = true;
    },
    // 新增
    addInterface() {
      addMachineInterface({
        data: this.formInfor,
      }).then((res) => {
        if (res.code === 200) {
          this.handleCloseDialog();
          this.search();
          this.$message.success('success');
        } else {
          this.$message({ type: 'error', message: res.msg });
        }
      });
    },
    // 编辑
    updateInterface() {
      updateMachineInterface({ data: this.formInfor }).then((res) => {
        if (res.code === 200) {
          this.handleCloseDialog();
          this.search();
          this.$message.success('success');
        } else {
          this.$message({ type: 'error', message: res.msg });
        }
      });
    },
    getDataList() {
      const { module, name, url } = this.queryForm;
      const data = {
        module,
        name,
        url,
      };
      const params = {
        pageNum: this.currentPage,
        pageSize: this.pageSize,
      };
      queryMachineInterfaceList({ data, params }).then((res) => {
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
      const whiteIps = this.ipList.length
        ? this.ipList.map((item) => item.ip).filter((item) => item !== '')
        : [];
      this.formInfor.whiteIps = whiteIps;
      this.$refs['formInfor'].validate((valid) => {
        if (valid) {
          this.isEdit ? this.updateInterface() : this.addInterface();
        } else {
          return;
        }
      });
    },
    addIp(index) {
      const tmp = { ip: '' };
      this.ipList.splice(index + 1, 0, tmp);
    },
    subIp(index) {
      this.ipList.splice(index, 1);
    },
    selectionChange(val) {
      this.selectedRows = val;
    },
  },
};
</script>
<style lang="less" scoped>
@import '../../assets/css/shared/designed/designed_pagination.less';
.interface-container {
  background-color: #ffffff;
  border-radius: 4px;
  padding: 16px 0;
  height: 100%;
  .interface-header {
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
  .con-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
    .el-input {
      margin-right: 10px;
    }
  }
  .time-item {
    display: flex;
    align-items: center;
    .el-input {
      width: 31%;
    }
    /deep/.el-input-number--small {
      .el-input-number__decrease,
      .el-input-number__increase {
        height: 34px;
        line-height: 34px;
      }
    }
  }
}

.cl-pagenation {
  display: flex;
  justify-content: flex-end;
}
</style>
