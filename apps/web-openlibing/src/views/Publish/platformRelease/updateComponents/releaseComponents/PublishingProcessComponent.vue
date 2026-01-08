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
              <statusIcon :status="getIconClass(step.publishStatusProp)" />
            </div>
          </template>
          <div v-else class="icon notStarted"></div>
          <div class="name">{{ $t(step.name) }}：</div>
          <el-button
            v-if="hasAuth()"
            :disabled="formatDisabled(index, step.publishStatusProp, step.prop)"
            @click="startTask(step.prop, step.publishStatusProp, step.fnName)"
          >
            <el-icon v-if="getStatus(step.publishStatusProp) === executing">
              <VideoPause />
            </el-icon>
            <el-icon v-else>
              <VideoPlay />
            </el-icon>
            {{ $t('platformRelease.execute') }}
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
      <div class="publish-table">
        <div class="tableTitle">
          <div class="txt">
            <img :src="iconImgSrc" alt="" />
            <span>{{ $t('platformRelease.requirementBaseline') }}</span>
          </div>
          <div class="buttons">
            <el-button
              v-if="hasAuth()"
              type="primary"
              :disabled="disabled"
              @click="handleCveOrBugStatus('accept')"
              >{{ $t('platformRelease.BatchAcceptance') }}</el-button
            >
            <el-button
              v-if="hasAuth()"
              type="danger"
              :disabled="disabled"
              @click="handleCveOrBugStatus('refuse')"
              >{{ $t('platformRelease.BatchReject') }}</el-button
            >
            <el-button
              v-if="hasAuth()"
              @click="handleDelete"
              :loading="deleteLoading"
              :disabled="getStatus(repo) !== execute_success || disabled"
              >{{ $t('platformRelease.DeleteRepoSource') }}
            </el-button>
            <el-button
              v-if="hasAuth()"
              @click="handleUpdateTransferTestSourceCode"
              :loading="deleteLoading"
              :disabled="!baselineData || !baselineData.length"
              >{{ $t('platformRelease.updateTransferTestSourceCode') }}
            </el-button>
            <el-button
              v-if="hasAuth()"
              @click="handleExport"
              :loading="deleteLoading"
              :disabled="!baselineData || !baselineData.length"
              >{{ $t('platformRelease.exportList') }}
            </el-button>
            <el-button
              v-if="hasAuth()"
              @click="handleUpdateAnnouncementStatus"
              :loading="deleteLoading"
              :disabled="!baselineData || !baselineData.length"
              >{{ $t('platformRelease.updateAnnouncementStatus') }}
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
        class="publish-table"
        v-if="dataList && dataList.testingRepos && dataList.testingRepos.length"
      >
        <div class="tableTitle">
          <div class="txt">
            <img :src="iconImgSrc" alt="" />
            <span>{{ $t('platformRelease.TestRepoSource') }}</span>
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
          :class="[
            'stepItem',
            { notStarted: formatStatus(index, step.publishStatusProp) },
          ]"
        >
          <div class="itemContent">
            <template v-if="getStatus(step.publishStatusProp)">
              <div :class="['icon', getStatus(step.publishStatusProp)]">
                <statusIcon :status="getIconClass(step.publishStatusProp)" />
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
                <el-icon v-if="getStatus(step.publishStatusProp) === executing">
                  <VideoPause />
                </el-icon>
                <el-icon v-else>
                  <VideoPlay />
                </el-icon>
                {{ $t('platformRelease.execute') }}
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
                    : ''
                }}
              </span>
              <span
                class="sub-name"
                v-if="step.hasResult"
                style="margin-left: 20px; font-weight: normal"
              >
                {{
                  radiaTestUrl[step.urlProp]
                    ? radiaTestUrl[step.urlProp].testMsg
                    : ''
                }}
              </span>
              <span
                v-if="
                  step.refresh &&
                  getStatus(step.publishStatusProp) === execute_failed
                "
                class="sub-name error"
              >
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
                <el-button type="text" @click="reStartTask(step)">
                  <el-icon><RefreshRight /></el-icon>
                </el-button>
              </el-tooltip>
            </div>
          </div>
          <div class="itemTable">
            <div
              :class="[
                'vertical-line',
                { solid: getBorderStyle(step.publishStatusProp) },
              ]"
              v-if="index < taskSteps.length - 1"
            ></div>
            <template v-if="step.taskResultTable">
              <div
                class="publish-table"
                v-if="
                  dataList &&
                  dataList[step.taskResultTable.dataProp] &&
                  dataList[step.taskResultTable.dataProp].length
                "
              >
                <div class="tableTitle">
                  <div class="txt">
                    <img :src="iconImgSrc" alt="" />
                    <span>{{ $t(step.taskResultTable.title) }}</span>
                  </div>
                  <div
                    class="upDown"
                    @click="toggleTableShow(step.taskResultTable.toggleProp)"
                  >
                    <span
                      class="iconfont icon-zhankai"
                      :class="{
                        rotate: isTableHidden[step.taskResultTable.toggleProp],
                      }"
                    ></span>
                  </div>
                </div>
                <PlatformTable
                  v-show="!isTableHidden[step.taskResultTable.toggleProp]"
                  :tableData="dataList[step.taskResultTable.dataProp]"
                  :columns="getTableColumns(step.taskResultTable.columnsProp)"
                  :showPagination="false"
                  :hasReleaseAuth="hasReleaseAuth"
                  @openResutTableDialog="
                    (val) => {
                      getTableDialog(
                        step.taskResultTable.openDialogFnName,
                        val,
                      );
                    }
                  "
                />
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
    <el-dialog
      v-if="showDialog"
      v-model="showDialog"
      :title="
        dialogType === 'addRow'
          ? $t('platformRelease.AddData')
          : $t('platformRelease.SetVersionStatus')
      "
      width="730px"
      class="dialog-common"
      :close-on-click-modal="false"
      append-to-body
      @close="showDialog = false"
    >
      <el-form
        :model="issueInfo"
        label-width="100px"
        label-position="left"
        ref="issueInfo"
        v-if="dialogType === 'addRow'"
      >
        <el-form-item :label="$t('platformRelease.prUrl')" prop="issueId">
          <div class="issue">
            <el-input
              v-model="issueInfo.issuePr"
              :placeholder="
                $t('platformRelease.example') + '：' + ISSUE_URL_EXAMPLE
              "
            ></el-input>
            <el-button type="" @click="getIssueId">{{
              $t('platformRelease.ObtainIssueID')
            }}</el-button>
          </div>
        </el-form-item>
        <el-form-item
          :label="$t('platformRelease.issueUrl')"
          prop="issueId"
          :rules="[
            {
              required: true,
              message: $t('platformRelease.required'),
              trigger: 'blur',
            },
          ]"
        >
          <el-input
            v-model="issueInfo.issueId"
            type="textarea"
            :placeholder="
              $t('platformRelease.example') +
              GITCODE_BASE_URL +
              'src-openeuler/kernel/issues/12260,' +
              $t('platformRelease.commasSeparated')
            "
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
      <div class="dialog-btns">
        <el-button
          type="primary"
          v-if="!disabled && hasAuth()"
          @click="dialogConfirm"
          >{{ $t('platformRelease.confirm') }}</el-button
        >
        <el-button type="" class="cancel" @click="showDialog = false">{{
          $t('platformRelease.cancel')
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
import PlatformTable from '../platformTable';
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
} from '../columns';
import { goToNotice } from '@/utils/until.js';
import { ISSUE_URL_EXAMPLE, GITCODE_BASE_URL } from '@/assets/js/config.json';
import virusScanDetail from './virusScanDetail.vue';
import verifySignatureDetail from './verifySignatureDetail.vue';
import statusIcon from './statusIcon.vue';
import { apiClientInstant } from '@/api/api.ts';
import {
  releaseaJenkinsAddCveOrBugfix,
  releaseaJenkinsUpdateVersionStatus,
  releaseaJenkinsModifyCveOrBugfix,
  releaseaJenkinsStartModule,
  releaseaJenkinsCollectBugfix,
} from '@/api/PlatformRelease/api.ts';
import { PLATFORM_RELEASE } from '@/api/PlatformRelease/url';
import titleIcon from '@/assets/images/release/titleIcon.png';
import { VideoPlay, VideoPause, RefreshRight } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';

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
  isTableHidden,
} from './taskConfig.js';

const statusColor = {
  失败: 'red',
  已完成: 'lightGreen',
  发布中: 'yellow',
  待验证: 'lightBlue',
  待办的: 'lightBlue',
};

const announcementStatusColors = {
  未发布: 'red',
  已发布: 'lightGreen',
};

export default {
  name: 'PublishingProcessComponent',
  props: {
    dataList: {
      type: Object,
      default: () => {
        return {
          jenkinsJobExecStatusInfo: {},
        };
      },
    },
    reviewId: {
      type: String,
      default: '',
    },
    projectId: {
      type: String,
      default: '',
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
        refuse: 'red',
        accept: 'lightGreen',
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
      reveiwStatus: '',
      cveManagerErrorMessage: '',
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
      GITCODE_BASE_URL,
      iconImgSrc: titleIcon,
      isTableHidden,
    };
  },

  components: {
    PlatformTable,
    virusScanDetail,
    verifySignatureDetail,
    statusIcon,
  },
  watch: {
    dataList: {
      deep: true,
      handler: function (newVal) {
        this.init();
      },
    },
  },
  computed: {},
  mounted() {},
  beforeUnmount() {
    const keys = Object.keys(this.releaseTimer);
    if (keys && keys.length) {
      keys.forEach((key) => {
        this.clearReleaseInterval(key);
      });
    }
  },

  methods: {
    hasAuth() {
      return this.hasReleaseAuth;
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
        this.dataList.reviewInfo && this.dataList.reviewInfo.status === '完成';
    },
    getStatus(publishStatusProp) {
      const dataList = this.dataList;
      if (!dataList) return;
      if (publishStatusProp === REVIEW_COMMENT_RESULT) {
        // 判断 评审流程状态
        const curStatus = dataList.jenkinsJobExecStatusInfo
          ? dataList.jenkinsJobExecStatusInfo[publishStatusProp]
          : '';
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
          return '';
        }
      }
    },
    setStatus(prop, value) {
      this.dataList.jenkinsJobExecStatusInfo[prop] = value;
    },
    formatStatus(index, publishStatusProp) {
      // 导入测试repo执行成功后就可执行病毒扫描、漏洞二进制扫描、验签、sbom扫描
      const arr = [
        VIRUS_SCANNING,
        VULNERABILITY_SCANNING,
        VERIFY_SIGNATURE_RESULT,
        EXECUTE_SBOM_RESULT,
      ];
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
      let iconClass = '';
      if (status === EXECUTE_SUCCESS) {
        iconClass = 'check';
      } else if (status === EXECUTING) {
        iconClass = 'loading';
      } else if (status === EXECUTE_FAILED) {
        iconClass = 'close';
      } else {
        iconClass = 'icon notStarted';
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
      this.dialogType = 'addRow';
      this.issueInfo = {
        issueId: '',
        issuePr: '',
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
          if (item.testType === 'AT测试') {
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
          statusColor: this.statusColor[item.status] || 'lightBlue',
          operationColor: this.operationColor[item.operations] || 'lightBlue',
          operation:
            item.operations === 'accept'
              ? this.$t('platformRelease.Accepted')
              : item.operations === 'refuse'
                ? this.$t('cve.rejected')
                : this.$t('feedBack.PendingProcessing'),
          noticeStatus: item.noticeStatus || '未发布',
          announcementStatusColor:
            announcementStatusColors[item.noticeStatus] || 'lightBlue',
        };
      });
      this.formatBaselineCols();
      this.baselineFilterData = this.baselineData;
    },
    formatBaselineCols() {
      const props = [
        'issueTitle',
        'issueId',
        'type',
        'score',
        'software',
        'sourceType',
        'failMsg',
        'sourceCodeTestName',
        'versionStatus',
      ];
      props.forEach((prop) => {
        const index = this.baselineColumns.findIndex(
          (col) => col.prop === prop,
        );
        const filters = this.getBaselineFilters(prop);
        this.baselineColumns[index].filters = filters;
      });
    },
    getBaselineFilters(prop) {
      const arr = this.baselineData.map((base) => base[prop]);
      const data = arr.filter(
        (item, index) => item && arr.indexOf(item) === index,
      );
      return data.map((d) => {
        return {
          label: d,
          value: d,
        };
      });
    },
    dialogConfirm() {
      if (this.dialogType === 'addRow') {
        this.addBaselineData();
      } else if (this.dialogType === 'versionStatus') {
        this.getVersionStatus();
      }
    },
    addBaselineData() {
      this.$refs.issueInfo.validate((valid) => {
        if (valid) {
          const params = {
            reviewId: this.reviewId,
            operateType: '',
            ...this.issueInfo,
          };
          releaseaJenkinsAddCveOrBugfix({
            params,
          }).then((res) => {
            if (res.code === 200) {
              this.baselineData = this.baselineData.concat(res.result);
              this.formatBaselineDataColor();
              this.showDialog = false;
            }
          });
        }
      });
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
        issueUrl: this.rowInfo.issueUrl,
        reviewId: this.rowInfo.reviewId,
        status: this.rowInfo.versionStatus,
        operateType: '',
      };
      releaseaJenkinsUpdateVersionStatus({
        params,
      }).then((res) => {
        if (res.code === 200) {
          const tmp = this.baselineData.find(
            (item) => item.id === this.rowInfo.id,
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
        this.$message.warning(this.$t('platformRelease.PleaseSelectData'));
        return;
      }
      const param = {
        ids: this.baselineSelections.map((item) => item.id).join(','),
        reviewId: this.reviewId,
        operations: status,
        operateType: '',
      };
      releaseaJenkinsModifyCveOrBugfix({
        data: param,
      }).then((res) => {
        if (res.code === 200) {
          this.$emit('refresh');
        }
      });
    },
    goPath(item) {
      const url = item.testResultUrl || item.repoUrl || item.url;
      if (url && url.trim().startsWith('http')) {
        goToNotice(url);
      }
    },
    handleVersionStatus(val) {
      this.dialogType = 'versionStatus';
      this.rowInfo = { ...val.data };
      this.showDialog = true;
    },

    // 触发收集CVE
    startCollectCVETask() {
      releaseaJenkinsStartModule({
        params: {
          reviewId: this.reviewId,
        },
      }).then((res) => {
        if (res.code === 200) {
          this.setStatus(START_MODULE, res.result);
          if (res.result !== EXECUTE_SUCCESS) {
            this.tableLoading = true;
            this.startReleaseInterval(START_MODULE);
          } else {
            this.$message.success(res.message);
          }
        }
      });
    },

    // 触发收集Bugfix
    startCollectBugfixTask() {
      releaseaJenkinsCollectBugfix(
        {
          params: {
            reviewId: this.reviewId,
          },
        },
        {
          disabledLoading: true,
        },
      ).then((res) => {
        if (res.code === 200) {
          this.setStatus(COLLECT_BUGFIX_RESULT, res.result);
          if (res.result !== EXECUTE_SUCCESS) {
            this.tableLoading = true;
            this.startReleaseInterval(COLLECT_BUGFIX_RESULT);
          } else {
            this.$message.success(res.message);
          }
        }
      });
    },

    // 触发需求基线
    startBaselineTask(url, publishStatusProp) {
      const param = {
        reviewId: this.reviewId,
        operateType: '',
      };
      apiClientInstant
        .post(`${PLATFORM_RELEASE}${url}`, {
          params: param,
        })
        .then((res) => {
          if (res.code === 200) {
            this.setStatus(publishStatusProp, EXECUTE_SUCCESS);
            this.$emit('refresh');
          }
        });
    },
    // 触发版本检查
    startVersionTask(url, publishStatusProp, prop) {
      if (!this.baselineSelections || !this.baselineSelections.length) {
        this.$message.warning('请选择cve或bugfix');
        return;
      }
      const ids = this.baselineSelections.length
        ? this.baselineSelections.map((item) => item.id)
        : [];
      const params = {
        operateType: '',
      };
      const data = {
        jobName: this.jobNames[prop],
        versionNum: this.dataList.reviewInfo.versionNum,
        reviewId: this.reviewId,
        ids,
      };
      apiClientInstant
        .post(`${PLATFORM_RELEASE}${url}`, {
          data,
          params,
        })
        .then((res) => {
          if (res.code === 200) {
            this.setStatus(VERSION, res.result);
            if (res.result !== EXECUTE_SUCCESS) {
              this.startReleaseInterval(publishStatusProp);
            } else {
              this.$message.success(res.message);
            }
          }
        });
    },
    // 触发测试repo
    startRepoTask(url, publishStatusProp, prop) {
      const ids = this.baselineSelections.length
        ? this.baselineSelections.map((item) => item.id)
        : [];
      const params = {
        operateType: '',
      };
      const data = {
        jobName: this.jobNames[prop],
        versionNum: this.dataList.reviewInfo.versionNum,
        reviewId: this.reviewId,
        ids,
        action: 'create_or_update',
      };
      apiClientInstant
        .post(`${PLATFORM_RELEASE}${url}`, {
          data,
          params,
        })
        .then((res) => {
          if (res.code === 200) {
            this.setStatus(REPO, res.result);
            if (res.result !== EXECUTE_SUCCESS) {
              this.startReleaseInterval(publishStatusProp);
            } else {
              this.$message.success(res.message);
            }
          }
        });
    },
    // 触发AT测试
    startAtTestTask(url, publishStatusProp) {
      apiClientInstant
        .post(`${PLATFORM_RELEASE}${url}`, {
          params: {
            reviewId: this.reviewId,
          },
        })
        .then((res) => {
          if (res.code === 200) {
            const result = res.result[publishStatusProp];
            this.setStatus(publishStatusProp, result);
            if (result !== EXECUTE_SUCCESS) {
              this.startReleaseInterval(publishStatusProp);
            } else {
              this.$message.success(res.message);
            }
          }
        });
    },
    // 触发同步到公示链接
    startPublicityIssueAddressTask(url, publishStatusProp) {
      apiClientInstant
        .post(`${PLATFORM_RELEASE}${url}`, {
          params: {
            reviewId: this.reviewId,
          },
        })
        .then((res) => {
          if (res.code === 200) {
            this.$emit('refresh');
          }
        });
    },
    // 触发病毒扫描
    startVirusScanTask(url, publishStatusProp) {
      apiClientInstant
        .post(`${PLATFORM_RELEASE}${url}`, {
          params: {
            reviewId: this.reviewId,
          },
        })
        .then((res) => {
          if (res.code === 200) {
            this.setStatus(publishStatusProp, res.result[publishStatusProp]);
            this.startReleaseInterval(publishStatusProp);
          }
        });
    },
    // 触发漏洞二进制扫描
    startVulnScanTask() {
      if (this.formatFlag(VULNERABILITY_SCANNING)) {
        return false;
      }
      if (this.getStatus(REPO) === EXECUTE_SUCCESS) {
        const url = '/publish/jenkins/binaryVulnerabilityScanning';
        apiClientInstant
          .post(`${PLATFORM_RELEASE}${url}`, {
            params: {
              reviewId: this.reviewId,
            },
          })
          .then((res) => {
            if (res.code === 200) {
              this.startReleaseInterval(VULNERABILITY_SCANNING);
              this.setStatus(VULNERABILITY_SCANNING, EXECUTING);
            }
          });
      }
    },
    // 执行验签
    startVerifySignatureTask(url, publishStatusProp) {
      apiClientInstant
        .post(`${PLATFORM_RELEASE}${url}`, {
          params: {
            reviewId: this.reviewId,
          },
        })
        .then((res) => {
          if (res.code === 200) {
            this.setStatus(publishStatusProp, EXECUTING);
            this.startReleaseInterval(publishStatusProp);
          }
        });
    },
    // 执行Sbom扫描
    startExecuteSbomResultTask(url, publishStatusProp) {
      apiClientInstant
        .post(`${PLATFORM_RELEASE}${url}`, {
          params: {
            reviewId: this.reviewId,
          },
        })
        .then((res) => {
          if (res.code === 200) {
            this.setStatus(publishStatusProp, EXECUTING);
            this.startReleaseInterval(publishStatusProp);
          }
        });
    },
    // 触发radiaTest版本测试
    startRadiaVersionTestTask() {},

    // 开启定时器
    startReleaseInterval(publishStatusProp) {
      this.clearReleaseInterval(publishStatusProp);
      this.releaseTimer[publishStatusProp] = setInterval(
        () => {
          this.startTasks(publishStatusProp);
        },
        3 * 60 * 1000,
      );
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
      const url = '/publish/jenkins/scheduledQueryCveList';
      apiClientInstant
        .post(
          `${PLATFORM_RELEASE}${url}`,
          {
            params: {
              reviewId: this.reviewId,
            },
          },
          {
            disabledLoading: true,
          },
        )
        .then((res) => {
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
    getBugfixResult(publishStatusProp) {
      const url = '/publish/jenkins/scheduledQueryCveList';
      apiClientInstant
        .post(
          `${PLATFORM_RELEASE}${url}`,
          {
            params: {
              reviewId: this.reviewId,
            },
          },
          {
            disabledLoading: true,
          },
        )
        .then((res) => {
          if (res && res.code === 200) {
            const data = res.result ? JSON.parse(res.result) : {};
            const { status } = data;
            if (
              status[publishStatusProp] === EXECUTE_SUCCESS ||
              status[publishStatusProp] === EXECUTE_FAILED
            ) {
              this.clearReleaseInterval(publishStatusProp);
              this.$emit('refresh');
            }
          }
        });
    },

    // 获取版本检查结果
    getVersionResult(publishStatusProp) {
      const url = '/publish/jenkins/scheduledQueryCheckVersionsResult';
      apiClientInstant
        .post(
          `${PLATFORM_RELEASE}${url}`,
          {
            params: {
              reviewId: this.reviewId,
            },
          },
          {
            disabledLoading: true,
          },
        )
        .then((res) => {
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
      const url = '/publish/jenkins/scheduledTestRepoResult';
      apiClientInstant
        .post(
          `${PLATFORM_RELEASE}${url}`,
          {
            params: {
              reviewId: this.reviewId,
            },
          },
          {
            disabledLoading: true,
          },
        )
        .then((res) => {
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
      const url = '/publish/jenkins/queryVirusScanningResult';
      apiClientInstant
        .post(
          `${PLATFORM_RELEASE}${url}`,
          {
            params: {
              reviewId: this.reviewId,
            },
          },
          {
            disabledLoading: true,
          },
        )
        .then((res) => {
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
      const url = '/publish/jenkins/queryBinaryVulnerabilityScanResult';
      apiClientInstant
        .post(
          `${PLATFORM_RELEASE}${url}`,
          {
            params: {
              reviewId: this.reviewId,
            },
          },
          {
            disabledLoading: true,
          },
        )
        .then((res) => {
          if (res && res.code === 200 && res.result) {
            this.clearReleaseInterval(publishStatusProp);
            this.setStatus(publishStatusProp, EXECUTE_SUCCESS);
            this.dataList.reviewInfo.binaryVulnerabilityScanResult = res.result
              ? JSON.parse(res.result)
              : [];

            // 二进制扫描成功后 实时获取radiaTest版本结果
            this.startRadiaVersionTestTask();
          }
        });
    },

    // 获取验签结果
    getVerifySignatureResult(publishStatusProp) {
      const url = '/publish/platformRelease/verifySignatureResult';
      apiClientInstant
        .post(
          `${PLATFORM_RELEASE}${url}`,
          {
            params: {
              reviewId: this.reviewId,
            },
          },
          {
            disabledLoading: true,
          },
        )
        .then((res) => {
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
      const url = '/publish/platformRelease/executeSbomResult';
      apiClientInstant
        .post(
          `${PLATFORM_RELEASE}${url}`,
          {
            params: {
              reviewId: this.reviewId,
            },
          },
          {
            disabledLoading: true,
          },
        )
        .then((res) => {
          if (res && res.code === 200) {
            const { sbomReleaseDetails, executeSbomResult } = res.result;
            if (
              executeSbomResult === EXECUTE_SUCCESS ||
              executeSbomResult === EXECUTE_FAILED
            ) {
              this.clearReleaseInterval(publishStatusProp);
              let tableData = [];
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
      const url = '/publish/platformRelease/publishArchiveResult';
      apiClientInstant
        .post(
          `${PLATFORM_RELEASE}${url}`,
          {
            params: {
              reviewId: this.reviewId,
            },
          },
          {
            disabledLoading: true,
          },
        )
        .then((res) => {
          if (res && res.code === 200) {
            const data = JSON.parse(res.result);
            const { archiveAddress, warehouseAddress, status } = data;
            if (
              status[publishStatusProp] === EXECUTE_SUCCESS ||
              status[publishStatusProp] === EXECUTE_FAILED
            ) {
              this.clearReleaseInterval(publishStatusProp);
              this.$emit('getPublishAddress', archiveAddress, warehouseAddress);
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
        : '';
      return flag === EXECUTE_SUCCESS || flag === EXECUTING;
    },
    getTestEmailResult() {
      if (this.formatFlag('sendEmail')) {
        return false;
      }
      // 当radiaTest的AT测试有结果时，触发生成转测邮件
      if (this.dataList.radiaTestInfo && this.dataList.radiaTestInfo.length) {
        const url = this.taskUrl['email'];
        const param = {
          jobName: this.jobNames['email'],
          versionNum: this.dataList.reviewInfo.versionNum,
          reviewId: this.reviewId,
          pkgFamily: '',
          action: '',
          email: '',
        };
        apiClientInstant
          .post(`${PLATFORM_RELEASE}${url}`, {
            data: param,
          })
          .then(() => {});
      }
    },
    getCveManager(flag) {
      if (this.formatFlag(CVE_MANAGER)) {
        return false;
      }
      // 当漏洞二进制扫描执行成功时，触发生成安全公告
      if (this.getStatus(VULNERABILITY_SCANNING) === EXECUTE_SUCCESS) {
        const url = this.taskUrl['cveManager'];
        apiClientInstant
          .post(`${PLATFORM_RELEASE}${url}`, {
            params: {
              reviewId: this.reviewId,
              projectId: this.projectId,
              operateType: flag || '',
            },
          })
          .then((res) => {
            if (res.code === 200) {
              this.formatJenkinsStatus(res.result);
              this.cveManagerErrorMessage = '';
              // 生成安全公告执行成功后 实时获取radiaTest版本结果
              this.startReleaseInterval(RADIA_VERSION_TEST);
            } else if (res.code === 400) {
              // 执行失败
              this.cveManagerErrorMessage = res.message;
              this.setStatus(CVE_MANAGER, EXECUTE_FAILED);
            } else {
              this.$message.warning(res.message);
            }
          });
      }
    },
    getFilterOptions(info) {
      const data = {
        type: info.queryField,
        count: 0,
        data: [],
      };
      this.$refs['platformTable'].setOptions(data);
    },
    filter({ name, data }) {
      this.baselineFilterData = this.baselineData;
      const prop = name;
      const Arr = data.map((item) => item.value);
      this.cveAndBugfixFilters[prop] = Arr;
      this.getCveAndBugfixFilters();
    },
    getCveAndBugfixFilters() {
      const objects = this.cveAndBugfixFilters;
      const objectArray = Object.keys(objects).map((key) => ({
        key,
        value: objects[key],
      }));
      const newArr = objectArray.sort(this.compareArraysByLength);
      let newObject = {};
      newArr.forEach((item) => (newObject[item.key] = item.value));
      const keys = Object.keys(newObject);
      if (keys && keys.length) {
        keys.forEach((key) => {
          if (newObject[key] && newObject[key].length) {
            this.baselineFilterData = this.baselineFilterData.filter((d) =>
              newObject[key].includes(d[key]),
            );
          }
        });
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
        goToNotice(rowInfo.data.issueUrl);
      }
    },
    // 失败重新执行
    reStartTask({ publishStatusProp, urlProp, refresh }) {
      if (publishStatusProp === CVE_MANAGER) {
        this.getCveManager();
      } else {
        const url = this.reStartTaskUrls[publishStatusProp];
        apiClientInstant
          .post(`${PLATFORM_RELEASE}${url}`, {
            params: {
              reviewId: this.reviewId,
              operateType: '',
            },
          })
          .then((res) => {
            if (res.code === 200) {
              this.setStatus(publishStatusProp, EXECUTING);
              if (publishStatusProp !== GET_AT_TEST_ISO_URL) {
                const radiaTestInfo = this.dataList.radiaTestInfo;
                const index = radiaTestInfo.findIndex(
                  (item) => item.testType === res.result.testType,
                );
                radiaTestInfo.splice(index, 1, res.result);
                this.dataList.radiaTestInfo = radiaTestInfo;
                // 重新执行后 启动定时器获取radiaTest执行结果
                this.startReleaseInterval(publishStatusProp);
              }
            } else {
              this.$message.warning(res.message);
            }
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
        this.$message.warning(this.$t('platformRelease.PleaseSelectData'));
        return;
      }
      const url = this.taskUrl['repo'];
      const ids = this.baselineSelections.map((item) => item.id);
      const data = {
        jobName: this.jobNames['repo'],
        versionNum: this.dataList.reviewInfo.versionNum,
        reviewId: this.reviewId,
        ids,
        action: 'delete',
      };
      apiClientInstant
        .post(`${PLATFORM_RELEASE}${url}`, {
          data,
        })
        .then((res) => {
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
      ElMessageBox.confirm('是否确定导出cve&bugfix数据？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(() => {
          apiClientInstant
            .post(
              `${PLATFORM_RELEASE}/publish/export/exportAllCveAndBugfix`,
              {
                params: {
                  reviewId: this.reviewId,
                },
                responseType: 'blob',
              },
              {
                disabledLoading: true,
              },
            )
            .then((res) => {
              if (res) {
                exportFile(res, 'cve&bugfix报表.xlsx');
              }
            });
        })
        .catch(() => {
          ElMessage({
            type: 'info',
            message: '已取消',
          });
        });
    },
    // 更新转测源码包
    handleUpdateTransferTestSourceCode() {
      this.$confirm(
        `${this.$t('platformRelease.announcementConfirm')} ${this.$t('platformRelease.updateTransferTestSourceCode')} ？`,
        this.$t('staticCheck.detail.question.hint'),
        {
          confirmButtonText: this.$t('platformRelease.confirm'),
          cancelButtonText: this.$t('platformRelease.cancel'),
          type: 'warning',
        },
      )
        .then(() => {
          const url = '/publish/platformRelease/updateSourceCode';
          apiClientInstant
            .post(`${PLATFORM_RELEASE}${url}`, {
              params: {
                reviewId: this.reviewId,
              },
            })
            .then((res) => {
              if (res.code === 200) {
                this.$emit('refresh');
              }
            });
        })
        .catch(() => {});
    },
    // 更新发布公告状态
    handleUpdateAnnouncementStatus() {
      this.$confirm(
        `${this.$t('platformRelease.announcementConfirm')} ${this.$t('platformRelease.updateAnnouncementStatus')} ？`,
        this.$t('staticCheck.detail.question.hint'),
        {
          confirmButtonText: this.$t('platformRelease.confirm'),
          cancelButtonText: this.$t('platformRelease.cancel'),
          type: 'warning',
        },
      )
        .then(() => {
          const url = '/publish/platformRelease/updateNoticeStatus';
          apiClientInstant
            .post(`${PLATFORM_RELEASE}${url}`, {
              params: {
                reviewId: this.reviewId,
              },
            })
            .then((res) => {
              if (res.code === 200) {
                this.$message.success('正在更新状态，请稍后刷新页面！');
              }
            });
        })
        .catch(() => {});
    },
    openVulnerabilityDialog(data) {
      const { task_id, name } = data.data;
      this.$router.push({
        name: 'openeulerVulnerabilityScanningReport',
        query: {
          id: task_id,
          fileName: name,
          isUpdate: '1',
          reviewId: this.reviewId,
        },
      });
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
      this.goPath(val.data);
    },
    toggleTableShow(prop) {
      this.isTableHidden[prop] = !this.isTableHidden[prop];
    },
    getIssueId() {
      if (!this.issueInfo.issuePr) {
        this.$message.warning(this.$t('platformRelease.plsEnterPrLink'));
        return;
      }
      const url = '/publish/platformRelease/generateIssueByPr';
      apiClientInstant
        .post(
          `${PLATFORM_RELEASE}${url}`,
          {
            params: {
              prUrl: this.issueInfo.issuePr,
            },
          },
          {
            disabledLoading: true,
          },
        )
        .then((res) => {
          if (res.code === 200) {
            this.issueInfo.issueId = res.result;
          }
        });
    },
    getTableColumns(prop) {
      return this[prop];
    },
    getTableDialog(prop, val) {
      this[prop](val);
    },
  },
};
</script>
<style lang="less" scoped>
@import '../common.less';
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
  .el-icon {
    margin-right: 4px;
    font-size: 16px;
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
.el-dialog.dialog-common {
  .el-form {
    .issue {
      width: 100%;
      display: flex;
      .el-button {
        padding: 6px 8px;
        border-radius: 4px;
        font-size: 14px;
        margin-left: 15px;
        color: #5e7ce0;
      }
    }
  }
}
</style>
