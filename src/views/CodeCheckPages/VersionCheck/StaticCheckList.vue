<template>
  <div class="container-check-list">
    <MajunTable v-if="tableCol.length" tableHeight="calc(100vh - 340px)" :tableData="codecheckList">
      <el-table-column
        v-for="item in tableCol"
        :key="item.id"
        :sortable="item.isSort"
        :min-width="item.width"
        :label="item.label"
        :prop="item.prop"
        :fixed="item.isfixed"
        :sort-method="(a, b) => sortNumericField(a, b, item.prop)"
      >
        <template #header>
          <filter-dropdown
            @change="filter"
            v-if="item.filters"
            :name="item.prop"
            :prop="item.prop"
            :type="item.filterType"
            :label="$t(item.label)"
            :options="item.filters"
            style="color: #000; cursor: pointer; font-size: 13px"
          />
          <span v-else>{{ $t(item.label) }}</span>
        </template>
        <template #default="{ row }">
          <template v-if="item.list && item.list.length">
            <el-table-column
              v-for="child in item.list"
              :key="child.id"
              :min-width="child.width"
              :prop="child.prop"
              :label="$t(child.label)"
              :sortable="child.isSort"
              :show-overflow-tooltip="true"
              :sort-method="(a, b) => sortNumericField(a, b, child.prop)"
            >
              <template #default="rowData">
                <span :class="{ [child.prop]: true }">
                  {{ handleData(rowData.row[child.prop]) || '0' }}
                </span>
              </template>
            </el-table-column>
          </template>
          <div
            style="color: #1387ff; cursor: pointer"
            v-if="item.isLink"
            @click="linkPr(row[item.linkUrl])"
          >
            {{ row[item.prop] || '--' }}
          </div>
          <div v-else-if="item.prop === 'projectName'">
            {{ row['projectName'] }}
          </div>
          <div v-else-if="item.isTime || item.isTimeStamp">
            {{ handleTime(item, row) || '--' }}
          </div>
          <div
            v-else-if="item.isResult"
            :class="[
              'result',
              row.codeCheckStatus !== 'Success'
                ? ''
                : row.result === 'pass'
                  ? 'pass'
                  : 'interception',
            ]"
            @click="row.codeCheckStatus === 'Success' && showDetailDialog(row)"
          >
            <img
              src="@/assets/images/staticCheck/pass.png"
              v-if="row.codeCheckStatus === 'Success' && row.result === 'pass'"
            />
            <img
              src="@/assets/images/staticCheck/fail.png"
              v-if="row.codeCheckStatus === 'Success' && row.result !== 'pass'"
            />
            <span>{{
              row.codeCheckStatus !== 'Success'
                ? '--'
                : row.result === 'pass'
                  ? $t('staticCheck.list.pass')
                  : $t('staticCheck.list.failed') || '--'
            }}</span>
          </div>
          <div v-else-if="item.prop === 'issue_count'" :class="item.prop">
            {{ handleData(row[item.prop]) }}
          </div>
          <div v-else-if="item.prop === 'solve_count'" :class="item.prop">
            {{ handleData(row[item.prop]) }}
          </div>
          <div v-else-if="item.prop === 'ignoreCount'" :class="item.prop">
            {{ handleData(row[item.prop]) }}
          </div>
          <div v-else-if="item.isStatus">
            {{ changeStatusI18n(row.codeCheckStatus) }}
          </div>
          <div v-else>{{ handleData(row[item.prop]) }}</div>
        </template>
      </el-table-column>
    </MajunTable>
    <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="pageNum"
      :page-sizes="[10, 20, 50, 100]"
      :page-size="pageSize"
      :total="total"
      background
      layout="total ,sizes, prev, pager, next , jumper"
      class="pagination center"
    ></el-pagination>
  </div>
</template>
<script>
import dayjs from 'dayjs';
import filterDropdown from '@/components/filterDropdown.vue';
import MajunTable from '@/components/majun/MajunTable.vue';
// import { getCheckList, getSubTask } from '../../api/home';
import { formInlineVersion } from '../shared.ts';
import { useVersionCheckStore } from '@/stores/codecheck.ts';
import { goToNotice } from '@/utils/until.js';
import { apiClientInstant } from '@/api/api.ts';
import { CK_VER_TASK_RESULT_SUMMARY } from '@/api/url.ts';
// import { download, FAILED, RUNNING, SUCCESS, WARNING } from '../../utils/common'
// import { GET_CODE_CHECK_LIST } from '@/utils/ebus'
// import { mapGetters } from 'vuex'

export default {
  name: 'StaticCheckList',
  setup() {
    return {
      ckStore: useVersionCheckStore(),
      formInlineShared: formInlineVersion,
    };
  },
  data() {
    return {
      timer: null,
      visible: false,
      lock: false,
      result: '',
      title: '',
      dialogType: '',
      report: '',
      prefix: '',
      files: [],
      codecheckList: [],
      testList: [],
      activateList: [],
      formInline: {
        projectName: '', // 设备level
        projectId: '',
        branch: '', // 分支id
        // sigName: '',
        repoName: '',
        // auth: '', // 权限管理,
        triggerUser: '',
        startTime: '',
        endTime: '',
        // buildTargets: null,
        time: [],
        mrId: '',
      },
      pageNum: 1,
      pageSize: 10,
      total: 0,
      filterResult: '',
    };
  },
  props: ['tableCol'],
  components: { filterDropdown, MajunTable },
  methods: {
    handleData(value) {
      if ([null, undefined, ''].includes(value)) {
        return '--';
      }
      if ([0, '0'].includes(value)) {
        return 0;
      }
      return value;
    },
    filter(filters) {
      this.filterResult = filters.data[0] ? filters.data[0].value : '';
      this.getCheckList();
    },
    // getColumn(col) {
    //   this.tableCol = col;
    // },
    handleTime(item, row) {
      if (item.isTime) {
        return row[item.prop] && row[item.prop].split('.')[0].replace(/[A-Z]/, ' ');
      }
      if (item.isTimeStamp) {
        return this.formatsTime(row[item.prop]);
      }
    },
    // getsubTasksList(row, treeNode, resolve) {
    //   getSubTask(row.projectName, row.repoNameEn).then(res => {
    //     let list = [];
    //     res.result && (list = res.result.filter(item => item.task_name !== 'masterTask'));
    //     resolve(list);
    //   });
    // },
    linkPr(url) {
      let link = url;
      if (url.endsWith('.git')) {
        link = link.slice(0, -4);
      }
      goToNotice(link);
    },
    formatsTime(time) {
      if (time >= 60) {
        return `${parseInt(time / 60)}min${time % 60 > 0 ? ` ${parseInt(time % 60)}s` : ''}`;
      } else if (time < 60 && time > 0) return `${parseInt(time)}s`;
      return '--';
    },
    changeStatusI18n(status) {
      if (status === 'Success') {
        return this.$t('home.success');
      } else if (status === 'Failed') {
        return this.$t('home.failed');
      } else if (status === 'Manual Stop') {
        this.$t('home.manualStop');
      } else if (status === 'Runtime Error') {
        return this.$t('home.runtimeError');
      }
      return '--';
    },
    async showDetailDialog(row) {
      const { executeTime, repoNameEn, gitBranch } = row;
      this.ckStore.setCodeCheckDetail({
        ...row,
        executeTime,
        repoNameEn,
        gitBranch,
      });
      let logInfo = {};
      logInfo.tableName = 'staticCheck_log';
      logInfo.operationModule = '每日代码检查';
      logInfo.operation = '查看代码检查详情';
      logInfo.projectName = row.projectName;
      logInfo.repoName = row.repoNameEn;
      logInfo.branchName = row.git_branch;
      logInfo.remark = `查看${
        row.executeTime && row.executeTime.split('.')[0].replace(/[A-Z]/, ' ')
      }执行的代码检查`;
      // 原仓代码这个函数是个空函数。。。遂先注释了
      // this.addLogGlobal(logInfo)
      console.log('pushpushpushpushpushpushpushpushpushpushpushpushpushpush', JSON.stringify(row), row.id, row.task_id)
      this.$router.push({
        path: `/apps/versionCheckDash/${row.id}/${row.task_id}`,
        params: {
          id: row.id,
          taskId: row.task_id,
        },
      });
    },
    // download(url) {
    //   url && download(url);
    // },
    close() {
      this.visible = false;
    },
    formatTime(time) {
      return time ? `${parseInt(time / 60)}min` : '--';
    },
    // isSuccess(row, isClassName) {
    //   const { currentStatus, buildSuccess } = row;
    //   if (buildSuccess === 'true') {
    //     return isClassName ? SUCCESS : this.i18n(SUCCESS);
    //   }
    //   if (buildSuccess === 'false') {
    //     return isClassName ? FAILED : this.i18n(FAILED);
    //   }
    //   if (currentStatus === RUNNING) {
    //     return isClassName ? RUNNING : this.i18n(RUNNING);
    //   }
    //   return isClassName ? currentStatus : this.i18n(currentStatus);
    // },
    i18n(state) {
      if (['success', 'running', 'failed', 'warning'].includes(state)) {
        return this.$t(`home.${state}`);
      }
      return '--';
    },
    handleSizeChange(val) {
      this.pageNum = 1;
      this.pageSize = val;
      this.getCheckList();
    },
    handleCurrentChange(val) {
      this.pageNum = val;
      this.getCheckList();
    },
    // formateVersion(version) {
    //   if (version === 'defaultvalue') {
    //     return '--';
    //   }
    //   return version || '--';
    // },
    // getSeverityForTest(testData, serverity) {
    //   if (serverity) {
    //     return testData.find(x => x && x.testSuccess === serverity) || {};
    //   }
    //   if (!testData.length) return '--';
    //   const isSuccess = testData.every(x => x && x.testSuccess === 'true');
    //   const isFailed = testData.some(x => x && x.testSuccess === 'false');
    //   const isWarning = testData.some(x => x && x.testSuccess === 'warning');
    //   if (isSuccess) {
    //     return SUCCESS;
    //   } else if (isFailed) {
    //     return FAILED;
    //   } else if (isWarning) {
    //     return WARNING;
    //   }
    //   return '--';
    // },
    getCheckList() {
      const startTime =
        this.formInline.time && this.formInline.time[0]
          ? dayjs(this.formInline.time[0]).format('YYYY-MM-DD HH:mm:ss')
          : '';
      const endTime =
        this.formInline.time && this.formInline.time[1]
          ? dayjs(this.formInline.time[1]).format('YYYY-MM-DD HH:mm:ss')
          : '';
      apiClientInstant
        .post(CK_VER_TASK_RESULT_SUMMARY, {
          data: {
            pageNum: this.pageNum,
            pageSize: this.pageSize,
            startTime,
            endTime,
            projectId: this.formInline.projectId || '',
            projectName: this.formInline.projectName || '',
            manifestBranch: this.formInline.branch || '',
            sigName: this.formInline.sigName || '',
            repoName: this.formInline.repoName || '',
            result: this.filterResult,
            isCompile: this.isCompile,
          },
        })
        .then(res => {
          if (res && res.data) {
            const { list, total } = res.data;
            this.codecheckList = list.map(item => {
              if (item.task_name === 'masterTask') {
                item.hasChildren = true;
              }
              return item;
            });
            this.total = total || 0;
          }
        })
        .catch(() => {
          this.$message.closeAll();
          this.$message({
            type: 'error',
            message: this.$t('common.hint.request'),
          });
        });
    },
    isFormInlineChanged() {
      const keys = Object.keys(this.formInlineShared || {});
      if (keys.length !== Object.keys(this.formInline).length) {
        return true;
      }
      for (let i = 0; i < keys.length; i++) {
        if (
          JSON.stringify(this.formInlineShared[keys[i]]) !==
          JSON.stringify(this.formInline[keys[i]])
        ) {
          return true;
        }
      }
      return false;
    },
    // handleHeaderSort(a, b, colum) {
    //   let propConfig = {
    //     codeLine: 'code_size',
    //     cyclomaticComplexityPerMethod: 'cyclomatic_complexity_per_file',
    //     duplicationRatio: 'code_duplication_ratio',
    //   };
    //   let firstNumber =
    //     (a.metric_info ? a.metric_info[propConfig[colum]] : a[propConfig[colum]]) || 0;
    //   let secondNumber =
    //     (b.metric_info ? b.metric_info[propConfig[colum]] : b[propConfig[colum]]) || 0;
    //   return Number(firstNumber) - Number(secondNumber);
    // },
    // 把字符串转换为数字进行比较
    sortNumericField(a, b, field) {
      const numA = a[field] !== undefined && a[field] !== null ? parseFloat(a[field]) : NaN;
      const numB = b[field] !== undefined && b[field] !== null ? parseFloat(b[field]) : NaN;
      if (isNaN(numA)) {
        return 1;
      }
      if (isNaN(numB)) {
        return -1;
      }
      return numA - numB;
    },
    triggerFormInlineChange() {
      if (this.isFormInlineChanged()) {
        this.pageNum = 1;
        this.formInline = {
          ...this.formInlineShared,
          time: [...(this.formInlineShared.time || [])],
        };
        this.getCheckList();
      }
    },
  },
  computed: {
    // ...mapGetters(['getLanguage', 'getUser']),
    isCompile() {
      // 不知道有啥用 先留着
      // return this.$route.path === '/compile/compileresult';
      return false;
    },
  },
};
</script>
<style lang="less" scoped>
.container-check-list {
  width: 100%;
  height: 100%;
  position: relative;
  .pipeline-name {
    padding: 0 10px;
  }
  .list {
    .ci-number {
      color: rgb(19, 135, 255);
      text-decoration: underline;
      &:hover {
        cursor: pointer;
      }
    }
  }
  .pagination {
    justify-content: flex-end;
    width: 100%;
    height: 35px;
    margin-top: 35px;
    bottom: 10px;
    background: #fff;
  }
  .failedStatus {
    cursor: unset;
    color: rgba(0, 0, 0, 0.5);
  }
  .issueCount {
    color: #f06077;
  }
  .solveCount {
    color: #41cf79;
  }

  .ignoreCount {
    color: #999999;
  }
  .result {
    cursor: pointer;
    display: flex;
    align-items: center;
    &.pass {
      color: #41cf79;
    }
    &.interception {
      color: #f06077;
    }
    img {
      height: 14px;
      margin-right: 9px;
    }
  }
}
</style>

<style lang="less">
.container-check-list {
  .el-table {
    // border: 1px solid #ccc;
    .el-table__empty-block {
      width: 100% !important;
    }
  }
  thead {
    tr {
      border: 1px solid #e2e3e8;
    }
  }
}
</style>
