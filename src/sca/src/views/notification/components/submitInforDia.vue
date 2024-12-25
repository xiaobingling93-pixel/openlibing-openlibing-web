<template>
  <div class="dialog-submit-infor">
    <el-dialog
      :title="label"
      v-model:visible="dialogVisible"
      width="35%"
      :before-close="handleClose"
    >
      <span>勾选条数{{ selectRowData.length || 0 }}条</span>
      <div class="file-list-content">
        <div v-for="item in selectRowData" :key="item.id" class="row-list-content">
          <p>【文件名】{{ item.scanFile }}；【屏蔽类型】{{ item.clarifyType }}</p>
          <p>【代码行】{{ item.scanIssue.lines }}</p>
        </div>
      </div>
      <el-form ref="ruleForm" :model="ruleForm" :rules="rules" label-width="100px" class="demo-ruleForm">
        <el-form-item label="审核结果" prop="reviewType">
          <el-radio-group v-model="ruleForm.reviewType">
            <el-radio label="true">通过</el-radio>
            <el-radio label="false">不通过</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核意见" prop="reviewComments">
          <el-input v-model="ruleForm.reviewComments" type="textarea" maxlength="200" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="small" @click="submitForm()">保存</el-button>
          <el-button size="small" @click="handleClose()">取消</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>
<script>
import systemConfigAPI from '@/sca/src/api/systemConfigAPI'
import softWareCompent from '@/sca/src/api/softWareCompent'
import util from '@/sca/src/utils/UtilCompent'
export default {
  name: 'SubmitComponent',
  props: {
    label: {
      type: String,
      require: true,
      default: ''
    },
    isBatchUpdate: {
      type: Boolean,
      default: false
    },
    selectRowData: {
      type: Array,
      default: () => {
        return []
      },
      require: true
    }
  },
  data() {
    return {
      dialogVisible: true,
      ruleForm: {
        reviewType: 'true', // 审核结果
        reviewComments: ''// 审核意见
      },
      rules: {

      }
    }
  },
  mounted() {
  },
  methods: {
    handleClose(status = false) {
      this.dialogVisible = false
      this.$emit('closeSubmit', status)
    },
    submitForm() {
      this.$refs['ruleForm'].validate((valid) => {
        if (valid) {
          const ids = []
          const params = {
            reviewType: this.ruleForm.reviewType,
            reviewComments: this.ruleForm.reviewComments
          }
          if (util.isEmptyValue(this.selectRowData)) {
            return
          } else {
            this.selectRowData.forEach(it => {
              ids.push(it.id)
            })
          }
          params.ids = ids
          systemConfigAPI.updateBatchExamine(params).then(res => {
            this.getSystemConfigCallBack()
            this.handleClose(true)

            // 如果是被第三方嵌套需要通知第三方刷新消息
            if (this.$store.getters.isThirdPart) {
              let myParent = window.top
              if (window.parent !== window.top) {
                myParent = window.parent
              }
              const origin = util.isProductEnviromment()
              myParent.postMessage('refresh', origin)
            }
          })
        } else {
          return false
        }
      })
    },

    // 更新数据统计结果
    getSystemConfigCallBack() {
      systemConfigAPI.queryNotificateStatics({ type: 'confirm' }).then(res => {
        this.$store.dispatch('user/setExamineStatistics', res.data)
      })

      // 批量更新确认结果通过路径需要重新刷新一下统计信息
      // 检验数据scandId是否重复
      if (!util.isEmptyValue(this.selectRowData)) {
        const keys = {}
        const scandIds = []
        this.selectRowData.forEach(it => {
          if (it.scanIssue && it.scanIssue.scanId) {
            if (!keys[it.scanIssue.scanId]) {
              keys[it.scanIssue.scanId] = true
              scandIds.push(it.scanIssue.scanId)
            }
          }
        })
        if (!util.isEmptyValue(scandIds)) {
          const params = {
            scanId: scandIds.join('|')
          }
          softWareCompent.refreshConfirmNum(params).then(res => {})
        }
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.dialog-submit-infor{
  .file-list-content{
    max-height: 250px;
    overflow: auto;
    .row-list-content{
      background-color: #fef0f0;
      padding: 5px;
      margin-bottom: 2px;
    }
  }
  .el-dialog__body {
    padding: 10px 20px 30px 20px;
  }
}
</style>
