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
} from '@/api/apiPlatformRelease'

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
    commentsChange(submitInfo, field) {
      const { data, changeData } = submitInfo;
      const fieldId = field.field.id;
      const reviewItemId = data.id;
      const reviewFieldName = field.field.fieldName;
      const reviewItem = {
        reviewId: this.reviewId,
        fieldId,
        reviewItemId,
        operateType: "",
        status: changeData.status,
        content: `${reviewFieldName}_${
          data.content
        }的评审结果为${this.formatStatus(changeData.status)}，评审意见为${
          changeData.comment
        }`,
      };
      const index = this.historyReviewItemList.findIndex(
        (history) =>
          history.fieldId === fieldId && history.reviewItemId === reviewItemId
      );
      if (index > -1) {
        this.historyReviewItemList.splice(index, 1, reviewItem);
      } else {
        this.historyReviewItemList.splice(
          this.historyReviewItemList.length,
          0,
          reviewItem
        );
      }
    },
    reviewItemAllCommented() {
      let info = this.formInfo;
      let canPass = true;
      if (info.reviewFields && info.reviewFields.length) {
        info.reviewFields.forEach((field) => {
          const reviewers = field.field.reviewers;
          if (field.items && field.items.length) {
            field.items.forEach((item) => {
              if (
                !(item.status && (item.status === "01" || item.status === "03"))
              ) {
                canPass = canPass && false;
              }
            });
          }
        });
      }
      this.reviewItemPassed = canPass;
    },
    getCommentHistory() {
      let list = [];
      const { reviewerContent, status } = this.formInfo.reviewInfo;
      const oldContent = this.commentHistory["reviewerContent"];
      const oldStatus = this.commentHistory["status"];
      if (reviewerContent !== oldContent) {
        const msg = `评审单发布：仲裁人意见${
          oldContent ? "由" + oldContent : ""
        }变更为${reviewerContent || "空"}`;
        list.push({
          reviewId: this.reviewId,
          operateType: "",
          content: msg,
        });
      }
      if (status !== oldStatus) {
        const msg = `评审单发布：签发人意见${
          oldStatus ? "由" + oldStatus : ""
        }变更为${status || "空"}`;
        list.push({
          reviewId: this.reviewId,
          operateType: "",
          content: msg,
        });
      }
      return list;
    },
    getRuleList(value) {
      if (
        this.formInfo.reviewInfo.status &&
        this.formInfo.reviewInfo.status !== "通过" &&
        this.formInfo.reviewInfo.status !== "驳回"
      ) {
        this.ruleList = {
          "reviewInfo.reviewerContent": [
            {
              max: 200,
              message: this.$t("platformRelease.maxLength200"),
              trigger: "blur",
            },
          ],
        };
      } else {
        this.ruleList = {
          "reviewInfo.reviewerContent": [
            {
              required: true,
              message: this.$t("platformRelease.required"),
              trigger: "blur",
            },
            {
              max: 200,
              message: this.$t("platformRelease.maxLength200"),
              trigger: "blur",
            },
          ],
        };
      }
    },
    handleIssueClick(value) {
      const url = value.data.issueUrl || value.data.materialUrl;
      if (url) {
        goToNotice(url);
      }
    },
    getReviewStatus(prop) {
      if (this.$refs["publishingProcess"]) {
        return this.$refs["publishingProcess"].getStatus(prop);
      }
    },
    getIconClass(prop) {
      if (this.$refs["publishingProcess"]) {
        return this.$refs["publishingProcess"].getIconClass(prop);
      }
    },
    reStartTask(fnName) {
      this[fnName]();
    },
    getCvrfAndUpdateInfo(flag) {
      const data = {
        jobName: "cvrf-updateinfo",
        versionNum: this.formInfo.reviewInfo.versionNum,
        reviewId: this.reviewId,
        choice: "all",
      };
      getJenkinsSynchronizeInfo(
       {
        data,
        params: { operateType: flag || "" }
       }
      ).then((res) => {
        if (res.code === 200) {
          this.$refs["publishingProcess"].setStatus(
            CVRF_AND_UPDATE_INFO,
            res.result
          );
        } else {
          this.$message.error(res.message);
        }
      });
    },
    oneClickRelease() {
      const data = {
        projectId: this.projectId,
        reviewId: this.reviewId,
        operateType: "",
      };
      getJenkinspublishCvrfData(
        {
          params: data
        }
      ).then((res) => {
        if (res.code === 200) {
          this.$refs["publishingProcess"].setStatus(
            PUBLISH_CVRF_DATA,
            res.result
          );
        } else {
          this.$message.error(res.message);
        }
      });
    },
    exeSignAndIssue(flag) {
      let info = this.formInfo;
      if (!info.reviewInfo.reviewerContent) {
        this.$message.error(this.$t("platformRelease.enterComments"));
        return;
      }

      this.$confirm(flag ? "是否确认通过？" : "是否确认驳回？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(async () => {
          getArbitrateReview(
            {
              params: {
                reviewId: info.reviewInfo.id,
                arbitrationOpinion: info.reviewInfo.reviewerContent,
              }
            }
          )
            .then((res) => {
              if (res.code !== 200) {
                this.$message.error(res.message);
              }
            })
            .catch((error) => {
              this.$message.error(error.message);
            });

          getIssuanceReview(
           {
            params: {
              reviewId: info.reviewInfo.id,
              status: flag ? "通过" : "驳回",
            }
           }
          )
            .then((res) => {
              if (res.code === 200) {
                this.$message.success(this.$t("platformRelease.releasedDecisionSuccessfully"));
                this.getReviewByReviewId();
              } else {
                this.$message.error(res.message);
              }
            })
            .catch((error) => {
              this.$message.error(error.message);
            });
        })
        .catch(() => {});
    },
    releaseToolsSoftware () {
      let info = this.formInfo
      getReleaseToolsSoftware(
        {
          data: {
            versionNum: info.reviewInfo.versionNum,
            reviewId: info.reviewInfo.id,
          }
        }
      )
        .then((res) => {
          if (res.code === 200) {
            this.$message.success(this.$t("platformRelease.publishedSuccessfully"));
            this.getReviewByReviewId();
          } else {
            this.$message.error(res.message);
          }
        })
        .catch((error) => {
          this.$message.error(error.message);
        });
    },
    releaseTagEverything() {
      getReleaseExecuteTag(
        {
          data: {
            reviewId: this.reviewId,
            tagType: 'add-everything'
          }
        }
      )
        .then((res) => {
          if (res.code === 200) {
            this.$message.success(this.$t("platformRelease.publishedSuccessfully"));
            this.getReviewByReviewId();
          } else {
            this.$message.error(res.message);
          }
        })
        .catch((error) => {
          this.$message.error(error.message);
        });
    },
    getPushPublishBulletinInfo(flag) {
      const params = {
        reviewId: this.reviewId,
        operateType: flag || "",
      };
      getReleasePublishArchive(
        {
          params
        }
      ).then((res) => {
        if (res.code === 200) {
          this.$refs["publishingProcess"].setStatus(
            PUSH_PUBLISH_BULLETIN,
            EXECUTING
          );
        } else {
          this.$message.error(res.message);
        }
      });
    },
    getCveManager(flag) {
      const params = {
        reviewId: this.reviewId,
        projectId: this.projectId,
        operateType: flag || "",
      };
      getReleaseGenerateSecurityAnnouncement(
        {
          params
        }
      ).then((res) => {
        if (res.code === 200) {
          this.$refs["publishingProcess"].formatJenkinsStatus(res.result);
        } else {
          this.$message.error(res.message);
        }
      });
    },
    getPublishAddress(archiveAddress, warehouseAddress) {
      this.addressData = [];
      this.publishWarehouseAddressData = [];
      this.addressData.push({
        archiveAddress,
      });
      this.publishWarehouseAddressData = this.formatPublishWarehouseAddressData(
        JSON.parse(warehouseAddress)
      );
    },
    goPath(row) {
      const { prop, data } = row;
      if (data[prop]) {
        goToNotice(data[prop]);
      }
    },
    goToPath(path) {
      if (path) {
        goToNotice(path);
      }
    },
    showTask(task) {
      if(task.publishStatusProp === this.executeTag) {
        const { reviewInfo } = this.formInfo
        return reviewInfo && reviewInfo.hasTag && reviewInfo.hasTag === '1'
      } else {
        return true
      }
    }
  },
};
</script>
<style lang="less" scoped>
@import "../common.less";
.releaseDetail-container {
  background-color: #ffffff;
  .subTitle {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    .left {
      display: flex;
      align-items: center;
      .iconfont {
        cursor: pointer;
        color: #4971ff;
        display: inline-block;
        &.rotate {
          transform: rotate(180deg);
        }
      }
      .txt1 {
        font-size: @elDrawerFontSize-txt;
        color: @elDrawerColor-subTxt;
        margin-right: 40px;
        min-width: 60px;
        display: inline-block;
        &.icon {
          margin-right: 10px;
        }
      }
      .txt2 {
        font-size: @elDrawerFontSize-txt;
        color: @elDrawerColor-mainTxt;
        &.link{
          cursor: pointer;
          color: #4971FF;
        }
      }
      .btn {
        background-color: #f2f4fc;
        border: 1px solid #4971ff;
        border-radius: 8px;
        padding: 12px 22px;
        font-size: 16px;
        font-weight: 500;
        color: #4971ff;
      }
    }
    .upDown {
      // float: right;
      font-size: 12px;
      color: #666666;
      cursor: pointer;
      .iconfont {
        color: #4971ff;
        display: inline-block;
        &.rotate {
          transform: rotate(180deg);
        }
      }
    }
    .btns {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      font-size: 14px;
      .txt {
        color: #666666;
      }
      .btn {
        color: #000000;
        background-color: #f2f4fc;
        border-radius: 4px;
        padding: 8px 16px;
        margin-left: 15px;
      }
    }
  }
  .part {
    margin-bottom: 20px;
    .subTitle {
      margin-bottom: 8px;
    }
  }
  &.en {
    .subTitle.spe .left .txt1 {
      min-width: 115px;
      text-align: right;
    }
  }
  .isOpeneuler {
    border-left: 2px solid #47ba89;
    padding: 10px 0 20px 25px;
    margin-left: 12px;
    margin-top: 12px;
    &.notStarted {
      border-left: 2px dotted #cfd5e3;
      filter: opacity(0.6);
    }
  }
  .publishPart {
    display: flex;
    align-items: center;
    margin-top: 10px;
    padding-left: 2px;
    flex-wrap: wrap;
    .icon {
      width: 23px;
      height: 23px;
      border: 1px solid #ffffff;
      box-shadow: 0px 1px 3px 0px rgba(140, 140, 140, 0.32);
      border-radius: 50%;
      color: #ffffff;
      font-size: 20px;
      text-align: center;
      line-height: 23px;
      &.notStarted {
        background-color: #c4cbdd;
        border: 2px solid #ffffff;
        display: inline-block;
      }
      &.execute_success {
        background-color: #47ba89;
      }
      &.executing {
        background-color: #47ba89;
      }
      &.execute_failed {
        background-color: #df6979;
      }
    }
    .name {
      font-size: 15px;
      font-weight: bold;
      color: #000000;
      margin-left: 10px;
      margin-right: 10px;
      display: flex;
      align-items: center;

      .item-detail-wrap {
        display: flex;
        align-items: center;

        .m-username {
          display: inline-block;
          color: #000000;
          background-color: #f2f4fc;
          border-radius: 4px;
          padding: 0px 16px;
          margin-left: 15px;
          line-height: 40px;
          font-weight: normal;
        }

        .item-btn-wrap{

          .btn-item{
            padding: 6px 8px;
            background-color: #4971FF;
            border: 1px solid #4971FF
          }
        }
      }

      .el-button {
        padding: 3px;
        font-size: 14px;
        margin-left: 20px;
      }
    }
  }
  .publishTable{
    display: flex;
    justify-content: space-between;
    margin-top: 10px;
    width: 100%;
    .vertical-line {
      // width: 100%;
      min-height: 20px;
      height: auto;
      border-left: 2px solid #47ba89;
      margin: 0px 12px;
    }
    .address {
      margin-left: 40px;
      line-height: 24px;
      span {
        cursor: pointer;
        color: #4971ff;
      }
    }

    .publish-decision-content-wrap {
      .btn-wrap {
        margin: 10px 0;
      }
    }
  }
  
  .notStarted {
    .name {
      color: #c4cbdd;
    }
    .horizontal-line {
      border-top-style: dotted;
    }
    .vertical-line {
      border-left: 2px dotted #cfd5e3;
    }
    .el-button {
      background-color: #ebebeb;
      border: 1px solid #ebebeb;
    }
  }
  .cveManagetButton {
    padding-left: 40px;
    margin-top: 20px;
    .el-button {
      padding: 10px 14px;
    }
  }
}
</style>

<style lang="less">
@import "../common.less";
.releaseDetail-container {
  .formItem {
    .el-form-item__label {
      font-size: @elFormFontSize;
      color: #999999;
    }
    &.label-inline {
      .el-form-item__label {
        display: flex;
      }
    }
    .formLabel {
      display: flex;
      align-items: center;
      .btn {
        color: #000000;
        background-color: #f2f4fc;
        border-radius: 4px;
        padding: 0px 16px;
        margin-left: 15px;
      }
    }
  }
  .el-radio-group {
    .el-radio__label {
      color: #000000;
    }
  }
  .el-textarea {
    .el-textarea__inner {
      background-color: @elFormItemBglColor;
      border: @elFormItemBorder;
      border-radius: @elFormItemBorderRadius;
      &::placeholder {
        color: @placeholderColor;
        font-size: @elFormFontSize;
      }
    }
  }
  .el-loading-parent--relative {
    min-height: 100px;
    margin-bottom: 20px;
  }
}
</style>
