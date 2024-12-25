<template>
  <div class="capacity-dialog" v-if="Object.keys(dialogInfo).length">
    <el-dialog
      :visible.sync="visible"
      title="编辑"
      width="950px"
      :before-close="handleClose"
    >
      <el-row>
        <el-col :span="2"><span>指示值</span></el-col>
        <el-col :span="22" class="el-col-22">
          <el-input
            v-model="dialogInfo.value"
            :disabled="dialogInfo.desInfor.isDisable"
            size="medium"
          ></el-input>
        </el-col>
      </el-row>
      <div class="el-margin el-div-row">
        <el-row>
          <el-col :span="2"><span>数据来源</span></el-col>
          <el-col :span="22" class="el-col-22">
            <span>{{ dialogInfo.desInfor.sourceFrom || '--' }}</span>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="2"><span>统计周期</span></el-col>
          <el-col :span="22" class="el-col-22">
            <span>{{ dialogInfo.desInfor.statisticalPeriod || '--' }}</span>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="2"><span>计算规则</span></el-col>
          <el-col :span="22" class="el-col-22">
            <span>{{ dialogInfo.desInfor.computedRule || '--' }}</span>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="2"><span>目标值</span></el-col>
          <el-col :span="22" class="el-col-22">
            <span>{{ dialogInfo.desInfor.target || '--' }}</span>
          </el-col>
        </el-row>
      </div>
      <div class="el-margin" v-if="false">
        <el-row>
          <el-col :span="2"><span>指示灯状态</span></el-col>
          <el-col :span="22" class="el-col-22">
            <el-radio-group v-model="dialogInfo.level">
              <el-radio :label="0">
                <div class="radio" style="height: 28px;">
                  <i class="circle" style="background: #C1C9DA;"></i>
                  <span style="color: #C1C9DA;">无指示灯</span>
                </div>
              </el-radio>
              <el-radio :label="1">
                <div class="radio" style="background:rgba(110, 204, 129, 0.1)">
                  <i class="circle" style="background: #6ECC81;"></i>
                  <span style="color: #6ECC81;">暂无风险</span>
                </div>
              </el-radio>
              <el-radio :label="2">
                <div class="radio" style="background:rgba(249, 124, 57, 0.1)">
                  <i class="circle" style="background: #F97C39;"></i>
                  <span style="color: #F97C39;">有一定风险,当前可控</span>
                </div>
              </el-radio>
              <el-radio :label="3">
                <div class="radio" style="background:rgba(223, 105, 121, 0.1)">
                  <i class="circle" style="background: #DF6979;"></i>
                  <span style="color: #DF6979;">有重大风险,目标达成困难</span>
                </div>
              </el-radio>
            </el-radio-group>
          </el-col>
        </el-row>
      </div>
      <el-row>
        <el-col :span="2"><span>备注</span></el-col>
        <el-col :span="22" class="el-col-22">
          <el-input
            type="textarea"
            :autosize="{ minRows: 4, maxRows: 4 }"
            v-model="dialogInfo.remark"
          >
          </el-input>
        </el-col>
      </el-row>
      <div slot="footer" class="footer">
        <el-button type="primary" @click="handleConfirm">确定</el-button>
        <el-button @click="handleCancel">取消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    dialogInfo: {
      type: Object,
      default: () => {
        return {
          value: '',
          desInfor: {
            sourceFrom: '',
            statisticalPeriod: '',
            computedRule: '',
            taget: ''
          },
          level: 1,
          remark: ''
        }
      }
    }
  },
  data () {
    return {}
  },

  components: {},

  computed: {},

  mounted () {},

  methods: {
    handleConfirm () {
      let param = {
        value: this.dialogInfo.value,
        radio: this.dialogInfo.level,
        remark: this.dialogInfo.remark,
        dsc: this.dialogInfo.dsc,
        projectName: this.dialogInfo.projectName
      }
      this.$emit('save', param)
    },
    handleCancel () {
      this.$emit('update:visible', false)
    },
    handleClose () {
      this.$emit('update:visible', false)
    }
  }
}
</script>
<style lang="less" scoped>
.capacity-dialog {
  /deep/ .el-dialog {
    border-radius: 8px;
    .el-dialog__header {
      border-bottom: 1px solid #dededf;
    }
    .el-dialog__body {
      padding: 25px;
    }
    .footer {
      text-align: center;
    }
    .el-row {
      display: flex;
      align-items: center;
      .el-col-22 {
        padding-left: 20px;
        color: #000000;
      }
      .el-col-2 {
        font-size: 14px;
        font-weight: 500;
        color: #666666;
        line-height: 24px;
      }
    }
    .el-margin {
      margin-top: 27px;
      margin-bottom: 30px;
    }
    .el-div-row {
      .el-row:not(.el-row:last-child) {
        margin-bottom: 8px;
      }
    }
    .el-radio-group {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      .el-radio {
        display: flex;
        justify-content: flex-start;
        align-items: center;
        .radio {
          height: 28px;
          line-height: 28px;
          border-radius: 14px;
          padding: 0 10px;
          .circle {
            display: inline-block;
            width: 10px;
            height: 10px;
            border-radius: 50%;
          }
          .circle + span {
            margin-left: 5px;
          }
        }
      }
    }
  }
}
</style>
