<template>
  <div
    class="releaseDetail-container"
    :class="{ en: $t('platformRelease.communityName') === 'Community Name' }"
  >
    <div class="subTitle spe">
      <div class="left">
        <span class="txt1">{{ $t("platformRelease.communityName") }}</span>
        <span class="txt2">{{ formInfo.reviewInfo.projectId }}</span>
      </div>
    </div>
    <div class="subTitle spe">
      <div class="left">
        <span class="txt1">{{ $t("platformRelease.versionNum") }}</span>
        <span class="txt2">{{ formInfo.reviewInfo.versionNum }}</span>
      </div>
    </div>
    <div class="subTitle spe">
      <div class="left">
        <span class="txt1">{{ $t("platformRelease.version") }}</span>
        <span class="txt2">
          {{
            formInfo.reviewInfo.versionType
              ? $t("platformRelease." + formInfo.reviewInfo.versionType)
              : ""
          }}
        </span>
      </div>
    </div>
    <div class="subTitle spe">
      <div class="left">
        <span class="txt1">{{ $t("platformRelease.VersionPublicityLink") }}</span>
        <span 
          v-if="formInfo.reviewInfo.publicityIssueAddress" 
          class="txt2 link" 
          @click="goToPath(formInfo.reviewInfo.publicityIssueAddress)"
        >
          {{ formInfo.reviewInfo.publicityIssueAddress }}
        </span>
      </div>
    </div>
    <div class="part">
      <div class="subTitle">
        <div class="left">
          <span class="txt1">{{ $t("platformRelease.richTextEditing") }}</span>
        </div>
        <div class="upDown" @click="togglePartShow('richText')">
          <span>{{
            isPartHidden.richText
              ? $t("platformRelease.expand")
              : $t("platformRelease.collapse")
          }}</span>
          <span
            class="iconfont icon-zhankai"
            :class="{ rotate: isPartHidden.richText }"
          ></span>
        </div>
      </div>
      <div class="tablePart" v-show="!isPartHidden.richText">
        <WangEditor
          ref="reviewEditor"
          v-model="formInfo.reviewInfo.richText"
          :height="200"
          id="wang-editor-updateRelease"
          :disabled="true"
        >
        </WangEditor>
      </div>
    </div>
    <template v-if="!isOpeneuler">
      <!-- <div class="subTitle spe">
        <div class="left">
          <span class="txt1">{{ $t('platformRelease.testingReport') }}</span>
          <a
            target="_blank"
            rel="noopener noreferrer"
            style="color:#4971FF"
            :href="formInfo.reviewInfo.testReport"
            class="txt2"
            >
            {{ formInfo.reviewInfo.testReport }}
          </a>
        </div>
      </div> -->
      <div class="subTitle spe">
        <div class="left">
          <span class="txt1">{{ $t("platformRelease.VersionPlan") }}</span>
          <a
            target="_blank"
            rel="noopener noreferrer"
            style="color: #4971ff"
            :href="formInfo.reviewInfo.planIssue"
            class="txt2"
          >
            {{ formInfo.reviewInfo.planIssue }}
          </a>
        </div>
      </div>
    </template>
    <div class="part" v-if="isMindspore">
      <div class="subTitle spe">
        <div class="left">
          <span class="txt1">{{ $t("platformRelease.reviewList") }}</span>
        </div>
      </div>
      <div
        class="tablePart"
        v-if="formInfo.reviewMaterials && formInfo.reviewMaterials.length"
      >
        <PlatformTable
          :tableData="formInfo.reviewMaterials"
          :columns="reviewMaterialsColumns"
          :showPagination="false"
          :hasReleaseAuth="hasReleaseAuth"
          @handleIssueClick="handleIssueClick"
        />
      </div>
    </div>

    <div
      class="tablePart"
      v-loading="tableLoading"
      element-loading-text="Loading..."
      element-loading-spinner="el-icon-loading"
      element-loading-background="rgb(255 255 255 / 0%)"
    >
      <PlatformTable
        v-show="publishIssues && publishIssues.length"
        :tableData="publishIssues"
        :columns="publishIssuesColumns"
        :showPagination="false"
        :hasReleaseAuth="hasReleaseAuth"
        @handleIssueClick="handleIssueClick"
      />
    </div>
    <div class="subTitle spe" v-if="!isOpeneuler">
      <div class="left">
        <span class="txt1">{{ $t("platformRelease.releasePath") }}</span>
        <a target="_blank" rel="noopener noreferrer" class="txt2">{{
          formInfo.reviewInfo.publishPath
        }}</a>
      </div>
    </div>
    <div class="part" v-if="!isOpeneuler">
      <div class="subTitle spe">
        <div class="left">
          <span class="txt1">{{ $t("CVETable.softwarePackage") }}</span>
        </div>
        <div class="upDown" @click="togglePartShow('software')">
          <span>{{
            isPartHidden.software
              ? $t("platformRelease.expand")
              : $t("platformRelease.collapse")
          }}</span>
          <span
            class="iconfont icon-zhankai"
            :class="{ rotate: isPartHidden.software }"
          ></span>
        </div>
      </div>
      <div
        class="tablePart"
        v-if="!isPartHidden.software && formInfo.files && formInfo.files.length"
      >
        <PlatformTable
          :tableData="formInfo.files"
          :columns="softwarePackageColumnsDialog"
          :showPagination="false"
          :hasReleaseAuth="hasReleaseAuth"
        />
      </div>
    </div>
    <template v-if="isOpeneuler">
      <publishing-process-component
        :data-list="formInfo"
        :reviewId="reviewId"
        :projectId="projectId"
        :hasReleaseAuth="hasReleaseAuth"
        ref="publishingProcess"
        @refresh="getReviewByReviewId"
        @getPublishAddress="getPublishAddress"
      />
    </template>
    <div
      :class="[
        { isOpeneuler },
        { notStarted: getReviewStatus(reviewCommentResult) === can_execute },
      ]"
    >
      <div class="subTitle">
        <div class="left">
          <span class="txt1">{{ $t("platformRelease.evaluationMethod") }}</span>
          <el-button
            class="btn"
            :disabled="
              isOpeneuler &&
              getReviewStatus(reviewCommentResult) !== execute_success
            "
          >
            {{
              formInfo.reviewInfo.reviewType
                ? $t("platformRelease." + formInfo.reviewInfo.reviewType)
                : ""
            }}
          </el-button>
        </div>
      </div>
      <template v-if="formInfo.reviewInfo.reviewType === '线上评审'">
        <div
          class="part"
          v-for="(field, fieldIndex) in formInfo.reviewFields"
          :key="fieldIndex"
        >
          <div class="subTitle">
            <div class="left" @click="togglePartShow(field.field.id)">
              <span class="txt1 icon">{{ field.field.fieldName }}</span>
              <span
                class="iconfont icon-zhankai"
                :class="{ rotate: isPartHidden[field.field.id] }"
              ></span>
            </div>
            <div class="btns">
              <span class="txt">{{ $t("platformRelease.reviewExperts") }}</span>
              <div
                class="btn"
                v-for="(expert, expertIndex) in field.field.reviewers"
                :key="expertIndex"
              >
                {{ expert | filterExport }}
              </div>
            </div>
          </div>
          <div class="tablePart" v-if="!isPartHidden[field.field.id]">
            <PlatformTable
              :tableData="field.items"
              :reviewFieldInfo="field"
              :columns="fieldColumnsReview"
              :showPagination="false"
              :disabled="
                isOpeneuler &&
                getReviewStatus(reviewCommentResult) !== executing
              "
              :projectId="projectId"
              :isMindspore="isMindspore"
              :hasReleaseAuth="hasReleaseAuth"
              @refresh="getReviewByReviewId"
              @rowInfoChange="
                (param) => {
                  commentsChange(param, field);
                }
              "
            />
          </div>
        </div>
      </template>
    </div>
    <div v-if="isOpeneuler">
      <template v-for="(item, itemIndex) in processList">
        <div
          v-if="showTask(item)"
          :key="itemIndex"
          :class="[
            {
              notStarted:
                !getReviewStatus(item.publishStatusProp) ||
                getReviewStatus(item.publishStatusProp) === can_execute,
            },
          ]"
        >
        <div class="publishPart">
          <template v-if="getReviewStatus(item.publishStatusProp)">
            <div :class="['icon', getReviewStatus(item.publishStatusProp)]">
              <i :class="getIconClass(item.publishStatusProp)"></i>
            </div>
          </template>
          <div v-else class="icon notStarted"></div>
          <div class="name">
            {{ $t(item.name) }}
            <!-- 发布决策 -->
            <div
              class="item-detail-wrap"
              v-if="item.publishStatusProp === signAndIssueResult"
            >
              <div class="m-username">
                {{ formInfo.reviewInfo.decisionMaker | filterExport }}
              </div>
            </div>
            <!-- 发布软件包 -->
            <div
              class="item-detail-wrap"
              v-if="
                item.publishStatusProp === releaseToolsSoftwareResult &&
                getReviewStatus(signAndIssueResult) === execute_success
              "
            >
              <div
                class="item-btn-wrap"
                v-if="canHandle('publish:review') && hasReleaseAuth"
              >
                <el-button
                  class="btn-item"
                  size="mini"
                  type="primary"
                  @click="releaseToolsSoftware"
                >
                  <i class="el-icon-video-play"></i>
                  {{ $t("platformRelease.execute") }}
                </el-button>
              </div>
            </div>
            <!-- 执行Tag -->
            <div
              class="item-detail-wrap"
              v-if="
                item.publishStatusProp === executeTag
              "
            >
              <div
                class="item-btn-wrap"
                v-if="canHandle('publish:review') && hasReleaseAuth &&
                getReviewStatus(releaseToolsSoftwareResult) === execute_success"
              >
                <el-button
                  class="btn-item"
                  size="mini"
                  type="primary"
                  @click="releaseTagEverything"
                >
                  {{ $t("platformRelease.addEverything") }}
                </el-button>
              </div>
            </div>
            <el-tooltip
              v-if="
                getReviewStatus(item.publishStatusProp) === execute_failed &&
                !item.notHasRestart
              "
              effect="dark"
              :content="$t('platformRelease.ReExecute')"
              placement="top"
            >
              <el-button
                type="primary"
                icon="el-icon-refresh-right"
                @click="reStartTask(item.fnName)"
              ></el-button>
            </el-tooltip>
          </div>
        </div>
          <div class="publishTable">
            <div class="vertical-line" v-if="item.hasLine"></div>
            <div style="width: calc(100% - 26px);">
              <!-- 发布归档 -->
              <div
                style="width: 100%"
                v-if="
                  item.publishStatusProp === 'pushPublishBulletin' &&
                  addressData.length
                "
              >
                <PlatformTable
                  :tableData="addressData"
                  :columns="addressColumns"
                  :showPagination="false"
                  :hasReleaseAuth="hasReleaseAuth"
                  @goPath="goPath"
                />
              </div>
              <!-- 发布软件包 -->
              <div
                style="width: 100%"
                v-if="
                  item.publishStatusProp === releaseToolsSoftwareResult &&
                  publishWarehouseAddressData.length
                "
              >
                <PlatformTable
                  :tableData="publishWarehouseAddressData"
                  :columns="publishWarehouseAddressTableColumns"
                  :showPagination="false"
                  :hasReleaseAuth="hasReleaseAuth"
                  @goPath="goPath"
                />
              </div>
              <!-- 执行Tag -->
              <div
                style="width: 100%"
                v-if="
                  item.publishStatusProp === executeTag &&
                  executeTagData.length
                "
              >

                <PlatformTable
                  :tableData="executeTagData"
                  :columns="executeTagTableColumns"
                  :showPagination="false"
                  :hasReleaseAuth="hasReleaseAuth"
                />
              </div>
              <!-- 生成公告 -->
              <div
                style="width: 100%"
                v-if="
                  item.publishStatusProp === generateSafeNoticeResult &&
                  generateSafeNoticeResultData.length
                "
              >
                <PlatformTable
                  :tableData="generateSafeNoticeResultData"
                  :columns="releaseSafeNoticeResultTableColumns"
                  :showPagination="false"
                  :hasReleaseAuth="hasReleaseAuth"
                  @goPath="goPath"
                />
              </div>
              <!-- 发布公告 -->
              <div
                style="width: 100%"
                v-if="
                  item.publishStatusProp === releaseSafeNoticeResult &&
                  releaseSafeNoticeResultData.length
                "
              >
                <PlatformTable
                  :tableData="releaseSafeNoticeResultData"
                  :columns="releaseSafeNoticeResultTableColumns"
                  :showPagination="false"
                  :hasReleaseAuth="hasReleaseAuth"
                  @goPath="goPath"
                />
              </div>
              <!-- 文件归档 -->
              <div
                style="width: 100%"
                v-if="
                  item.publishStatusProp === fileArchiving &&
                  fileArchivingResultData.length
                "
              >
                <PlatformTable
                  :tableData="fileArchivingResultData"
                  :columns="fileArchivingResultTableColumns"
                  :showPagination="false"
                  :hasReleaseAuth="hasReleaseAuth"
                  @goPath="goPath"
                />
              </div>
              <!-- 发布决策 -->
              <div
                style="width: 100%"
                class="publish-decision-content-wrap"
                v-else-if="item.publishStatusProp === signAndIssueResult"
              >
                <el-input
                  type="textarea"
                  v-model="formInfo.reviewInfo.reviewerContent"
                  :rows="6"
                  maxlength="200"
                  :disabled="
                    !isDecisionMaker ||
                    !reviewItemPassed ||
                    getReviewStatus(signAndIssueResult) === execute_success
                  "
                  :placeholder="$t('platformRelease.enterComments')"
                ></el-input>
                <div
                  class="btn-wrap"
                  v-if="
                    getReviewStatus(reviewCommentResult) === execute_success &&
                    getReviewStatus(signAndIssueResult) !== execute_success &&
                    canHandle('publish:review') &&
                    hasReleaseAuth
                  "
                >
                  <el-button
                    class="btn-item"
                    size="mini"
                    type="primary"
                    @click="exeSignAndIssue(true)"
                    >{{ $t("platformRelease.pass") }}</el-button
                  >
                  <el-button
                    class="btn-item"
                    size="mini"
                    type="primary"
                    @click="exeSignAndIssue(false)"
                    >{{ $t("platformRelease.reject") }}</el-button
                  >
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import PlatformTable from "../platformTable";
import {
  softwarePackageColumns,
  toPublishFilesColumns,
  publishIssuesColumns,
  softwarePackageColumnsDialog,
  fieldColumnsReview,
  reviewMaterialsColumns,
  reviewStatusList,
  OPERATE_TYPE,
  CAN_EXECUTE,
  EXECUTE_FAILED,
  EXECUTING,
  EXECUTE_SUCCESS,
  publishAddressColumns,
  publishWarehouseAddressColumns,
  releaseSafeNoticeResultColumns,
  fileArchivingResultColumns,
  tagStatusResultColumns,
} from "../columns";
import WangEditor from "@/components/WangEditor.vue";
import { mapState } from 'pinia'
import { useAppStore } from '@/stores/app'
import PublishingProcessComponent from "./PublishingProcessComponent.vue";
import { goToNotice } from '@/utils/until.js';
import {
  getReviewDetailByReviewId,
  getJenkinsSynchronizeInfo,
  getJenkinspublishCvrfData,
  getIssuanceReview,
  getReleaseToolsSoftware,
  getReleaseExecuteTag,
  getReleasePublishArchive,
  getReleaseGenerateSecurityAnnouncement,
  getPublishIssues,
} from '@/api/api'

let that;

import {
  PUBLISH_CVRF_DATA,
  CVRF_AND_UPDATE_INFO,
  PUSH_PUBLISH_BULLETIN,
  CVE_MANAGER,
  RELEASE_TOOLS_SOFTWARE_RESULT,
  EXECUTE_TAG,
  ARBITRATE_RESULT,
  SIGN_AND_ISSUE_RESULT,
  REVIEW_COMMENT_RESULT,
  RELEASE_SAFE_NOTICE_RESULT,
  GENERATE_SAFE_NOTICE_RESULT,
  FILE_ARCHIVING,
  taskStepsVertival
} from './taskConfig.js'

export default {
  props: {
    projectId: {
      type: String,
      default: "",
    },
    reviewId: {
      type: String,
      default: "",
    },
    expertList: {
      type: Array,
      default: () => {
        return [];
      },
    },
    isOpeneuler: {
      type: Boolean,
      default: false,
    },
    isMindspore: {
      type: Boolean,
      default: false,
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false,
    },
  },
  filters: {
    filterExport(val) {
      let res = val;
      if (that.expertList.length) {
        const tmp = that.expertList.find((ex) => ex.userId === val);
        if (tmp) {
          res = tmp.userName;
        }
      }
      return res;
    },
  },
  data() {
    return {
      softwarePackageColumns,
      toPublishFilesColumns,
      publishIssuesColumns,
      softwarePackageColumnsDialog,
      fieldColumnsReview,
      reviewMaterialsColumns,
      issueStateColor: {
        closed: "lightGreen",
      },
      publishIssues: [],
      isPartHidden: {
        software: false, // 软件包
        richText: false, // 富文本
      },
      formInfo: {
        reviewInfo: {
          richText: "",
          reviewerContent: "111",
        },
        reviewFields: [],
        histories: [],
        files: [],
        cveAndBugfixes: [{}],
      },
      ruleList: {
        "reviewInfo.reviewerContent": [
          {
            max: 200,
            message: this.$t("platformRelease.maxLength200"),
            trigger: "blur",
          },
        ],
      },
      isDecisionMaker: false,
      isExpertor: false,
      tableLoading: false,
      historyReviewItemList: [],
      reviewItemPassed: true,
      commentHistory: {},
      can_execute: CAN_EXECUTE,
      execute_failed: EXECUTE_FAILED,
      executing: EXECUTING,
      execute_success: EXECUTE_SUCCESS,
      btnDisabled: false,
      addressData: [],
      addressColumns: publishAddressColumns,
      publishWarehouseAddressData: [],
      publishWarehouseAddressTableColumns: publishWarehouseAddressColumns,
      releaseSafeNoticeResultTableColumns: releaseSafeNoticeResultColumns,
      fileArchivingResultTableColumns: fileArchivingResultColumns,
      executeTagTableColumns: tagStatusResultColumns,
      generateSafeNoticeResultData: [],
      releaseSafeNoticeResultData: [],
      fileArchivingResultData: [],
      executeTagData: [],
      releaseToolsSoftwareResult: RELEASE_TOOLS_SOFTWARE_RESULT,
      executeTag: EXECUTE_TAG,
      signAndIssueResult: SIGN_AND_ISSUE_RESULT,
      reviewCommentResult: REVIEW_COMMENT_RESULT,
      generateSafeNoticeResult: GENERATE_SAFE_NOTICE_RESULT,
      releaseSafeNoticeResult: RELEASE_SAFE_NOTICE_RESULT,
      fileArchiving: FILE_ARCHIVING
    };
  },
  components: {
    PlatformTable,
    WangEditor,
    PublishingProcessComponent,
  },
  computed: {
    ...mapState(useAppStore, ['user']),
    processList() {
      let list = [ ...taskStepsVertival ];
      if (this.isDecisionMaker) {
        list.unshift({
          name: "platformRelease.decisionMake",
          publishStatusProp: SIGN_AND_ISSUE_RESULT,
          fnName: "exeSignAndIssue",
          hasLine: true,
          notHasRestart: true,
        });
      }
      return list;
    },
  },
  watch: {
    reviewId: function (val) {
      this.getReviewByReviewId();
    },
    projectId: function (val) {
      this.getReviewByReviewId();
    },
  },
  mounted() {
    this.getReviewByReviewId();
  },
  created() {
    that = this;
  },
  methods: {
    formatPublishWarehouseAddressData(data) {
      let result = [];
      for (const [key, value] of Object.entries(data)) {
        result.push({ repoType: key, repoUrl: value });
      }
      return result;
    },
    formatReleaseSafeNoticeResult(data) {
      let result = [];
      for (const [key, value] of Object.entries(data)) {
        result.push({ label: key, url: value });
      }
      return result;
    },
    getReviewCommentStatus(jenkinsJobExecStatusInfo) {
      const { createOrUpdateRepo, reviewCommentResult } = jenkinsJobExecStatusInfo
        if (createOrUpdateRepo === EXECUTE_SUCCESS && reviewCommentResult === CAN_EXECUTE) {
          return EXECUTING;
        } else {
          return reviewCommentResult;
        }
    },
    getReviewByReviewId() {
      const params = {
        reviewId: this.reviewId,
      };
      this.addressData = [];
      this.publishWarehouseAddressData = [];
      this.executeTagData = [];
      this.generateSafeNoticeResultData = [];
      this.releaseSafeNoticeResultData = [];
      this.fileArchivingResultData = [];
      getReviewDetailByReviewId(
        {
          params
        }
      ).then((res) => {
        if (res.code === 200) {
          let { result } = res;
          if (result.reviewFields && result.reviewFields.length) {
            result.reviewFields.forEach((field) => {
              const reviewers = field.field.reviewers;
              let flag = false;
              if (reviewers && reviewers.length) {
                flag = reviewers.includes(this.user.userId) && this.getReviewCommentStatus(result.jenkinsJobExecStatusInfo) === EXECUTING;
              }
              this.isExpertor = this.isExpertor || flag;
              if (field.items && field.items.length) {
                field.items.forEach((item, index) => {
                  item.isDisabled = !flag;
                  item.isEdit = flag;
                  item.index = index + 1;
                });
              }
              this.isPartHidden[field.field.id] = false;
            });
          }
          if (result.files && result.files.length) {
            result.files.forEach((item, index) => {
              item.index = index + 1;
              item.fullPath = item.parentDir
                ? item.parentDir + item.fileName
                : item.fileName;
            });
          }
          this.isDecisionMaker = this.matchRole(result, "decisionMaker");

          this.commentHistory = {
            reviewerContent: result.reviewInfo.reviewerContent,
            status: result.reviewInfo.status,
          };
          const {
            virusScanResult,
            verifySignatureResult,
            binaryVulnerabilityScanDetails,
            sbomReleaseDetails,
          } = result.reviewInfo;
          const virusScanRes = virusScanResult
            ? JSON.parse(virusScanResult)
            : null;
          result.virusScanResultData = virusScanRes ? [virusScanRes] : [];
          const verifySignatureRes = verifySignatureResult
            ? JSON.parse(verifySignatureResult)
            : null;
          result.verifySignatureResultData = verifySignatureRes ? [verifySignatureRes] : [];
          result.binaryVulnerabilityScanResult = this.getBinaryVulnScanResult(binaryVulnerabilityScanDetails)
          // sbom扫描
          result.executeSbomResultData = sbomReleaseDetails ? this.formatReleaseSafeNoticeResult(
            JSON.parse(sbomReleaseDetails)
          ) : [];
          this.getTaskTableData(result.reviewInfo)

          this.formInfo = { ...result };
          if (!this.isOpeneuler) {
            this.getPublishIssuesList(result.reviewInfo);
          }
          this.reviewItemAllCommented();
          if (this.$route.query && this.$route.query.reviewId) {
            this.$emit("getProjectId", result.reviewInfo.projectId);
          }
        }
        this.getRuleList();
      });
    },
    getTaskTableData(result) {
      const {
        archiveAddress,
        warehouseAddress,
        releaseSafeNoticeResultDetails,
        tagDetails,
        fileArchiveDetails
      } = result;
      if (archiveAddress || warehouseAddress) {
        // 发布归档地址
        this.addressData.push({
          archiveAddress,
        });
        this.publishWarehouseAddressData =
          this.formatPublishWarehouseAddressData(
            JSON.parse(warehouseAddress)
          );
      }
      if (releaseSafeNoticeResultDetails) {
        // 发布公告
        this.releaseSafeNoticeResultData =
          this.formatReleaseSafeNoticeResult(
            JSON.parse(releaseSafeNoticeResultDetails)
          );
      }
      if (tagDetails) {
        // 执行Tag
        this.executeTagData =
          this.formatReleaseSafeNoticeResult(
            JSON.parse(tagDetails)
          );
      }
      if (fileArchiveDetails) {
        // 文件归档
        this.fileArchivingResultData =
          this.formatReleaseSafeNoticeResult(
            JSON.parse(fileArchiveDetails)
          );
      }
    },
    formatJenkinsStatus(result) {
      const { jenkinsJobExecStatusInfo } = result;
      if (
        jenkinsJobExecStatusInfo &&
        jenkinsJobExecStatusInfo[PUBLISH_CVRF_DATA] === EXECUTE_SUCCESS &&
        jenkinsJobExecStatusInfo[CVRF_AND_UPDATE_INFO] === CAN_EXECUTE
      ) {
        this.getCvrfAndUpdateInfo(OPERATE_TYPE);
      }
      if (
        jenkinsJobExecStatusInfo &&
        jenkinsJobExecStatusInfo[CVRF_AND_UPDATE_INFO] === EXECUTE_SUCCESS &&
        jenkinsJobExecStatusInfo[PUSH_PUBLISH_BULLETIN] === CAN_EXECUTE
      ) {
        this.getPushPublishBulletinInfo(OPERATE_TYPE);
      }
      if (
        jenkinsJobExecStatusInfo &&
        jenkinsJobExecStatusInfo[PUSH_PUBLISH_BULLETIN] === EXECUTE_SUCCESS &&
        jenkinsJobExecStatusInfo[CVE_MANAGER] === CAN_EXECUTE
      ) {
        this.getCveManager(OPERATE_TYPE);
      }
    },
    getBinaryVulnScanResult (data) {
      const res = data ? JSON.parse(data) : []
      res.forEach(item => {
        if (item.scanStatus && item.scanStatus === 'R') {
          item.operation = this.$t('platformRelease.viewReport')
        }
      })
      return res
    },
    matchRole (data, role) {
      return data && data.reviewInfo[role] &&
            data.reviewInfo[role] === this.user.userId
    },
    getPublishIssuesList() {
      this.tableLoading = true;
      getPublishIssues(
        {
          params: {
            projectName: this.projectId,
            issueUrl: this.formInfo.reviewInfo.planIssue || "",
          },
        }
      ).then((res) => {
          if (res.status === 200) {
            const { result } = res.data;
            if (result && result.length) {
              result.forEach((item, index) => {
                item.index = index + 1;
                item.issueStateColor =
                  this.issueStateColor[item.state] || "red";
              });
            }
            this.publishIssues = result;
          }
          this.tableLoading = false;
        })
        .catch(() => {
          this.tableLoading = false;
          this.publishIssues = [];
        });
    },
    togglePartShow(prop) {
      this.isPartHidden[prop] = !this.isPartHidden[prop];
      this.isPartHidden = { ...this.isPartHidden };
    },
    formatStatus(val) {
      return reviewStatusList[val] ? this.$t(reviewStatusList[val]) : val;
    },

