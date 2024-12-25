<template>
  <div class="referral-content">
    <el-dialog
      title="转审"
      v-model:visible="dialogVisible"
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
          <el-select v-model="form.transferUserId" filterable size="mini">
            <el-option
              v-for="it1 in committers"
              :key="it1.login"
              :label="it1.userName"
              :value="it1.userId"
            />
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
      <template v-slot:footer>
<span  class="dialog-footer">
        <el-button size="small" @click="handleClose()">取 消</el-button>
        <el-button
          size="small"
          type="primary"
          @click="confirmSubmit()"
        >确 定</el-button>
      </span>
</template>
    </el-dialog>
  </div>
</template>
<script>
import util from '@/sca/src/utils/UtilCompent'
import softWareCompent from '@/sca/src/api/softWareCompent'
import systemConfigAPI from '@/sca/src/api/systemConfigAPI'
export default {
  name: 'Referralcomponent',
  props: {
    chooseObj: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      dialogVisible: true,
      rules: {
        result: [
          { required: true, message: '请选择分析结果', trigger: 'change' }
        ],
        transferUserId: [
          { required: true, message: '请选择转核人', trigger: 'change' }
        ]
      },
      form: {
        transferUserId: '',
        transMsg: ''
      },
      loading: true,
      committers: []
    }
  },
  mounted() {
    this.queryBranchCommiter()
  },
  methods: {
    // 判断获取当前社区下代码仓对应的commiter列表
    queryBranchCommiter() {
      // 获取代码仓名称
      this.form.committers = ''
      this.committers = []
      this.loading = true
      if (!util.isEmptyValue(this.chooseObj)) {
        const params = {
          community: this.chooseObj[0].community,
          repository: this.chooseObj[0].repository
        }
        softWareCompent.queryCommiterList(params).then((res) => {
          const datas = (res && res.data) || []
          this.committers = datas.filter(
            (item) => item.userId !== this.chooseObj[0].applyUserId
          )
          this.loading = false
        })
      }
    },
    confirmSubmit() {
      this.$refs['ruleForm'].validate((valid) => {
        if (valid) {
          const ids = []
          const params = {
            transferUserId: this.form.transferUserId,
            transMsg: this.form.transMsg
          }
          if (util.isEmptyValue(this.chooseObj)) {
            return
          } else {
            this.chooseObj.forEach((it) => {
              ids.push(it.id)
            })
          }
          params.ids = ids
          this.loading = true
          softWareCompent.confirmReferralOperate(params).then((res) => {
            this.loading = false
            this.handleClose(true)
            this.getSystemConfigCallBack()
          })
        } else {
          return false
        }
      })
    },
    handleClose(status = false) {
      this.dialogVisible = false
      this.$emit('closeSubmit', status)
    },

    // 更新数据统计结果
    getSystemConfigCallBack() {
      systemConfigAPI
        .queryNotificateStatics({ type: 'confirm' })
        .then((res) => {
          this.$store.dispatch('user/setExamineStatistics', res.data)
        })
    }
  }
}
</script>
<style lang="scss">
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
<style lang="scss" scoped>
.referral-content {
  .el-select {
    // width: 380px;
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
