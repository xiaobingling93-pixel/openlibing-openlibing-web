<template>
  <div class="dialog-submit-infor">
    <el-dialog
      :title="label"
      v-model="dialogVisible"
      width="35%"
      :before-close="handleClose"
    >
      <span>勾选条数{{ selectRowData.length || 0 }}条</span>
      <div class="file-list-content">
        <div
          v-for="item in selectRowData"
          :key="item.id"
          class="row-list-content"
        >
          <p>
            【文件名】{{ item.scanFile }}；【屏蔽类型】{{ item.clarifyType }}
          </p>
          <p>【代码行】{{ item.scanIssue?.lines }}</p>
        </div>
      </div>
      <el-form
        ref="ruleForm"
        :model="ruleForm"
        :rules="rules"
        label-width="100px"
        class="demo-ruleForm"
      >
        <el-form-item label="审核结果" prop="reviewType">
          <el-radio-group v-model="ruleForm.reviewType">
            <el-radio label="true">通过</el-radio>
            <el-radio label="false">不通过</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核意见" prop="reviewComments">
          <el-input
            v-model="ruleForm.reviewComments"
            type="textarea"
            maxlength="200"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="submitForm()">保存</el-button>
          <el-button @click="handleClose()">取消</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import softWareCompent from '@/api/scaApi/softWareCompent';
import systemConfigAPI from '@/api/scaApi/systemConfigAPI';
import util from '@/utils/UtilCompent';
import { useAppStore } from '@/stores/app';

const app = useAppStore();

export default {
  name: 'SubmitComponent',
  props: {
    label: {
      type: String,
      require: true,
      default: '',
    },
    selectRowData: {
      type: Array,
      default: () => {
        return [];
      },
      require: true,
    },
  },
  data() {
    return {
      dialogVisible: true,
      ruleForm: {
        reviewType: 'true', // 审核结果
        reviewComments: '', // 审核意见
      },
      rules: {},
    };
  },
  mounted() {},
  methods: {
    handleClose(status = false) {
      this.dialogVisible = false;
      this.$emit('closeSubmit', status);
    },
    submitForm() {
      this.$refs['ruleForm'].validate((valid) => {
        if (valid) {
          const ids = [];
          const params = {
            reviewType: this.ruleForm.reviewType,
            reviewComments: this.ruleForm.reviewComments,
          };
          if (util.isEmptyValue(this.selectRowData)) {
            return;
          } else {
            this.selectRowData.forEach((it) => {
              ids.push(it.id);
            });
          }
          params.ids = ids;
          systemConfigAPI.updateBatchExamine({ data: params }).then((res) => {
            this.getSystemConfigCallBack();
            this.handleClose(true);
          });
        } else {
          return false;
        }
      });
    },

    // 更新数据统计结果
    getSystemConfigCallBack() {
      systemConfigAPI
        .queryNotificateStatics({ data: { type: 'confirm' } })
        .then((res) => {
          app.setScaNoticeData(res.data || { applyNum: 0, reviewNum: 0 });
        });

      // 批量更新确认结果通过路径需要重新刷新一下统计信息
      // 检验数据scandId是否重复
      if (!util.isEmptyValue(this.selectRowData)) {
        const keys = {};
        const scandIds = [];
        this.selectRowData.forEach((it) => {
          if (it.scanIssue && it.scanIssue.scanId) {
            if (!keys[it.scanIssue.scanId]) {
              keys[it.scanIssue.scanId] = true;
              scandIds.push(it.scanIssue.scanId);
            }
          }
        });
        if (!util.isEmptyValue(scandIds)) {
          const params = {
            scanId: scandIds.join('|'),
          };
          softWareCompent.refreshConfirmNum({ params }).then((res) => {});
        }
      }
    },
  },
};
</script>

<style lang="less" scoped>
.dialog-submit-infor {
  .file-list-content {
    max-height: 250px;
    overflow: auto;
    .row-list-content {
      background-color: #fef0f0;
      padding: 5px;
      margin-bottom: 2px;
    }
  }
  .el-dialog__body {
    padding: 10px 20px 30px 20px;
  }
  .dialog-footer {
    text-align: center;
    width: 100%;
    display: inline-block;
    padding-top: 5px;
  }
}
</style>
