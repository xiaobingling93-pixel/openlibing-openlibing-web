<template>
  <div class="query-export-moudle front">
    <div class="moudle-content">
      <div class="query-export-title">
        <div class="title-text">系统只保留2周内的导出记录</div>
        <span class="label-refresh" @click="refreshList">
          <el-icon>
            <RefreshLeft />
          </el-icon>
        </span>
      </div>
      <div class="query-table-list">
        <div class="sca-table">
          <el-table
            v-loading="reloading"
            :header-cell-style="{
              background: '#eff3f8',
              height: '48px',
            }"
            :row-style="{
              height: '48px',
              borderColor: '#DFE1E6',
            }"
            :data="tableData"
            :min-height="200"
            style="width: 100%"
          >
            <template #empty>
              <Empty />
            </template>
            <el-table-column
              v-for="item in tableList.column"
              :key="item.id"
              :prop="item.prop"
              :label="item.label"
              show-overflow-tooltip
            >
              <template #default="scope">
                <span v-if="item.prop === 'fileName'" class="file-name-table-header">
                  <img src="@/assets/scan/file.png" alt="" />
                  <span class="ellipsis">{{ scope.row[item.prop] }}</span>
                </span>
                <span
                  v-else-if="item.prop === 'status'"
                  class="label"
                  :class="{
                    'label-success': [1, 2].includes(scope.row.status),
                    'label-error': scope.row.status === 0,
                  }"
                >
                  {{
                    [null, undefined].includes(scope?.row?.status)
                      ? '导出中'
                      : [1, 2].includes(scope.row.status)
                        ? '成功'
                        : '失败'
                  }}
                </span>
                <span v-else-if="item.prop === 'typeLevel'">{{
                  scope.row[item.prop] === 'version' ? '版本扫描' : 'PR扫描'
                }}</span>
                <span v-else>{{ scope.row[item.prop] }}</span>
              </template>
            </el-table-column>
            <!-- v-if="canHandle('export_download')" -->
            <el-table-column prop="fileUrl" label="操作">
              <template #default="scope">
                <span
                  :class="{
                    linkBlue: scope.row.status && [1, 2].includes(scope.row.status),
                  }"
                  @click="exportFile(scope.row)"
                  >下载文件</span
                >
              </template>
            </el-table-column>
          </el-table>
        </div>
        <sca-pagination
          v-model:page="pagesConfig.pageNo"
          v-model:limit="pagesConfig.pageSize"
          :total="pagesConfig.total"
          @pagination="fetchData"
        />
      </div>
    </div>
  </div>
</template>
<script>
import Empty from '@/components/Empty.vue';
import softWareCompent from '@/api/scaApi/softWareCompent';

const column = [
  {
    label: '文件名称',
    prop: 'fileName',
    width: '',
  },
  {
    label: '创建时间',
    prop: 'createTime',
    width: '',
  },
  {
    label: '类型',
    prop: 'type',
    width: '',
  },
  {
    label: '扫描类型',
    prop: 'typeLevel',
    width: '',
  },
  {
    label: '社区',
    prop: 'community',
    width: '',
  },
  {
    label: '代码仓',
    prop: 'repository',
    width: '',
  },
  {
    label: '导出状态',
    prop: 'status',
    width: '',
  },
];

export default {
  name: 'QueryExportMoudle',
  components: {
    Empty,
  },
  data() {
    return {
      tableList: {
        column,
      },
      tableData: [],
      pagesConfig: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
      },
      reloading: true,
    };
  },
  mounted() {
    this.init();
  },
  methods: {
    // 初始化查询数据
    init() {
      const params = {
        pageNo: this.pagesConfig.pageNo,
        pageSize: this.pagesConfig.pageSize,
      };
      this.reloading = false;
      softWareCompent.queryExportList({params}).then(res => {
        this.reloading = false;
        this.tableData = (res.data && res.data.list) || [];
        this.pagesConfig.total = (res && res.data && res.data.total) || 0;
      });
    },
    exportFile(row) {
      if (row.status && [1, 2].includes(row.status)) {
        if (row && row.fileUrl) {
          window.open(row.fileUrl);
        } else {
          this.$message('导出异常，请稍后重试。');
        }
      } else {
        this.$message('正在导出，请稍后重试。');
      }
    },
    fetchData() {
      this.init();
    },
    refreshList() {
      this.reloading = true;
      setTimeout(() => {
        this.pagesConfig.pageNo = 1;
        this.init();
      }, 500);
    },
  },
};
</script>

<style lang="less" scoped>
.query-export-moudle {
  background-color: #fff;
  height: 100%;
  overflow: auto;
  border-radius: 12px;
  padding: 20px;

  .moudle-content {
    background-color: #fff;

    .query-export-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;

      .title-text {
        color: #f97c39;
        background: #fffaea;
        display: flex;
        align-items: center;
        height: 36px;
        padding: 0 17px;
        border-radius: 7px;
        margin-right: 15px;
      }

      .label-hight {
        color: #f6706b;
        font-size: 700;
      }

      .label-refresh {
        line-height: 34px;
        width: 36px;
        text-align: center;
        display: inline-block;
        border: 1px solid #dddced;
        border-radius: 7px;
        cursor: pointer;
        font-size: 20px;
        font-weight: bold;
      }
    }

    .query-table-list {
      .label-error {
        color: red;
      }

      .label-success {
        color: green !important;
      }

      .linkBlue {
        color: #4971ff;
        cursor: pointer;
      }

      .file-name-table-header {
        display: flex;
        align-items: center;

        img {
          padding-right: 5px;
        }
      }
    }
  }
}
</style>
