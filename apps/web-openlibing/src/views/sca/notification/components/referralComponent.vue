<template>
  <div class="referral-content">
    <el-dialog
      title="转审"
      v-model="dialogVisible"
      width="30%"
      class="batch-update-infor"
      :before-close="handleClose"
    >
      <el-form
        ref="ruleForm"
        v-loading="loading"
        :model="form"
        :rules="rules"
        label-width="100px"
        class="demo-ruleForm"
      >
        <el-form-item label="转审人" prop="transferUserId">
          <el-select v-model="form.transferUserId" filterable size="default">
            <template :key="item.key" v-for="item in committers">
              <el-tooltip
                :content="item.disableTooltip"
                placement="top"
                :disabled="!item.disableTooltip"
                :hide-after="0"
                transition="none"
              >
                <el-option
                  :label="item.displayName"
                  :value="item.userId || item.key"
                  :disabled="!!item.disableTooltip"
                />
              </el-tooltip>
            </template>
          </el-select>
        </el-form-item>
        <el-form-item label="转审理由" prop="transMsg">
          <el-input
            v-model="form.transMsg"
            type="textarea"
            maxlength="180"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleClose()">取 消</el-button>
          <el-button type="primary" @click="confirmSubmit()">确 定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import util from '@/utils/UtilCompent';
import softWareCompent from '@/api/scaApi/softWareCompent';
import systemConfigAPI from '@/api/scaApi/systemConfigAPI';
import { selectGetCommitter } from '#/api/api';
import { mapCommitterList } from '#/utils/common.js';
import { useAppStore } from '#/stores/app';

export default {
  name: 'Referralcomponent',
  props: {
    chooseObj: {
      type: Array,
      required: true,
    },
  },
  setup() {
    return {
      app: useAppStore(),
    }
  },
  data() {
    return {
      dialogVisible: true,
      rules: {
        transferUserId: [
          { required: true, message: '请选择转审人', trigger: 'change' },
        ],
      },
      form: {
        transferUserId: '',
        transMsg: '',
      },
      loading: true,
      committers: [],
    };
  },
  mounted() {
    this.queryBranchCommiter();
  },
  methods: {
    // 获取当前社区下代码仓对应的commiter列表
    queryBranchCommiter() {
      this.form.committers = '';
      this.committers = [];
      this.loading = true;
      if (!util.isEmptyValue(this.chooseObj)) {
        const params = {
          repoId: this.chooseObj[0]?.repoId,
          projectId: this.app.projectInfo.projectId,
          productId: this.app.projectInfo.productId,
        };
        selectGetCommitter({ params }).then((res) => {
          this.committers = mapCommitterList(res?.data || []);
        }).finally(() => {
          this.loading = false;
        });
      }
    },
    confirmSubmit() {
      this.$refs['ruleForm'].validate((valid) => {
        if (valid) {
          const ids = [];
          const params = {
            transferUserId: this.form.transferUserId,
            transMsg: this.form.transMsg,
          };
          if (util.isEmptyValue(this.chooseObj)) {
            return;
          } else {
            this.chooseObj.forEach((it) => {
              ids.push(it.id);
            });
          }
          params.ids = ids;
          this.loading = true;
          softWareCompent
            .confirmReferralOperate({ data: params })
            .then((res) => {
              this.loading = false;
              this.handleClose(true);
              this.getSystemConfigCallBack();
            });
        } else {
          return false;
        }
      });
    },
    handleClose(status = false) {
      this.dialogVisible = false;
      this.$emit('closeSubmit', status);
    },
    // 更新数据统计结果
    getSystemConfigCallBack() {
      systemConfigAPI
        .queryNotificateStatics({ data: { type: 'confirm' } })
        .then((res) => {
          this.app.setScaNoticeData(res.data || { applyNum: 0, reviewNum: 0 });
        });
    },
  },
};
</script>

<style lang="less">
.batch-update-infor {
  .el-input__inner {
    height: 32px;
  }
  .el-dialog__body {
    padding: 10px 20px 0 20px;
  }
  .el-dialog__footer {
    text-align: center;
  }
  .el-textarea {
    .el-input__count {
      line-height: 10px;
    }
  }
}
</style>

<style lang="less" scoped>
.referral-content {
  .el-select {
    width: 100%;
  }
  .information-title-content {
    font-size: 14px;
    line-height: 18px;
    color: #fa8e5a;
    margin-bottom: 5px;
  }
  .dialog-footer {
    text-align: center;
    width: 100%;
    display: inline-block;
    padding-top: 5px;
  }
  .tip-list-content {
    padding: 10px 0;
  }
}
</style>
