<template>
  <div class="tabContent">
    <div class="tableTop">
      <div class="queryList">
        <el-form label-width="auto" :model="queryList">
          <el-form-item
            :label="$t('CVETable.stockReason')"
            class="formQueryItem"
          >
            <el-input
              v-model="stockReason"
              @change="search"
              :placeholder="$t('cve.enterReason')"
            ></el-input>
          </el-form-item>
          <el-form-item
            :label="$t('CVETable.stockCreateTime')"
            class="formQueryItem"
          >
            <el-date-picker
              style="width: 300px"
              v-model="lnventoryCreateTime"
              type="daterange"
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
              :range-separator="$t('cve.to')"
              :start-placeholder="$t('daily.start')"
              :end-placeholder="$t('daily.end')"
              @change="search"
            >
            </el-date-picker>
          </el-form-item>
        </el-form>
      </div>
      <div class="setting-btns">
        <el-button
          v-if="canHandle('stock_vulnerability:revoke')"
          text
          :disabled="!stockSelection.length"
          class="has-icon"
          @click="openDialog"
        >
          <span class="iconfont icon-chexiao"></span>
          {{ $t('CVETable.revoke') }}
        </el-button>
        <el-button
          v-if="canHandle('stock_vulnerability:download')"
          text
          class="has-icon"
          @click="downloadExcel"
        >
          <span class="iconfont icon-daochu"></span>
          {{ $t('common.exportRuleSet') }}
        </el-button>
      </div>
    </div>
    <my-table
      ref="table"
      height="calc(100vh - 445px)"
      v-loading="tableLoading"
      :dataList="stockList"
      :columns="stockColumns"
      :pagination="pagination"
      :options="{
        community: formInline.community,
        queryType: 'stock',
      }"
      border
      @sizeChange="handleSizeChange"
      @pageChange="handleCurrentChange"
      @filter="stockFilter"
      @selectionChange="handleSelectionChange"
      @getOptions="getOptions"
    />
    <my-dialog
      v-model:showDialog="showDialog"
      :showConfirm="false"
      :showCancel="false"
      :title="$t('CVETable.revoke')"
      width="70%"
      @cancelClick="showDialog = false"
      @close="showDialog = false"
    >
      <el-form
        :model="revokeInfo"
        :rules="ruleList"
        ref="stockInfoForm"
        label-position="top"
        class="form-common"
      >
        <el-form-item :label="$t('cve.revokeReason')" prop="reason" class="row">
          <el-input
            v-model="revokeInfo.reason"
            placeholder=""
            type="textarea"
            :rows="5"
          ></el-input>
        </el-form-item>
      </el-form>
      <div class="dialog-btns">
        <el-button type="primary" class="txt-btn" @click="revokeStock">{{
          $t('CVETable.save')
        }}</el-button>
        <el-button type="info" class="txt-btn" @click="showDialog = false">{{
          $t('platformRelease.cancel')
        }}</el-button>
      </div>
    </my-dialog>
  </div>
</template>
<script>
import myTable from '@/components/myTable.vue';
import myDialog from '@/components/myDialog.vue';
import { exportExcelData } from './exportMethods';
import {
  STOCK_COLUMNS,
  formatQueryTime,
  formatSeriesTime,
  baseCveUrl,
} from './columns';
import { vulnerabilityView } from './constant.ts';
import { apiClientInstant } from '@/api/api.ts';

function paginationSetting() {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'sizes, total, prev, pager, next',
    total: 0,
  };
}
export default {
  props: ['formInline', 'active', 'cveActive'],
  components: {
    myTable,
    myDialog,
  },
  data() {
    return {
      pagination: paginationSetting(),
      stockList: [],
      stockColumns: STOCK_COLUMNS,
      changeScreen: true,
      queryList: {
        cveLevel: [],
        IssueState: [],
        affectedSoftware: [],
        cveNum: [],
        issueId: [],
        issueLabels: [],
        sig: [],
        person: [],
        userLogin: [],
        PersonLabel: [],
        IssueCustomizeState: [],
        lnventoryOperator: [],
      },
      lnventoryCreateTime: [],
      stockReason: '',
      stockSelection: [],
      revokeInfo: {
        reason: '',
      },
      showDialog: false,
      ruleList: {
        reason: [{ required: true, message: '必填', trigger: 'blur' }],
      },
      tableLoading: false,
    };
  },
  mounted() {},
  methods: {
    setOptions(data) {
      this.$refs.table.setOptions(data);
    },
    getOptions(info) {
      const data = {
        organization: this.formInline.community,
        queryField: info.queryField,
        pageSize: info.pageSize,
        pageNum: info.pageNum,
        screeningData: info.searchInfo,
      };
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-repair/get-cve-screeningData`,
          { data },
          { disabledLoading: true },
        )
        .then(({ result, code }) => {
          if (code === 200) {
            result.type = info.queryField;
            this.setOptions(result);
          } else {
            this.$message.error(res.message);
          }
        });
    },
    getStockData() {
      this.tableLoading = true;
      const url = '/cve-repair/query-lnventory-data';
      const params = {
        seriesTime: formatSeriesTime(this.formInline.year),
        branchesName: this.formInline.version,
        repositoryType: this.formInline.repository,
        personLabel: this.formInline.maintenance,
        pageNum: this.pagination.currentPage,
        pageSize: this.pagination.pageSize,
        organization: this.formInline.community,
        sort: 'lnventoryCreateTimeDesc',
        ...this.queryList,
        lnventoryReason: this.stockReason ? this.stockReason : '',
        lnventoryCreateTime: formatQueryTime(this.lnventoryCreateTime),
        lnventoryStatus: '1',
      };
      apiClientInstant
        .post(
          `${vulnerabilityView}${url}`,
          { data: params },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            this.stockList = res.result.list.map((item) => {
              item.cveNumUrl = `${baseCveUrl}${item.cveNum}`;
              return { ...item };
            });
            this.pagination.total = res.result.size;
          } else {
            this.$message.error(res.message);
            this.stockList = [];
            this.pagination.total = 0;
          }
          this.tableLoading = false;
        })
        .catch(() => {
          this.stockList = [];
          this.tableLoading = false;
          this.pagination.total = 0;
        });
    },
    formatOption(data) {
      let res = [];
      if (data && data.length) {
        res = data.map((d) => {
          return { label: d, value: d };
        });
      }
      return res;
    },
    search() {
      this.pagination.currentPage = 1;
      this.getStockData();
    },
    handleSizeChange(val) {
      this.pagination.currentPage = 1;
      this.pagination.pageSize = val;
      this.getStockData();
    },
    handleCurrentChange(val) {
      this.pagination.currentPage = val;
      this.getStockData();
    },
    stockFilter({ name, data }) {
      this.queryList[name] = data.map((item) => item.value);
      this.pagination.currentPage = 1;
      this.getStockData();
    },
    initData() {
      if (
        this.active !== 'allView' ||
        this.cveActive !== 'stockVulnerability'
      ) {
        return;
      }
      if (!this.formInline.community) {
        this.stockList = [];
        return;
      }
      this.queryList = {};
      this.search();
      this.changeScreen = false;
    },
    downloadExcel() {
      const header = {};
      if (this.stockList.length) {
        const options = {
          seriesTime: formatSeriesTime(this.formInline.year),
          organization: this.formInline.community,
          branchesName: this.formInline.version,
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          sort: 'lnventoryCreateTimeDesc',
          ...this.queryList,
          lnventoryReason: this.stockReason ? this.stockReason : '',
          lnventoryCreateTime: formatQueryTime(this.lnventoryCreateTime),
          lnventoryStatus: '1',
        };
        exportExcelData(
          'cveRepair/export-lnventory-data',
          options,
          '存量漏洞报表',
        );
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty'),
        });
      }
    },
    handleSelectionChange(val) {
      this.stockSelection = val;
    },
    openDialog() {
      if (!this.stockSelection || !this.stockSelection.length) {
        this.$message.warning('请选择！');
        return;
      }
      if (this.$refs['stockInfoForm']) {
        this.$refs['stockInfoForm'].resetFields();
      }
      this.revokeInfo.reason = '';
      this.showDialog = true;
    },
    revokeStock() {
      this.$refs['stockInfoForm'].validate((valid) => {
        if (valid) {
          const url = `/cve-repair/undo-lnventory/${this.formInline.community}`;
          const data = {
            cveIds: this.stockSelection.map((item) => item.id),
            undoReason: this.revokeInfo.reason,
          };
          apiClientInstant
            .post(
              `${vulnerabilityView}${url}`,
              { data },
              { disabledLoading: true },
            )
            .then((res) => {
              if (res.code === 200) {
                this.$message.success('已撤销！');
                this.search();
                this.showDialog = false;
                this.$emit('refresh');
              } else {
                this.$message.error(res.message);
              }
            })
            .catch((error) => {
              this.$message.error(error.message);
            });
        }
      });
    },
  },
  computed: {},
  watch: {
    formInline: {
      deep: true,
      handler: function () {
        this.initData();
      },
    },
    cveActive: function (newVal) {
      this.initData();
    },
    active: function (newVal) {
      this.initData();
    },
    '$i18n.locale': function () {
      this.initData();
    },
  },
};
</script>
<style lang="less" scoped>
.el-icon-question {
  color: #a7a8bc;
  font-size: 16px;
}
</style>
