<template>
  <div class="container-OperationLog">
    <el-tabs class="el-tab" v-model="activeName">
      <el-tab-pane label="操作日志" name="operationLog"> </el-tab-pane>
    </el-tabs>
    <div class="container-log">
      <div class="header">
        <el-form
          class="container-header center"
          label-width="80px"
          :model="formInline"
          inline
        >
          <el-form-item label="操作模块">
            <el-select
              filterable
              @change="handleModuleChanged"
              style="width: 200px"
              v-model="formInline.model"
              placeholder="请选择操作模块"
              clearable
            >
              <el-option
                v-for="item in modleList"
                :key="item"
                :label="item"
                :value="item"
              >
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="操作类型">
            <el-select
              filterable
              @change="handleOperationChanged"
              style="width: 200px"
              v-model="formInline.operation"
              placeholder="请选择操作类型"
              clearable
            >
              <el-option
                v-for="(item, index) in actionList"
                :key="item"
                :label="item"
                :value="item"
              >
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="日期" v-if="!isTimeExit">
            <el-date-picker
              style="width: 380px"
              v-model="formInline.time"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              @change="handleTimeChange"
            >
            </el-date-picker>
          </el-form-item>
        </el-form>
      </div>
      <div class="cl-table">
        <el-table
          :data="logList"
          border
          ref="logsRef"
          max-height="calc(100vh - 350px)"
        >
          <template #empty>
            <Empty />
          </template>
          <el-table-column label="日期" width="200px">
            <template #default="scope">
              <div>
                {{ formateDate(scope.row.operationDate) }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作模块">
            <template #default="scope">
              <div>
                {{ scope.row.operationModule }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作类型">
            <template #default="scope">
              <div>
                {{ scope.row.operation }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="备注" min-width="180px">
            <template #default="scope">
              <div>
                {{ scope.row.remark ? scope.row.remark : '--' }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="触发人员">
            <template #default="scope">
              <div>
                {{ scope.row.userName ? scope.row.userName : '--' }}
              </div>
            </template>
          </el-table-column>
          <el-table-column
            label="触发人员ID"
            min-width="100px"
            show-overflow-tooltip
          >
            <template #default="scope">
              <div>
                {{ scope.row.userId || '--' }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="状态码">
            <template #default="scope">
              <el-tooltip
                v-if="scope.row.logMessage"
                effect="dark"
                :content="scope.row.logMessage"
                placement="top"
              >
                <div>
                  {{ scope.row.logCode ? scope.row.logCode : '--' }}
                </div>
              </el-tooltip>
              <div v-else>
                {{ scope.row.logCode ? scope.row.logCode : '--' }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="数据详情">
            <template #default="scope">
              <el-button
                v-if="scope.row.isDetail === 'true'"
                class="show-detail"
                type="text"
                @click="showDetail(scope.row)"
              >
                展示详情
              </el-button>
              <div v-else="scope.row.isDetail">--</div>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div v-if="logList?.length">
        <el-pagination
          class="designed-pagination"
          style="padding-left: 20px"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pageNum"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pageSize"
          :total="total"
          background
          layout="total, sizes, prev, pager, next , jumper"
        >
        </el-pagination>
      </div>
    </div>
  </div>
  <el-dialog
    v-model="dialogVisible"
    title="数据详情对比"
    width="900"
    class="my-dialog"
  >
    <div class="top-content">
      <div class="item">
        <div class="item-label">操作模块：</div>
        <div class="item-value">{{ logDetails.operationModule }}</div>
      </div>
      <div class="item">
        <div class="item-label">触发人员：</div>
        <div class="item-value">{{ logDetails.userName }}</div>
      </div>
    </div>
    <div class="main-content">
      <div class="row title">
        <div>操作前数据</div>
        <div>操作后数据</div>
      </div>
      <div class="row content">
        <pre class="pre">{{ logDetails.oldData }}</pre>
        <pre>{{ logDetails.newData }}</pre>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import Empty from '@/components/Empty.vue';
import {
  getLoggingFindLogging,
  getOperationModule,
  getOperationAll,
  getAllLogAxios,
} from '@/api/api.ts';
import dayjs from 'dayjs';

export default {
  components: {
    Empty,
  },
  props: {
    timeData: {
      type: Object,
      default: () => {
        return {};
      },
    },
  },
  data() {
    return {
      pageNum: 1,
      pageSize: 10,
      total: 0,
      formInline: {
        model: '',
        operation: '',
        time: '',
      },
      modleList: [],
      actionList: [],
      logList: [],
      activeName: 'operationLog',
      flag: '',
      moduleMap: {
        角色: 'TableShard',
      },
      dialogVisible: false,
      logDetails: {},
    };
  },
  computed: {
    isTimeExit() {
      if (Object.keys(this.timeData).length) {
        return true;
      } else {
        return false;
      }
    },
  },
  methods: {
    formateDate(date) {
      return dayjs(date).format('YYYY-MM-DD HH:mm:ss');
    },
    // 获取操作模块
    async getOperationModule() {
      const { data } = await getOperationModule(
        {},
        { restfulParams: { logType: this.flag } },
      );
      this.modleList = data || [];
    },
    // 获取操作类型
    async handleModuleChanged() {
      this.actionList = [];
      this.formInline.operation = '';
      this.pageNum = 1;
      this.total = 0;
      this.logList = [];
      const operationModule = this.formInline.model;

      if (this.formInline.model) {
        const { data } = await getOperationAll(
          { data: { operationModule } },
          { restfulParams: { logType: this.flag } },
        );
        this.actionList = data;
      }

      this.getLogJudge();
    },
    getLogJudge() {
      if (this.formInline.model) {
        this.getLog();
      } else {
        this.getAllLog();
      }
    },
    getLog() {
      let operationStartDate = '';
      let operationEndDate = '';
      if (this.isTimeExit) {
        operationStartDate = this.timeData.startTime;
        operationEndDate = this.timeData.endTime;
      } else {
        operationStartDate = this.formInline.time
          ? this.formInline.time[0]
          : '';
        operationEndDate = this.formInline.time ? this.formInline.time[1] : '';
      }

      const operationModule = this.formInline.model;
      const operation = this.formInline.operation;
      const pageNum = this.pageNum;
      const pageSize = this.pageSize;
      const loggingModel = {
        operationStartDate,
        operationEndDate,
        operationModule,
        operation,
        pageNum,
        pageSize,
        designModule: 'TableShard',
      };

      getLoggingFindLogging(
        { data: loggingModel },
        {
          restfulParams: {
            logType: this.flag,
          },
        },
      ).then((res) => {
        const { data } = res;
        this.total = data ? data.total : 0;
        this.logList = data ? data.rows : [];
      });
    },
    getAllLog() {
      let operationStartDate = '';
      let operationEndDate = '';
      if (this.isTimeExit) {
        operationStartDate = this.timeData.startTime;
        operationEndDate = this.timeData.endTime;
      } else {
        operationStartDate = this.formInline.time
          ? this.formInline.time[0]
          : '';
        operationEndDate = this.formInline.time ? this.formInline.time[1] : '';
      }

      const operationModule = '';
      const operation = '';
      const pageNum = this.pageNum;
      const pageSize = this.pageSize;
      const loggingModel = {
        operationStartDate,
        operationEndDate,
        operationModule,
        operation,
        pageNum,
        pageSize,
        designModule: 'TableShard',
      };
      getAllLogAxios(
        { data: loggingModel },
        {
          restfulParams: {
            logType: this.flag,
          },
        },
      ).then((res) => {
        const { data } = res;
        this.total = data ? data.total : 0;
        this.logList = data ? data.rows : [];
      });
    },
    handleSizeChange(val) {
      this.pageNum = 1;
      this.pageSize = val;
      this.getLogJudge();
    },
    handleCurrentChange(val) {
      this.pageNum = val;
      this.getLogJudge();
    },
    handleOperationChanged() {
      this.pageNum = 1;
      this.getLogJudge();
    },
    handleTimeChange() {
      this.pageNum = 1;
      this.getLogJudge();
    },
    showDetail(row) {
      this.dialogVisible = true;
      this.logDetails = {
        ...row,
        oldData: row?.oldData ? JSON.parse(row.oldData) : null,
        newData: row?.newData ? JSON.parse(row.newData) : null,
      };
    },
  },
  async mounted() {
    this.flag = this.$route.path.includes('businessLog') ? '2' : '1';
    this.getLogJudge();
    await this.getOperationModule();
  },
};
</script>

<style lang="less" scoped>
@import '../../../assets/css/shared/designed/designed_pagination.less';

.container-OperationLog {
  height: 100%;
}
.container-log {
  background-color: #ffffff;
  border-radius: 4px;
  padding: 16px 0;
  height: calc(100% - 80px);
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    padding: 0 20px 16px 20px;
    border-bottom: 1px solid #cfd5e3;
  }
}
.top-content {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  .item {
    display: flex;
    margin-right: 80px;
    .item-label {
      color: #666;
    }
    .item-value {
      color: #000;
    }
  }
}
.main-content {
  .row {
    display: flex;
    &.title {
      height: 48px;
      line-height: 48px;
      div {
        width: 50%;
        text-align: center;
        color: #fff;
        background-color: #b6bcd3;
        border-right: 1px solid #e2e3e8;
      }
    }
    &.content {
      border: 1px solid #cfd5e3;
      border-radius: 0 0 4px 4px;
      pre {
        width: 50%;
        color: #000;
        padding: 10px;
        line-height: 26px;
        white-space: pre-wrap;
        overflow-wrap: break-word;
        &.pre {
          border-right: 1px solid #cfd5e3;
        }
      }
    }
  }
}
</style>
<style lang="less">
.ops-view {
  .container-OperationLog {
    .el-tab {
      padding: 20px 20px 0;
    }
    .header {
      margin-bottom: 0;
      border-bottom: none;
    }
    .cl-table {
      margin: 0 20px;
    }
  }
}
</style>
