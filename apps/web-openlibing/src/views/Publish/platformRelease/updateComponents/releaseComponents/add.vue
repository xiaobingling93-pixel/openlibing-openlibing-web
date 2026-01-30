<template>
  <div class="releaseAdd-container">
    <el-form
      :model="formInfo"
      label-width="95px"
      :rules="ruleList"
      label-position="left"
      ref="releaseAddForm"
    >
      <div class="part">
        <div class="partTitle">
          <img src="@/assets/images/release/titleIcon.png" alt="" />
          <span>{{ $t('platformRelease.basicInfo') }}</span>
        </div>
        <el-form-item
          :label="$t('platformRelease.communityName')"
          :required="true"
        >
          <div class="project-value">{{ projectId }}</div>
        </el-form-item>
        <el-form-item
          :label="$t('platformRelease.versionNum')"
          prop="reviewInfo.versionNum"
          ref="reviewInfo.versionNum"
        >
          <template v-if="isOpeneuler">
            <openeuler-version
              :formInfo="formInfo.reviewInfo"
              :isUpdate="disabled"
              @getOpeneulerVersion="getOpeneulerVersion"
            />
          </template>
          <el-input v-else v-model="formInfo.reviewInfo.versionNum"> </el-input>
        </el-form-item>
        <template v-if="!isOpeneuler">
          <!-- <el-form-item :label="$t('platformRelease.testingReport')" prop="reviewInfo.testReport" ref="reviewInfo.testReport">
            <el-input v-model="formInfo.reviewInfo.testReport"></el-input>
          </el-form-item> -->
          <el-form-item
            :label="$t('platformRelease.VersionPlan')"
            prop="reviewInfo.planIssue"
            ref="reviewInfo.planIssue"
          >
            <el-input
              v-model="formInfo.reviewInfo.planIssue"
              @change="issueChange"
            ></el-input>
          </el-form-item>
        </template>
        <template v-if="isMindspore">
          <el-form-item
            :label="$t('platformRelease.reviewList')"
            :required="true"
          >
            <div
              v-for="(material, index) in formInfo.reviewMaterials"
              :key="index"
              class="inline-list"
            >
              <el-input
                v-model="material.materialName"
                :placeholder="$t('platformRelease.name')"
                @input="
                  (val) => {
                    changeInput(val, 'materialName', material);
                  }
                "
              ></el-input>
              <el-input
                v-model="material.materialUrl"
                :placeholder="$t('daily.url') + ':' + MATERIAL_URL_EXAMPLE"
                @input="
                  (val) => {
                    changeInput(val, 'materialUrl', material);
                  }
                "
              ></el-input>
              <div class="icons">
                <el-button
                  icon="el-icon-circle-plus-outline"
                  circle
                  @click="handleMaterial(material, index, 'add')"
                ></el-button>
                <el-button
                  icon="el-icon-circle-close"
                  circle
                  :disabled="formInfo.reviewMaterials.length < 2"
                  @click="handleMaterial(material, index, 'delete')"
                ></el-button>
              </div>
            </div>
          </el-form-item>
        </template>
        <div
          class="tablePart"
          v-show="publishIssues && publishIssues.length > 0"
        >
          <PlatformTable
            :tableData="publishIssues"
            :columns="publishIssuesColumns"
            :showPagination="false"
          />
        </div>
        <el-form-item
          :label="$t('platformRelease.version')"
          prop="reviewInfo.versionType"
          ref="reviewInfo.versionType"
        >
          <el-radio-group
            v-model="formInfo.reviewInfo.versionType"
            @change="versionChange"
          >
            <el-radio label="补丁">{{ $t('platformRelease.补丁') }}</el-radio>
            <el-radio label="完整">{{ $t('platformRelease.完整') }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          v-if="!isOpeneuler"
          :label="$t('platformRelease.releasePath')"
          prop="reviewInfo.publishPath"
          ref="reviewInfo.publishPath"
        >
          <el-input v-model="formInfo.reviewInfo.publishPath"></el-input>
        </el-form-item>
        <el-form-item
          v-if="!isOpeneuler"
          :label="$t('CVETable.softwarePackage')"
          :required="false"
          class="subTitle"
        >
          <div class="upload-software">
            <div class="uploadBtn" @click="openDialog">
              <img src="@/assets/images/release/upload.png" alt="" />
              <span>{{ $t('platformRelease.choosePackage') }}</span>
            </div>
            <div class="upDown" @click="togglePartShow('software')">
              <span>{{
                isPartHidden.software
                  ? $t('platformRelease.expand')
                  : $t('platformRelease.collapse')
              }}</span>
              <span
                class="iconfont icon-zhankai"
                :class="{ rotate: isPartHidden.software }"
              ></span>
            </div>
          </div>
        </el-form-item>
        <div
          class="tablePart"
          v-if="
            !isPartHidden.software &&
            formInfo.files &&
            formInfo.files.length > 0 &&
            !(toPublishFiles && toPublishFiles.length > 0)
          "
        >
          <PlatformTable
            :tableData="formInfo.files"
            :columns="softwarePackageColumns"
            :showPagination="false"
            :lazy="true"
            rowKey="_id"
            @handleDelete="handleDeleteSoftware"
          />
        </div>
        <div
          class="tablePart"
          v-if="toPublishFiles && toPublishFiles.length > 0"
        >
          <PlatformTable
            :tableData="toPublishFiles"
            :columns="toPublishFilesColumns"
            :showPagination="false"
          />
        </div>
        <el-form-item
          :label="$t('platformRelease.richTextEditing')"
          class="subTitle"
        >
          <div class="upDown" @click="togglePartShow('richText')">
            <span>{{
              isPartHidden.richText
                ? $t('platformRelease.expand')
                : $t('platformRelease.collapse')
            }}</span>
            <span
              class="iconfont icon-zhankai"
              :class="{ rotate: isPartHidden.richText }"
            ></span>
          </div>
        </el-form-item>
        <div class="tablePart" v-show="!isPartHidden.richText">
          <WangEditor
            ref="editor"
            v-model="formInfo.reviewInfo.richText"
            :height="200"
            id="wang-editor-addRelease"
          >
          </WangEditor>
        </div>
      </div>
      <div class="part" style="margin-top: 30px">
        <div class="partTitle">
          <img src="@/assets/images/release/titleIcon.png" alt="" />
          <span>{{ $t('platformRelease.reviewSummary') }}</span>
          <el-tooltip
            v-if="disabled"
            effect="dark"
            :content="$t('platformRelease.SynchronousReviewItems')"
            placement="top"
          >
            <el-button circle @click="getReviewItems">
              <el-icon><RefreshRight /></el-icon>
            </el-button>
          </el-tooltip>
        </div>
        <el-form-item
          :label="$t('platformRelease.evaluationMethod')"
          prop="reviewInfo.reviewType"
          ref="reviewInfo.reviewType"
        >
          <el-radio-group
            v-model="formInfo.reviewInfo.reviewType"
            :disabled="reviewTypeDisabled"
            @change="reviewTypeChange"
          >
            <el-radio label="线上评审">{{
              $t('platformRelease.线上评审')
            }}</el-radio>
            <el-radio label="线下评审">{{
              $t('platformRelease.线下评审')
            }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <template v-if="formInfo.reviewInfo.reviewType === '线上评审'">
          <div class="reviewPart">
            <div
              v-for="(field, fieldIndex) in formInfo.reviewFields"
              class="field"
              :key="fieldIndex"
            >
              <div class="subTitle">
                {{ field.field.fieldName }}
                <div class="upDown" @click="togglePartShow(field.field.id)">
                  <span>{{
                    isPartHidden[field.field.id]
                      ? $t('platformRelease.expand')
                      : $t('platformRelease.collapse')
                  }}</span>
                  <span
                    class="iconfont icon-zhankai"
                    :class="{ rotate: isPartHidden[field.field.id] }"
                  ></span>
                </div>
              </div>
              <div class="tablePart" v-if="!isPartHidden[field.field.id]">
                <el-form-item
                  :label="$t('platformRelease.reviewExperts')"
                  class="subTitle reviewExpert"
                  :prop="'reviewFields[' + fieldIndex + '].field.reviewers'"
                  :ref="'reviewFields[' + fieldIndex + '].field.reviewers'"
                  :rules="[
                    {
                      required: true,
                      message: $t('platformRelease.required'),
                      trigger: 'change',
                    },
                  ]"
                >
                  <el-select
                    v-model="field.field.reviewers"
                    transfer="true"
                    style="width: 600px"
                    multiple
                    filterable
                    clearable
                  >
                    <el-option
                      :label="exp.userName"
                      :value="exp.userId"
                      v-for="(exp, index) in expertList"
                      :key="index"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
                <PlatformTable
                  :tableData="field.items"
                  :columns="fieldColumns"
                  :showPagination="false"
                />
              </div>
            </div>
          </div>
        </template>
        <el-form-item
          :label="$t('platformRelease.decisionMaker')"
          :required="true"
        >
          <el-select
            v-model="formInfo.reviewInfo.decisionMaker"
            style="width: 600px"
            filterable
            clearable
          >
            <el-option
              :label="exp.userName"
              :value="exp.userId"
              v-for="(exp, index) in expertList"
              :key="index"
            >
            </el-option>
          </el-select>
        </el-form-item>
      </div>
    </el-form>
    <div class="dialog-btns">
      <el-button type="primary" @click="saveInfo" :disabled="btnDisabled">{{
        $t('platformRelease.confirm')
      }}</el-button>
      <el-button type="" class="cancel" @click="$emit('cancel')">{{
        $t('platformRelease.cancel')
      }}</el-button>
    </div>
    <el-dialog
      v-model="showDialog"
      :title="$t('platformRelease.choosePackage')"
      width="60%"
      class="dialog-common"
      append-to-body
      @close="showDialog = false"
    >
      <div class="searchBox">
        <div
          v-for="(item, itemIndex) in packageUrls"
          :key="itemIndex"
          class="searchItem"
        >
          <div class="label">
            {{ $t('platformRelease.path') }}
            <el-tooltip
              popper-class="packageTooltip"
              effect="dark"
              :content="$t('platformRelease.tooltopContent')"
              placement="top"
            >
              <img
                src="@/assets/images/release/question.png"
                alt=""
                v-if="itemIndex === 0"
                class="imgIcon"
              />
            </el-tooltip>
          </div>
          <el-input
            v-model="item.fullPath"
            :placeholder="$t('platformRelease.enterAddress')"
          ></el-input>
          <div class="btn">
            <!-- <el-button
              v-if="itemIndex === (packageUrls.length-1)"
              type="primary"
              icon="el-icon-plus"
              @click="handlePackageUrls(itemIndex, 'add')"
            >
              {{ $t('ruleConfigure.add') }}
            </el-button> -->
            <!-- <img
              v-else
              src="@/assets/images/release/close.png" alt=""
              class="imgIcon"
              @click="handlePackageUrls(itemIndex, 'delete')"
            > -->
            <el-icon
              v-if="itemIndex === packageUrls.length - 1"
              style="
                color: #409eff;
                font-size: 18px;
                margin: 0 5px;
                cursor: pointer;
              "
            >
              <CirclePlus @click="handlePackageUrls(itemIndex, 'add')" />
            </el-icon>
            <el-icon
              v-else
              style="color: #f78686; font-size: 18px; cursor: pointer"
            >
              <Remove @click="handlePackageUrls(itemIndex, 'delete')" />
            </el-icon>
          </div>
        </div>
      </div>
      <el-tree
        ref="softwareTree"
        :props="{
          label: 'fileName',
          isLeaf: 'isLeaf',
        }"
        :load="lazyLoading"
        :data="softwareAllData"
        highlight-current
        node-key="_tmpId"
        lazy
        show-checkbox
        check-strictly
      >
        <template #default="{ node, data }">
          <div class="leafNode">
            <img
              :src="defaultTxtImg"
              alt=""
              v-if="data.isLeaf"
              class="txtImg"
            />
            <img :src="defaultFileImg" alt="" v-else class="fileImg" />
            <span class="nodeLabel">{{ node.label }}</span>
          </div>
        </template>
      </el-tree>
      <div class="dialog-btns">
        <el-button type="primary" @click="confirmSelected">{{
          $t('platformRelease.confirm')
        }}</el-button>
        <el-button type="" class="cancel" @click="showDialog = false">{{
          $t('platformRelease.cancel')
        }}</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import PlatformTable from '../platformTable';
import {
  softwarePackageColumns,
  toPublishFilesColumns,
  publishIssuesColumns,
  softwarePackageColumnsDialog,
  fieldColumns,
} from '../columns';
import WangEditor from '@/components/WangEditor.vue';
import {
  getReviewDetailByReviewId,
  getReviewfieldItem,
  getReviewfields,
  checkReviewPackageUrl,
  getToPublishFiles,
  getPublishIssues,
  platformReleaseUpdateReview,
  platformReleaseaAddReview,
  updateReviewFieldInReview,
} from '@/api/PlatformRelease/api';
import OpeneulerVersion from './openeulerVersion.vue';
import {
  MATERIAL_URL_EXAMPLE,
  OPENEULER_BASE_URL,
} from '@/assets/js/config.json';
import { getSecurityRandom } from '@/utils/until';
import filePlain from '@/assets/images/release/filePlain.png';
import packageImg from '@/assets/images/release/package.png';
import { RefreshRight, CirclePlus, Remove } from '@element-plus/icons-vue';
function defaultPagination() {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'sizes, total, prev, pager, next',
    total: 0,
  };
}

export default {
  props: {
    reviewId: String,
    disabled: Boolean,
    projectId: String,
    expertList: Array,
    isOpeneuler: Boolean,
    isMindspore: Boolean,
  },
  data() {
    return {
      showDialog: false,
      softwarePackageColumns,
      toPublishFilesColumns,
      publishIssuesColumns,
      softwarePackageColumnsDialog,
      fieldColumns,
      issueStateColor: { closed: 'lightGreen' },
      ruleList: {
        'reviewInfo.reviewType': [
          {
            required: true,
            message: this.$t('platformRelease.required'),
            trigger: 'change',
          },
        ],
        'reviewInfo.versionType': [
          {
            required: true,
            message: this.$t('platformRelease.required'),
            trigger: 'change',
          },
        ],
        'reviewInfo.versionNum': [
          {
            required: true,
            message: this.$t('platformRelease.required'),
            trigger: 'blur',
          },
        ],
        'reviewInfo.publishPath': [
          {
            required: false,
            message: this.$t('platformRelease.required'),
            trigger: 'blur',
          },
        ],
      },
      softwareAllData: [],
      pagination: defaultPagination(),
      formInfo: {
        files: [],
        reviewInfo: {
          versionType: '补丁',
          reviewType: '线上评审',
          richText: '',
        },
        reviewFields: [],
      },
      isPartHidden: {
        software: false, // 软件包
        richText: false, // 富文本
      },
      softwareSelectedData: [],
      toPublishFiles: [],
      publishIssues: [],
      defaultTxtImg: filePlain,
      defaultFileImg: packageImg,
      richTxtLength: 0,
      packageUrls: [{ fullPath: '' }],
      btnDisabled: false,
      reviewTypeDisabled: false,
      versionInfo: {},
      initialValue: [],
      MATERIAL_URL_EXAMPLE,
    };
  },
  components: {
    PlatformTable,
    WangEditor,
    OpeneulerVersion,
  },
  computed: {},
  watch: {
    reviewId: function (val) {
      this.getReviewByReviewId();
    },
    projectId: function (val) {
      this.getReviewByReviewId();
    },
  },
  mounted() {
    if (this.reviewId) {
      this.getReviewByReviewId();
    } else {
      this.versionChange(this.formInfo.reviewInfo.versionType);
    }
    this.checkPublishPath();
    this.formatMaterialData();
  },
  methods: {
    getReviewByReviewId() {
      const params = {
        reviewId: this.reviewId,
      };
      getReviewDetailByReviewId({
        params,
      }).then((res) => {
        if (res.code === 200) {
          let { result } = res;
          if (result.reviewFields && result.reviewFields.length) {
            result.reviewFields.forEach((field) => {
              if (field.items && field.items.length) {
                field.items.forEach((item, index) => {
                  item.index = index + 1;
                });
              }
            });
          }
          if (result.files && result.files.length) {
            result.files.forEach((item, index) => {
              item.index = index + 1;
              item.fullPath = item.parentDir + item.fileName;
            });
          }
          this.formInfo = { ...result };
          this.packageUrls = [...result.files];
          this.formatMaterialData();
          this.getInitialValue(result);
        }
      });
    },
    reviewTypeChange() {
      if (!this.formInfo.reviewFields || !this.formInfo.reviewFields.length) {
        this.versionChange(this.formInfo.reviewInfo.versionType);
      }
    },
    versionChange(val) {
      const params = {
        versionType: val,
        projectId: this.projectId,
      };
      if (val === '完整' && this.isOpeneuler) {
        this.formInfo.reviewInfo.reviewType = '线下评审';
        this.reviewTypeDisabled = true;
      } else {
        this.reviewTypeDisabled = false;
      }
      getReviewfieldItem({
        params,
      }).then((res) => {
        if (res.code === 200 && res.result.length) {
          res.result.forEach((field) => {
            if (field.items && field.items.length) {
              field.items.forEach((item, index) => (item.index = index + 1));
            }
            this.isPartHidden[field.field.id] = false;
          });
          this.formInfo.reviewFields = res.result;
        } else {
          this.formInfo.reviewFields = [];
        }
      });
    },
    handlePackageUrls(index, type) {
      if (type === 'delete') {
        this.packageUrls.splice(index, 1);
      } else {
        this.packageUrls.splice(index + 1, 0, { fullPath: '' });
      }
    },
    openDialog() {
      if (this.isMindspore || this.projectId === 'opengauss') {
        if (!this.formInfo.reviewInfo.publishPath) {
          this.$message.warning(this.$t('platformRelease.plsEnterPath'));
          return;
        }
      }
      this.showDialog = true;
      if (this.$refs['softwareTree'] && this.formInfo.files) {
        const nodes = this.formInfo.files;
        this.$refs['softwareTree'].setCheckedNodes(nodes);
      }
    },
    togglePartShow(prop) {
      this.isPartHidden[prop] = !this.isPartHidden[prop];
      this.isPartHidden = { ...this.isPartHidden };
    },
    lazyLoading(node, resolve) {
      const row = node.data;
      const parentDir = row.parentDir
        ? `${row.parentDir}${row.name}`
        : row.name || '';
      const data = {
        name: '',
        size: '',
        date: '',
        parentDir: parentDir || (this.isOpeneuler ? OPENEULER_BASE_URL : ''),
      };
      getReviewfields(
        {
          data,
        },
        {
          restfulParams: { projectId: this.projectId },
        },
      ).then((res) => {
        if (res.code === 200 && res.result.length) {
          const errorLog = res.result[0].errorLog || '';
          if (res.result.length === 1 && errorLog) {
            this.$message.error(errorLog);
            this.softwareAllData = [];
            return;
          }
          res.result = this.formatNodes(res.result);
          resolve(res.result);
        } else {
          resolve([]);
        }
      });
    },
    formatNodes(data) {
      if (data && data.length) {
        if (this.projectId === 'opengauss') {
          data.forEach((item) => {
            item.fileName = item.name;
            item._tmpId = item.name + 10 * getSecurityRandom();
            if (item.name && item.name === 'latest') {
              item.isLeaf = false;
              item.disabled = false;
            } else if (item.size && item.size === '-') {
              item.isLeaf = false;
              item.disabled = true;
            } else {
              item.isLeaf = true;
              item.disabled = true;
            }
          });
        } else {
          data.forEach((item) => {
            item.fileName = item.name;
            item._tmpId = item.name + 10 * getSecurityRandom();
            if (item.size && item.size === '-') {
              item.isLeaf = false;
              item.disabled = false;
            } else {
              item.isLeaf = true;
              item.disabled = true;
            }
          });
        }
      }
      return data;
    },
    handleDeleteSoftware(param) {
      let index = -1;
      if (param.data.id) {
        index = this.formInfo.files.findIndex(
          (item) => item.id === param.data.id,
        );
      } else {
        index = this.formInfo.files.findIndex(
          (item) =>
            item.parentDir + item.fileName ===
            param.data.parentDir + param.data.fileName,
        );
      }
      if (index > -1) {
        this.formInfo.files.splice(index, 1);
      }
      this.formInfo.files.forEach((item, index) => (item.index = index + 1));
    },
    formatInputVal(fullPath, baseUrl) {
      const arr = fullPath.split('/');
      let fileName = fullPath;
      let parentDir = baseUrl;
      if (fullPath.endsWith('/')) {
        arr.pop();
        if (arr.length > 1) {
          fileName = arr[arr.length - 1] + '/';
        }
      } else {
        fileName = arr[arr.length - 1];
      }
      arr.pop();
      if (arr.length) {
        parentDir = baseUrl + arr.join('/') + '/';
      }
      return {
        fileName: fileName.trim(),
        parentDir: parentDir.trim(),
      };
    },
    confirmSelected() {
      let nodes = this.$refs['softwareTree'].getCheckedNodes(false);
      const baseUrl = this.isOpeneuler ? OPENEULER_BASE_URL : '';
      this.packageUrls.forEach((item) => {
        if (item.fullPath) {
          nodes.push(this.formatInputVal(item.fullPath, baseUrl));
        }
      });
      if (!(nodes && nodes.length)) {
        this.$message.warning(this.$t('platformRelease.noPackage'));
        return;
      }
      this.formInfo.files = nodes.map((item, index) => {
        item.fullPath = item.fullPath
          ? item.fullPath
          : item.parentDir
            ? item.parentDir + item.fileName
            : item.fileName;
        item.index = index + 1;
        return { ...item };
      });
      this.formInfo.files = nodes;
      const paths = nodes.map((item) => item.fullPath);
      checkReviewPackageUrl({
        data: {
          paths,
          projectId: this.projectId,
          sourcePath: baseUrl,
        },
      }).then((res) => {
        if (res.code === 200 && res.result.length) {
          this.$message({
            type: 'error',
            message: `${this.$t('platformRelease.addressIncorrect')}：${res.result.join('；')}`,
            duration: 5000,
            customClass: 'softwareMessageBox',
            showClose: true,
          });
        } else {
          this.getToPublishFiles();
        }
      });
    },
    getToPublishFiles() {
      let info = { ...this.formInfo };
      info.reviewInfo.projectId = this.projectId;
      getToPublishFiles({
        data: info,
      })
        .then((res) => {
          if (res.code === 200) {
            if (res.result && res.result.files && res.result.files.length > 0) {
              res.result.files.forEach((item, index) => {
                item.index = index + 1;
              });
            }
            this.toPublishFiles = res.result.files;
          }
          this.showDialog = false;
        })
        .catch(() => {
          this.toPublishFiles = [];
        });
    },
    checkPublishPath() {
      this.ruleList['reviewInfo.publishPath'][0].required = this.isMindspore;
    },
    issueChange() {
      const params = {
        projectName: this.projectId,
        issueUrl: this.formInfo.reviewInfo.planIssue,
      };
      getPublishIssues({
        params,
      })
        .then((res) => {
          if (res.code === 200) {
            if (res.result && res.result.length > 0) {
              this.publishIssues = res.result.map((item, index) => {
                item.index = index + 1;
                item.issueStateColor =
                  this.issueStateColor[item.state] || 'red';
                return item;
              });
            }
          }
        })
        .catch(() => {
          this.publishIssues = [];
        });
    },
    getInitialValue(data) {
      let list = [];
      const { reviewFields, reviewInfo } = data;
      const { decisionMaker } = reviewInfo;
      reviewFields.length &&
        reviewFields.forEach((review) => {
          const item = {
            type: 'reviewFields',
            id: review.field.id,
            value: review.field.reviewers,
          };
          list.push(item);
        });
      list.push({
        type: 'decisionMaker',
        value: decisionMaker,
      });
      this.initialValue = list;
    },
    filterExport(val) {
      if (!val) return [];
      let list = [];
      let res = [];
      if (typeof val === 'string') {
        list = val.split(',');
      } else {
        list = val;
      }
      if (this.expertList.length && list.length) {
        list.forEach((value) => {
          const tmp = this.expertList.find((ex) => ex.userId === value);
          if (tmp) {
            res.push(tmp.userName);
          }
        });
      }
      return res;
    },
    arrayIsEqual(newArr, oldArr) {
      return (
        newArr.length === oldArr.length &&
        newArr.sort().toString() === oldArr.sort().toString()
      );
    },
    compareValue() {
      let histories = [];
      const { reviewFields, reviewInfo } = this.formInfo;
      this.initialValue.forEach((item) => {
        if (item.type === 'reviewFields') {
          reviewFields.forEach((subItem) => {
            const oldVal = this.filterExport(item.value).join(',');
            const newVal = this.filterExport(subItem.field.reviewers).join(',');
            if (
              subItem.field.id === item.id &&
              !this.arrayIsEqual(subItem.field.reviewers, item.value)
            ) {
              const msg = `编辑评审单：${subItem.field.fieldName}评审专家${oldVal ? '由' + oldVal : ''}变更为${newVal || '空'}`;
              histories.push({
                content: msg,
                reviewId: this.reviewId,
              });
            }
          });
        } else {
          if (item.value !== reviewInfo[item.type]) {
            const oldName = this.filterExport(item.value).join(',');
            const newName = this.filterExport(reviewInfo[item.type]).join(',');
            const msg = `编辑评审单：'发布决策人'${oldName ? '由' + oldName : ''}变更为${newName || '空'}`;
            histories.push({
              content: msg,
              reviewId: this.reviewId,
            });
          }
        }
      });
      return histories;
    },
    materialValidate(info) {
      let flag = true;
      const { reviewMaterials } = info;
      reviewMaterials.length &&
        reviewMaterials.forEach((item) => {
          flag = flag && item.materialName && item.materialUrl;
        });
      return flag;
    },
    handleUnValidate(object) {
      const keys = Object.keys(object);
      keys.forEach(() => {
        let dom = this.$refs[Object.keys(object)[0]];
        if (Object.prototype.toString.call(dom) !== '[object Object]') {
          dom = dom[0];
        }
        dom.$el.scrollIntoView({
          block: 'center',
          behavior: 'smooth',
        });
      });
    },
    saveInfo() {
      this.$refs['releaseAddForm'].validate((valid, object) => {
        if (!valid) {
          // 校验未验证通过定位
          this.handleUnValidate(object);
        } else {
          let info = this.formInfo;
          info.reviewInfo.richText = this.$refs['editor'].getEditorHtml();
          if (info.reviewInfo.richText.length > 5000) {
            this.$message.error(this.$t('platformRelease.TextMaxLength'));
            return;
          }
          // 评审清单里的名称、链接填写情况要一致
          if (this.isMindspore && !this.materialValidate(info)) {
            this.$message.error(this.$t('platformRelease.plsEnterChecklist'));
            return;
          }
          // 线下评审 领域部分数据为空
          if (info.reviewInfo.reviewType === '线下评审') {
            info.reviewFields = [];
          } else if (
            info.reviewInfo.reviewType === '线上评审' &&
            !info.reviewFields.length
          ) {
            this.$message.warning(this.$t('platformRelease.onlineReviewTip'));
            return;
          }
          this.handleConfirmSave(info);
        }
      });
    },
    handleConfirmSave(info) {
      let fun = null;
      let msg = '';
      if (this.reviewId) {
        fun = platformReleaseUpdateReview;
        msg = this.$t('ruleConfigure.ModifiedSuccessfully');
        info.histories = this.compareValue();
      } else {
        fun = platformReleaseaAddReview;
        msg = this.$t('ruleConfigure.AddedSuccessfully');
      }
      info.reviewInfo.projectId = this.projectId;
      this.btnDisabled = true;
      fun({
        data: info,
      })
        .then((res) => {
          if (res.code === 200) {
            this.$message.success(msg);
            this.$emit('cancel', 'update');
          }
          this.btnDisabled = false;
        })
        .catch(() => {
          this.btnDisabled = false;
        });
    },
    getOpeneulerVersion(val) {
      this.formInfo.reviewInfo.versionNum = val;
      this.formInfo = { ...this.formInfo };
    },
    getReviewItems() {
      const data = {
        ...this.formInfo,
      };
      updateReviewFieldInReview({
        data,
      }).then((res) => {
        if (res.code === 200) {
          this.formInfo.reviewFields = res.result;
        }
      });
    },
    handleMaterial(itemInfo, index, type) {
      if (type === 'add') {
        this.formInfo.reviewMaterials.splice(index + 1, 0, {
          materialName: '',
          materialUrl: '',
        });
      } else {
        this.formInfo.reviewMaterials.splice(index, 1);
      }
      this.formInfo = { ...this.formInfo };
    },
    changeInput(val, prop, item) {
      item[prop] = val;
      this.$forceUpdate();
    },
    formatMaterialData() {
      if (
        this.isMindspore &&
        (!this.formInfo.reviewMaterials ||
          !this.formInfo.reviewMaterials.length)
      ) {
        this.formInfo.reviewMaterials = [
          {
            materialName: '',
            materialUrl: '',
          },
        ];
      }
    },
  },
};
</script>

<style lang="less" scoped>
@import '../common.less';
.releaseAdd-container {
  background-color: #ffffff;
  .part {
    .partTitle {
      font-size: 16px;
      color: #000000;
      margin-bottom: 20px;
      span {
        margin-left: 8px;
      }
    }
    .project-value {
      width: 100%;
      background-color: #f7f8fc;
      border: 1px solid #e5e5e5;
      border-radius: 4px;
      color: #000;
      padding-left: 10px;
      cursor: not-allowed;
    }
    .subTitle {
      width: 100%;
      .upload-software {
        display: flex;
        justify-content: space-between;
      }
      .uploadBtn {
        min-width: 130px;
        height: 42px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: #4971ff;
        border-radius: 8px;
        cursor: pointer;
        padding: 0 12px;
        span {
          margin-left: 8px;
          font-size: 16px;
          color: #ffffff;
        }
      }
      .upDown {
        float: right;
        font-size: 12px;
        color: #666666;
        cursor: pointer;
        margin-left: auto;
        img.rotate {
          transform: rotate(180deg);
        }
        .iconfont {
          color: #4971ff;
          cursor: pointer;
          display: inline-block;
          margin-left: 4px;
          &.rotate {
            transform: rotate(180deg);
          }
        }
      }
      .subTitle {
        margin-left: 50px !important;
      }
    }
    .reviewPart {
      .field {
        margin-bottom: 20px;
      }
    }
    .inline-list {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      .el-input {
        margin-right: 20px;
      }
      .icons {
        display: flex;
        i {
          cursor: pointer;
          margin-left: 10px;
          font-size: 16px;
          &:hover {
            color: #4971ff;
          }
        }
      }
    }
  }
}
</style>

<style lang="less">
@import '../common.less';
.releaseAdd-container {
  .part {
    .el-form-item {
      margin-bottom: 10px;
      &.reviewExpert{
        margin-top: 12px;
        margin-bottom: 16px;
        .el-form-item__label{
          color: #666666;
        }
      }
    }
    .el-button.is-circle {
      padding: 0px;
      color: #4971ff;
      margin-left: 10px;
      border: none;
    }
  }
}
.dialog-common {
  .el-tree {
    .el-tree-node {
      .el-tree-node__content {
        height: 40px;
        line-height: 40px;
        .el-checkbox {
          margin-right: 10px;
          margin-left: 4px;
          .el-checkbox__inner {
            width: 18px;
            height: 18px;
            &::after {
              height: 7px;
              top: 3px;
              left: 6px;
            }
            &::before {
              height: 3px;
              top: 6px;
            }
          }
        }
        .leafNode {
          display: flex;
          align-items: center;
          img {
            margin-right: 8px;
            &.fileImg {
              height: 16px;
              width: 14px;
            }
            &.txtImg {
              height: 16px;
              width: 14px;
            }
          }
          span.nodeLabel {
            font-size: 16px;
            margin-left: 5px;
          }
        }
      }
      .el-tree-node__expand-icon.el-icon-caret-right {
        transform: rotate(0deg);
        &:before {
          background: url('../../../../assets/images/release/plus.png')
            no-repeat;
          content: '';
          display: block;
          width: 19px;
          height: 19px;
          font-size: 19px;
          background-size: 19px;
        }
        &.expanded:before {
          background: url('../../../../assets/images/release/reduce.png')
            no-repeat;
        }
        &.is-leaf:before {
          background: none;
          // height: 40px;
        }
      }
    }
  }
  .searchBox {
    height: auto;
    margin-bottom: 30px;
    .searchItem {
      display: flex;
      justify-content: space-between;
      flex-wrap: nowrap;
      align-items: center;
      margin-bottom: 12px;
      .label {
        width: 100px;
      }
      .el-input {
        .el-input__inner {
          background-color: @elFormItemBglColor;
          border: @elFormItemBorder;
          border-radius: @elFormItemBorderRadius;
          color: @elFormColor;
          &::placeholder {
            color: @placeholderColor;
            font-size: @elFormFontSize;
          }
        }
      }
      .imgIcon {
        cursor: pointer;
      }
      .btn {
        width: 80px;
        margin-left: 10px;
        text-align: center;
        .icon {
          color: #b4b4b4;
          cursor: pointer;
        }
        .el-button {
          padding: 12px 8px;
          border-radius: 8px;
        }
      }
    }
  }
}
.packageTooltip.el-tooltip__popper {
  width: 200px;
  line-height: 24px;
}
.softwareMessageBox {
  .el-message__content {
    line-height: 26px;
  }
}
</style>
