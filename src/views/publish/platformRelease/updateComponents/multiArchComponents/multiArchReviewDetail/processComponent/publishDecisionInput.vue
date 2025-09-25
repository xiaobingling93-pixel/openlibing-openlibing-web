<template>
  <div
    style="width: 100%"
    class="publish-decision-input"
  >
    <el-input
      type="textarea"
      v-model="dataList.reviewsModel.decisionContent"
      :rows="6"
      maxlength="200"
      :disabled="disabled"
      :placeholder="$t('platformRelease.enterComments')"
    ></el-input>
    <div
      class="btn-wrap"
      v-if="hasReleaseAuth"
    >
      <el-button
        class="btn-item"
        size="small"
        type="primary"
        :disabled="disabled"
        @click="exeSignAndIssue('通过')"
        >{{ $t("platformRelease.pass") }}</el-button
      >
      <el-button
        class="btn-item"
        size="small"
        type="primary"
        :disabled="disabled"
        @click="exeSignAndIssue('驳回')"
        >{{ $t("platformRelease.reject") }}</el-button
      >
    </div>
  </div>
</template>

<script>
import { handlePublishDecision } from '@/api/PlatformRelease/api';
export default {
  name: 'multiArchPublishDecisionInput',
  props: {
    dataList: {
      type: Object,
      default: () => {
        return {}
      }
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    manyFrameworkReviewId: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
    };
  },
  components: {},
  computed: {},
  watch: {},
  mounted() {},
  methods: {
    exeSignAndIssue(flag) {
      const { decisionContent } = this.dataList.reviewsModel
      if (!decisionContent) {
        this.$message.error(this.$t("platformRelease.enterComments"));
        return;
      }
      this.$confirm(`是否确认${flag}？`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          const data = {
            decisionStatus: flag,
            decisionContent,
            manyFrameworkReviewId: this.manyFrameworkReviewId
          };
          handlePublishDecision(
            {
              data
            }
          ).then((res) => {
            if (res.code === 200) {
              this.$message.success(this.$t("platformRelease.releasedDecisionSuccessfully"));
              this.$emit("refresh")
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
  },
};
</script>
<style lang="less" scoped>
@import "../../../common.less";
.publish-decision-input{
  padding: 20px 0 10px 0;
  .btn-wrap {
    margin: 10px 0;
  }
}
</style>

