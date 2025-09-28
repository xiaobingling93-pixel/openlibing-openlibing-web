<template>
  <div class="card binary-list">
    <div v-if="!showDetail" class="tableList">
      <div class="title">
        <scaTitleIcon />
        <div class="titleTxt">
          风险数据看板
          <div class="link-text">
            可在帮助中心，查看
            <span style="color: #4971ff; cursor: pointer" @click="jumpHelp">“风险治理政策”</span>
          </div>
        </div>
        <div class="counts">
          <div class="item">
            <span class="item-label"> 项目包总数：</span>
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
          <div v-if="false" class="btns">
            <el-button type="primary" :loading="exportLoading" @click="exportNoticeExcel"
              >导出notice文件</el-button
            >
          </div>
        </div>
      </div>
      <div class="sca-table">
        <el-table
          v-loading="reLoading"
          :header-cell-style="{
            background: '#eff3f8',
            height: '48px',
          }"
          :row-style="{
            height: '48px',
            borderColor: '#DFE1E6',
          }"
          height="auto"
          :data="table.list"
          border
        >
          <template #empty>
            <Empty />
          </template>
          <el-table-column
            v-for="column in table.column"
            :key="column.id"
            :label="column.label"
            :min-width="column.width"
            :prop="column.id"
            :sortable="column.sortable"
            show-overflow-tooltip
          >
            <template #default="scope">
              <span
                v-if="column.id === 'deptNum'"
                class="isClick"
                @click="cellClick(column.id, scope.row)"
                >{{ scope.row[column.id] }}</span
              >
              <span v-else>
                {{ scope.row[column.id] || '-' }}
              </span>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <sca-pagination
        :hidden="pagesConfig.total < 10"
        v-model:page="pagesConfig.pageNo"
        v-model:limit="pagesConfig.pageSize"
        :page-sizes="pagesConfig.pageSizes"
        :total="pagesConfig.total"
        @pagination="fetchData"
      />
    </div>
    <binaryCompatibility
      v-else
      :detailData="detailData"
      :chooseDeptCompatibilityValue="chooseDeptCompatibilityValue"
      @returnBinaryList="returnBinaryList"
    >
    </binaryCompatibility>
    <labelInforCom
      v-if="exportActiveParams.status"
      v-model:status="exportActiveParams.status"
      :active-params="exportActiveParams"
    />
  </div>
</template>

<script>
import softWareCompent from '@/api/scaApi/softWareCompent.js';
import Empty from '@/components/Empty.vue';
import binaryCompatibility from '@/views/sca/softInformation/binaryCompatibility';
import labelInforCom from '@/views/sca/component/exportTipComponent.vue';
import ScaTitleIcon from '@/views/sca/component/TitleIcon';
import _ from 'lodash';

export default {
  name: 'binaryList',
  components: {
    binaryCompatibility,
    Empty,
    labelInforCom,
    ScaTitleIcon,
  },
  props: {
    chooseCommunityValue: {
      type: String,
      default: '',
      require: true,
    },
    chooseVersionValue: {
      type: String,
      default: '',
      require: true,
    },
    packageNameSearch: {
      type: String,
      default: '',
      require: true,
    },
    // 项目包兼容性
    chooseCompatibilityValue: {
      type: Array,
      default: [],
      require: true,
    },
    // 依赖包兼容性
    chooseDeptCompatibilityValue: {
      type: Array,
      default: [],
      require: true,
    },
  },
  data() {
    return {
      table: {
        list: [],
        column: [
          { label: '项目包名称', id: 'packName' },
          { label: '依赖包数量', id: 'deptNum', sortable: true },
          { label: '是否兼容', id: 'compatibility' },
        ],
      },
      pagesConfig: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
        pageSizes: [10, 20, 30, 50, 100, 200],
      },
      reLoading: false,
      showDetail: false,
      detailData: {},
      countData: {
        total: 0,
        compatibleNum: 0,
        incompatibleNum: 0,
        unrecognizedNum: 0,
      },
      exportLoading: false,
      exportActiveParams: {
        status: false, // 是否展示提示信息状态
        type: 'queryExportRecord',
      },
    };
  },
  computed: {},
  watch: {
    chooseCommunityValue: function (val) {
      this.initQueryData();
      this.getBinaryCount();
    },
    chooseVersionValue: function (val) {
      this.initQueryData();
      this.getBinaryCount();
    },
    packageNameSearch: _.debounce(function (val) {
      this.initQueryData();
    }, 500),
    chooseCompatibilityValue: function (val) {
      this.initQueryData();
    },
    showDetail: function (val) {
      this.$emit('updateShowDetail', val);
    },
  },
  mounted() {
    this.initQueryData();
    this.getBinaryCount();
  },
  methods: {
    jumpHelp() {
      this.$router.push({
        path: '/helpCenter',
        query: {
          id: 59,
        },
      });
    },
    fetchData() {
      this.initQueryData();
    },
    initQueryData() {
      const params = {
        community: this.chooseCommunityValue,
        valueLabel: this.chooseVersionValue,
        repoName: this.packageNameSearch,
        compatibility: this.chooseCompatibilityValue,
        pageNo: this.pagesConfig.pageNo,
        pageSize: this.pagesConfig.pageSize,
      };
      if (!this.chooseCommunityValue || !this.chooseVersionValue) {
        return;
      }

      this.reLoading = true;

      softWareCompent
        .getBinaryRepo({ data: params })
        .then(res => {
          if (res.code === 200) {
            this.reLoading = false;
            this.table.list = res.data.list || [];
            this.pagesConfig.total = res.data.total || 0;
          } else {
            this.reLoading = false;
            res.message &&
              this.$message({
                type: 'error',
                message: res.message,
              });
          }
        })
        .catch(() => {
          this.reLoading = false;
          this.table.list = [];
          this.pagesConfig.total = 0;
        });
    },
    getBinaryCount() {
      softWareCompent
        .getBinaryCount({
          params: {
            community: this.chooseCommunityValue,
            valueLabel: this.chooseVersionValue,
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
    cellClick(prop, row) {
      this.showDetail = true;
      this.detailData = row;
    },
    returnBinaryList() {
      this.showDetail = false;
    },
    exportNoticeExcel() {
      this.exportLoading = true;
      softWareCompent
        .exportBinaryNoticeData({
          params: {
            community: this.chooseCommunityValue,
            version: this.chooseVersionValue,
          },
        })
        .then(res => {
          if (res.code === 200) {
            this.exportActiveParams.status = true;
            this.exportLoading = false;
          } else {
            this.$message.error(res.message);
          }
        })
        .finally(() => {
          this.exportLoading = false;
        });
    },
  },
};
</script>

<style lang="less" scoped>
.card {
  height: 100%;
  overflow: auto;
}

.tableList {
  height: 100%;
  overflow: auto;
  padding: 20px;
  background: #fff;
  display: flex;
  flex-direction: column;

  .sca-table {
    flex: 1;
    overflow: auto;
  }
}

.title {
  margin: -10px 0 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 34px;

  .titleTxt {
    flex: 1;
    font-size: 18px;
    font-weight: 700;
    display: flex;
    align-items: end;

    .link-text {
      font-size: 14px;
      font-family: PingFang SC;
      font-weight: 500;
      color: #bbbfc8;
      padding-left: 30px;
    }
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

.isClick {
  cursor: pointer;
  color: #4971ff;
}

.scan-result {
  display: flex;
  align-items: center;

  .icon-img {
    width: 15px;
    height: 15px;
    margin-right: 5px;
  }
}

.scan-result-success {
  color: #41cf79;
}

.scan-result-fail {
  color: #f06077;
}

.scan-result.isClick {
  color: #e94e4c;
}
</style>

<style lang="less">
.binary-list {
  .el-table__body-wrapper {
    .el-table__cell {
      border-right: none;
    }
  }

  .el-table__header {
    .cell {
      align-items: center;
    }
  }
}
</style>
