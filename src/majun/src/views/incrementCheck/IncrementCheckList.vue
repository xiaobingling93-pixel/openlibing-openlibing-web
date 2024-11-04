<template>
  <div class="container-inc-check-list">
    <majun-table
      :tableData="codecheckList"
      :rowKey="getRowKey"
      :lazy="true"
      :load="load"
      ref="table"
      v-if="tableCol && tableCol.length"
    >
      <template slot="empty">
        <div class="nodata center">{{ $t("common.empty") }}</div>
      </template>
      <el-table-column
        v-for="item in tableCol"
        :key="item.id"
        :sortable="item.isSort"
        :sort-method="(a, b) => handleHeaderSort(a, b, item.prop)"
        :min-width="item.width"
        :prop="item.prop"
        :fixed="item.isfixed"
        :show-overflow-tooltip="true"
        :label="$t(item.label)"
      >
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
              <template #default="{ row }">
                  <span :class="{ [child.prop]: true }">
                      {{ row[child.prop] || '0' }}
                    </span>
              </template>
          </el-table-column>
        </template>
        <template slot="header">
          <filter-dropdown
            @change="filter"
            v-if="item.filters"
            :name="item.prop"
            :prop="item.prop"
            :type="item.filterType"
            :label="$t(item.label)"
            :options="item.filters"
            style="color:#000;cursor:pointer;font-size:13px"
          />
          <span
            v-else
            :style="{ paddingLeft: item.props === 'mrId' && '18px' }"
          >
            {{ $t(item.label) }}</span
          >
        </template>
        <template v-if="!item.list" #default="{ row, treeNode }">
          <div
            v-if="item.prop === 'mrId'"
            class="pr-line ellipsis"
            :style="{
              color: '#1387ff',
              cursor: 'pointer',
              paddingLeft: !treeNode && item.prop === 'mrId' && '18px'
            }"
          >
            <template v-if="treeNode && treeNode.level > 0">
              <div class="last-col-line" v-if="row.isLast"></div>
              <div class="col-line" v-else></div>
              <div class="row-line"></div>
            </template>
            <span class="ellipsis" @click="linkPr(row[item.linkUrl])">
              {{ row[item.prop] || "--" }}
            </span>
          </div>
          <span
            class="ellipsis link"
            v-else-if="item.isLink"
            @click="linkPr(row[item.linkUrl])"
          >
            {{ row[item.prop] || "--" }}
          </span>
          <div v-else-if="item.prop === 'projectName'">
            {{ renameProjectName(row["projectName"]) }}
          </div>
          <div v-else-if="item.prop === 'dateTime'">
            {{ formatsTime(row["dateTime"]) }}
          </div>
          <div
            v-else-if="item.isResult"
            :class="[
              'result',
              row.codeCheckStatus !== 'Success'
                ? ''
                : row.result == 'pass'
                ? 'pass'
                : 'interception'
            ]"
            @click="row.codeCheckStatus == 'Success' && showDetailDialog(row)"
          >
            <img
              src="@/majun/src/assets/images/staticCheck/通过.png"
              v-if="row.codeCheckStatus === 'Success' && row.result === 'pass'"
            />
            <img
              src="@/majun/src/assets/images/staticCheck/未通过.png"
              v-if="row.codeCheckStatus === 'Success' && row.result !== 'pass'"
            />
            <span>{{
              row.codeCheckStatus !== "Success"
                ? "--"
                : row.result === "pass"
                ? $t("staticCheck.list.pass")
                : $t("staticCheck.list.failed") || "--"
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
            {{ changeStatusI18n(row.codeCheckStatus) || "--" }}
          </div>
          <div v-else-if="item.prop === 'FailureLog'">
            <span v-if="row.codeCheckStatus === 'Failed'" class="link" @click="downloadFailureLog(row)">
              {{ $t('staticCheck.scanning.downloadLink') }}
            </span>
            <span v-else> -- </span>
          </div>
          <div v-else :class="[item.prop, 'ellipsis']">
            {{ handleData(row[item.prop]) }}
          </div>
        </template>
      </el-table-column>
    </majun-table>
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
import { getIncCheckList, getIncChildCheckList } from '../../api/home'
import {
  download,
  FAILED,
  RUNNING,
  SUCCESS,
  WARNING
} from '../../utils/common'
import { GET_INC_CODE_CHECK_LIST } from '@/majun/src/utils/ebus'
import dayjs from 'dayjs'
import { mapGetters } from 'pinia'
import filterDropdown from '@/majun/src/components/filterDropdown.vue'
import MajunTable from '@/majun/src/components/MajunTable.vue'
import { windowOpenNewTab } from '@/majun/src/utils/until'
import { downloadLog } from '@/majun/src/api/Inspection'
import { globalMethods } from '../../mixin/mixin.js';
import { getPrTask } from '@/api/api.ts';

const TEST_DIALOG = 'test'

export default {
  name: 'incrementCheckList',
  props: ['tableCol'],
    mixins: [globalMethods],
  data () {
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
        branch: '', // 分支id
        sigName: '',
        repoName: '',
        auth: '', // 权限管理,
        triggerUser: '',
        startTime: '',
        endTime: '',
        buildTargets: null,
        time: []
      },
      pageNum: 1,
      pageSize: 10,
      total: 0,
      filterResult: '',
        getUser: () => {},
        getCommunity: () => {}
    }
  },
  computed: {
  },
    updated() {
      console.log(this)
    },
    components: { filterDropdown, MajunTable },
  methods: {
    getRowKey (row) {
      return row.id
    },
    async load (tree, treeNode, resolve) {
      const { mrUrl, projectName, gitBranch, repoNameEn } = tree
      const data = {
        mrUrl,
        projectName,
        branchName: gitBranch,
        repoName: repoNameEn,
      }
      let { result } = await getIncChildCheckList(data)
      if (Array.isArray(result) && result.length) {
        result = result.filter(item => item.uuid !== tree.uuid)
        result = result.map((item, index) => {
          return {
            ...item,
            gitBranch: item.git_branch,
            issueCount: item.issue_count,
            cyclomaticComplexityPerFile: item['cyclomatic_complexity_per_file'],
            duplicationRatio: item.duplication_ratio,
            codeLine: item.code_line,
            'fileLuplication_ratio': item['file_duplication_ratio'],
            isLast: index === result.length - 1
          }
        })
      }
      resolve(result)
    },
    expandSelect ({ row, expanded }) {},
    handleData (value) {
      if ([null, undefined, ''].includes(value)) {
        return '--'
      }
      if ([0, '0'].includes(value)) {
        return 0
      }
      return value
    },
    filter (filters) {
      this.filterResult = filters.data[0] ? filters.data[0].value : ''
      this.getIncCheckList()
    },
    linkPr (url) {
      let linkUrl = url
      if (url.includes('.git')) {
        linkUrl = url.replace('.git', '')
      }
      windowOpenNewTab(linkUrl)
    },
    linkRepo (row) {
      let url = row.gitUrl.replace('.git', '')
      windowOpenNewTab(url)
    },
    handleTime (item, row) {
      if (item.isTime && row[item.prop]) {
        return row[item.prop].split('.')[0].replace(/[A-Z]/, ' ')
      }
      if (item.isTimeStamp && row[item.prop]) {
        return this.formatsTime(row[item.prop])
      }
    },
    formatsTime (time) {
      if (time >= 60) {
        return `${parseInt(time / 60)}min${
          time % 60 > 0 ? ` ${parseInt(time % 60)}s` : ''
        }`
      } else if (time < 60 && time > 0) return `${parseInt(time)}s`
      return '--'
    },
    changeStatusI18n (status) {
      let statusI18n
      if (status === 'Success') {
        statusI18n = this.$t('home.success')
      } else if (status === 'Failed') {
        statusI18n = this.$t('home.failed')
      } else if (status === 'Manual Stop') {
        statusI18n = this.$t('home.manualStop')
      } else if (status === 'Runtime Error') {
        statusI18n = this.$t('home.runtimeError')
      } else {
        statusI18n = ''
      }
      return statusI18n
    },
    async showDetailDialog (row) {
      const { executeTime, repoNameEn, gitBranch } = row
      let logInfo = {}
      logInfo.tableName = 'incrementCheck_log'
      logInfo.operationModule = '代码门禁'
      logInfo.operation = '查看代码检查详情'
      logInfo.projectName = row.projectName
      logInfo.repoName = row.repoNameEn
      logInfo.branchName = row.git_branch
      logInfo.remark = `查看${row.executeDate}执行的代码检查`
      this.addLogGlobal(logInfo)
      this.$router.push({
        path: `/code/incrementchecks/inc/${row.taskId || row.task_id}/reports/${
          row.uuid
        }/summary`,
        params: {
          id: row.taskId || row.task_id,
          uuid: row.uuid
        }
      })
    },
    download (url) {
      url && download(url)
    },
    close () {
      this.visible = false
    },
    isSuccess (row, isClassName) {
      const { currentStatus, buildSuccess } = row
      if (buildSuccess === 'true') {
        return isClassName ? SUCCESS : this.i18n(SUCCESS)
      }
      if (buildSuccess === 'false') {
        return isClassName ? FAILED : this.i18n(FAILED)
      }
      if (currentStatus === RUNNING) {
        return isClassName ? RUNNING : this.i18n(RUNNING)
      }
      return isClassName ? currentStatus : this.i18n(currentStatus)
    },
    i18n (state) {
      if (state === SUCCESS) {
        return this.$t('home.success')
      }
      if (state === RUNNING) {
        return this.$t('home.running')
      }
      if (state === FAILED) {
        return this.$t('home.failed')
      }
      if (state === WARNING) {
        return this.$t('home.warning')
      }
      return '--'
    },
    handleSizeChange (val) {
      this.pageNum = 1
      this.pageSize = val
      this.getIncCheckList()
    },
    handleCurrentChange (val) {
      this.pageNum = val
      this.getIncCheckList()
    },
    formateVersion (version) {
      if (version === 'defaultvalue') {
        return '--'
      }
      return version || '--'
    },
    getSeverityForTest (testData, serverity) {
      if (serverity) {
        return testData.find(x => x && x.testSuccess === serverity) || {}
      }
      if (!testData.length) return '--'
      const isSuccess = testData.every(x => x && x.testSuccess === 'true')
      const isFailed = testData.some(x => x && x.testSuccess === 'false')
      const isWarning = testData.some(x => x && x.testSuccess === 'warning')
      if (isSuccess) {
        return SUCCESS
      } else if (isFailed) {
        return FAILED
      } else if (isWarning) {
        return WARNING
      }
      return '--'
    },
    async getIncCheckList () {
        // let res = {
        //     "code": 200,
        //     "message": "success",
        //     "result": {
        //         "total": 11955,
        //         "list": [
        //             {
        //                 "date": "2024-10-29",
        //                 "minorCount": "2",
        //                 "repoNameEn": "cantian",
        //                 "codeLineTotal": 3998,
        //                 "uuid": "636a41a5c65c120c9a547dcf5359180a",
        //                 "createdAt": "2024-01-03T03:48:29Z",
        //                 "mrId": "1168",
        //                 "codeCheckStatus": "Success",
        //                 "solveCount": 0,
        //                 "duplicatedLines": 0,
        //                 "id": "67209c8799ece324d22c275e",
        //                 "cyclomaticComplexityPerFile": "0.0",
        //                 "lastExecTime": "2024-10-29T08:20:28Z",
        //                 "checkType": "source",
        //                 "riskCoefficient": 100,
        //                 "complexityCount": 645,
        //                 "jobId": "6fececd21e974570936105ba8e5917e0",
        //                 "cyclomaticComplexityPerMethod": "4.45",
        //                 "lastCheckTime": "2024-10-29 16:20:28",
        //                 "targetBranch": "cantian24.9",
        //                 "codeQuality": 100.0,
        //                 "duplicationRatio": "0.0",
        //                 "invalidCount": "0",
        //                 "taskName": "cantian",
        //                 "commentLines": 0,
        //                 "projectName": "openeuler",
        //                 "mrUrl": "https://gitee.com/openeuler/cantian/pulls/1168",
        //                 "commentRatio": "0.0",
        //                 "dateTime": 443,
        //                 "codeLine": 3112,
        //                 "newCount": 0,
        //                 "creatorId": "0cd1b20fdd80f34c1fb1c0018f716748",
        //                 "back": false,
        //                 "suggestionCount": "0",
        //                 "inReviewCount": "0",
        //                 "title": "多组容灾搭建",
        //                 "issueCount": 3,
        //                 "result": "failed",
        //                 "total": 2,
        //                 "executeDate": "2024-10-29 16:20:28",
        //                 "criticalCount": "0",
        //                 "gitBranch": "master",
        //                 "duplicatedBlocks": 0,
        //                 "owner": "Duanshaohua",
        //                 "sourceBranch": "cantian249-dr-deploy",
        //                 "fileDuplicationRatio": "0.0",
        //                 "majorCount": "1",
        //                 "metricInfo": {
        //                     "hugeFolderRatio": "0",
        //                     "hugeHeaderFileRatio": "0.0",
        //                     "maximumCyclomaticComplexity": "24",
        //                     "rawLines": "3998",
        //                     "redundantCodeKloc": "0.0",
        //                     "hugeMethodRatio": "0.0",
        //                     "codeDuplicationRatio": "0.0",
        //                     "codeSize": "3112",
        //                     "fileDuplicationTotal": "0",
        //                     "warningSuppressionTotal": "0",
        //                     "nonHfileDuplicationRatio": "0.0",
        //                     "linesPerFile": "389.0",
        //                     "maximumDepth": "7",
        //                     "maximumCcaCyclomaticComplexity": "24",
        //                     "redundantCodeTotal": "0",
        //                     "ccaCyclomaticComplexityPerMethod": "4",
        //                     "hugeDepthTotal": "0",
        //                     "linesPerMethod": "18.07",
        //                     "hugeCyclomaticComplexityRatio": "0.0",
        //                     "ccaCyclomaticComplexityTotal": "645",
        //                     "hugeDepthRatio": "0.0",
        //                     "hugeMethodTotal": "0",
        //                     "fileDuplicationRatio": "0.0",
        //                     "hugeNonHeaderFileRatio": "0.0",
        //                     "unsafeFunctionsTotal": "0",
        //                     "cyclomaticComplexityTotal": "645",
        //                     "methodsTotal": "145",
        //                     "hugeHeaderFileTotal": "0",
        //                     "foldersTotal": "0",
        //                     "nonHfileDuplicationTotal": "0",
        //                     "codeDuplicationTotal": "0",
        //                     "nonHfileCodeDuplicationTotal": "0",
        //                     "methodLines": "2620",
        //                     "hugeNonHeaderFileTotal": "0",
        //                     "cyclomaticComplexityPerMethod": "4.45",
        //                     "hugeCcaCyclomaticComplexityTotal": "1",
        //                     "nonHfileCodeDuplicationRatio": "0.0",
        //                     "filesTotal": "8",
        //                     "unsafeFunctionsKloc": "0.0",
        //                     "warningSuppressionKloc": "0.0",
        //                     "hugeCyclomaticComplexityTotal": "0",
        //                     "cyclomaticComplexityAdequacy": "99.31",
        //                     "hugeFolderTotal": "0"
        //                 },
        //                 "ignoreCount": "0",
        //                 "gitUrl": "https://gitee.com/openeuler/cantian.git",
        //                 "taskId": "MR_eea7ea0138f643c88ecb0b34ca575a6c",
        //                 "executeTime": 1730190028000
        //             },
        //             {
        //                 "date": "2024-10-29",
        //                 "minorCount": "0",
        //                 "repoNameEn": "aops-apollo",
        //                 "codeLineTotal": 426,
        //                 "uuid": "3ef58ccd463052a01805031a4423cafb",
        //                 "createdAt": "2022-09-30T02:47:36Z",
        //                 "mrId": "273",
        //                 "codeCheckStatus": "Success",
        //                 "solveCount": 0,
        //                 "duplicatedLines": 0,
        //                 "id": "67209aa7ff178706a365bf95",
        //                 "cyclomaticComplexityPerFile": "0.0",
        //                 "lastExecTime": "2024-10-29T08:16:33Z",
        //                 "checkType": "source",
        //                 "riskCoefficient": 100,
        //                 "complexityCount": 0,
        //                 "jobId": "7dafae3233a74926b0ba42ef41fd4f01",
        //                 "cyclomaticComplexityPerMethod": "0.0",
        //                 "lastCheckTime": "2024-10-29 16:16:33",
        //                 "targetBranch": "master",
        //                 "codeQuality": 100.0,
        //                 "duplicationRatio": "0.0",
        //                 "invalidCount": "0",
        //                 "taskName": "aops-apollo",
        //                 "commentLines": 0,
        //                 "projectName": "openeuler",
        //                 "mrUrl": "https://gitee.com/openeuler/aops-apollo/pulls/273",
        //                 "commentRatio": "0.0",
        //                 "dateTime": 198,
        //                 "codeLine": 206,
        //                 "newCount": 0,
        //                 "creatorId": "0cd1b20fdd80f34c1fb1c0018f716748",
        //                 "back": false,
        //                 "suggestionCount": "0",
        //                 "inReviewCount": "0",
        //                 "title": "修复CVE FIX任务生成bug",
        //                 "issueCount": 0,
        //                 "result": "pass",
        //                 "total": 2,
        //                 "executeDate": "2024-10-29 16:16:33",
        //                 "criticalCount": "0",
        //                 "gitBranch": "master",
        //                 "duplicatedBlocks": 0,
        //                 "owner": "李超峰0220",
        //                 "sourceBranch": "master",
        //                 "fileDuplicationRatio": "0.0",
        //                 "majorCount": "0",
        //                 "metricInfo": {
        //                     "hugeFolderRatio": "0.0",
        //                     "hugeHeaderFileRatio": "",
        //                     "maximumCyclomaticComplexity": "0",
        //                     "rawLines": "426",
        //                     "redundantCodeKloc": "0.0",
        //                     "hugeMethodRatio": "0.0",
        //                     "codeDuplicationRatio": "0.0",
        //                     "codeSize": "206",
        //                     "fileDuplicationTotal": "0",
        //                     "warningSuppressionTotal": "0",
        //                     "nonHfileDuplicationRatio": "",
        //                     "linesPerFile": "206.0",
        //                     "maximumDepth": "0",
        //                     "maximumCcaCyclomaticComplexity": "0",
        //                     "redundantCodeTotal": "0",
        //                     "ccaCyclomaticComplexityPerMethod": "0",
        //                     "hugeDepthTotal": "0",
        //                     "linesPerMethod": "0.0",
        //                     "hugeCyclomaticComplexityRatio": "0.0",
        //                     "ccaCyclomaticComplexityTotal": "0",
        //                     "hugeDepthRatio": "0.0",
        //                     "hugeMethodTotal": "0",
        //                     "fileDuplicationRatio": "0.0",
        //                     "hugeNonHeaderFileRatio": "",
        //                     "unsafeFunctionsTotal": "0",
        //                     "cyclomaticComplexityTotal": "0",
        //                     "methodsTotal": "0",
        //                     "hugeHeaderFileTotal": "",
        //                     "foldersTotal": "0",
        //                     "nonHfileDuplicationTotal": "",
        //                     "codeDuplicationTotal": "0",
        //                     "nonHfileCodeDuplicationTotal": "",
        //                     "methodLines": "0",
        //                     "hugeNonHeaderFileTotal": "",
        //                     "cyclomaticComplexityPerMethod": "0.0",
        //                     "hugeCcaCyclomaticComplexityTotal": "0",
        //                     "nonHfileCodeDuplicationRatio": "",
        //                     "filesTotal": "1",
        //                     "unsafeFunctionsKloc": "0.0",
        //                     "warningSuppressionKloc": "0.0",
        //                     "hugeCyclomaticComplexityTotal": "0",
        //                     "cyclomaticComplexityAdequacy": "100.0",
        //                     "hugeFolderTotal": "0"
        //                 },
        //                 "ignoreCount": "0",
        //                 "gitUrl": "https://gitee.com/openeuler/aops-apollo.git",
        //                 "taskId": "MR_a0e2edfbdf2f4e7ca354da8752c3520d",
        //                 "executeTime": 1730189793000
        //             },
        //             {
        //                 "date": "2024-10-29",
        //                 "dateTime": 191,
        //                 "codeLine": 0,
        //                 "minorCount": "0",
        //                 "newCount": 0,
        //                 "creatorId": "0cd1b20fdd80f34c1fb1c0018f716748",
        //                 "repoNameEn": "gala-gopher",
        //                 "back": false,
        //                 "suggestionCount": "0",
        //                 "codeLineTotal": 0,
        //                 "inReviewCount": "0",
        //                 "title": "feat: add containername as snooper conf",
        //                 "uuid": "7b4e054892476d88f552ae5a037b4285",
        //                 "issueCount": 0,
        //                 "result": "pass",
        //                 "createdAt": "2022-09-19T01:38:26Z",
        //                 "total": 2,
        //                 "mrId": "1069",
        //                 "executeDate": "2024-10-29 16:13:44",
        //                 "codeCheckStatus": "Success",
        //                 "solveCount": 0,
        //                 "duplicatedLines": 0,
        //                 "id": "672099f7ff178706a365bf6f",
        //                 "criticalCount": "0",
        //                 "lastExecTime": "2024-10-29T08:13:44Z",
        //                 "gitBranch": "master",
        //                 "duplicatedBlocks": 0,
        //                 "checkType": "source",
        //                 "owner": "niuqianqian",
        //                 "sourceBranch": "master",
        //                 "riskCoefficient": 100,
        //                 "majorCount": "0",
        //                 "complexityCount": 0,
        //                 "jobId": "d558c4fb818947da8308726b25089620",
        //                 "lastCheckTime": "2024-10-29 16:13:44",
        //                 "targetBranch": "master",
        //                 "ignoreCount": "0",
        //                 "codeQuality": 100.0,
        //                 "invalidCount": "0",
        //                 "taskName": "gala-gopher",
        //                 "commentLines": 0,
        //                 "projectName": "openeuler",
        //                 "gitUrl": "https://gitee.com/openeuler/gala-gopher.git",
        //                 "taskId": "MR_fd63e78bdfb04faabebca42dfbf3cff9",
        //                 "mrUrl": "https://gitee.com/openeuler/gala-gopher/pulls/1069",
        //                 "executeTime": 1730189624000
        //             },
        //             {
        //                 "date": "2024-10-29",
        //                 "minorCount": "0",
        //                 "repoNameEn": "libkperf",
        //                 "codeLineTotal": 655,
        //                 "uuid": "878d53fa60a98f65a188a202b736e43f",
        //                 "createdAt": "2024-04-15T07:34:08Z",
        //                 "mrId": "106",
        //                 "codeCheckStatus": "Success",
        //                 "solveCount": 0,
        //                 "duplicatedLines": 0,
        //                 "id": "6720984f99ece324d22a13eb",
        //                 "cyclomaticComplexityPerFile": "0.0",
        //                 "lastExecTime": "2024-10-29T08:06:40Z",
        //                 "checkType": "source",
        //                 "riskCoefficient": 100,
        //                 "complexityCount": 112,
        //                 "jobId": "c4b795dc4c414769be7e89acc0dd3d4a",
        //                 "cyclomaticComplexityPerMethod": "4.0",
        //                 "lastCheckTime": "2024-10-29 16:06:40",
        //                 "targetBranch": "master",
        //                 "codeQuality": 100.0,
        //                 "duplicationRatio": "0.0",
        //                 "invalidCount": "0",
        //                 "taskName": "libkperf",
        //                 "commentLines": 0,
        //                 "projectName": "openeuler",
        //                 "mrUrl": "https://gitee.com/openeuler/libkperf/pulls/106",
        //                 "commentRatio": "0.0",
        //                 "dateTime": 191,
        //                 "codeLine": 532,
        //                 "newCount": 0,
        //                 "creatorId": "0cd1b20fdd80f34c1fb1c0018f716748",
        //                 "back": false,
        //                 "suggestionCount": "0",
        //                 "inReviewCount": "0",
        //                 "title": "更新文档；修复一个SPE bug",
        //                 "issueCount": 0,
        //                 "result": "pass",
        //                 "total": 2,
        //                 "executeDate": "2024-10-29 16:06:40",
        //                 "criticalCount": "0",
        //                 "gitBranch": "master",
        //                 "duplicatedBlocks": 0,
        //                 "owner": "Galaxy",
        //                 "sourceBranch": "master",
        //                 "fileDuplicationRatio": "0.0",
        //                 "majorCount": "0",
        //                 "metricInfo": {
        //                     "hugeFolderRatio": "0.0",
        //                     "hugeHeaderFileRatio": "0.0",
        //                     "maximumCyclomaticComplexity": "12",
        //                     "rawLines": "655",
        //                     "redundantCodeKloc": "0.0",
        //                     "hugeMethodRatio": "0.0",
        //                     "codeDuplicationRatio": "0.0",
        //                     "codeSize": "532",
        //                     "fileDuplicationTotal": "0",
        //                     "warningSuppressionTotal": "0",
        //                     "nonHfileDuplicationRatio": "0.0",
        //                     "linesPerFile": "532.0",
        //                     "maximumDepth": "4",
        //                     "maximumCcaCyclomaticComplexity": "12",
        //                     "redundantCodeTotal": "0",
        //                     "ccaCyclomaticComplexityPerMethod": "4",
        //                     "hugeDepthTotal": "0",
        //                     "linesPerMethod": "16.86",
        //                     "hugeCyclomaticComplexityRatio": "0.0",
        //                     "ccaCyclomaticComplexityTotal": "113",
        //                     "hugeDepthRatio": "0.0",
        //                     "hugeMethodTotal": "0",
        //                     "fileDuplicationRatio": "0.0",
        //                     "hugeNonHeaderFileRatio": "0.0",
        //                     "unsafeFunctionsTotal": "0",
        //                     "cyclomaticComplexityTotal": "112",
        //                     "methodsTotal": "28",
        //                     "hugeHeaderFileTotal": "0",
        //                     "foldersTotal": "0",
        //                     "nonHfileDuplicationTotal": "0",
        //                     "codeDuplicationTotal": "0",
        //                     "nonHfileCodeDuplicationTotal": "0",
        //                     "methodLines": "472",
        //                     "hugeNonHeaderFileTotal": "0",
        //                     "cyclomaticComplexityPerMethod": "4.0",
        //                     "hugeCcaCyclomaticComplexityTotal": "0",
        //                     "nonHfileCodeDuplicationRatio": "0.0",
        //                     "filesTotal": "1",
        //                     "unsafeFunctionsKloc": "0.0",
        //                     "warningSuppressionKloc": "0.0",
        //                     "hugeCyclomaticComplexityTotal": "0",
        //                     "cyclomaticComplexityAdequacy": "100.0",
        //                     "hugeFolderTotal": "0"
        //                 },
        //                 "ignoreCount": "0",
        //                 "gitUrl": "https://gitee.com/openeuler/libkperf.git",
        //                 "taskId": "MR_7649f6182d3c40b9aeb2eaa79e4d8ee9",
        //                 "executeTime": 1730189200000
        //             },
        //             {
        //                 "date": "2024-10-29",
        //                 "dateTime": 92,
        //                 "codeLine": 0,
        //                 "minorCount": "0",
        //                 "newCount": 0,
        //                 "creatorId": "0cd1b20fdd80f34c1fb1c0018f716748",
        //                 "repoNameEn": "gazelle",
        //                 "back": false,
        //                 "suggestionCount": "0",
        //                 "codeLineTotal": 0,
        //                 "inReviewCount": "0",
        //                 "title": "开源之夏2024项目：基于用户态高性能协议栈gazelle的一键部署、一键清理",
        //                 "uuid": "f895d7fed4c5d375971bd2c9ab64a4f3",
        //                 "issueCount": 0,
        //                 "result": "pass",
        //                 "createdAt": "2022-05-24T19:00:29Z",
        //                 "total": 2,
        //                 "mrId": "793",
        //                 "executeDate": "2024-10-29 14:58:16",
        //                 "codeCheckStatus": "Success",
        //                 "solveCount": 0,
        //                 "duplicatedLines": 0,
        //                 "id": "672087e4ff178706a364f349",
        //                 "criticalCount": "0",
        //                 "lastExecTime": "2024-10-29T06:58:16Z",
        //                 "gitBranch": "master",
        //                 "duplicatedBlocks": 0,
        //                 "checkType": "source",
        //                 "owner": "xurui zhang",
        //                 "sourceBranch": "master",
        //                 "riskCoefficient": 100,
        //                 "majorCount": "0",
        //                 "complexityCount": 0,
        //                 "jobId": "0446c048ad3f43b9ba8547e1db6e682c",
        //                 "lastCheckTime": "2024-10-29 14:58:16",
        //                 "targetBranch": "master",
        //                 "ignoreCount": "0",
        //                 "codeQuality": 100.0,
        //                 "invalidCount": "0",
        //                 "taskName": "gazelle",
        //                 "commentLines": 0,
        //                 "projectName": "openeuler",
        //                 "gitUrl": "https://gitee.com/openeuler/gazelle.git",
        //                 "taskId": "MR_4f70094998a7401fb4a304934820c3dc",
        //                 "mrUrl": "https://gitee.com/openeuler/gazelle/pulls/793",
        //                 "executeTime": 1730185096000
        //             },
        //             {
        //                 "date": "2024-10-29",
        //                 "dateTime": 130,
        //                 "codeLine": 0,
        //                 "minorCount": "0",
        //                 "newCount": 0,
        //                 "creatorId": "0cd1b20fdd80f34c1fb1c0018f716748",
        //                 "repoNameEn": "BiShengCLanguage",
        //                 "back": false,
        //                 "suggestionCount": "0",
        //                 "codeLineTotal": 0,
        //                 "inReviewCount": "0",
        //                 "title": "llvm id : 357 ",
        //                 "uuid": "14559a67251480c4be56f59d3496fa45",
        //                 "issueCount": 0,
        //                 "result": "pass",
        //                 "createdAt": "2022-12-07T02:55:37Z",
        //                 "total": 2,
        //                 "mrId": "418",
        //                 "executeDate": "2024-10-29 14:47:37",
        //                 "codeCheckStatus": "Success",
        //                 "solveCount": 0,
        //                 "duplicatedLines": 0,
        //                 "id": "6720858b99ece324d22a010d",
        //                 "criticalCount": "0",
        //                 "lastExecTime": "2024-10-29T06:47:37Z",
        //                 "gitBranch": "master",
        //                 "duplicatedBlocks": 0,
        //                 "checkType": "source",
        //                 "owner": "liuxinyi",
        //                 "sourceBranch": "ci_llvm_357",
        //                 "riskCoefficient": 100,
        //                 "majorCount": "0",
        //                 "complexityCount": 0,
        //                 "jobId": "db058c2558ce49fbbe7bdd252aa95df7",
        //                 "lastCheckTime": "2024-10-29 14:47:37",
        //                 "targetBranch": "master",
        //                 "ignoreCount": "0",
        //                 "codeQuality": 100.0,
        //                 "invalidCount": "0",
        //                 "taskName": "BiShengCLanguage",
        //                 "commentLines": 0,
        //                 "projectName": "openeuler",
        //                 "gitUrl": "https://gitee.com/openeuler/BiShengCLanguage.git",
        //                 "taskId": "MR_c765530296f94b35ae1a55fe92fd7dd3",
        //                 "mrUrl": "https://gitee.com/openeuler/BiShengCLanguage/pulls/418",
        //                 "executeTime": 1730184457000
        //             },
        //             {
        //                 "date": "2024-10-29",
        //                 "dateTime": 414,
        //                 "codeLine": 0,
        //                 "minorCount": "0",
        //                 "newCount": 0,
        //                 "creatorId": "0cd1b20fdd80f34c1fb1c0018f716748",
        //                 "repoNameEn": "KubeOS",
        //                 "back": false,
        //                 "suggestionCount": "0",
        //                 "codeLineTotal": 0,
        //                 "inReviewCount": "0",
        //                 "title": "add dm-verity support",
        //                 "uuid": "3e5987af0d23817168ed34b972c72511",
        //                 "issueCount": 0,
        //                 "result": "pass",
        //                 "createdAt": "2022-05-25T09:09:06Z",
        //                 "total": 2,
        //                 "mrId": "125",
        //                 "executeDate": "2024-10-29 14:40:57",
        //                 "codeCheckStatus": "Success",
        //                 "solveCount": 0,
        //                 "duplicatedLines": 0,
        //                 "id": "6720851799ece324d229ffcd",
        //                 "criticalCount": "0",
        //                 "lastExecTime": "2024-10-29T06:40:57Z",
        //                 "gitBranch": "master",
        //                 "duplicatedBlocks": 0,
        //                 "checkType": "source",
        //                 "owner": "whisky-ma",
        //                 "sourceBranch": "dev",
        //                 "riskCoefficient": 100,
        //                 "majorCount": "0",
        //                 "complexityCount": 0,
        //                 "jobId": "767fc6ae792144ccbefd5ebccd7f527f",
        //                 "lastCheckTime": "2024-10-29 14:40:57",
        //                 "targetBranch": "dev",
        //                 "ignoreCount": "0",
        //                 "codeQuality": 100.0,
        //                 "invalidCount": "0",
        //                 "taskName": "KubeOS",
        //                 "commentLines": 0,
        //                 "projectName": "openeuler",
        //                 "gitUrl": "https://gitee.com/openeuler/KubeOS.git",
        //                 "taskId": "MR_85c115331a4a49ecacd8239124f999c8",
        //                 "mrUrl": "https://gitee.com/openeuler/KubeOS/pulls/125",
        //                 "executeTime": 1730184057000
        //             },
        //             {
        //                 "date": "2024-10-29",
        //                 "minorCount": "0",
        //                 "repoNameEn": "aops-apollo",
        //                 "codeLineTotal": 1123,
        //                 "uuid": "6bae1b5cc2a45598c356d6d4232917a0",
        //                 "createdAt": "2022-09-30T02:47:36Z",
        //                 "mrId": "274",
        //                 "codeCheckStatus": "Success",
        //                 "solveCount": 0,
        //                 "duplicatedLines": 20,
        //                 "id": "672084a099ece324d229ff8e",
        //                 "cyclomaticComplexityPerFile": "0.0",
        //                 "lastExecTime": "2024-10-29T06:38:16Z",
        //                 "checkType": "source",
        //                 "riskCoefficient": 100,
        //                 "complexityCount": 133,
        //                 "jobId": "64502ea4ae7e469ca537430454d95e5f",
        //                 "cyclomaticComplexityPerMethod": "3.69",
        //                 "lastCheckTime": "2024-10-29 14:38:16",
        //                 "targetBranch": "master",
        //                 "codeQuality": 100.0,
        //                 "duplicationRatio": "3.62",
        //                 "invalidCount": "0",
        //                 "taskName": "aops-apollo",
        //                 "commentLines": 0,
        //                 "projectName": "openeuler",
        //                 "mrUrl": "https://gitee.com/openeuler/aops-apollo/pulls/274",
        //                 "commentRatio": "0.0",
        //                 "dateTime": 456,
        //                 "codeLine": 553,
        //                 "newCount": 0,
        //                 "creatorId": "0cd1b20fdd80f34c1fb1c0018f716748",
        //                 "back": false,
        //                 "suggestionCount": "0",
        //                 "inReviewCount": "0",
        //                 "title": "修复主机列表排序错误",
        //                 "issueCount": 0,
        //                 "result": "pass",
        //                 "total": 2,
        //                 "executeDate": "2024-10-29 14:38:16",
        //                 "criticalCount": "0",
        //                 "gitBranch": "master",
        //                 "duplicatedBlocks": 0,
        //                 "owner": "李超峰0220",
        //                 "sourceBranch": "master",
        //                 "fileDuplicationRatio": "0.0",
        //                 "majorCount": "0",
        //                 "metricInfo": {
        //                     "hugeFolderRatio": "0.0",
        //                     "hugeHeaderFileRatio": "",
        //                     "maximumCyclomaticComplexity": "10",
        //                     "rawLines": "1123",
        //                     "redundantCodeKloc": "0.0",
        //                     "hugeMethodRatio": "0.0",
        //                     "codeDuplicationRatio": "3.62",
        //                     "codeSize": "553",
        //                     "fileDuplicationTotal": "0",
        //                     "warningSuppressionTotal": "0",
        //                     "nonHfileDuplicationRatio": "",
        //                     "linesPerFile": "276.5",
        //                     "maximumDepth": "4",
        //                     "maximumCcaCyclomaticComplexity": "10",
        //                     "redundantCodeTotal": "0",
        //                     "ccaCyclomaticComplexityPerMethod": "3",
        //                     "hugeDepthTotal": "0",
        //                     "linesPerMethod": "11.89",
        //                     "hugeCyclomaticComplexityRatio": "0.0",
        //                     "ccaCyclomaticComplexityTotal": "133",
        //                     "hugeDepthRatio": "0.0",
        //                     "hugeMethodTotal": "0",
        //                     "fileDuplicationRatio": "0.0",
        //                     "hugeNonHeaderFileRatio": "",
        //                     "unsafeFunctionsTotal": "0",
        //                     "cyclomaticComplexityTotal": "133",
        //                     "methodsTotal": "36",
        //                     "hugeHeaderFileTotal": "",
        //                     "foldersTotal": "0",
        //                     "nonHfileDuplicationTotal": "",
        //                     "codeDuplicationTotal": "20",
        //                     "nonHfileCodeDuplicationTotal": "",
        //                     "methodLines": "428",
        //                     "hugeNonHeaderFileTotal": "",
        //                     "cyclomaticComplexityPerMethod": "3.69",
        //                     "hugeCcaCyclomaticComplexityTotal": "0",
        //                     "nonHfileCodeDuplicationRatio": "",
        //                     "filesTotal": "2",
        //                     "unsafeFunctionsKloc": "0.0",
        //                     "warningSuppressionKloc": "0.0",
        //                     "hugeCyclomaticComplexityTotal": "0",
        //                     "cyclomaticComplexityAdequacy": "100.0",
        //                     "hugeFolderTotal": "0"
        //                 },
        //                 "ignoreCount": "0",
        //                 "gitUrl": "https://gitee.com/openeuler/aops-apollo.git",
        //                 "taskId": "MR_3831fa587ee14ba2baffeab48de8d274",
        //                 "executeTime": 1730183896000
        //             },
        //             {
        //                 "date": "2024-10-29",
        //                 "dateTime": 247,
        //                 "codeLine": 0,
        //                 "minorCount": "0",
        //                 "newCount": 0,
        //                 "creatorId": "0cd1b20fdd80f34c1fb1c0018f716748",
        //                 "repoNameEn": "sysSentry",
        //                 "back": false,
        //                 "suggestionCount": "0",
        //                 "codeLineTotal": 0,
        //                 "inReviewCount": "0",
        //                 "title": "add nvme_inject",
        //                 "uuid": "fa6cb47aa9e3c8cdde493f6754851134",
        //                 "issueCount": 0,
        //                 "result": "pass",
        //                 "createdAt": "2024-08-30T13:15:08Z",
        //                 "total": 2,
        //                 "mrId": "131",
        //                 "executeDate": "2024-10-29 14:39:45",
        //                 "codeCheckStatus": "Success",
        //                 "solveCount": 0,
        //                 "duplicatedLines": 0,
        //                 "id": "6720842899ece324d229ff62",
        //                 "criticalCount": "0",
        //                 "lastExecTime": "2024-10-29T06:39:45Z",
        //                 "gitBranch": "master",
        //                 "duplicatedBlocks": 0,
        //                 "checkType": "source",
        //                 "owner": "徐羿",
        //                 "sourceBranch": "master",
        //                 "riskCoefficient": 100,
        //                 "majorCount": "0",
        //                 "complexityCount": 0,
        //                 "jobId": "1a4fdf53995e4b0bbbfc0a18d7424b85",
        //                 "lastCheckTime": "2024-10-29 14:39:45",
        //                 "targetBranch": "master",
        //                 "ignoreCount": "0",
        //                 "codeQuality": 100.0,
        //                 "invalidCount": "0",
        //                 "taskName": "sysSentry-20240830211508",
        //                 "commentLines": 0,
        //                 "projectName": "openeuler",
        //                 "gitUrl": "https://gitee.com/openeuler/sysSentry.git",
        //                 "taskId": "MR_0e3e4b7a44714171b98cdd2e53362058",
        //                 "mrUrl": "https://gitee.com/openeuler/sysSentry/pulls/131",
        //                 "executeTime": 1730183985000
        //             },
        //             {
        //                 "date": "2024-10-29",
        //                 "dateTime": 207,
        //                 "codeLine": 0,
        //                 "minorCount": "0",
        //                 "newCount": 0,
        //                 "creatorId": "0cd1b20fdd80f34c1fb1c0018f716748",
        //                 "repoNameEn": "etmem",
        //                 "back": false,
        //                 "suggestionCount": "0",
        //                 "codeLineTotal": 0,
        //                 "inReviewCount": "0",
        //                 "title": "【轻量级 PR】：update userswap/test/test.sh.",
        //                 "uuid": "cebd557e9805ea39eb3db0a6eb399043",
        //                 "issueCount": 0,
        //                 "result": "pass",
        //                 "createdAt": "2022-05-24T19:00:36Z",
        //                 "total": 0,
        //                 "mrId": "107",
        //                 "executeDate": "2024-10-29 14:38:26",
        //                 "codeCheckStatus": "Success",
        //                 "solveCount": 0,
        //                 "duplicatedLines": 0,
        //                 "id": "672083b1ff178706a364e8a4",
        //                 "criticalCount": "0",
        //                 "lastExecTime": "2024-10-29T06:38:26Z",
        //                 "gitBranch": "master",
        //                 "duplicatedBlocks": 0,
        //                 "checkType": "source",
        //                 "owner": "Caohongtao",
        //                 "sourceBranch": "N/A",
        //                 "riskCoefficient": 100,
        //                 "majorCount": "0",
        //                 "complexityCount": 0,
        //                 "jobId": "e108e75cd65141bfa924ad9a81ffbd86",
        //                 "lastCheckTime": "2024-10-29 14:38:26",
        //                 "targetBranch": "master",
        //                 "ignoreCount": "0",
        //                 "codeQuality": 100.0,
        //                 "invalidCount": "0",
        //                 "taskName": "etmem",
        //                 "commentLines": 0,
        //                 "projectName": "openeuler",
        //                 "gitUrl": "https://gitee.com/openeuler/etmem.git",
        //                 "taskId": "MR_7a496bfa0d73404b8d554ac278909c79",
        //                 "mrUrl": "https://gitee.com/openeuler/etmem/pulls/107",
        //                 "executeTime": 1730183906000
        //             }
        //         ]
        //     }
        // }

        // const resNew = await getPrTask({
        //     params: {
        //         pageNum: this.pageNum,
        //         pageSize: this.pageSize,
        //     }
        // });
        //
        // console.log(resNew);

        // this.codecheckList = res.result.list
        // this.total = res.result.total

        getIncCheckList({
            params: {
                pageNum: this.pageNum,
                pageSize: this.pageSize,
            },
            data: {}
        })
        .then(res => {
          if (res && res.data) {
            const { list, total } = res.data
            this.codecheckList = list.map(item => {
              return {
                ...item,
                hasChildren: item.total > 1
                // mrUrl: item.id
              }
            })
            this.total = total || 0
          }
        })
    },
    handleShowTestDialog (list) {
      this.result = 'Report'
      this.title = 'test'
      this.files = list
      this.dialogType = TEST_DIALOG
      this.visible = true
    },
    isChanged (formInline) {
      return JSON.stringify(this.formInline) === JSON.stringify(formInline)
    },
    handleHeaderSort (a, b, colum) {
      let firstNumber = a[colum]
      let secondNumber = b[colum]
      return firstNumber > secondNumber || -1
    },
    downloadFailureLog (row) {
      const {
        taskId,
        projectName,
        gitBranch,
        repoNameEn,
        executeTime
      } = row
      const excuteTimeFormat =
        (executeTime &&
          dayjs(executeTime).format('YYYYMMDDHHmmss')) ||
        ''
      const tableName = `${projectName}_${repoNameEn || ''}_${gitBranch || ''}${excuteTimeFormat &&
        '_'}${excuteTimeFormat}`
      downloadLog(projectName, taskId, tableName)
        .then(res => {
          let blob = new Blob([res])
          let url = URL.createObjectURL(blob)
          url && download(url, `${tableName}.log`)
          URL.revokeObjectURL(url)
        })
        .catch(err => {
          throw new Error(err.message)
        })
    }
  },
  mounted () {
      this.getIncCheckList()

    this.$ebus.$on(GET_INC_CODE_CHECK_LIST, formInline => {
      if (!this.isChanged(formInline)) {
        this.pageNum = 1
        this.formInline = { ...formInline }
        this.getIncCheckList()
      }
    })
  },
  beforeDestroy () {
    this.$ebus.$off(GET_INC_CODE_CHECK_LIST)
  }
}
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
