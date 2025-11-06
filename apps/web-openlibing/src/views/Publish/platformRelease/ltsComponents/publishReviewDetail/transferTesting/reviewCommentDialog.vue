<template>
  <el-dialog
    v-if="showDialog"
    v-model="showDialog"
    :title="$t('platformRelease.reviewContent')"
    width="730px"
    class="dialog-common"
    :close-on-click-modal="false"
    @close="showDialog = false"
  >
    <el-form
      ref="reviewCommentForm"
      label-width="auto"
      label-position="top"
      :model="fieldDetail"
      :rules="rules"
      class="reviewCommentForm form-common"
    >
      <el-form-item :label="$t('platformRelease.userName')" class="row">
        <el-input
          :value="fieldDetail.approvalUserName || userName"
          disabled
        ></el-input>
      </el-form-item>
      <el-form-item
        :label="$t('platformRelease.reviewComments')"
        prop="approvalContent"
        class="row"
      >
        <el-input
          type="textarea"
          v-model="fieldDetail.approvalContent"
          maxlength="500"
          :rows="4"
          show-word-limit
        ></el-input>
      </el-form-item>
      <el-form-item
        :label="$t('platformRelease.assessmentResults')"
        prop="approvalStatus"
        class="row"
      >
        <el-select v-model="fieldDetail.approvalStatus">
          <el-option
            v-for="item in reviewStatusList"
            :key="item.prop"
            :label="$t(item.label)"
            :value="item.prop"
          >
          </el-option>
        </el-select>
      </el-form-item>
    </el-form>
    <div class="dialog-btns">
      <el-button type="primary" @click="saveInfo">{{
        $t('platformRelease.confirm')
      }}</el-button>
      <el-button type="" class="cancel" @click="cancel">{{
        $t('platformRelease.cancel')
      }}</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { mapState } from 'pinia';
import { useAppStore } from '@/stores/app';
import { saveFiledReviewComment } from '@/api/PlatformRelease/api';

const reviewStatusList = [
  { label: 'platformRelease.pendingApproval', prop: '0' },
  { label: 'platformRelease.pass', prop: '1' },
  { label: 'platformRelease.reject', prop: '2' },
];

export default {
  name: 'reviewCommentDialog',
  props: {},
  data() {
    return {
      showDialog: false,
      fieldDetail: {},
      reviewStatusList,
      userName: '',
      rules: {
        approvalStatus: [
          {
            required: true,
            message: this.$t('common.pleaseSlect'),
            trigger: 'change',
          },
        ],
      },
    };
  },
  components: {},
  computed: {
    ...mapState(useAppStore, ['user']),
  },
  mounted() {},
  created() {},
  watch: {},
  methods: {
    openDialog(data) {
      this.fieldDetail = { ...data };
      this.showDialog = true;
      this.userName = this.user.userName;
    },
    saveInfo() {
      this.$refs.reviewCommentForm.validate((valid) => {
        if (valid) {
          const { id, approvalContent, approvalStatus } = this.fieldDetail;
          const data = {
            dataId: id,
            approvalContent,
            approvalStatus,
          };
          saveFiledReviewComment({
            data,
          }).then((res) => {
            if (res.code === 200) {
              this.$message.success(
                this.$t('platformRelease.SubmittedSuccessfully'),
              );
              this.showDialog = false;
              this.$emit('refresh');
            }
          });
        }
      });
    },
    cancel() {
      this.showDialog = false;
      this.fieldDetail = {};
    },
  },
};
</script>

<style lang="less">
@import '../../../updateComponents/common.less';
.reviewCommentForm.el-form .el-form-item {
  margin-right: 0 !important;
}
</style>
