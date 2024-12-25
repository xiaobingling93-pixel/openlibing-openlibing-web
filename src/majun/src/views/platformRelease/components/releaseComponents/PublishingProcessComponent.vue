<template>
  <div class="PublishingProcessComponent">
    <tag-status
      v-if="dataList.reviewInfo && dataList.reviewInfo.hasTag === '1'"
      :reviewId="reviewId"
      :hasReleaseAuth="hasReleaseAuth"
      :dataList="dataList"
      :tagStatus="getStatus(executeTag)"
      :iconClass="getIconClass(executeTag)"
      :borderStyle="getBorderStyle(executeTag)"
      @refresh="() => { $emit('refresh') }"
    />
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
              @click="handleExport"
              :loading="deleteLoading"
              :disabled="!baselineData || !baselineData.length"
              >{{ $t("platformRelease.exportList") }}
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
      :visible.sync="showDialog"
      :title="
        dialogType === 'addRow'
          ? $t('platformRelease.AddData')
          : $t('platformRelease.SetVersionStatus')
      "
      width="730px"
      custom-class="releaseDialog"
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
            <el-option label="same" value="same"></el-option>
            <el-option label="not same" value="not same"></el-option>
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
import { mapGetters } from "pinia";
import PlatformTable from "../platformTable";
import {
  pubishProcessColumns,
  pubishProcessRepoColumns,
  pubishProcessAtColumns,
  virusScanColumns,
  verifySignatureCol,
  executeSbomResultCol,
  binaryVulnerabilityScanColumns,
  OPERATE_TYPE,
  CAN_EXECUTE,
  EXECUTE_FAILED,
  EXECUTING,
  EXECUTE_SUCCESS,
  exportFile,
} from "../columns";
import { getPlatformReleaseInfo } from "@/majun/src/api/home";
import { windowOpenNewTab } from "@/majun/src/utils/until";
import { ISSUE_URL_EXAMPLE } from "@/majun/src/assets/js/config.json";
import virusScanDetail from "./virusScanDetail.vue";
import verifySignatureDetail from "./verifySignatureDetail.vue";
import tagStatus from "./tagStatus.vue";
import axios from "@/majun/src/api/interceptor.ts";
import { platformRelease } from "@/majun/src/api/apiConfig";

import {
  EXECUTE_TAG,
  START_MODULE,
  COLLECT_BUGFIX_RESULT,
  BASELINE,
  VERSION,
  RADIATEST_AT_TEST,
  REPO,
  GET_AT_TEST_ISO_URL,
  RADIA_AT_TEST,
  CVE_MANAGER,
  RADIA_VERSION_TEST,
  REVIEW,
  REVIEW_COMMENT_RESULT,
  CVRF_AND_UPDATE_INFO,
  PUSH_PUBLISH_BULLETIN,
  VIRUS_SCANNING,
  PUBLICITY_ISSUE_ADDRESS_RESULT,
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

export default {
  name: "PublishingProcessComponent",
  props: {
    dataList: {
      type: Object,
      default: () => {
        return {};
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
      iconImgSrc: require('@/majun/src/assets/images/release/titleIcon.png'),
      isTableHidden,
      executeTag: EXECUTE_TAG
    }
  },

  components: {
    PlatformTable,
    virusScanDetail,
    verifySignatureDetail,
    tagStatus,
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
  beforeDestroy() {
    const keys = Object.keys(this.releaseTimer)
    if(keys && keys.length) {
      keys.forEach(key => {
        this.clearReleaseInterval(key);
      })
    }
  },

  methods: {
    hasAuth() {
      return !this.canHandle("publish:review") && this.hasReleaseAuth;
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
        };
      });
      this.formatBaselineCols()
      this.baselineFilterData = this.baselineData;
    },
    formatBaselineCols() {
      const props = ['issueTitle', 'issueId', 'type', 'score', 'software', 'sourceType', 'failMsg']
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
          const param = {
            reviewId: this.reviewId,
            operateType: '',
            ...this.issueInfo
          }
          getPlatformReleaseInfo(
            '/publish/jenkins/addCveOrBugfix',
            'post',
            {},
            param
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
      const param = {
        issueId: this.rowInfo.issueId,
        reviewId: this.rowInfo.reviewId,
        status: this.rowInfo.versionStatus,
        operateType: "",
      };
      getPlatformReleaseInfo(
        "/publish/jenkins/updateVersionStatus",
        "post",
        {},
        param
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
      const url = "/publish/jenkins/batchModifyCveOrBugfixOperations";
      getPlatformReleaseInfo(url, "post", param).then((res) => {
        if (res.code === 200) {
          this.$emit("refresh");
        }
      });
    },
    goPath(item) {
      const url = item.testResultUrl || item.repoUrl || item.url;
      if (url && url.trim().startsWith("http")) {
        windowOpenNewTab(url);
      }
    },
    handleVersionStatus(val) {
      this.dialogType = "versionStatus";
      this.rowInfo = { ...val.data };
      this.showDialog = true;
    },

    // 触发jenkins获取cveList
    startCveListTask() {
      const url = "/publish/jenkins/startModule";
      const param = {
        jobName: "start-module",
        versionNum: this.dataList.reviewInfo.versionNum,
        reviewId: this.reviewId,
        operateType: "",
      };
      getPlatformReleaseInfo(url, "post", param)
        .then((res) => {
          if (res.code === 200) {
            this.tableLoading = true;
            this.startReleaseInterval(START_MODULE);
          } else {
            this.$message.error(res.message);
          }
        })
        .catch((err) => {
          this.$message.error(err.message);
        });
    },

    // 触发收集CVE
    startCollectCVETask() {
      const url = "/publish/platformRelease/startModule";
      const param = {
        reviewId: this.reviewId,
      };
      getPlatformReleaseInfo(url, "post", {}, param)
        .then((res) => {
          if (res.code === 200) {
            this.setStatus(START_MODULE, res.result);
            if (res.result !== EXECUTE_SUCCESS) {
              this.tableLoading = true;
              this.startReleaseInterval(START_MODULE);
            } else {
              this.$message.success(res.message);
            }
          } else {
            this.$message.error(res.message);
          }
        })
        .catch((err) => {
          this.$message.error(err.message);
        });
    },

    // 触发收集Bugfix
    startCollectBugfixTask() {
      const url = "/publish/platformRelease/collectBugfix";
      const param = {
        reviewId: this.reviewId,
      };
      getPlatformReleaseInfo(url, "post", {}, param)
        .then((res) => {
          if (res.code === 200) {
            this.setStatus(COLLECT_BUGFIX_RESULT, res.result);
            if (res.result !== EXECUTE_SUCCESS) {
              this.tableLoading = true;
              this.startReleaseInterval(COLLECT_BUGFIX_RESULT);
            } else {
              this.$message.success(res.message);
            }
          } else {
            this.$message.error(res.message);
          }
        })
        .catch((err) => {
          this.$message.error(err.message);
        });
    },

    // 触发需求基线
    startBaselineTask(url, publishStatusProp) {
      const param = {
        reviewId: this.reviewId,
        operateType: "",
      };
      getPlatformReleaseInfo(url, "post", {}, param).then((res) => {
        if (res.code === 200) {
          this.dataList = {
            ...initInfo,
            ...this.dataList,
          };
          this.setStatus(publishStatusProp, EXECUTE_SUCCESS);
          this.$emit("refresh");
        } else {
          this.$message.error(res.message);
        }
      });
    },
    // 触发版本检查
    startVersionTask(url, publishStatusProp, prop) {
      if (!this.baselineSelections || !this.baselineSelections.length) {
        this.$message.warning("请选择cve或bugfix");
        return;
      }
      const ids = this.baselineSelections.length
        ? this.baselineSelections.map((item) => item.id)
        : [];
      const param = {
        operateType: "",
      };
      const data = {
        jobName: this.jobNames[prop],
        versionNum: this.dataList.reviewInfo.versionNum,
        reviewId: this.reviewId,
        ids,
      };
      getPlatformReleaseInfo(url, "post", data, param).then((res) => {
        if (res.code === 200) {
          this.dataList = {
            ...initInfo,
            ...this.dataList,
          };
          this.setStatus(VERSION, res.result);
          if (res.result !== EXECUTE_SUCCESS) {
            this.startReleaseInterval(publishStatusProp);
          } else {
            this.$message.success(res.message);
          }
        } else {
          this.$message.error(res.message);
        }
      });
    },
    // 触发测试repo
    startRepoTask(url, publishStatusProp, prop) {
      const ids = this.baselineSelections.length
        ? this.baselineSelections.map((item) => item.id)
        : [];
      const param = {
        operateType: "",
      };
      const data = {
        jobName: this.jobNames[prop],
        versionNum: this.dataList.reviewInfo.versionNum,
        reviewId: this.reviewId,
        ids,
        action: "create_or_update",
      };
      getPlatformReleaseInfo(url, "post", data, param).then((res) => {
        if (res.code === 200) {
          this.dataList = {
            ...initInfo,
            ...this.dataList,
          };
          this.setStatus(REPO, res.result);
          if (res.result !== EXECUTE_SUCCESS) {
            this.startReleaseInterval(publishStatusProp);
          } else {
            this.$message.success(res.message);
          }
        } else {
          this.$message.error(res.message);
        }
      });
    },
    // 触发AT测试
    startAtTestTask(url, publishStatusProp) {
      const param = {
        reviewId: this.reviewId,
      };
      getPlatformReleaseInfo(url, "post", {}, param).then((res) => {
        if (res.code === 200) {
          this.dataList = {
            ...initInfo,
            ...this.dataList,
          };
          const result = res.result[publishStatusProp];
          this.setStatus(publishStatusProp, result);
          if (result !== EXECUTE_SUCCESS) {
            this.startReleaseInterval(publishStatusProp);
          } else {
            this.$message.success(res.message);
          }
        } else {
          this.$message.error(res.message);
        }
      });
    },
    // 触发同步到公示链接
    startPublicityIssueAddressTask(url, publishStatusProp) {
      const param = {
        reviewId: this.reviewId,
      };
      getPlatformReleaseInfo(url, "post", {}, param).then((res) => {
        if (res.code === 200) {
          this.$emit("refresh");
        } else {
          this.$message.error(res.message);
        }
      });
    },
    // 触发病毒扫描
    startVirusScanTask(url, publishStatusProp) {
      const param = {
        reviewId: this.reviewId,
      };
      getPlatformReleaseInfo(url, "post", {}, param).then((res) => {
        if (res.code === 200) {
          this.dataList = {
            ...initInfo,
            ...this.dataList,
          };
          this.setStatus(publishStatusProp, res.result[publishStatusProp]);
          this.startReleaseInterval(publishStatusProp);
        } else {
          this.$message.error(res.message);
        }
      });
    },
    // 触发漏洞二进制扫描
    startVulnScanTask() {
      if (this.formatFlag(VULNERABILITY_SCANNING)) {
        return false;
      }
      if (this.getStatus(REPO) === EXECUTE_SUCCESS) {
        const param = {
          reviewId: this.reviewId,
        };
        const url = "/publish/jenkins/binaryVulnerabilityScanning";
        getPlatformReleaseInfo(url, "post", {}, param).then((res) => {
          if (res.code === 200) {
            this.startReleaseInterval(VULNERABILITY_SCANNING);
            this.setStatus(VULNERABILITY_SCANNING, EXECUTING);
          } else {
            this.$message.error(res.message);
          }
        });
      }
    },
    // 执行验签
    startVerifySignatureTask(url, publishStatusProp) {
      const param = {
        reviewId: this.reviewId
      };
      getPlatformReleaseInfo(url, "post", {}, param).then((res) => {
        if (res.code === 200) {
          this.dataList = {
            ...initInfo,
            ...this.dataList,
          };
          this.setStatus(publishStatusProp, EXECUTING);
          this.startReleaseInterval(publishStatusProp);
        } else {
          this.$message.error(res.message);
        }
      });
    },
    // 执行Sbom扫描
    startExecuteSbomResultTask(url, publishStatusProp) {
      const param = {
        reviewId: this.reviewId
      };
      getPlatformReleaseInfo(url, "post", {}, param).then((res) => {
        if (res.code === 200) {
          this.dataList = {
            ...initInfo,
            ...this.dataList,
          };
          this.setStatus(publishStatusProp, EXECUTING);
          this.startReleaseInterval(publishStatusProp);
        } else {
          this.$message.error(res.message);
        }
      });
    },
    // 触发radiaTest版本测试
    startRadiaVersionTestTask() {
    },

    // 开启定时器
    startReleaseInterval(publishStatusProp) {
      this.clearReleaseInterval(publishStatusProp);
      this.releaseTimer[publishStatusProp] = setInterval(() => {
        this.startTasks(publishStatusProp);
      }, 3 * 60 * 1000);
    },

    startTasks(publishStatusProp) {
      if (publishStatusProp === START_MODULE) {
        // cve列表
        this.getCveResult(publishStatusProp);
      } else if (publishStatusProp === COLLECT_BUGFIX_RESULT) {
        // bugfix列表
        this.getBugfixResult(publishStatusProp);
      } else if (publishStatusProp === VERSION) {
        // 版本检查
        this.getVersionResult(publishStatusProp);
      } else if (publishStatusProp === RADIATEST_AT_TEST) {
        // AT测试
        this.getRadiaTestResult(publishStatusProp);
      } else if (publishStatusProp === REPO) {
        // 测试repo
        this.getRepoResult(publishStatusProp);
      } else if (publishStatusProp === VIRUS_SCANNING) {
        // 病毒扫描
        this.getVirusScanningResult(publishStatusProp);
      } else if (publishStatusProp === VULNERABILITY_SCANNING) {
        // 漏洞二进制扫描
        this.getVulnScanningResult(publishStatusProp);
      } else if (publishStatusProp === RADIA_VERSION_TEST) {
        // rediaTest版本测试
        this.getRadiaTestResult(publishStatusProp);
      } else if (publishStatusProp === CVRF_AND_UPDATE_INFO) {
        // cvrf及updateinfo同步
        this.getCvrfAndUpdateinfoResult(publishStatusProp);
      } else if (publishStatusProp === PUSH_PUBLISH_BULLETIN) {
        // 发布归档
        this.getPublishResult(publishStatusProp);
      } else if (publishStatusProp === VERIFY_SIGNATURE_RESULT) {
        // 验签
        this.getVerifySignatureResult(publishStatusProp);
      } else if (publishStatusProp === EXECUTE_SBOM_RESULT) {
        // sbom扫描
        this.getExecuteSbomResult(publishStatusProp);
      }
    },

    // 清除定时器
    clearReleaseInterval(prop) {
      if (this.releaseTimer[prop]) {
        clearInterval(this.releaseTimer[prop]);
        this.releaseTimer[prop] = null;
      }
    },

    // 获取cve列表
    getCveResult(publishStatusProp) {
      const url = "/publish/jenkins/scheduledQueryCveList";
      const param = {
        reviewId: this.reviewId,
      };
      getPlatformReleaseInfo(url, "post", {}, param, true).then((res) => {
        if (res && res.code === 200) {
          const data = JSON.parse(res.result);
          const { status, cve, bugfix } = data;
          if (
            status[publishStatusProp] === EXECUTE_SUCCESS &&
            (cve || bugfix)
          ) {
            this.clearReleaseInterval(publishStatusProp);
            this.dataList.cveAndBugfixes = {
              cve: cve || [],
              bugfix: bugfix || [],
            };
            this.tableLoading = false;
            this.deleteLoading = false;
          }
          this.setStatus(publishStatusProp, status[publishStatusProp]);
        }
      });
    },

    // 获取bugfix列表
    getBugfixResult() {
      const url = "/publish/jenkins/scheduledQueryCveList";
      const param = {
        reviewId: this.reviewId,
      };
      getPlatformReleaseInfo(url, "post", {}, param, true).then((res) => {
        if (res && res.code === 200) {
          this.$emit("refresh");
        }
      });
    },

    // 获取版本检查结果
    getVersionResult(publishStatusProp) {
      const url = "/publish/jenkins/scheduledQueryCheckVersionsResult";
      const param = {
        reviewId: this.reviewId,
      };
      getPlatformReleaseInfo(url, "post", {}, param, true).then((res) => {
        if (res && res.code === 200) {
          const data = JSON.parse(res.result);
          const { cve, bugfix, status } = data;
          if (
            status[publishStatusProp] === EXECUTE_SUCCESS ||
            status[publishStatusProp] === EXECUTE_FAILED
          ) {
            this.clearReleaseInterval(publishStatusProp);
            this.dataList.cveAndBugfixes = {
              cve: cve || [],
              bugfix: bugfix || [],
            };
          }
          this.setStatus(publishStatusProp, status[publishStatusProp]);
        }
      });
    },

    // 获取AT测试结果、获取radiaTest—版本测试结果
    getRadiaTestResult() {},

    // 获取测试repo结果
    getRepoResult(publishStatusProp) {
      const url = "/publish/jenkins/scheduledTestRepoResult";
      const param = {
        reviewId: this.reviewId,
      };
      getPlatformReleaseInfo(url, "post", {}, param, true).then((res) => {
        if (res && res.code === 200) {
          const data = JSON.parse(res.result);
          const { repo, status } = data;
          if (
            status[publishStatusProp] === EXECUTE_SUCCESS ||
            status[publishStatusProp] === EXECUTE_FAILED
          ) {
            this.clearReleaseInterval(publishStatusProp);
            this.dataList.testingRepos = repo;
          }
          this.setStatus(publishStatusProp, status[publishStatusProp]);
        }
      });
    },

    // 获取病毒扫描结果
    getVirusScanningResult(publishStatusProp) {
      const url = "/publish/jenkins/queryVirusScanningResult";
      const param = {
        reviewId: this.reviewId,
      };
      getPlatformReleaseInfo(url, "post", {}, param, true).then((res) => {
        if (res && res.code === 200) {
          const data = JSON.parse(res.result);
          const { virusScanResult, status } = data;
          if (
            status[publishStatusProp] === EXECUTE_SUCCESS ||
            status[publishStatusProp] === EXECUTE_FAILED
          ) {
            this.clearReleaseInterval(publishStatusProp);
            this.dataList.virusScanResultData = [virusScanResult];
          }
          this.setStatus(publishStatusProp, status[publishStatusProp]);
        }
      });
    },

    // 获取二进制漏洞扫描结果
    getVulnScanningResult(publishStatusProp) {
      const url = "/publish/jenkins/queryBinaryVulnerabilityScanResult";
      const param = {
        reviewId: this.reviewId,
      };
      getPlatformReleaseInfo(url, "post", {}, param, true).then((res) => {
        if (res && res.code === 200 && res.result) {
          this.clearReleaseInterval(publishStatusProp)
          this.setStatus(publishStatusProp, EXECUTE_SUCCESS)
          this.dataList.reviewInfo.binaryVulnerabilityScanResult = res.result ? JSON.parse(res.result) : []

          // 二进制扫描成功后 实时获取radiaTest版本结果
          this.startRadiaVersionTestTask();
        }
      });
    },

    // 获取验签结果
    getVerifySignatureResult(publishStatusProp) {
      const url = "/publish/platformRelease/verifySignatureResult";
      const param = {
        reviewId: this.reviewId
      };
      getPlatformReleaseInfo(url, "post", {}, param, true).then((res) => {
        if (res && res.code === 200) {
          const { verifySignature, verifySignatureResult } = res.result;
          const verifySignatureData = verifySignature
            ? JSON.parse(verifySignature)
            : {};
          if (
            verifySignatureResult === EXECUTE_SUCCESS ||
            verifySignatureResult === EXECUTE_FAILED
          ) {
            this.clearReleaseInterval(publishStatusProp);
            this.dataList.verifySignatureResultData = [verifySignatureData];
          }
          this.setStatus(publishStatusProp, verifySignatureResult);
        }
      });
    },

    // 获取Sbom扫描结果
    getExecuteSbomResult(publishStatusProp) {
      const url = "/publish/platformRelease/executeSbomResult";
      const param = {
        reviewId: this.reviewId
      };
      getPlatformReleaseInfo(url, "post", {}, param, true).then((res) => {
        if (res && res.code === 200) {
          const { sbomReleaseDetails, executeSbomResult } = res.result;
          if (
            executeSbomResult === EXECUTE_SUCCESS ||
            executeSbomResult === EXECUTE_FAILED
          ) {
            this.clearReleaseInterval(publishStatusProp);
            let tableData = []
            const data = sbomReleaseDetails
              ? JSON.parse(sbomReleaseDetails)
              : {};
            for (const [key, value] of Object.entries(data)) {
              tableData.push({ label: key, url: value });
            }
            this.dataList.executeSbomResultData = tableData;
          }
          this.setStatus(publishStatusProp, executeSbomResult);
        }
      });
    },

    // 获取发布归档结果
    getPublishResult(publishStatusProp) {
      const url = "/publish/platformRelease/publishArchiveResult";
      const param = {
        reviewId: this.reviewId,
      };
      getPlatformReleaseInfo(url, "post", {}, param, true).then((res) => {
        if (res && res.code === 200) {
          const data = JSON.parse(res.result);
          const { archiveAddress, warehouseAddress, status } = data;
          if (
            status[publishStatusProp] === EXECUTE_SUCCESS ||
            status[publishStatusProp] === EXECUTE_FAILED
          ) {
            this.clearReleaseInterval(publishStatusProp);
            this.$emit("getPublishAddress", archiveAddress, warehouseAddress);
          }
          this.setStatus(publishStatusProp, status[publishStatusProp]);
        }
      });
    },

    startTask(prop, publishStatusProp, fnName) {
      const url = this.taskUrl[prop];
      this[fnName](url, publishStatusProp, prop);
    },

    formatFlag(prop) {
      const { jenkinsJobExecStatusInfo } = this.dataList;
      const flag = jenkinsJobExecStatusInfo
        ? jenkinsJobExecStatusInfo[prop]
        : "";
      return flag === EXECUTE_SUCCESS || flag === EXECUTING;
    },
    getTestEmailResult() {
      if (this.formatFlag("sendEmail")) {
        return false;
      }
      // 当radiaTest的AT测试有结果时，触发生成转测邮件
      if (this.dataList.radiaTestInfo && this.dataList.radiaTestInfo.length) {
        const url = this.taskUrl["email"];
        const param = {
          jobName: this.jobNames["email"],
          versionNum: this.dataList.reviewInfo.versionNum,
          reviewId: this.reviewId,
          pkgFamily: "",
          action: "",
          email: "",
        };
        getPlatformReleaseInfo(url, "post", param).then(() => {});
      }
    },
    getCveManager(flag) {
      if (this.formatFlag(CVE_MANAGER)) {
        return false;
      }
      // 当漏洞二进制扫描执行成功时，触发生成安全公告
      if (this.getStatus(VULNERABILITY_SCANNING) === EXECUTE_SUCCESS) {
        const url = this.taskUrl["cveManager"];
        getPlatformReleaseInfo(
          url,
          "post",
          {},
          {
            reviewId: this.reviewId,
            projectId: this.projectId,
            operateType: flag || "",
          }
        )
          .then((res) => {
            if (res.code === 200) {
              this.formatJenkinsStatus(res.result);
              this.cveManagerErrorMessage = "";
              // 生成安全公告执行成功后 实时获取radiaTest版本结果
              this.startReleaseInterval(RADIA_VERSION_TEST);
            } else if (res.code === 400) {
              // 执行失败
              this.cveManagerErrorMessage = res.message;
              this.setStatus(CVE_MANAGER, EXECUTE_FAILED);
            } else {
              this.$message.warning(res.message);
            }
          })
          .catch((err) => {
            this.$message.error(err.message);
          });
      }
    },
    getFilterOptions(info) {
      const data = {
        type: info.queryField,
        count: 0,
        data:  [],
      };
      this.$refs["platformTable"].setOptions(data);
    },
    filter({ name, data }) {
      this.baselineFilterData = this.baselineData
      const prop = name;
      const Arr = data.map((item) => item.value);
      this.cveAndBugfixFilters[prop] = Arr;
      this.getCveAndBugfixFilters();
    },
    getCveAndBugfixFilters() {
      const objects = this.cveAndBugfixFilters;
      const objectArray = Object.keys(objects).map(key => ({ key, value: objects[key] }));
      const newArr = objectArray.sort(this.compareArraysByLength);
      let newObject = {};
      newArr.forEach(item => newObject[item.key] = item.value);
      const keys = Object.keys(newObject);
      if(keys && keys.length) {
        keys.forEach(key => {
          if(newObject[key] && newObject[key].length) {
            this.baselineFilterData = this.baselineFilterData.filter(d => newObject[key].includes(d[key]));
          }
        })
      }
    },
    // 根据数组长度排序的比较函数
    compareArraysByLength(a, b) {
      // 获取数组长度
      const lengthA = a.value.length;
      const lengthB = b.value.length;
      // 比较长度
      if (lengthA > lengthB) {
        return -1;
      }
      if (lengthA < lengthB) {
        return 1;
      }
      return 0;
    },
    goIssueUrl(rowInfo) {
      if (rowInfo.data.issueUrl) {
        windowOpenNewTab(rowInfo.data.issueUrl);
      }
    },
    // 失败重新执行
    reStartTask({ publishStatusProp, urlProp, refresh }) {
      if (publishStatusProp === CVE_MANAGER) {
        this.getCveManager();
      } else {
        const url = this.reStartTaskUrls[publishStatusProp];
        getPlatformReleaseInfo(
          url,
          "post",
          {},
          {
            reviewId: this.reviewId,
            operateType: "",
          }
        )
          .then((res) => {
            if (res.code === 200) {
              this.setStatus(publishStatusProp, EXECUTING);
              if (publishStatusProp !== GET_AT_TEST_ISO_URL) {
                const radiaTestInfo = this.dataList.radiaTestInfo;
                const index = radiaTestInfo.findIndex(
                  (item) => item.testType === res.result.testType
                );
                radiaTestInfo.splice(index, 1, res.result);
                this.dataList.radiaTestInfo = radiaTestInfo;
                // 重新执行后 启动定时器获取radiaTest执行结果
                this.startReleaseInterval(publishStatusProp);
              }
            } else {
              this.$message.warning(res.message);
            }
          })
          .catch((err) => {
            this.$message.error(err.message);
          });
      }
    },
    formatJenkinsStatus(obj) {
      const jenkinsJobExecStatusInfo = this.dataList.jenkinsJobExecStatusInfo;
      this.dataList.jenkinsJobExecStatusInfo = {
        ...jenkinsJobExecStatusInfo,
        ...obj,
      };
    },
    isInitInterval() {
      let hasExecuting = false;
      const jenkinsJobExecStatusInfo = this.dataList.jenkinsJobExecStatusInfo;
      const keys = Object.keys(jenkinsJobExecStatusInfo);
      for (let i = 0; i < keys.length; i++) {
        if (jenkinsJobExecStatusInfo[keys[i]] === EXECUTING) {
          this.startTasks(keys[i]);
          this.startReleaseInterval(keys[i]);
        }
      }
    },
    handleDelete() {
      if (!this.baselineSelections || !this.baselineSelections.length) {
        this.$message.warning(this.$t("platformRelease.PleaseSelectData"));
        return;
      }
      const url = this.taskUrl["repo"];
      const ids = this.baselineSelections.map((item) => item.id);
      const data = {
        jobName: this.jobNames["repo"],
        versionNum: this.dataList.reviewInfo.versionNum,
        reviewId: this.reviewId,
        ids,
        action: "delete",
      };
      getPlatformReleaseInfo(url, "post", data).then((res) => {
        if (res.code === 200) {
          // 删除成功后开启定时任务，实时获取更新后的cveList
          this.deleteLoading = true;
          this.tableLoading = true;
          this.startReleaseInterval(START_MODULE);
        } else {
          this.$message.warning(res.message);
        }
      });
    },
    handleExport() {
      if (!this.baselineData.length) {
        return;
      }
      axios({
        url: `${platformRelease}/publish/export/exportAllCveAndBugfix`,
        method: "post",
        responseType: "blob",
        params: {
          reviewId: this.reviewId,
        },
        headers: { hide: true },
      }).then((res) => {
        if (res) {
          exportFile(res, "cve&bugfix报表.xlsx");
        }
      });
    },
    openVulnerabilityDialog (data) {
      this.$router.push({
        path: '/vulnerabilityScanning/reportDetail/taskOverview',
        query: {
          id: data.data.task_id,
          fileName: data.data.name,
          isUpdate: '1',
          reviewId: this.reviewId
        }
      })
    },
    openVirusScanDialog(val) {
      this.$refs.virusScanDetail.showDialog = true;
      this.$refs.virusScanDetail.getTableData(val.prop);
    },
    openVerifySignatureDialog(val) {
      this.$refs.verifySignatureDetail.showDialog = true;
      this.$refs.verifySignatureDetail.getTableData(val.prop);
    },
    openSbomScan(val) {
      this.goPath(val.data)
    },
    toggleTableShow(prop) {
      this.isTableHidden[prop] = !this.isTableHidden[prop];
    },
    getIssueId () {
      if (!this.issueInfo.issuePr) {
        this.$message.warning(this.$t('platformRelease.plsEnterPrLink'))
        return
      }
      const url = '/publish/platformRelease/generateIssueByPr'
      getPlatformReleaseInfo(url, 'post', {}, {
        prUrl: this.issueInfo.issuePr
      }, true).then(res => {
        if (res.code === 200) {
          this.issueInfo.issueId = res.result
        } else {
          this.$message.error(res.message)
        }
      })
    },
    getTableColumns(prop) {
      return this[prop]
    },
    getTableDialog(prop, val) {
      this[prop](val)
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
