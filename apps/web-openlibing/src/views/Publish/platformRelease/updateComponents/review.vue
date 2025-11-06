<template>
  <div class="review-container">
    <div class="top-Main">
      <div class="review-left">
        <div class="listBox">
          <div class="left-top">
            <div class="txt">
              <img src="@/assets/images/release/review.png" alt="" />
              <span>{{ $t('platformRelease.reviewField') }}</span>
            </div>
            <el-button
              v-if="hasReleaseAuth"
              type="primary"
              @click="openDialog('reviewField', 'add')"
            >
              <el-icon :size="16" color="#fff">
                <Plus />
              </el-icon>
            </el-button>
          </div>
          <div class="left-list" v-if="fieldList && fieldList.length">
            <div
              class="left-item"
              v-for="(item, itemIndex) in fieldList"
              :key="itemIndex"
              :class="{ active: checkedItem.id === item.id }"
            >
              <span class="dot"></span>
              <span class="txt" @click="handleCheck(item)">{{
                item.fieldName
              }}</span>
              <div class="icons" v-if="checkedItem.id === item.id">
                <el-dropdown v-if="hasReleaseAuth">
                  <span class="el-dropdown-link">
                    <i class="iconfont icon-disanfangjicheng"></i>
                  </span>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item v-if="hasReleaseAuth">
                        <span
                          @click="openDialog('reviewField', 'update', item)"
                          >{{ $t('platformRelease.modify') }}</span
                        >
                      </el-dropdown-item>
                      <el-dropdown-item v-if="hasReleaseAuth">
                        <span
                          @click="
                            openDialog('deleteItems', 'reviewField', item)
                          "
                          >{{ $t('platformRelease.delete') }}</span
                        >
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </div>
          </div>
        </div>
        <div class="listBox" v-if="projectId === 'openeuler'">
          <div class="left-top">
            <div class="txt">
              <img src="@/assets/images/release/baseSetting.png" alt="" />
              <span>{{ $t('platformRelease.basicSettings') }}</span>
            </div>
          </div>
          <div class="left-list">
            <template v-for="(item, itemIndex) in baseList">
              <div
                class="left-item"
                :key="itemIndex"
                :class="{ active: checkedItem.id === item.id }"
                v-if="projectId === item.projectId"
              >
                <span class="dot"></span>
                <span class="txt" @click="handleCheck(item)">{{
                  $t('platformRelease.' + item.label)
                }}</span>
              </div>
            </template>
          </div>
        </div>
      </div>
      <div class="review-right">
        <template v-if="checkedItem.id === 'versionNum'">
          <versionNumComponent
            :project-id="projectId"
            :hasReleaseAuth="hasReleaseAuth"
          />
        </template>
        <template v-else-if="checkedItem.id === 'softwareRelation'">
          <softwareRelationComponent :hasReleaseAuth="hasReleaseAuth" />
        </template>
        <template v-else-if="checkedItem.id === 'repoSourceConfig'">
          <repoSourceConfigComponent :hasReleaseAuth="hasReleaseAuth" />
        </template>
        <template v-else>
          <div class="right-top">
            <div class="btns">
              <el-button
                v-if="hasReleaseAuth"
                type="primary"
                @click="openDialog('reviewItem', 'add')"
                >{{ $t('platformRelease.add') }}</el-button
              >
              <el-button
                v-if="hasReleaseAuth"
                type="primary"
                @click="openDialog('deleteItems', 'reviewItem')"
                >{{ $t('platformRelease.deleteItems') }}</el-button
              >
            </div>
            <div class="search">
              <el-input
                v-model="keyword"
                :placeholder="$t('platformRelease.keyword')"
                clearable
                @change="search"
              >
                <template #prefix>
                  <el-icon><search /></el-icon>
                </template>
              </el-input>
            </div>
          </div>
          <div class="right-main">
            <PlatformTable
              :tableData="reviewData"
              :columns="reviewColumns"
              :pagination="pagination"
              :hasReleaseAuth="hasReleaseAuth"
              @sizeChange="sizeChange"
              @currentPageChange="currentPageChange"
              @selectionChange="selectionChange"
              @handleEdit="
                (val) => {
                  openDialog('reviewItem', 'update', val);
                }
              "
              @handleDelete="
                (val) => {
                  openDialog('deleteItems', 'reviewItem', val);
                }
              "
              multiple
            />
          </div>
        </template>
      </div>
    </div>
    <el-dialog
      v-model="showDialog"
      :title="dialogTitle"
      :width="dialogType === 'deleteItems' ? '380px' : '730px'"
      class="dialog-common"
      :close-on-click-modal="false"
      @close="showDialog = false"
    >
      <el-form
        v-if="dialogType === 'reviewField'"
        :model="reviewFieldInfo"
        label-width="auto"
        :rules="reviewFieldRuleList"
        label-position="top"
        ref="reviewField"
        class="form-common"
      >
        <el-form-item
          :label="$t('platformRelease.reviewField')"
          prop="fieldName"
          class="row"
        >
          <el-input
            v-model="reviewFieldInfo.fieldName"
            :placeholder="$t('platformRelease.reviewFieldName')"
            maxlength="50"
          ></el-input>
        </el-form-item>
      </el-form>
      <el-form
        v-if="dialogType === 'reviewItem'"
        :model="reviewItemInfo"
        label-width="auto"
        :rules="reviewItemRuleList"
        label-position="top"
        ref="reviewItem"
        class="form-common"
      >
        <el-form-item
          :label="$t('platformRelease.version')"
          prop="versionType"
          class="row"
        >
          <el-select
            v-model="reviewItemInfo.versionType"
            multiple
            :placeholder="$t('platformRelease.version')"
            :disabled="dialogSubType === 'update'"
          >
            <el-option
              v-for="option in versionList"
              :key="option.value"
              :label="$t(option.label)"
              :value="option.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item
          :label="$t('platformRelease.reviewContent')"
          prop="content"
          class="row"
        >
          <el-input
            v-model="reviewItemInfo.content"
            :placeholder="$t('platformRelease.reviewContent')"
            type="textarea"
            :rows="6"
            maxlength="500"
            show-word-limit
          >
          </el-input>
        </el-form-item>
      </el-form>
      <div class="deletePart" v-if="dialogType === 'deleteItems'">
        <div class="img">
          <img src="@/assets/images/release/tip.png" alt="" />
          <span class="txt">{{
            this.tipContent + $t('platformRelease.deleteConfirm')
          }}</span>
        </div>
        <div class="tips">
          {{ $t('platformRelease.deleteTips') }}
        </div>
      </div>
      <div class="dialog-btns">
        <el-button type="primary" @click="saveInfo">{{
          $t('platformRelease.confirm')
        }}</el-button>
        <el-button type="" class="cancel" @click="cancel">{{
          $t('platformRelease.cancel')
        }}</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import PlatformTable from './platformTable';
import versionNumComponent from './releaseComponents/versionNumComponent';
import softwareRelationComponent from './releaseComponents/softwareRelationComponent';
import repoSourceConfigComponent from './releaseComponents/repoSourceConfigComponent';
import { reviewColumns } from './columns';
import { apiClientInstant } from '@/api/api.ts';
import {
  getReviewSettingField,
  getReviewSettingFieldItems,
} from '@/api/PlatformRelease/api';
import { PLATFORM_RELEASE } from '@/api/PlatformRelease/url';
import { Plus, Search } from '@element-plus/icons-vue';

function defaultPagination() {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'sizes, total, prev, pager, next',
    total: 0,
  };
}

const reviewFieldRuleList = {
  fieldName: [
    { required: true, message: '必填', trigger: 'blur' },
    { max: 50, message: '长度不超过50', trigger: 'blur' },
  ],
};

const reviewItemRuleList = {
  content: [
    { required: true, message: '必填', trigger: 'blur' },
    { max: 500, message: '长度不超过500', trigger: 'blur' },
  ],
  field: [{ required: true, message: '必填', trigger: 'change' }],
  versionType: [{ required: true, message: '必选', trigger: 'change,blur' }],
};

const dialogTitleList = {
  reviewField: {
    add: 'platformRelease.reviewFieldAdd',
    update: 'platformRelease.reviewFieldUpdate',
  },
  reviewItem: {
    add: 'platformRelease.reviewItemAdd',
    update: 'platformRelease.reviewItemUpdate',
  },
  deleteItems: {
    reviewField: 'platformRelease.deletePrompt',
    reviewItem: 'platformRelease.deletePrompt',
  },
};

const urls = {
  // 根据弹出框类型及包含功能组合
  reviewField: {
    add: '/publish/review/addPublishReviewField',
    update: '/publish/review/modifyPublishReviewField',
  },
  reviewItem: {
    add: '/publish/review/addPublishReviewFieldItem',
    update: '/publish/review/modifyPublishReviewFieldItem',
  },
  deleteItems: {
    reviewField: '/publish/review/deletePublishReviewField',
    reviewItem: '/publish/review/deleteFieldItem',
  },
};

const methods = {
  // 根据弹出框类型及包含功能组合
  reviewField: {
    add: 'post',
    update: 'post',
  },
  reviewItem: {
    add: 'post',
    update: 'post',
  },
  deleteItems: {
    reviewField: 'get',
    reviewItem: 'post',
  },
};

export default {
  props: {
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
      pagination: defaultPagination(),
      fieldList: [],
      versionList: [
        { label: 'platformRelease.补丁', value: '补丁' },
        { label: 'platformRelease.完整', value: '完整' },
      ],
      checkedItem: {
        field: {},
      },
      keyword: '',
      reviewData: [],
      reviewColumns,
      showDialog: false,
      dialogType: '',
      dialogSubType: '',
      dialogTitle: '',
      reviewItemInfo: {
        versionType: [],
      },
      reviewFieldInfo: {},
      reviewItemRuleList,
      reviewFieldRuleList,
      dialogTitleList,
      urls,
      methods,
      selectedData: [],
      deleteInfo: {},
      baseList: [
        {
          id: 'versionNum',
          label: 'versionNumManagement',
          prop: 'versionNum',
          projectId: 'openeuler',
        },
        {
          id: 'softwareRelation',
          label: 'softwareRelationManagement',
          prop: 'softwareRelation',
          projectId: 'openeuler',
        },
        {
          id: 'repoSourceConfig',
          label: 'repoSourceConfig',
          prop: 'repoSourceConfig',
          projectId: 'openeuler',
        },
      ],
      tipContent: '',
    };
  },
  components: {
    PlatformTable,
    versionNumComponent,
    softwareRelationComponent,
    repoSourceConfigComponent,
  },
  mounted() {
    this.getFieldList();
  },
  watch: {
    projectId: function (val) {
      this.getFieldList();
    },
  },
  computed: {},
  created() {},
  methods: {
    handleCheck(item) {
      this.checkedItem = { ...item };
      if (
        item.id === 'versionNum' ||
        item.id === 'softwareRelation' ||
        item.id === 'repoSourceConfig'
      )
        return;
      this.search();
    },
    openDialog(type, subType, info) {
      this.dialogType = type;
      this.dialogSubType = subType;
      this.tipContent = '';
      if (type === 'deleteItems') {
        // 删除弹出框，判断批量删除是否勾选数据
        if (subType === 'reviewItem' && !info && !this.selectedData.length) {
          this.$message.warning('请选择需删除的数据！');
          return;
        }
        if (subType === 'reviewField') {
          if (this.reviewData.length) {
            this.tipContent = '对应的评审项也将删除，';
          }
        }
        this.deleteInfo = info ? { ...info.data } : {};
      } else {
        // 评审领域弹出框  评审项弹出框
        if (this.$refs[type]) {
          this.$refs[type].resetFields();
        }
        // 修改赋值 新增清空值
        if (subType === 'update' && info) {
          if (type === 'reviewItem') {
            this.reviewItemInfo = { ...info.data };
          } else if (type === 'reviewField') {
            this.reviewFieldInfo = { ...info };
          }
        } else {
          if (type === 'reviewItem' && !this.checkedItem.id) {
            this.$message.warning('请选择评审领域！');
            return;
          }
          this.reviewItemInfo = {};
          this.reviewFieldInfo = {};
        }
      }
      this.showDialog = true;
      this.dialogTitle = this.$t(this.dialogTitleList[type][subType]);
    },
    cancel() {
      this.deleteInfo = {};
      this.showDialog = false;
    },
    getFieldList() {
      getReviewSettingField(
        {},
        {
          restfulParams: { projectId: this.projectId },
        },
      )
        .then((res) => {
          if (res.code === 200) {
            this.fieldList = res.result;
            this.checkedItem = { ...res.result[0] };
            this.search();
          }
        })
        .catch(() => {
          this.fieldList = [];
        });
    },
    getReviewList() {
      const { currentPage, pageSize } = this.pagination;
      const data = {
        content: this.keyword,
        fieldId: this.checkedItem.id,
        currentPage,
        pageSize,
      };
      getReviewSettingFieldItems({
        data,
      })
        .then((res) => {
          if (res.code === 200) {
            let { totalNumber, reviewFieldItems } = res.result;
            this.pagination.total = totalNumber;
            if (reviewFieldItems.length) {
              reviewFieldItems.forEach((item) => {
                item.versionTypeStr = item.versionType
                  ? item.versionType.join('，')
                  : '';
              });
              this.reviewData = reviewFieldItems;
            } else {
              this.reviewData = [];
            }
          } else {
            this.reviewData = [];
          }
        })
        .catch(() => {
          this.reviewData = [];
        });
    },
    sizeChange(val) {
      this.pagination.currentPage = 1;
      this.pagination.pageSize = val;
      this.getReviewList();
    },
    currentPageChange(val) {
      this.pagination.currentPage = val;
      this.getReviewList();
    },
    selectionChange(val) {
      this.selectedData = val;
    },
    search() {
      this.pagination.currentPage = 1;
      this.getReviewList();
    },
    async saveInfo() {
      const dialogType = this.dialogType;
      const dialogSubType = this.dialogSubType;
      let method = this.methods[dialogType][dialogSubType];
      const { param, data, url, flag } = await this.getSaveParam(
        dialogType,
        dialogSubType,
      );
      if (!flag) return;
      apiClientInstant[method](`${PLATFORM_RELEASE}${url}`, {
        data,
        params: param,
      }).then((res) => {
        if (res.code === 201 || res.code === 200) {
          const msg =
            dialogSubType === 'add'
              ? this.$t('ruleConfigure.AddedSuccessfully')
              : dialogSubType === 'update'
                ? this.$t('ruleConfigure.ModifiedSuccessfully')
                : this.$t('ruleConfigure.DeleteSuccessfully');
          this.$message.success(msg);
          this.deleteInfo = {};
          this.reviewFieldInfo = {};
          this.reviewItemInfo = {};
          if (dialogType === 'reviewField' || dialogSubType === 'reviewField') {
            this.getFieldList();
          } else if (
            dialogType === 'reviewItem' ||
            dialogSubType === 'reviewItem'
          ) {
            this.getReviewList();
          }
        }
        this.showDialog = false;
      });
    },
    async getSaveParam(dialogType, dialogSubType) {
      let url = this.urls[dialogType][dialogSubType];
      let param = {};
      let data = {};
      let flag = true;
      const validateDialog = () => {
        return new Promise((resolve) => {
          this.$refs[dialogType].validate((valid) => {
            resolve(valid);
          });
        });
      };

      const generateDataForReview = (type, subType) => {
        let data = {};
        if (type === 'reviewField') {
          if (subType === 'add') {
            data = {
              fieldName: this.reviewFieldInfo.fieldName,
              projectId: this.projectId,
              ...this.reviewFieldInfo,
            };
          } else {
            data = { ...this.reviewFieldInfo };
          }
        } else if (type === 'reviewItem') {
          if (subType === 'add') {
            data = {
              fieldId: this.checkedItem.id,
              ...this.reviewItemInfo,
            };
          } else {
            data = { ...this.reviewItemInfo };
          }
        }
        return data;
      };

      if (['reviewField', 'reviewItem'].includes(dialogType)) {
        const valid = await validateDialog();
        if (!valid) {
          flag = false;
          return { param, data, url, flag };
        }

        data = generateDataForReview(dialogType, dialogSubType);
      } else if (dialogType === 'deleteItems') {
        if (dialogSubType === 'reviewField') {
          url = `${url}/${this.checkedItem.id}`;
        } else {
          param =
            this.deleteInfo && Object.keys(this.deleteInfo).length > 0
              ? {
                  fieldItemId: this.deleteInfo.id,
                  projectId: this.projectId,
                }
              : {
                  fieldItemId: this.selectedData
                    .map((item) => item.id)
                    .join(','),
                  projectId: this.projectId,
                };
        }
      }

      return { param, data, url, flag };
    },
  },
};
</script>
<style lang="less" scoped>
@import './common.less';
.deletePart {
  margin-top: 10px;
  .img {
    height: 40px;
    display: flex;
    justify-content: center;
    align-items: center;
    img {
      width: 35px;
      height: 40px;
    }
    .txt {
      font-size: 16px;
      color: #000000;
      margin-left: 16px;
    }
  }
  .tips {
    text-align: center;
    color: #999999;
    font-size: 14px;
    margin-top: 24px;
  }
}
</style>
