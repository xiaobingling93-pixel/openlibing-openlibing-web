<template>
  <div class="tabContent">
    <div class="tableTop">
      <div class="title">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('common.operationLog') }}
      </div>
      <div class="queryList">
        <el-form label-width="auto" :model="queryList">
          <el-form-item :label="$t('daily.date')">
            <el-date-picker
              v-model="dateRange"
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
          <el-form-item
            :label="$t('staticCheck.scanning.remark')"
            class="formQueryItem"
          >
            <el-input
              v-model="queryList.remark"
              @change="search"
              :placeholder="$t('staticCheck.scanning.pleaseInputRemark')"
            ></el-input>
          </el-form-item>
        </el-form>
      </div>
    </div>
    <my-table
      ref="table"
      height="calc(100vh - 445px)"
      v-loading="tableLoading"
      :dataList="logList"
      :columns="opetationLogColumns"
      :pagination="Pagination"
      border
      :options="{
        community: formInline.community,
        queryType: 'cve_log',
      }"
      @sizeChange="handleSizeChange"
      @pageChange="handleCurrentChange"
      @handleLogDetail="handleLogDetail"
      @filter="logFilter"
      @getOptions="(info, qType) => getOptions($refs.table, info, qType)"
    />
    <my-dialog
      v-model:showDialog="showDialog"
      :showConfirm="false"
      :showCancel="false"
      :title="dialogTitle"
      width="70%"
      :closeOnClickModal="false"
      @cancelClick="showDialog = false"
      @close="showDialog = false"
    >
      <cveEmailConfigFormVue
        v-loading="dialogLoading"
        v-if="operateType === 'email'"
        :versionList="versionList"
        :repositories="repositories"
        :maintenances="maintenances"
        :emailInfo="emailInfo"
      />
      <my-table
        v-else
        v-loading="dialogLoading"
        :dataList="dialogDataList"
        :columns="dialogColumns"
        :showPagination="false"
        border
        height="calc(100vh - 445px)"
      />
    </my-dialog>
  </div>
</template>
<script>
import myTable from '@/components/myTable.vue';
import myDialog from '@/components/myDialog.vue';
import dayjs from 'dayjs';
import {
  OPETATION_LOG_COLUMNS,
  OPERATION_TYPE,
  ABNORMAL_COLUMNS,
  PERSON_COLUMNS,
  OVERDUE_ALARM_COLUMNS,
  CVE_SUBMIT_COLUMNS,
  STOCK_COLUMNS,
} from './columns';
import cveEmailConfigFormVue from './cveEmailConfigForm.vue';
import { getOptions } from './shared.ts';
import { apiClientInstant } from '@/api/api.ts';
import { vulGetLog, vulnerabilityView } from '@/views/cve/constant.ts';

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
  setup() {
    return {
      getOptions,
    };
  },
  props: {
    formInline: {
      type: Object,
      default: () => {
        return {};
      },
    },
    active: {
      type: String,
      default: '',
    },
    versionList: {
      type: Array,
      default: () => {
        return [];
      },
    },
    repositories: {
      type: Array,
      default: () => {
        return [];
      },
    },
    maintenances: {
      type: Array,
      default: () => {
        return [];
      },
    },
  },
  components: {
    myTable,
    myDialog,
    cveEmailConfigFormVue,
  },
  data() {
    return {
      Pagination: paginationSetting(),
      logList: [],
      opetationLogColumns: OPETATION_LOG_COLUMNS,
      actionList: [],
      changeScreen: true,
      queryList: {
        operationModules: [],
        operations: [],
        userNames: [],
        userIds: [],
        remark: '',
      },
      showDialog: false,
      dialogTitle: '',
      dialogDataList: [],
      dialogColumns: [],
      dialogType: 'abnormal',
      dateRange: [],
      abnormalColumns: [...ABNORMAL_COLUMNS],
      overdueAlarmColumns: [...OVERDUE_ALARM_COLUMNS],
      personColumns: JSON.parse(JSON.stringify(PERSON_COLUMNS)),
      submitIssueBillColumns: CVE_SUBMIT_COLUMNS,
      stockColumns: STOCK_COLUMNS,
      tableLoading: false,
      dialogLoading: false,
      emailInfo: {},
      operateType: '',
    };
  },
  mounted() {
    this.abnormalColumns.splice(0, 1);
    this.personColumns.splice(5, 1);
    this.overdueAlarmColumns.splice(0, 1);
    this.overdueAlarmColumns.splice(5, 1);
  },
  methods: {
    getLog() {
      this.tableLoading = true;
      const operationStartDate =
        this.dateRange && this.dateRange[0] ? this.dateRange[0] : '';
      const operationEndDate =
        this.dateRange && this.dateRange[1]
          ? this.addDate(this.dateRange[1])
          : '';
      const loggingModel = {
        projectName: this.formInline.community,
        operationStartDate,
        operationEndDate,
        pageNum: this.Pagination.currentPage,
        pageSize: this.Pagination.pageSize,
        ...this.queryList,
      };
      apiClientInstant
        .post(vulGetLog, { data: loggingModel }, {})
        .then((res) => {
          const { result, code, message } = res;
          if (code === 200) {
            this.Pagination.total = result ? result.count : 0;
            if (result && result.detail && result.detail.length) {
              this.logList = result.detail.map((item) => {
                item.operationDate = this.formatTime(item.operationDate);
                return { ...item };
              });
            } else {
              this.logList = [];
            }
          } else {
            this.logList = [];
            this.Pagination.total = 0;
            this.$message.error(message);
          }
          this.tableLoading = false;
        })
        .catch(() => {
          this.tableLoading = false;
          this.Pagination.total = 0;
          this.logList = [];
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
    addDate(date) {
      return dayjs(date).add(1, 'day').format('YYYY-MM-DD');
    },
    handleSizeChange(val) {
      this.Pagination.currentPage = 1;
      this.Pagination.pageSize = val;
      this.getLog();
    },
    handleOperationChanged() {
      this.Pagination.currentPage = 1;
      this.getLog();
    },
    handleCurrentChange(val) {
      this.Pagination.currentPage = val;
      this.getLog();
    },
    search() {
      this.Pagination.currentPage = 1;
      this.getLog();
    },
    logFilter({ name, data }) {
      this.queryList[name] = data.map((item) => item.value);
      this.Pagination.currentPage = 1;
      this.getLog();
    },
    initData() {
      if (!this.formInline.community) {
        this.logList = [];
        return;
      }
      this.queryList = {};
      this.search();
      this.changeScreen = false;
    },
    formatTime(time) {
      return dayjs(time).format('YYYY-MM-DD HH:mm:ss');
    },
    handleLogDetail(params) {
      this.emailInfo = {};
      this.dialogLoading = true;
      const type = params.row.operation;
      const flag =
        type === OPERATION_TYPE.perception ||
        type === OPERATION_TYPE.repair ||
        type === OPERATION_TYPE.abnormalRevoke ||
        type === OPERATION_TYPE.duplicateReport
          ? 'abnormal'
          : type === OPERATION_TYPE.repairStartTime ||
              type === OPERATION_TYPE.overdueRemark
            ? 'overdue'
            : type === OPERATION_TYPE.submitIssueBill
              ? 'submitIssueBill'
              : type.includes('存量漏洞')
                ? 'stockVul'
                : type.includes('超期邮件')
                  ? 'email'
                  : 'person';
      this.operateType = flag;
      this.dialogColumns = this.formatColumns(flag);
      const url = `/cve-repair/get-cveLog-operationData/${params.row._id}`;
      apiClientInstant
        .post(`${vulnerabilityView}${url}`, {}, { disabledLoading: true })
        .then((res) => {
          if (res.code === 200) {
            if (flag === 'email') {
              this.emailInfo = { ...res.result };
            } else {
              if (flag === 'person') {
                res.result &&
                  res.result.forEach((item) => {
                    item.personNotice = item.personNotices
                      ? item.personNotices.join(';')
                      : '';
                  });
              }
              this.dialogDataList = res.result;
            }
          } else {
            this.$message.error(res.message);
            this.dialogDataList = [];
          }
          this.dialogLoading = false;
        })
        .catch((error) => {
          this.dialogLoading = false;
          this.$message.error(error.message);
        });
      this.dialogTitle = type;
      this.showDialog = true;
    },
    download() {},
    formatColumns(flag) {
      let columns = [];
      if (flag === 'abnormal') {
        columns = this.abnormalColumns;
      } else if (flag === 'overdue') {
        columns = this.overdueAlarmColumns;
      } else if (flag === 'submitIssueBill') {
        columns = this.submitIssueBillColumns;
      } else if (flag === 'stockVul') {
        columns = this.stockColumns;
      } else {
        columns = this.personColumns;
      }
      columns.forEach((col) => delete col.filters);
      return columns;
    },
  },
  computed: {},
  watch: {
    formInline: {
      deep: true,
      handler: function () {
        if (this.active === 'operationLog') {
          this.initData();
        }
      },
    },
    active: function (newVal) {
      if (newVal === 'operationLog') {
        this.initData();
      }
    },
    '$i18n.locale': function () {
      this.initData();
    },
  },
};
</script>
<style lang="less" scoped></style>
