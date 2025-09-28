<template>
  <div class="card">
    <div class="tableList">
      <div class="detail-header">
        <span style="display: flex; align-items: center">
          <span class="return-icon" @click.native="returnBinaryList">
            <el-icon><ArrowLeft /></el-icon>
          </span>
          <span class="title">依赖包详情</span>
        </span>
        <div class="counts">
          <div class="item">
            <span class="item-label"> 依赖包总数：</span>
            <span>{{ countData.total }}</span>
          </div>
          <div class="item">
            <span class="item-label">兼容数：</span>
            <span>{{ countData.compatibleNum }}</span>
          </div>
          <div class="item">
            <span class="item-label">不兼容数：</span>
            <span>{{ countData.incompatibleNum }}</span>
          </div>
          <div class="item">
            <span class="item-label">未识别数：</span>
            <span>{{ countData.unrecognizedNum }}</span>
          </div>
        </div>
      </div>
      <el-container class="data-detail-content">
        <div class="table-main">
          <div v-if="reLoading" v-loading="reLoading" class="loading-content" />
          <div v-else class="table-list sca-table">
            <el-table
              ref="singleTable"
              :data="paginatedData"
              height="auto"
              :header-cell-style="{
                background: '#eff3f8',
                height: '48px',
              }"
              :row-style="{
                height: '48px',
                borderColor: '#DFE1E6',
              }"
            >
              <template #empty>
                <Empty />
              </template>
              <el-table-column
                v-for="column in tableConfig.columnItems"
                :key="column.id"
                :label="column.label"
                :min-width="column.width"
                :column-key="column.id"
                :sortable="column.sortable"
                show-overflow-tooltip
              >
                <template #default="scope">
                  <span
                    v-if="column.id === 'deptName'"
                    :class="['package-name-item', 'link']"
                    @click="clickDeptName(scope.row)"
                  >
                    <span>{{ scope.row[column.id] || '--' }}</span>
                  </span>
                  <span v-else>{{ scope.row[column.id] || '--' }}</span>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <el-pagination
            class="pagination-item"
            :current-page="pagesConfig.pageNo"
            :page-sizes="[5, 10, 50, 100]"
            :page-size="pagesConfig.pageSize"
            layout="total,sizes, prev, pager, next"
            :total="pagesConfig.total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-container>
    </div>
    <el-drawer
      :title="'依赖包名称：' + drawerDetailData.deptName"
      v-model="showDetail"
      class="detail-show-content"
      size="60%"
      @close="closeDrawer"
    >
      <div class="detail-tabs-content binary-compatibility-drawer-table">
        <div v-if="drawerTableLoading" v-loading="drawerTableLoading" class="loading-content" />
        <div v-else>
          <el-table
            :data="drawerTablePaginatedData"
            height="auto"
            :header-cell-style="{
              background: '#eff3f8',
              height: '48px',
            }"
            :row-style="{
              height: '48px',
              borderColor: '#DFE1E6',
            }"
          >
            <template #empty>
              <Empty />
            </template>
            <el-table-column
              v-for="column in drawerTableConfig.columnItems"
              :key="column.id"
              :label="column.label"
              :min-width="column.width"
              :column-key="column.id"
              :sortable="column.sortable"
              show-overflow-tooltip
            >
              <template #default="scope">
                <span>{{ scope.row[column.id] || '--' }}</span>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <el-pagination
          class="pagination-item"
          :current-page="drawerPagesConfig.pageNo"
          :page-sizes="[5, 10, 50, 100]"
          :page-size="drawerPagesConfig.pageSize"
          layout="total,sizes, prev, pager, next"
          :total="drawerPagesConfig.total"
          @size-change="handleDrawerSizeChange"
          @current-change="handleDrawerCurrentChange"
        />
      </div>
    </el-drawer>
  </div>
</template>

<script>
import Empty from '@/components/Empty.vue';
import softWareCompent from '@/api/scaApi/softWareCompent.js';

export default {
  name: 'binaryCompatibility',
  components: {
    Empty,
  },
  props: {
    detailData: {
      type: Object,
      default: {},
      require: true,
    },
    chooseDeptCompatibilityValue: {
      type: Array,
      default: [],
      require: true,
    },
  },
  data() {
    return {
      tableConfig: {
        list: [],
        columnItems: [
          { label: '依赖包名称', id: 'deptName' },
          { label: '依赖包license', id: 'deptLicense' },
          { label: '项目包license', id: 'repoLicense' },
          { label: '是否兼容', id: 'compatibility' },
        ],
      },
      pagesConfig: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
      },
      countData: {
        total: 0,
        compatibleNum: 0,
        incompatibleNum: 0,
        unrecognizedNum: 0,
      },
      reLoading: false,
      showDetail: false,
      drawerDetailData: {},
      drawerTableLoading: false,
      drawerTableConfig: {
        list: [],
        columnItems: [
          { label: '项目包名称', id: 'repoName' },
          { label: '项目包license', id: 'repoLicense' },
          { label: '依赖包license', id: 'dependencyLicense' },
          { label: '是否兼容', id: 'compatibility' },
        ],
      },
      drawerPagesConfig: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
      },
    };
  },
  computed: {
    paginatedData() {
      const start = (this.pagesConfig.pageNo - 1) * this.pagesConfig.pageSize;
      const end = start + this.pagesConfig.pageSize;
      return this.tableConfig.list.slice(start, end);
    },
    drawerTablePaginatedData() {
      const start = (this.drawerPagesConfig.pageNo - 1) * this.drawerPagesConfig.pageSize;
      const end = start + this.drawerPagesConfig.pageSize;
      return this.drawerTableConfig.list.slice(start, end);
    },
  },
  watch: {
    chooseDeptCompatibilityValue: function (val) {
      this.fetchData();
    },
  },
  created() {
    this.fetchData();
    this.getBinaryDeptCount();
  },
  mounted() {},
  methods: {
    handleSizeChange(val) {
      this.pagesConfig.pageSize = val;
      this.pagesConfig.pageNo = 1;
    },
    handleCurrentChange(val) {
      this.pagesConfig.pageNo = val;
    },
    handleDrawerSizeChange(val) {
      this.drawerPagesConfig.pageSize = val;
      this.drawerPagesConfig.pageNo = 1;
    },
    handleDrawerCurrentChange(val) {
      this.drawerPagesConfig.pageNo = val;
    },
    fetchData() {
      const params = {
        // repoId: this.detailData.repoId,
        id: this.detailData.id,
        compatibility: this.chooseDeptCompatibilityValue,
      };

      this.reLoading = true;
      softWareCompent.getBinaryDeptInfo({ data: params }).then(res => {
        if (res.code === 200) {
          this.reLoading = false;
          this.tableConfig.list = (res.data && res.data.list) || [];
          this.pagesConfig.total = (res.data && res.data.total) || 0;
        } else {
          this.reLoading = false;
          res.message &&
            this.$message({
              type: 'error',
              message: res.message,
            });
        }
      });
    },
    getBinaryDeptCount() {
      softWareCompent
        .getBinaryDeptCount({
          params: {
            // repoId: this.detailData.repoId ,
            repoId: this.detailData.id ,
            // id: this.detailData.id,
          },
        })
        .then(res => {
          if (res.code === 200) {
            this.countData.total = res.data.total;
            this.countData.compatibleNum = res.data.compatibleNum;
            this.countData.incompatibleNum = res.data.incompatibleNum;
            this.countData.unrecognizedNum = res.data.unrecognizedNum;
          } else {
            res.message &&
              this.$message({
                type: 'error',
                message: res.message,
              });
          }
        });
    },
    returnBinaryList() {
      this.$emit('returnBinaryList');
    },
    getBinaryDeptLicense() {
      const params = {
        deptId: this.drawerDetailData.deptId,
      };
      this.drawerTableLoading = true;

      softWareCompent.getBinaryDeptLicenseAxios({ params }).then(res => {
        if (res.code === 200) {
          let detailData = (res.data && res.data.list && res.data.list.details) || [];
          this.drawerTableLoading = false;
          this.drawerTableConfig.list = detailData;
          this.drawerPagesConfig.total = (res.data && res.data.total) || 0;
        } else {
          this.drawerTableLoading = false;
          res.message &&
            this.$message({
              type: 'error',
              message: res.message,
            });
        }
      });
    },
    clickDeptName(row) {
      this.drawerDetailData = row;
      this.getBinaryDeptLicense();
      this.showDetail = true;
    },
    closeDrawer() {
      this.drawerPagesConfig = {
        pageNo: 1,
        pageSize: 10,
        total: 0,
      };
    },
  },
};
</script>

<style lang="less" scoped>
.binary-compatibility-drawer-table {
  .el-table::before {
    content: '';
    position: absolute;
    background-color: transparent;
    z-index: 1;
  }
}

.card {
  height: 100%;
  overflow: auto;
}

.tableList {
  display: flex;
  height: 100%;
  padding: 20px;
  background: #fff;
  flex-direction: column;

  .detail-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 10px;

    .title {
      font-size: 16px;
      font-weight: bold;
      display: inline-block;
    }

    .counts {
      display: flex;
      align-items: center;

      .item {
        font-size: 14px;
        margin-right: 50px;
        display: flex;
        align-items: center;

        img {
          padding-right: 6px;
        }

        i {
          font-size: 16px;
          margin-right: 5px;
        }

        .item-label {
          color: #bbbfc8;
        }
      }
    }
  }

  .data-detail-content {
    overflow: auto;
  }
}

.table-main {
  width: 100%;
  display: flex;
  margin-left: 15px;
  flex-direction: column;
  overflow: auto;

  .dispatch-confirm {
    display: flex;
    justify-content: space-between;
    padding: 10px 0 15px;
    margin-bottom: 15px;
    border-bottom: 1px solid #eef0f1;

    .data-list-title {
      font-size: 16px;
      font-family: PingFang SC;
      font-weight: bold;
      color: #191a35;
    }
  }

  .table-list {
    flex: 1;
    flex-grow: 0.95;
    overflow: auto;
  }
}

.pagination-item {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.loading-content {
  height: 150px;
  width: 100%;
  line-height: 150px;
}

.package-name-item {
  display: flex;
  align-items: center;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
  color: #c0c0c0;

  &.link {
    color: #4971ff;
    cursor: pointer;
  }
}

.return-icon {
  width: 24px;
  height: 24px;
  background: #ffffff;
  border: 1px solid #cfd5e3;
  border-radius: 50%;
  cursor: pointer;
  margin-right: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
