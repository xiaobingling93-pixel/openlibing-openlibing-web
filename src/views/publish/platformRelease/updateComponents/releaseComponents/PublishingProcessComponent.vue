<template>
  <div class="PublishingProcessComponent">
    <div class="step-horizontal">
      <template v-for="(step, index) in taskSteps">
        <div
          v-if="step.orient === 'horizontal'"
          :key="index"
          :class="[
            'stepItem',
            { notStarted: formatStatus(index, step.publishStatusProp) },
          ]"
        >
          <template v-if="getStatus(step.publishStatusProp)">
            <div :class="['icon', getStatus(step.publishStatusProp)]">
              <i :class="getIconClass(step.publishStatusProp)"></i>
            </div>
          </template>
          <div v-else class="icon notStarted"></div>
          <div class="name">{{ $t(step.name) }}：</div>
          <el-button
            v-if="hasAuth()"
            :disabled="formatDisabled(index, step.publishStatusProp, step.prop)"
            @click="startTask(step.prop, step.publishStatusProp, step.fnName)"
          >
            <i
              class="el-icon-video-pause"
              v-if="getStatus(step.publishStatusProp) === executing"
            ></i>
            <i class="el-icon-video-play" v-else></i>
            {{ $t("platformRelease.execute") }}
          </el-button>
          <div
            :class="[
              'horizontal-line',
              { solid: getBorderStyle(step.publishStatusProp) },
            ]"
            v-if="index < 4"
          ></div>
        </div>
      </template>
    </div>
    <div :class="['step-table', { solid: getBorderStyle(repo) }]">
      <div class="table">
        <div class="tableTitle">
          <div class="txt">
            <img :src="iconImgSrc" alt="" />
            <span>{{ $t("platformRelease.requirementBaseline") }}</span>
          </div>
          <div class="buttons">
            <el-button
              v-if="hasAuth()"
              type="primary"
              :disabled="disabled"
              @click="handleCveOrBugStatus('accept')"
              >{{ $t("platformRelease.BatchAcceptance") }}</el-button
            >
            <el-button
              v-if="hasAuth()"
              type="danger"
              :disabled="disabled"
              @click="handleCveOrBugStatus('refuse')"
              >{{ $t("platformRelease.BatchReject") }}</el-button
            >
            <el-button
              v-if="hasAuth()"
              @click="handleDelete"
              :loading="deleteLoading"
              :disabled="
                getStatus(repo) !== execute_success || disabled
              "
              >{{ $t("platformRelease.DeleteRepoSource") }}
            </el-button>
            <el-button
              v-if="hasAuth()"
              @click="handleUpdateTransferTestSourceCode"
              :loading="deleteLoading"
              :disabled="!baselineData || !baselineData.length"
              >{{ $t("platformRelease.updateTransferTestSourceCode") }}
            </el-button>
            <el-button
              v-if="hasAuth()"
              @click="handleExport"
              :loading="deleteLoading"
              :disabled="!baselineData || !baselineData.length"
              >{{ $t("platformRelease.exportList") }}
            </el-button>
            <el-button
              v-if="hasAuth()"
              @click="handleUpdateAnnouncementStatus"
              :loading="deleteLoading"
              :disabled="!baselineData || !baselineData.length"
              >{{ $t("platformRelease.updateAnnouncementStatus") }}
            </el-button>
            <div class="upDown" @click="toggleTableShow('baseline')">
              <span
                class="iconfont icon-zhankai"
                :class="{ rotate: isTableHidden.baseline }"
              ></span>
            </div>
          </div>
        </div>
        <div
          v-show="!isTableHidden.baseline"
          v-loading="tableLoading"
          class="platformCveTable"
        >
          <PlatformTable
            multiple
            :tableData="baselineFilterData"
            :columns="baselineColumns"
            :showPagination="false"
            :addRow="!disabled && hasAuth()"
            :hasReleaseAuth="hasReleaseAuth"
            @handleAddRow="handleAddRow"
            @handleVersionStatus="handleVersionStatus"
            @selectionChange="selectionChange"
            @filter="filter"
            @getFilterOptions="getFilterOptions"
            @goIssueUrl="goIssueUrl"
            ref="platformTable"
          />
        </div>
      </div>
      <div
        class="table"
        v-if="dataList && dataList.testingRepos && dataList.testingRepos.length"
      >
        <div class="tableTitle">
          <div class="txt">
            <img :src="iconImgSrc" alt="" />
            <span>{{ $t("platformRelease.TestRepoSource") }}</span>
          </div>
          <div class="upDown" @click="toggleTableShow('testingRepo')">
            <span
              class="iconfont icon-zhankai"
              :class="{ rotate: isTableHidden.testingRepo }"
            ></span>
          </div>
        </div>
        <PlatformTable
          v-show="!isTableHidden.testingRepo"
          :tableData="dataList.testingRepos"
          :columns="repoColumns"
          :showPagination="false"
          :hasReleaseAuth="hasReleaseAuth"
          @goPath="
            (val) => {
              goPath(val.data);
            }
          "
        />
      </div>
    </div>
    <div class="step-vertical">
      <div v-for="(step, index) in taskSteps" :key="index">
        <div
          v-if="step.orient === 'vertical'"
          :class="['stepItem', { notStarted: formatStatus(index, step.publishStatusProp)}]"
        >
          <div class="itemContent">
            <template v-if="getStatus(step.publishStatusProp)">
              <div :class="['icon', getStatus(step.publishStatusProp)]">
                <i :class="getIconClass(step.publishStatusProp)"></i>
              </div>
            </template>
            <div v-else class="icon notStarted"></div>
            <div class="name">
              {{ $t(step.name) }}
              <el-button
                v-if="hasAuth() && step.hasExecuteBtn"
                :disabled="
                  formatDisabled(index, step.publishStatusProp, step.prop)
                "
                @click="
                  startTask(step.prop, step.publishStatusProp, step.fnName)
                "
              >
                <i
                  class="el-icon-video-pause"
                  v-if="getStatus(step.publishStatusProp) === executing"
                ></i>
                <i class="el-icon-video-play" v-else></i>
                {{ $t("platformRelease.execute") }}
              </el-button>
              <span
                class="sub-name"
                :class="{
                  txt:
                    radiaTestUrl[step.urlProp] &&
                    radiaTestUrl[step.urlProp].testResultUrl &&
                    radiaTestUrl[step.urlProp].testResultUrl
                      .trim()
                      .startsWith('http'),
                }"
                v-if="step.hasResult"
                @click="goPath(radiaTestUrl[step.urlProp])"
              >
                {{
                  radiaTestUrl[step.urlProp]
                    ? radiaTestUrl[step.urlProp].testResultUrl
                    : ""
                }}
              </span>
              <span class="sub-name" v-if="step.hasResult" style="margin-left: 20px; font-weight: normal">
                {{ radiaTestUrl[step.urlProp] ? radiaTestUrl[step.urlProp].testMsg : '' }}
              </span>
              <span v-if="step.refresh && getStatus(step.publishStatusProp) === execute_failed" class="sub-name error">
                {{ cveManagerErrorMessage }}
              </span>
              <el-tooltip
                v-if="
                  step.refresh &&
                  getStatus(step.publishStatusProp) === execute_failed
                "
                effect="dark"
                :content="$t('platformRelease.ReExecute')"
                placement="top"
              >
                <el-button
                  type="text"
                  icon="el-icon-refresh-right"
                  @click="reStartTask(step)"
                ></el-button>
              </el-tooltip>
            </div>
          </div>
          <div class="itemTable">
            <div :class="['vertical-line', { solid: getBorderStyle(step.publishStatusProp) }]" v-if="index < (taskSteps.length - 1)"></div>
            <template v-if="step.taskResultTable">
              <div
                class="table"
                v-if="dataList &&
                  dataList[step.taskResultTable.dataProp] &&
                  dataList[step.taskResultTable.dataProp].length
                "
              >
                <div class="tableTitle">
                  <div class="txt">
                    <img :src="iconImgSrc" alt="" />
                    <span>{{
                      $t(step.taskResultTable.title)
                    }}</span>
                  </div>
                  <div
                    class="upDown"
                    @click="toggleTableShow(step.taskResultTable.toggleProp)"
                  >
                    <span
                      class="iconfont icon-zhankai"
                      :class="{ rotate: isTableHidden[step.taskResultTable.toggleProp] }"
                    ></span>
                </div>
              </div>
              <PlatformTable
                v-show="!isTableHidden[step.taskResultTable.toggleProp]"
                :tableData="dataList[step.taskResultTable.dataProp]"
                :columns="getTableColumns(step.taskResultTable.columnsProp)"
                :showPagination="false"
                :hasReleaseAuth="hasReleaseAuth"
                @openResutTableDialog="(val) => { getTableDialog(step.taskResultTable.openDialogFnName, val) }"
              />
            </div>
            </template>
          </div>
        </div>
      </div>
    </div>
    <el-dialog
      v-if="showDialog"
      v-model:visible="showDialog"
      :title="
        dialogType === 'addRow'
          ? $t('platformRelease.AddData')
          : $t('platformRelease.SetVersionStatus')
      "
      width="730px"
      class="releaseDialog"
      :close-on-click-modal="false"
      append-to-body
      @close="showDialog = false"
    >
      <el-form
        :model="issueInfo"
        label-width="122px"
        label-position="left"
        ref="issueInfo"
        v-if="dialogType === 'addRow'"
      >
        <el-form-item
          :label="$t('platformRelease.prUrl')"
          prop="issueId"
        >
          <div class="issue">
            <el-input
              v-model="issueInfo.issuePr"
              :placeholder="$t('platformRelease.example') + '：' + ISSUE_URL_EXAMPLE"
            ></el-input>
            <el-button type="" @click="getIssueId">{{ $t('platformRelease.ObtainIssueID') }}</el-button>
          </div>

        </el-form-item>
        <el-form-item
          :label="$t('CVETable.IssueID')"
          prop="issueId"
          :rules="[
            { required: true, message: $t('platformRelease.required'), trigger: 'blur' }
          ]"
        >
          <el-input
            v-model="issueInfo.issueId"
            :placeholder="$t('platformRelease.example')+ '：I651K5,' + $t('platformRelease.commasSeparated')"
          ></el-input>
        </el-form-item>
      </el-form>
      <el-form
        :model="rowInfo"
        label-width="122px"
        label-position="left"
        ref="rowInfo"
        v-if="dialogType === 'versionStatus'"
      >
        <el-form-item :label="$t('platformRelease.name')" prop="issueId">
          <el-input
            v-model="rowInfo.issueTitle"
            :placeholder="$t('feedBack.enter')"
            disabled
          ></el-input>
        </el-form-item>
        <el-form-item
          :label="$t('platformRelease.versionStatus')"
          prop="issueId"
        >
          <el-select
            v-model="rowInfo.versionStatus"
            :placeholder="$t('common.pleaseSlect')"
            clearable
            :disabled="disabled || !hasAuth()"
          >
            <el-option label="成功" value="成功"></el-option>
            <el-option label="失败" value="失败"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div class="dialogBtns">
        <el-button
          type="primary"
          v-if="!disabled && hasAuth()"
          @click="dialogConfirm"
          >{{ $t("platformRelease.confirm") }}</el-button
        >
        <el-button type="" class="cancel" @click="showDialog = false">{{
          $t("platformRelease.cancel")
        }}</el-button>
      </div>
    </el-dialog>
    <virusScanDetail ref="virusScanDetail" :reviewId="reviewId" />
    <verifySignatureDetail
      ref="verifySignatureDetail"
      :reviewId="reviewId"
      :hasReleaseAuth="hasReleaseAuth"
    />
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import PlatformTable from "../platformTable";
import {
  pubishProcessColumns,
  pubishProcessRepoColumns,
  pubishProcessAtColumns,
  virusScanColumns,
  verifySignatureCol,
  executeSbomResultCol,
  binaryVulnerabilityScanColumns,
  CAN_EXECUTE,
  EXECUTE_FAILED,
  EXECUTING,
  EXECUTE_SUCCESS,
  exportFile,
} from "../columns";
import { goToNotice } from '@/utils/until.js';
import { ISSUE_URL_EXAMPLE } from "@/assets/js/config.json";
import virusScanDetail from "./virusScanDetail.vue";
import verifySignatureDetail from "./verifySignatureDetail.vue";
import {
  apiClientInstant,
  releaseaJenkinsAddCveOrBugfix,
  releaseaJenkinsUpdateVersionStatus,
  releaseaJenkinsModifyCveOrBugfix,
  releaseaJenkinsStartModule,
  releaseaJenkinsCollectBugfix,
} from '@/api/api.ts';
import { PLATFORM_PUBLISH } from '@/api/url.ts';

import {
  START_MODULE,
  COLLECT_BUGFIX_RESULT,
  VERSION,
  RADIATEST_AT_TEST,
  REPO,
  GET_AT_TEST_ISO_URL,
  CVE_MANAGER,
  RADIA_VERSION_TEST,
  REVIEW_COMMENT_RESULT,
  CVRF_AND_UPDATE_INFO,
  PUSH_PUBLISH_BULLETIN,
  VIRUS_SCANNING,
  VULNERABILITY_SCANNING,
  VERIFY_SIGNATURE_RESULT,
  EXECUTE_SBOM_RESULT,
  taskSteps,
  taskUrl,
  reStartTaskUrls,
  jobNames,
  isTableHidden
} from './taskConfig.js';

const initInfo = {
  jenkinsJobExecStatusInfo: {},
  radiaTestInfo: {
    publishStatus: "",
    testResultUrl: "",
  },
};

const statusColor = {
  失败: "red",
  已完成: "lightGreen",
  发布中: "yellow",
  待验证: 'lightBlue',
  待办的: 'lightBlue',
};

const announcementStatusColors = {
    '未发布': "red",
    '已发布': "lightGreen",
  }

export default {
  name: "PublishingProcessComponent",
  props: {
    dataList: {
      type: Object,
      default: () => {
        return {
          jenkinsJobExecStatusInfo: {}
        };
      },
    },
    reviewId: {
      type: String,
      default: "",
    },
    projectId: {
      type: String,
      default: "",
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      baselineColumns: JSON.parse(JSON.stringify(pubishProcessColumns)),
      repoColumns: pubishProcessRepoColumns,
      atColumns: pubishProcessAtColumns,
      virusColumns: virusScanColumns,
      verifySignatureColumns: verifySignatureCol,
      binaryVulnerabilityScanColumns,
      executeSbomResultColumns: executeSbomResultCol,
      can_execute: CAN_EXECUTE,
      execute_failed: EXECUTE_FAILED,
      executing: EXECUTING,
      execute_success: EXECUTE_SUCCESS,
      repo: REPO,
      taskSteps,
      showDialog: false,
      issueInfo: {},
      baselineData: [],
      baselineFilterData: [],
      statusColor,
      operationColor: {
        refuse: "red",
        accept: "lightGreen",
      },
      rowInfo: {},
      taskUrl,
      jobNames,
      baselineSelections: [],
      radiaTestUrl: {},
      websock: null,
      deleteLoading: false,
      tableLoading: false,
      reStartTaskUrls,
      reveiwStatus: "",
      cveManagerErrorMessage: "",
      releaseTimer: {},
      disabled: false,
      cveAndBugfixFilters: {
        issueTitle: [],
        issueId: [],
        type: [],
        score: [],
        software: [],
        operations: [],
      },
      ISSUE_URL_EXAMPLE,
      iconImgSrc: require('@/assets/images/release/titleIcon.png'),
      isTableHidden,
    }
  },

  components: {
    PlatformTable,
    virusScanDetail,
    verifySignatureDetail,
  },
  watch: {
    dataList: {
      deep: true,
      handler: function (newVal) {
        this.init();
      },
    },
  },
  computed: {
    ...mapGetters(["getUser"]),
  },
  mounted() {},
  beforeUnmount() {
    const keys = Object.keys(this.releaseTimer)
    if(keys && keys.length) {
      keys.forEach(key => {
        this.clearReleaseInterval(key);
      })
    }
  },

  methods: {
    hasAuth() {
      return this.canHandle("publish:review") && this.hasReleaseAuth;
    },
    init() {
      this.formatDataList();
      this.startRadiaVersionTestTask();
      this.isInitInterval();
      this.reveiwStatus = this.reveiwStatus || this.dataList.reviewInfo.status;
      this.isDisabeld();
    },
    isDisabeld() {
      this.disabled =
        this.dataList.reviewInfo && this.dataList.reviewInfo.status === "完成";
    },
    getStatus(publishStatusProp) {
      const dataList = this.dataList;
      if (!dataList) return;
      if (publishStatusProp === REVIEW_COMMENT_RESULT) {
        // 判断 评审流程状态
        const curStatus = dataList.jenkinsJobExecStatusInfo
          ? dataList.jenkinsJobExecStatusInfo[publishStatusProp]
          : "";
        const status = this.getStatus(REPO);
        if (status === EXECUTE_SUCCESS && curStatus === CAN_EXECUTE) {
          return EXECUTING;
        } else {
          return curStatus;
        }
      } else {
        if (
          dataList.jenkinsJobExecStatusInfo &&
          dataList.jenkinsJobExecStatusInfo[publishStatusProp]
        ) {
          return dataList.jenkinsJobExecStatusInfo[publishStatusProp];
        } else {
          return "";
        }
      }
    },
    setStatus(prop, value) {
      this.dataList.jenkinsJobExecStatusInfo[prop] = value;
    },
    formatStatus(index, publishStatusProp) {
      // 导入测试repo执行成功后就可执行病毒扫描、漏洞二进制扫描、验签、sbom扫描
      const arr = [VIRUS_SCANNING, VULNERABILITY_SCANNING, VERIFY_SIGNATURE_RESULT, EXECUTE_SBOM_RESULT];
      const i = arr.includes(publishStatusProp) ? 5 : index;
      let flag = true;
      if (index === 0) {
        flag = false;
      } else {
        const prop = this.taskSteps[i - 1].publishStatusProp;
        const status1 = this.getStatus(publishStatusProp);
        const status2 = this.getStatus(prop);
        if (status1 === EXECUTE_SUCCESS || status2 === EXECUTE_SUCCESS) {
          flag = false;
        }
      }
      return flag;
    },
    getIconClass(publishStatusProp) {
      const status = this.getStatus(publishStatusProp);
      let iconClass = "";
      if (status === EXECUTE_SUCCESS) {
        iconClass = "el-icon-check";
      } else if (status === EXECUTING) {
        iconClass = "el-icon-loading";
      } else if (status === EXECUTE_FAILED) {
        iconClass = "el-icon-close";
      } else {
        iconClass = "icon notStarted";
      }
      return iconClass;
    },
    getBorderStyle(publishStatusProp) {
      const status = this.getStatus(publishStatusProp);
      if (status && (status === EXECUTE_SUCCESS || status === EXECUTE_FAILED)) {
        return true;
      } else {
        return false;
      }
    },
    formatDisabled(index, publishStatusProp, prop) {
      return this.formatStatus(index, publishStatusProp) || this.disabled;
    },
    handleAddRow() {
      this.dialogType = "addRow";
      this.issueInfo = {
        issueId: "",
        issuePr: "",
      };
      this.showDialog = true;
    },
    formatDataList() {
      this.baselineData = [];
      const { cve, bugfix } = this.dataList.cveAndBugfixes || {
        cve: [],
        bugfix: [],
      };
      this.getBaselineData(cve, bugfix);
      // 获取radiaTest AT结果和测试结果
      this.getRadiaTestInfo(this.dataList.radiaTestInfo);
    },
    getRadiaTestInfo(radiaTestInfo) {
      if (radiaTestInfo && radiaTestInfo.length) {
        radiaTestInfo.forEach((item) => {
          if (item.testType === "AT测试") {
            this.radiaTestUrl.AT = { ...item };
          } else {
            this.radiaTestUrl.version = { ...item };
          }
        });
      } else {
        this.radiaTestUrl = {
          AT: {},
          version: {},
        };
      }
    },
    formatBaselineDataColor() {
      this.baselineData = this.baselineData.map((item) => {
        return {
          ...item,
          statusColor: this.statusColor[item.status] || "lightBlue",
          operationColor: this.operationColor[item.operations] || "lightBlue",
          operation:
            item.operations === "accept"
              ? this.$t("platformRelease.Accepted")
              : item.operations === "refuse"
              ? this.$t("cve.rejected")
              : this.$t("feedBack.PendingProcessing"),
          noticeStatus: item.noticeStatus || '未发布',
          announcementStatusColor: announcementStatusColors[item.noticeStatus] || "lightBlue",
        };
      });
      this.formatBaselineCols();
      this.baselineFilterData = this.baselineData;
    },
    formatBaselineCols() {
      const props = ['issueTitle', 'issueId', 'type', 'score', 'software', 'sourceType', 'failMsg', 'sourceCodeTestName', 'versionStatus']
      props.forEach(prop => {
        const index = this.baselineColumns.findIndex(col => col.prop === prop)
        const filters = this.getBaselineFilters(prop)
        this.baselineColumns[index].filters = filters
      })
    },
    getBaselineFilters(prop) {
      const arr = this.baselineData.map(base => base[prop])
      const data = arr.filter((item, index) => item && arr.indexOf(item) === index);
      return data.map(d => {
        return {
          label: d,
          value: d
        }
      })
    },
    dialogConfirm() {
      if (this.dialogType === "addRow") {
        this.addBaselineData();
      } else if (this.dialogType === "versionStatus") {
        this.getVersionStatus();
      }
    },
    addBaselineData () {
      this.$refs.issueInfo.validate(valid => {
        if (valid) {
          const params = {
            reviewId: this.reviewId,
            operateType: '',
            ...this.issueInfo
          }
          releaseaJenkinsAddCveOrBugfix(
            {
              params
            }
          ).then(res => {
            if (res.code === 200) {
              this.baselineData = this.baselineData.concat(res.result)
              this.formatBaselineDataColor()
              this.showDialog = false
            } else {
              this.$message.error(res.message)
            }
          }).catch(error => {
            this.$message.error(error.message)
          })
        }
      })
    },
    getBaselineData(cve, bugfix) {
      this.baselineData = [];
      if (cve && cve.length) {
        this.baselineData = this.baselineData.concat(cve);
      }
      if (bugfix && bugfix.length) {
        this.baselineData = this.baselineData.concat(bugfix);
      }
      this.formatBaselineDataColor();
    },
    getVersionStatus() {
      const params = {
        issueId: this.rowInfo.issueId,
        reviewId: this.rowInfo.reviewId,
        status: this.rowInfo.versionStatus,
        operateType: "",
      };
      releaseaJenkinsUpdateVersionStatus(
        params
      ).then((res) => {
        if (res.code === 200) {
          const tmp = this.baselineData.find(
            (item) => item.id === this.rowInfo.id
          );
          tmp.versionStatus = this.rowInfo.versionStatus;
          this.showDialog = false;
        }
      });
    },
    selectionChange(val) {
      this.baselineSelections = val;
    },
    handleCveOrBugStatus(status) {
      if (!this.baselineSelections || !this.baselineSelections.length) {
        this.$message.warning(this.$t("platformRelease.PleaseSelectData"));
        return;
      }
      const param = {
        ids: this.baselineSelections.map((item) => item.id).join(","),
        reviewId: this.reviewId,
        operations: status,
        operateType: "",
      };
      releaseaJenkinsModifyCveOrBugfix(
        {
          data: param
        }
      ).then((res) => {
        if (res.code === 200) {
          this.$emit("refresh");
        }
      });
    },
    goPath(item) {
      const url = item.testResultUrl || item.repoUrl || item.url;
      if (url && url.trim().startsWith("http")) {
        goToNotice(url);
      }
    },
    handleVersionStatus(val) {
      this.dialogType = "versionStatus";
      this.rowInfo = { ...val.data };
      this.showDialog = true;
    },

    
  }
}
</script>
<style lang="less" scoped>
@import "../common.less";
.PublishingProcessComponent {
  padding-top: 20px;
  .platformCveTable {
    position: relative;
    .table-failed {
      width: 100%;
      position: absolute;
      z-index: 2000;
      background-color: rgba(255, 255, 255, 0.9);
      margin: 0;
      top: 0;
      right: 0;
      bottom: 0;
      display: flex;
      justify-content: center;
      align-items: center;
      .failed {
        text-align: center;
        .txt {
          color: #f56c6c;
          font-size: 14px;
          display: flex;
          margin-bottom: 10px;
          .el-icon-error {
            font-size: 20px;
            margin-right: 10px;
          }
        }
        .el-button {
          padding: 6px 8px;
          border-radius: 4px;
          font-size: 14px;
        }
      }
    }
  }
}
</style>

<style lang="less">
.PublishingProcessComponent {
  .platformReleaseTable-container {
    .el-table {
      max-height: none;
      .el-table__body-wrapper {
        max-height: 300px;
        overflow-y: auto;
      }
    }
  }
}
.el-dialog.releaseDialog{
  .el-form{
    .issue{
      display: flex;
      .el-button{
        padding: 6px 8px;
        border-radius: 4px;
        font-size: 14px;
        margin-left: 15px;
        color: #4971FF;
      }
    }
  }
}
</style>
