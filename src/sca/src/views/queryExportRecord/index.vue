<template>
  <div class="query-export-moudle front">
    <div class="moudle-content">
      <div class="query-export-title">
        <div
          v-if="!isThirdPart"
          style="flex: 1; display: flex; align-items: center"
        >
          <scaTitleIcon />
          <span class="title">导出查询</span>
        </div>
        <div class="title-text">系统只保留2周内的导出记录</div>
        <span class="label-refresh" @click="refreshList()">
          <i class="el-icon-refresh-left"
        /></span>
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
            <template v-slot:empty>
              <Empty />
            </template>
            <el-table-column
              v-for="item in tableList.column"
              :key="item.id"
              :prop="item.prop"
              :label="item.label"
              show-overflow-tooltip
            >
              <template v-slot="scope">
                <span
                  v-if="item.prop === 'fileName'"
                  class="file-name-table-header"
                >
                  <img src="@/sca/src/assets/scan/文件图标.png" alt="" />
                  <span class="ellipsis">{{ scope.row[item.prop] }}</span>
                </span>
                <span
                  v-else-if="item.prop === 'status'"
                  class="label"
                  :class="{
                    'label-success': [1, 2].includes(scope.row.status),
                    'label-error': scope.row.status === 0,
                  }"
                  >{{
                    scope.row.status
                      ? [1, 2].includes(scope.row.status)
                        ? "成功"
                        : "失败"
                      : "导出中"
                  }}</span
                >
                <span v-else-if="item.prop === 'typeLevel'">{{
                  scope.row[item.prop] === "version" ? "版本扫描" : "PR扫描"
                }}</span>
                <span v-else>{{ scope.row[item.prop] }}</span>
              </template>
            </el-table-column>
            <el-table-column
              v-if="hasPermission('export_download')"
              prop="fileUrl"
              label="操作"
              show-overflow-tooltip
            >
              <template v-slot="scope">
                <span
                  :class="{
                    linkBlue:
                      scope.row.status && [1, 2].includes(scope.row.status),
                  }"
                  @click="exportFile(scope.row)"
                  >下载文件</span
                >
                <!-- <span class="linkBlue" @click="queryInterface(scope.row)">接口调用</span> -->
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
import { mapGetters } from "vuex";
import { windowOpenNewTab } from "@/utils/open.js";
import Empty from "@/components/Empty.vue";
import softWareCompent from "@/api/softWareCompent";
const column = [
  {
    label: "文件名称",
    prop: "fileName",
    disabled: true,
    show: true,
    width: "",
  },
  {
    label: "创建时间",
    prop: "createTime",
    disabled: true,
    show: true,
    width: "",
  },
  {
    label: "类型",
    prop: "type",
    disabled: true,
    show: true,
    width: "",
  },
  {
    label: "扫描类型",
    prop: "typeLevel",
    disabled: true,
    show: true,
    width: "",
  },
  {
    label: "社区",
    prop: "community",
    disabled: true,
    show: true,
    width: "",
  },
  {
    label: "代码仓",
    prop: "repository",
    disabled: true,
    show: true,
    width: "",
  },
  {
    label: "导出状态",
    prop: "status",
    disabled: true,
    show: true,
    width: "",
  },
];
export default {
  name: "QueryExportMoudle",
  filters: {
    mapModule: function (val) {},
  },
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
  computed: {
    ...mapGetters(["userInfo", "isThirdPart"]),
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
      softWareCompent.queryExportList(params).then((res) => {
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
          this.$message("导出异常。请稍后重试。");
        }
      } else {
        this.$message("正在导出。请稍后重试。");
      }
    },
    queryInterface(row) {
      // 接口调用
      const params = {
        id: row.id,
        fileName: row.fileName,
      };
      softWareCompent.exportFileList(params).then((res) => {});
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
<style lang="scss" scoped>
.query-export-moudle {
  background-color: #fff;
  height: 100%;
  overflow: auto;
  border-radius: 12px;
  padding: 20px;

  .moudle-content {
    background-color: #fff;

    // min-height: 300px;
    .query-export-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;

      // .title-label{
      //     font-size: 16px;
      //     font-weight: bold;
      //     color: #191A35;
      //     .icons{
      //         display: inline-block;
      //         span{
      //             display: inline-block;
      //             height: 14px;
      //             width: 14px;
      //             border-radius: 50%;
      //             &.blue{
      //             background-color: #4971FF;
      //             }
      //             &.black{
      //             background-color: #021457;
      //             margin-left: -10px;
      //             }
      //         }
      //     }
      // }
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
        // text-decoration: underline;
        // color: #1b8adb;
        line-height: 34px;
        width: 36px;
        text-align: center;
        display: inline-block;
        border: 1px solid #dddced;
        border-radius: 7px;
        cursor: pointer;
        // margin-right: 10px;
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
        // text-decoration: underline;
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
