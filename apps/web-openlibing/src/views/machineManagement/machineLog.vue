<template>
  <div class="machineLog-container">
    <div class="machineLog-header">
      <div class="txt">调用日志</div>
    </div>
    <div class="queryList">
      <el-form
        class="container-header center"
        label-width="auto"
        :model="queryForm"
        inline
      >
        <el-form-item label="所属模块">
          <el-input
            v-model="queryForm.interfaceModule"
            @change="search"
            clearable
            style="width: 200px"
          ></el-input>
        </el-form-item>
        <el-form-item label="接口名称">
          <el-input
            v-model="queryForm.interfaceName"
            @change="search"
            clearable
            style="width: 200px"
          ></el-input>
        </el-form-item>
        <el-form-item label="接口Url">
          <el-input
            v-model="queryForm.interfaceUrl"
            @change="search"
            clearable
            style="width: 200px"
          ></el-input>
        </el-form-item>
      </el-form>
    </div>
    <div class="cl-table">
      <el-table
        border
        :data="tableData"
        style="width: 100%"
        max-height="calc(100vh - 280px)"
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column
          prop="accountId"
          label="机机账号ID"
          :formatter="formatEmpty"
        ></el-table-column>
        <el-table-column
          prop="interfaceModule"
          label="所属模块"
        ></el-table-column>
        <el-table-column
          prop="interfaceName"
          label="接口名称"
        ></el-table-column>
        <el-table-column
          prop="interfaceUrl"
          label="接口Url"
          show-overflow-tooltip
        ></el-table-column>
        <el-table-column prop="requestIp" label="请求IP地址"></el-table-column>
        <el-table-column
          prop="requestStatus"
          label="请求认证状态"
        ></el-table-column>
        <el-table-column prop="createTime" label="创建时间"></el-table-column>
      </el-table>
    </div>
    <div v-if="tableData?.length">
      <el-pagination
        background
        class="designed-pagination"
        style="padding-left: 20px"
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
  </div>
</template>

<script>
import Empty from '@/components/Empty.vue';
import { queryMachineInterfaceLog } from '@/api/api.ts';

export default {
  name: 'machineInterface',
  data() {
    return {
      tableData: [],
      queryForm: {
        interfaceModule: '',
        interfaceName: '',
        interfaceUrl: '',
      },
      total: 0,
      currentPage: 1,
      pageSize: 10,
    };
  },

  components: { Empty },

  computed: {},

  mounted() {
    this.getDataList();
  },

  methods: {
    getDataList() {
      const { interfaceModule, interfaceName, interfaceUrl } = this.queryForm;
      const data = {
        interfaceModule,
        interfaceName,
        interfaceUrl,
      };
      const params = {
        pageNum: this.currentPage,
        pageSize: this.pageSize,
      };
      queryMachineInterfaceLog({ data, params }).then((res) => {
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
    formatEmpty(row, column, cellValue) {
      if (cellValue === '' || cellValue === null || cellValue === undefined) {
        return '--';
      }
      return cellValue;
    },
  },
};
</script>
<style lang="less" scoped>
@import '../../assets/css/shared/designed/designed_pagination.less';
.machineLog-container {
  background-color: #ffffff;
  border-radius: 4px;
  padding: 16px 0;
  height: 100%;
  .machineLog-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    padding: 0 20px 16px 20px;
    border-bottom: 1px solid #cfd5e3;
    .txt {
      font-size: 16px;
      color: #191a36;
      height: 36px;
      line-height: 36px;
    }
  }
  .queryList {
    display: flex;
    align-items: center;
    margin: 0 0 20px 20px;
  }
}
</style>
