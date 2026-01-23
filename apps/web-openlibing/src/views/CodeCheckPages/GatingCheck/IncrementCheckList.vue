<template>
  <div class="container-inc-check-list">
    <MajunTable
      :tableMaxHeight="computedHeight"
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
          :class-name="item.tdClass || ''"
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
              :new-filter-icon="true"
              style="color: #000; cursor: pointer; font-size: 13px"
            />
            <span
              v-else
              :style="{ paddingLeft: item.props === 'mrId' && '18px' }"
            >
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
                  <span
                    :class="{
                      [child.prop]: true,
                      'num-prop-link':
                        handleData(rowData.row[child.prop]) !== '--',
                    }"
                    @click.stop="toStaticSeverity(rowData.row, child.prop)"
                  >
                    {{ handleData(rowData.row[child.prop]) }}
                  </span>
                </template>
              </el-table-column>
            </template>
            <div
              v-if="item.prop === 'mrId'"
              class="pr-line ellipsis"
              :style="{
                color: '#4971ff',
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
            <span
              class="ellipsis link"
              v-else-if="item.isLink"
              @click="linkPr(row[item.linkUrl])"
            >
              {{ row[item.prop] || '--' }}
            </span>
            <span v-else-if="item.prop === 'projectName'">
              {{ row['projectName'] }}
            </span>
            <span v-else-if="item.prop === 'dateTime'">
              {{ formatsTime(row['dateTime']) }}
            </span>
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
              @click="
                row.codeCheckStatus === 'Success' && showDetailDialog(row)
              "
            >
              <img
                src="../../../assets/images/staticCheck/pass.png"
                alt="passed"
                v-if="
                  row.codeCheckStatus === 'Success' && row.result === 'pass'
                "
              />
              <img
                src="../../../assets/images/staticCheck/fail.png"
                alt="not passed"
                v-if="
                  row.codeCheckStatus === 'Success' && row.result !== 'pass'
                "
              />
              <span>{{
                row.codeCheckStatus !== 'Success'
                  ? '--'
                  : row.result === 'pass'
                    ? $t('staticCheck.list.pass')
                    : $t('staticCheck.list.failed') || '--'
              }}</span>
            </div>
            <span
              v-else-if="item.prop === 'solveCount'"
              :class="{
                [item.prop]: true,
                'num-prop-link': handleData(row[item.prop]) !== '--',
              }"
              @click.stop="toStaticSeverity(row, item.prop)"
            >
              {{ handleData(row[item.prop]) }}
            </span>
            <span v-else-if="item.isStatus" :class="item.prop">
              {{ changeStatusI18n(row.codeCheckStatus) || '--' }}
            </span>
            <span
              v-else-if="item.prop === 'FailureLog'"
              :class="{ link: row.codeCheckStatus === 'Failed' }"
              @click="downloadFailureLog(row)"
            >
              <template v-if="row.codeCheckStatus === 'Failed'">下载</template>
              <template v-else> -- </template>
            </span>
            <span v-else :class="[item.prop]">
              {{ handleData(row[item.prop]) }}
            </span>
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
      layout="sizes,total,prev,pager,next"
      class="pagination center"
    ></el-pagination>
  </div>
</template>

<script>
import dayjs from 'dayjs';
import { downloadLink, goToNotice } from '@/utils/until.js';
import filterDropdown from '@/components/filterDropdown.vue';
import MajunTable from '@/components/majun/MajunTable.vue';
import { useCodecheckStore } from '@/stores/codecheck.ts';
import {
  formInlineGating,
  getIncCheckList,
  getIncChildCheckList,
  downloadLog,
} from '../shared.ts';
import { useVbenMainContentHeight } from '#/hooks/useVbenMainContentHeight.ts';
import { ElMessage, ElMessageBox } from 'element-plus';

const NUM_PROPS_QUERY_MAP = new Map([
  ['issueCount', '0'], // 未解决
  ['solveCount', '1'], // 已解决
  ['ignoreCount', '2'], // 已忽略
  ['inReviewCount', '3'], // 审核中
  ['invalidCount', '4'], // 已失效
]);

export default {
  name: 'incrementCheckList',
  props: ['tableCol'],
  setup() {
    const { computedHeight } = useVbenMainContentHeight(212, 150);
    return {
      ckStore: useCodecheckStore(),
      formInlineShared: formInlineGating,
      computedHeight,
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
  components: { filterDropdown, MajunTable },
  computed: {},
  methods: {
    getRowKey(row) {
      return row.id;
    },
    getRenamedProps(item) {
      return {
        gitBranch: item.git_branch,
        issueCount: item.issue_count,
        solveCount: item.solve_count,
        cyclomaticComplexityPerFile: item['cyclomatic_complexity_per_file'],
        duplicationRatio: item.duplication_ratio,
        codeLine: item.code_line,
        fileDuplicationRatio: item['file_duplication_ratio'],
      };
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
        result = result.filter((item) => item.uuid !== tree.uuid);
        result = result.map((item, index) => {
          return {
            ...item,
            ...this.getRenamedProps(item),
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

      this.$router.push({
        // StaticDetail.vue
        path: `/apps/entryCheckDash/${row.taskId || row.task_id}/${row.uuid}`,
        params: {
          id: row.taskId || row.task_id,
          uuid: row.uuid,
        },
      });
    },
    toStaticSeverity(row, propType) {
      this.$router.push({
        path: `/apps/entryCheckDashCode/${row.taskId || row.task_id}/${row.uuid}`,
        query: {
          issueStatus: NUM_PROPS_QUERY_MAP.get(propType),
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
        .then((res) => {
          if (res && res.data) {
            const { list, total } = res.data;
            this.codecheckList = (list || []).map((item) => {
              return {
                ...item,
                hasChildren: item.total > 1,
                ...this.getRenamedProps(item),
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
      if (row.codeCheckStatus !== 'Failed') {
        return;
      }
      ElMessageBox.confirm('是否确定导出？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
      .then(() => {
        const { projectId, projectName, gitBranch, repoNameEn, executeTime } =
          row;
        const executeTimeFormat =
          (executeTime && dayjs(executeTime).format('YYYYMMDDHHmmss')) || '';
        const tableName = `${projectName}_${repoNameEn || ''}_${gitBranch || ''}${
          executeTimeFormat && '_'
        }${executeTimeFormat}`;
        downloadLog(projectId, row.taskId || row.task_id, tableName)
          .then((res) => {
            let blob = new Blob([res]);
            let url = URL.createObjectURL(blob);
            url && downloadLink(url, `${tableName}.log`);
            URL.revokeObjectURL(url);
          })
          .catch((err) => {
            throw new Error(err.message);
          });
      })
      .catch(() => {
        ElMessage({
          type: 'info',
          message: '已取消',
        });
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
    --el-pagination-button-bg-color: transparent;
    --el-disabled-bg-color: transparent;
    justify-content: flex-start;
    width: 100%;
    height: 35px;
    margin-top: 12px;
    background: #fff;
    :deep(li.is-active) {
      background-color: #e6eeff;
      color: #000;
      font-weight: normal;
      border-radius: 4px;
    }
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
      height: 40px;
      border-right: 1px dashed #d9d9d9;
    }
    .last-col-line {
      height: 20px;
      margin-bottom: 20px;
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

.num-prop-link {
  cursor: pointer;
  &:hover {
    text-decoration: underline;
  }
}
</style>

<style lang="less">
.container-inc-check-list {
  .el-table {
    .el-table__empty-block {
      width: 100% !important;
    }
    th.th-text-center .cell {
      display: block;
      text-align: center;
    }
    td.td-pr-line {
      padding: 0;
      .cell {
        display: flex;
        align-items: center;
      }
    }
    .el-table__indent {
      padding-left: 8px !important;
    }
  }
  thead {
    tr {
      border: none;
    }
  }
  .el-table__placeholder {
    width: 0;
  }
}
</style>
