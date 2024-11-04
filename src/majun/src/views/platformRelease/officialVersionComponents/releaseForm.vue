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
          <img src="@/majun/src/assets/images/release/titleIcon.png" alt="" />
          <span>{{ $t('platformRelease.basicInfo') }}</span>
        </div>
        <el-form-item :label="$t('platformRelease.reviewFormName')" :required="true">
          <el-input v-model="formInfor.reviewName"></el-input>
        </el-form-item>
      </div>
      <div class="part">
        <div class="partTitle">
          <img src="@/majun/src/assets/images/release/titleIcon.png" alt="" />
          <span>{{ $t('platformRelease.reviewSummary') }}</span>
        </div>
        <el-form-item :label="$t('platformRelease.decisionMaker')" :required="true">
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
        <el-form-item :label="$t('platformRelease.richTextEditing')" class="subTitle">
          <div class="upDown" @click="togglePartShow('richText')">
            <span>{{ isPartHidden.richText ? $t('platformRelease.expand') : $t('platformRelease.collapse') }}</span>
            <span class="iconfont icon-zhankai" :class="{ rotate: isPartHidden.richText }"></span>
          </div>
        </el-form-item>
        <div class="tablePart" v-show="!isPartHidden.richText">
          <WangEditor
            ref="releaseFormEditor"
            :content="xssFilter(formInfor.releaseDescription)"
            :height="200"
            id="wang-editor-LTSRelease"
          >
          </WangEditor>
        </div>
      </div>
    </el-form>
    <div class="dialogBtns">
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
import { getPlatformReleaseInfo } from '@/majun/src/api/home';
import {
  addOrModifyLtsReview,
  getLtsReviewByReviewId
} from '@/majun/src/api/platformRelease.ts';
import { mapGetters } from 'pinia';
import WangEditor from '@/majun/src/components/WangEditor.vue';

export default {
  name: 'officialReleaseForm',
  props: {
    projectId: {
      type: String,
      default: ''
    },
    reviewId: {
      type: String,
      default: ''
    }
  },
  data () {
    return {
      formInfor: {},
      ruleList: {},
      btnDisabled: false,
      expertList: [],
      isPartHidden: {
        richText: false // 富文本
      },
    }
  },
  components: {
    WangEditor
  },
  computed: {
    ...mapGetters(['getUser'])
  },
  watch: {
    reviewId: function (val) {
      this.getDetailByReviewId()
    }
  },
  async mounted () {
    if(this.reviewId) {
      this.getDetailByReviewId()
    }
    this.expertList = await this.getPlatformExpertList(this.projectId)
  },
  methods: {
    getDetailByReviewId() {
      this.formInfor = {}
      getLtsReviewByReviewId(this.reviewId).then(res => {
        if(res.code === 200) {
          this.formInfor = { ...res.result }
        } else {
          this.$message.error(res.message)
        }
      })
    },
    saveInfo () {
      this.$refs['officialReleaseForm'].validate((valid) => {
        if (valid) {
          let info = { ...this.formInfor }
          info.releaseDescription = this.$refs['releaseFormEditor'].getEditorHtml()
          this.btnDisabled = true
          let flag = ''
          let msg = ''
          if (this.reviewId) {
            flag = 'modify'
            msg = this.$t('ruleConfigure.ModifiedSuccessfully')
          } else {
            flag = 'add'
            msg = this.$t('ruleConfigure.AddedSuccessfully')
          }
          addOrModifyLtsReview(info, flag).then(res => {
            if(res.code === 200) {
              this.$message.success(msg)
              this.$emit('cancel', 'refresh')
            } else {
              this.$message.error(res.message)
            }
            this.btnDisabled = false
          }).catch(error => {
            this.$message.error(error.message)
            this.btnDisabled = false
          })
        }
      })
    },
    togglePartShow (prop) {
      this.isPartHidden[prop] = !this.isPartHidden[prop]
      this.isPartHidden = { ...this.isPartHidden }
    },
  }
}
</script>
<style lang="less" scoped>
@import '../components/common.less';
.releaseAdd-container {
  background-color: #ffffff;
  .part {
    margin-bottom: 30px;
    &:last-child{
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
        img.rotate {
          transform: rotate(180deg);
        }
        .iconfont{
          color: #4971ff;
          cursor: pointer;
          display: inline-block;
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
@import '../components/common.less';
.releaseAdd-container {
  .part {
    .el-form-item{
      margin-bottom: 10px;
    }
    .el-button.is-circle{
      padding: 0px;
      color: #4971ff;
      margin-left: 10px;
      border: none;
    }
  }
}
</style>
