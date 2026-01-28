<template>
  <div class="multiArchReleaseAdd-container">
    <el-form
      :model="formInfor"
      label-width="95px"
      :rules="ruleList"
      label-position="left"
      ref="multiArchAddForm"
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
          :label="$t('platformRelease.reviewFormName')"
          prop="reviewName"
        >
          <openeuler-version
            type="multiArch"
            :formInfo="formInfor"
            :isUpdate="isUpdate"
            prop="reviewName"
            ref="multiArchVersion"
            @getOpeneulerVersion="getOpeneulerVersion"
          />
        </el-form-item>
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
            ref="releaseFormEditor"
            v-model="formInfor.releaseDescription"
            :height="200"
            id="wang-editor-multiArch"
          >
          </WangEditor>
        </div>
      </div>
      <div class="part">
        <div class="partTitle">
          <img src="@/assets/images/release/titleIcon.png" alt="" />
          <span>{{ $t('platformRelease.reviewSummary') }}</span>
        </div>
        <el-form-item
          :label="$t('platformRelease.decisionMaker')"
          :required="true"
          prop="decisionMakerId"
        >
          <el-select
            v-model="formInfor.decisionMakerId"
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
  </div>
</template>

<script>
import {
  addMultiArchReview,
  updateMultiArchReview,
  getMultiArchReviewByReviewId,
} from '@/api/PlatformRelease/api';
import OpeneulerVersion from '../releaseComponents/openeulerVersion.vue';
import WangEditor from '@/components/WangEditor.vue';
import { getPlatformExpertList } from '../columns.js';

export default {
  name: 'multiArchitectureAddForm',
  props: {
    projectId: {
      type: String,
      default: '',
    },
    manyFrameworkReviewId: {
      type: String,
      default: '',
    },
    isUpdate: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      formInfor: {},
      ruleList: {
        reviewName: [
          {
            required: true,
            message: '',
            trigger: 'blur',
          },
        ],
        decisionMakerId: [
          {
            required: true,
            message: this.$t('platformRelease.required'),
            trigger: 'change',
          },
        ],
      },
      btnDisabled: false,
      expertList: [],
      isPartHidden: {
        richText: false, // 富文本
      },
    };
  },
  components: {
    OpeneulerVersion,
    WangEditor,
  },
  computed: {},
  watch: {
    manyFrameworkReviewId: function (val) {
      this.getDetailByReviewId();
    },
  },
  async mounted() {
    if (this.manyFrameworkReviewId) {
      this.getDetailByReviewId();
    }
    this.expertList = await getPlatformExpertList(this.projectId);
  },
  methods: {
    getDetailByReviewId() {
      this.formInfor = {};
      getMultiArchReviewByReviewId({
        params: {
          id: this.manyFrameworkReviewId,
        },
      }).then((res) => {
        if (res.code === 200) {
          const { reviewsModel } = res.result;
          this.formInfor = { ...reviewsModel };
        }
      });
    },
    saveInfo() {
       const validation1 = new Promise((resolve, reject) => {
        this.$refs.multiArchAddForm.validate((valid) => {
          if (valid) {
            resolve(true);
          } else {
            reject('表单验证失败');
          }
        });
      });

      const validation2 = new Promise((resolve, reject) => {
        this.$refs.multiArchVersion.$refs['openeulerVersion'].validate((valid) => {
          if (valid) {
            resolve(true);
          } else {
            reject('表单验证失败');
          }
        });
      });

      Promise.allSettled([validation1, validation2])
        .then(results => {
          const errors = results.filter(result => result.status === 'rejected').map(result => result.reason);
          if (!errors || !errors.length) {
            let info = { ...this.formInfor };
            info.projectId = this.projectId;
            info.releaseDescription =
              this.$refs['releaseFormEditor'].getEditorHtml();
            this.btnDisabled = true;
            let flag = '';
            let msg = '';
            if (this.manyFrameworkReviewId) {
              flag = 'modify';
              msg = this.$t('ruleConfigure.ModifiedSuccessfully');
            } else {
              flag = 'add';
              msg = this.$t('ruleConfigure.AddedSuccessfully');
            }
            const funMap = {
              add: addMultiArchReview,
              modify: updateMultiArchReview,
            };
            funMap[flag]({
              data: info,
            })
              .then((res) => {
                if (res.code === 200) {
                  this.$message.success(msg);
                  this.$emit('cancel', 'refresh');
                }
                this.btnDisabled = false;
              })
              .catch(() => {
                this.btnDisabled = false;
              });
          }
        });
    },
    togglePartShow(prop) {
      this.isPartHidden[prop] = !this.isPartHidden[prop];
      this.isPartHidden = { ...this.isPartHidden };
    },
    getOpeneulerVersion(val) {
      this.formInfor.reviewName = val;
      this.formInfor = { ...this.formInfor };
    },
  },
};
</script>
<style lang="less" scoped>
@import '../common.less';
.multiArchReleaseAdd-container {
  background-color: #ffffff;
  .part {
    margin-bottom: 30px;
    &:last-child {
      margin-bottom: 0;
    }
    .partTitle {
      font-size: 16px;
      color: #000000;
      margin-bottom: 20px;
      span {
        margin-left: 8px;
      }
    }
    .project-value {
      height: 32px;
      width: 100%;
      background-color: #f7f8fc;
      border: 1px solid #e5e5e5;
      border-radius: 4px;
      color: #000;
      padding-left: 10px;
      cursor: not-allowed;
    }
    .subTitle {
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
    }
  }
}
</style>

<style lang="less">
@import '../common.less';
.multiArchReleaseAdd-container {
  .part {
    .el-form-item {
      margin-bottom: 10px;
    }
    .el-button.is-circle {
      padding: 0px;
      color: #4971ff;
      margin-left: 10px;
      border: none;
    }
  }
}
</style>
