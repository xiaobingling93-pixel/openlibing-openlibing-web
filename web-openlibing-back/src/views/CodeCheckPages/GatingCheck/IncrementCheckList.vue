<template>
  <div class="container-inc-check-list">
    <MajunTable
      tableHeight="calc(100vh - 340px)"
      :tableData="codecheckList"
      :rowKey="getRowKey"
      :lazy="true"
      :load="load"
      ref="table"
      v-if="tableCol.length"
    >
      <template #default>
        <el-table-column
          v-for="item in tableCol"
          :key="item.id"
          :sortable="item.isSort"
          :sort-method="(a, b) => handleHeaderSort(a, b, item.prop)"
          :min-width="item.width"
          :prop="item.prop"
          :fixed="item.isfixed"
          :show-overflow-tooltip="true"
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
            <span v-else :style="{ paddingLeft: item.props === 'mrId' && '18px' }">
              {{ $t(item.label) }}</span
            >
          </template>
          <template #default="{ row, treeNode }">
            <template v-if="item.list && item.list.length">
              <el-table-column
                v-for="child in item.list"
                :key="child.id"
                :min-width="child.width"
                :prop="child.prop"
                :label="$t(child.label)"
                :sortable="child.isSort"
                :sort-method="(a, b) => handleHeaderSort(a, b, child.prop)"
                :show-overflow-tooltip="true"
              >
                <template #default="rowData">
                  <span :class="{ [child.prop]: true }">
                    {{ rowData.row[child.prop] || '0' }}
                  </span>
                </template>
              </el-table-column>
            </template>
            <div
              v-if="item.prop === 'mrId'"
              class="pr-line ellipsis"
              :style="{
                color: '#1387ff',
                cursor: 'pointer',
                paddingLeft: !treeNode && item.prop === 'mrId' && '18px',
              }"
            >
              <template v-if="treeNode && treeNode.level > 0">
                <div class="last-col-line" v-if="row.isLast"></div>
                <div class="col-line" v-else></div>
                <div class="row-line"></div>
              </template>
              <span class="ellipsis" @click="linkPr(row[item.linkUrl])">
                {{ row[item.prop] || '--' }}
              </span>
            </div>
            <span class="ellipsis link" v-else-if="item.isLink" @click="linkPr(row[item.linkUrl])">
              {{ row[item.prop] || '--' }}
            </span>
            <div v-else-if="item.prop === 'projectName'">
              <!--{{ renameProjectName(row["projectName"]) }}-->
              {{ row['projectName'] }}
            </div>
            <div v-else-if="item.prop === 'dateTime'">
              {{ formatsTime(row['dateTime']) }}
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
                src="../../../assets/images/staticCheck/pass.png"
                alt="passed"
                v-if="row.codeCheckStatus === 'Success' && row.result === 'pass'"
              />
              <img
                src="../../../assets/images/staticCheck/fail.png"
                alt="not passed"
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
            <div
              v-else-if="
                item.prop === 'issueCount' ||
                item.prop === 'solveCount' ||
                item.prop === 'ignoreCount'
              "
              :class="{ [item.prop]: true }"
            >
              {{ handleData(row[item.prop]) }}
            </div>
            <!-- <div v-else-if="item.prop === 'solveCount'" :class="item.prop">
              {{ handleData(row[item.prop]) }}
            </div>
            <div v-else-if="item.prop === 'ignoreCount'" :class="item.prop">
              {{ handleData(row[item.prop]) }}
            </div> -->

            <div v-else-if="item.isStatus" :class="item.prop">
              {{ changeStatusI18n(row.codeCheckStatus) || '--' }}
            </div>
            <div v-else-if="item.prop === 'FailureLog'">
              <span
                v-if="row.codeCheckStatus === 'Failed'"
                class="link"
                @click="downloadFailureLog(row)"
              >
                {{ $t('staticCheck.scanning.downloadLink') }}
              </span>
              <span v-else> -- </span>
            </div>
            <div v-else :class="[item.prop, 'ellipsis']">
              {{ handleData(row[item.prop]) }}
            </div>
          </template>
        </el-table-column>
      </template>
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
// import { getIncCheckList, getIncChildCheckList } from '../../api/home'
// import { downloadLog } from '@/api/Inspection'
import { downloadLink, goToNotice } from '@/utils/until.js';
// import { GET_INC_CODE_CHECK_LIST } from '@/utils/ebus'
// import { mapGetters } from 'vuex'
import filterDropdown from '@/components/filterDropdown.vue';
// import { windowOpenNewTab } from '@/utils/until'
import MajunTable from '@/components/majun/MajunTable.vue';
import { useCodecheckStore } from '@/stores/codecheck.ts';
import { formInlineGating, getIncCheckList, getIncChildCheckList, downloadLog } from '../shared.ts';

export default {
  name: 'incrementCheckList',
  props: ['tableCol'],
  setup() {
    return {
      ckStore: useCodecheckStore(),
      formInlineShared: formInlineGating,
    };
  },
  data() {
    return {
      expands: [],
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
  computed: {
    // ...mapGetters(['getUser', 'getLanguage'])
  },
  components: { filterDropdown, MajunTable },
  methods: {
    getRowKey(row) {
      return row.id;
    },
    async load(tree, treeNode, resolve) {
      const { mrUrl, projectName, gitBranch, repoNameEn } = tree;
      const data = {
        mrUrl,
        projectName,
        branchName: gitBranch,
        repoName: repoNameEn,
      };
      let { result } = await getIncChildCheckList(data);
      if (Array.isArray(result) && result.length) {
        result = result.filter(item => item.uuid !== tree.uuid);
        result = result.map((item, index) => {
          return {
            ...item,
            gitBranch: item.git_branch,
            issueCount: item.issue_count,
            cyclomaticComplexityPerFile: item['cyclomatic_complexity_per_file'],
            duplicationRatio: item.duplication_ratio,
            codeLine: item.code_line,
            fileLuplication_ratio: item['file_duplication_ratio'],
            // 疑似上面一行原代码typo，额外加了下面这行
            fileDuplicationRatio: item['file_duplication_ratio'],
            isLast: index === result.length - 1,
          };
        });
      }
      resolve(result);
    },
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
      this.getIncCheckList();
    },
    linkPr(url) {
      let linkUrl = url;
      if (url.endsWith('.git')) {
        linkUrl = url.slice(0, -4);
      }
      goToNotice(linkUrl);
    },
    formatsTime(time) {
      if (time >= 60) {
        return `${parseInt(time / 60)}min${time % 60 > 0 ? ` ${parseInt(time % 60)}s` : ''}`;
      } else if (time < 60 && time > 0) return `${parseInt(time)}s`;
      return '--';
    },
    changeStatusI18n(status) {
      let statusI18n;
      if (status === 'Success') {
        statusI18n = this.$t('home.success');
      } else if (status === 'Failed') {
        statusI18n = this.$t('home.failed');
      } else if (status === 'Manual Stop') {
        statusI18n = this.$t('home.manualStop');
      } else if (status === 'Runtime Error') {
        statusI18n = this.$t('home.runtimeError');
      } else {
        statusI18n = '';
      }
      return statusI18n;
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
      logInfo.tableName = 'incrementCheck_log';
      logInfo.operationModule = '代码门禁';
      logInfo.operation = '查看代码检查详情';
      logInfo.projectName = row.projectName;
      logInfo.repoName = row.repoNameEn;
      logInfo.branchName = row.git_branch;
      logInfo.remark = `查看${row.executeDate}执行的代码检查`;

      // 原仓代码这个函数是个空函数。。。遂先注释了
      // this.addLogGlobal(logInfo)

      this.$router.push({ // StaticDetail.vue
        path: `/apps/entryCheckDash/${row.taskId || row.task_id}/${row.uuid}`,
        params: {
          id: row.taskId || row.task_id,
          uuid: row.uuid,
        },
      });
    },
    close() {
      this.visible = false;
    },
    i18n(state) {
      if (['success', 'running', 'failed', 'warning'].includes(state)) {
        return this.$t(`home.${state}`);
      }
      return '--';
    },
    handleSizeChange(val) {
      this.pageNum = 1;
      this.pageSize = val;
      this.getIncCheckList();
    },
    handleCurrentChange(val) {
      this.pageNum = val;
      this.getIncCheckList();
    },
    getIncCheckList() {
      // this.$nextTick().then(() =>
      //   this.$set(
      //     this.$refs['table'].$refs['majunTable'].store.states,
      //     'treeData',
      //     {}
      //   ))
      const startTime =
        this.formInline.time && this.formInline.time[0]
          ? dayjs(this.formInline.time[0]).format('YYYY-MM-DD HH:mm:ss')
          : '';
      const endTime =
        this.formInline.time && this.formInline.time[1]
          ? dayjs(this.formInline.time[1]).format('YYYY-MM-DD HH:mm:ss')
          : '';
      getIncCheckList({
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        startTime,
        endTime,
        projectId: this.formInline.projectId || '',
        projectName: this.formInline.projectName || '',
        sourceBranch: this.formInline.branch || '',
        sigName: '', // this.formInline.sigName || '',
        repoName: this.formInline.repoName || '',
        mrId: this.formInline.mrId,
        result: this.filterResult,
      })
        .then(res => {
          if (res && res.data) {
            // result -> data
            const { list, total } = res.data;
            this.codecheckList = (list || []).map(item => {
              return {
                ...item,
                hasChildren: item.total > 1,
                // mrUrl: item.id
              };
            });
            this.total = total || 0;
          }
        })
        .catch(() => {
          this.$message.closeAll();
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
    handleHeaderSort(a, b, colum) {
      let firstNumber = a[colum];
      let secondNumber = b[colum];
      return firstNumber > secondNumber || -1;
    },
    downloadFailureLog(row) {
      const { taskId, projectId, projectName, gitBranch, repoNameEn, executeTime } = row;
      const executeTimeFormat = (executeTime && dayjs(executeTime).format('YYYYMMDDHHmmss')) || '';
      const tableName = `${projectName}_${repoNameEn || ''}_${gitBranch || ''}${
        executeTimeFormat && '_'
      }${executeTimeFormat}`;
      downloadLog(projectId, taskId, tableName)
        .then(res => {
          let blob = new Blob([res]);
          let url = URL.createObjectURL(blob);
          url && downloadLink(url, `${tableName}.log`);
          URL.revokeObjectURL(url);
        })
        .catch(err => {
          throw new Error(err.message);
        });
    },
    triggerFormInlineChange() {
      if (this.isFormInlineChanged()) {
        this.pageNum = 1;
        this.formInline = {
          ...this.formInlineShared,
          time: [...(this.formInlineShared.time || [])],
        };
        this.getIncCheckList();
      }
    },
  },
  // mounted () {
  //   this.$ebus.$on(GET_INC_CODE_CHECK_LIST, formInline => {
  //     if (this.isChanged(formInline)) {
  //       this.pageNum = 1
  //       this.formInline = { ...formInline }
  //       this.getIncCheckList()
  //     }
  //   })
  // },
  // beforeDestroy () {
  //   this.$ebus.$off(GET_INC_CODE_CHECK_LIST)
  // }
};
</script>
<style lang="less" scoped>
.container-inc-check-list {
  width: 100%;
  height: 100%;
  position: relative;
  .link {
    cursor: pointer;
    color: #4971ff;
  }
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
  .pr-line {
    width: 100%;
    display: flex;
    align-items: center;
    .col-line {
      height: 46px;
      border-right: 1px dashed #d9d9d9;
    }
    .last-col-line {
      height: 23px;
      margin-bottom: 23px;
      border-right: 1px dashed #d9d9d9;
    }
    .row-line {
      // height: 1px;
      flex-shrink: 0;
      width: 10px;
      margin-right: 4px;
      border-bottom: 1px dashed #d9d9d9;
    }
  }
}
</style>

<style lang="less">
.container-inc-check-list {
  .el-table {
    // border: 1px solid #ccc;
    .el-table__empty-block {
      width: 100% !important;
    }
    .cell {
      display: flex;
      align-items: center;
    }
    .el-table__indent {
      padding-left: 8px !important;
    }
  }
  thead {
    tr {
      border: 1px solid #e2e3e8;
    }
  }
  .el-table__placeholder {
    width: 0;
  }
}
</style>
