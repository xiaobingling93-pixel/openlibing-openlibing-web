<template>
  <div class="releaseAdd-container">
    <el-form
      :model="formInfor"
      label-width="95px"
      :rules="ruleList"
      label-position="left"
      ref="officialReleaseForm"
    >
      <div class="part">
        <div class="partTitle">
          <img src="@/assets/images/release/titleIcon.png" alt="" />
          <span>{{ $t('platformRelease.basicInfo') }}</span>
        </div>
        <el-form-item
          :label="$t('platformRelease.reviewFormName')"
          prop="reviewName"
          class="line-form"
        >
          <el-select
            v-model="formInfor.reviewName"
            :placeholder="$t('platformRelease.versionNum')"
            style="width: 600px"
          >
            <el-option
              v-for="(item, index) in versions"
              :key="index"
              :label="item"
              :value="item"
            >
            </el-option>
          </el-select>
          <el-input v-model="defaultTxt" disabled class="defaultTxt"></el-input>
        </el-form-item>
      </div>
      <div class="part">
        <div class="partTitle">
          <img src="@/assets/images/release/titleIcon.png" alt="" />
          <span>{{ $t('platformRelease.reviewSummary') }}</span>
        </div>
        <el-form-item
          :label="$t('platformRelease.decisionMaker')"
          :required="true"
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
            id="wang-editor-LTSRelease"
          >
          </WangEditor>
        </div>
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
  addLtsReview,
  updateLtsReview,
  getLtsReviewByReviewId,
  getAllLtsReviewVersions,
} from '@/api/PlatformRelease/api';
import WangEditor from '@/components/WangEditor.vue';
import { getPlatformExpertList } from '../updateComponents/columns.js';

export default {
  name: 'officialReleaseForm',
  props: {
    projectId: {
      type: String,
      default: '',
    },
    reviewId: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      formInfor: {},
      ruleList: {
        reviewName: [
          {
            required: true,
            message: this.$t('common.pleaseSlect'),
            trigger: 'change',
          },
        ],
      },
      btnDisabled: false,
      expertList: [],
      isPartHidden: {
        richText: false, // 富文本
      },
      versions: [],
      defaultTxt: '版本发布评审',
    };
  },
  components: {
    WangEditor,
  },
  computed: {},
  watch: {
    reviewId: function (val) {
      this.getDetailByReviewId();
    },
  },
  async mounted() {
    if (this.reviewId) {
      this.getDetailByReviewId();
    }
    this.expertList = await getPlatformExpertList(this.projectId);
    this.getVersions();
  },
  methods: {
    getDetailByReviewId() {
      this.formInfor = {};
      getLtsReviewByReviewId({
        params: {
          reviewId: this.reviewId,
        },
      }).then((res) => {
        if (res.code === 200) {
          this.formInfor = { ...res.result };
        }
      });
    },
    getVersions() {
      getAllLtsReviewVersions().then((res) => {
        if (res.code === 200) {
          this.versions = res.result;
        } else {
          this.versions = [];
        }
      });
    },
    saveInfo() {
      this.$refs['officialReleaseForm'].validate((valid) => {
        if (valid) {
          let info = { ...this.formInfor };
          info.releaseDescription =
            this.$refs['releaseFormEditor'].getEditorHtml();
          this.btnDisabled = true;
          let flag = '';
          let msg = '';
          if (this.reviewId) {
            flag = 'modify';
            msg = this.$t('ruleConfigure.ModifiedSuccessfully');
          } else {
            flag = 'add';
            msg = this.$t('ruleConfigure.AddedSuccessfully');
          }
          const funMap = {
            add: addLtsReview,
            modify: updateLtsReview,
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
  },
};
</script>
<style lang="less" scoped>
@import '../updateComponents/common.less';
.releaseAdd-container {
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
@import '../updateComponents/common.less';
.releaseAdd-container {
  .part {
    .el-form-item {
      margin-bottom: 10px;
      &.line-form .el-form-item__content {
        display: flex;
        align-items: center;
        .defaultTxt.el-input {
          width: auto;
          margin-left: 20px;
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
</style>
