<template>
  <div>
    <div class="feedback" v-drag>
      <div @click="linkApply" class="feedback-feedback" :class="{active: applyShow}">
        <img v-undrag src="../../assets/images/menu/反馈图标.png" />
        <p>{{ $t('feedBack.feedback') }}</p>
      </div>
      <template v-if="extend">
        <div @click="linkServicerecord" class="feedback-progress" :class="{active: active === 'progress'}">
          <img v-undrag src="../../assets/images/menu/进度.png" />
          <p>{{ $t('feedBack.progress') }}</p>
        </div>
        <el-popover
          placement="left"
          title=""
          trigger="manual"
          v-model="visible"
          popper-class="commentPopover"
          ref="elPopver"
        >
          <div class="commentMain">
            <div class="title">{{ $t('feedBack.OnlineEvaluation') }}</div>
            <div class="tips">
              <i class="el-icon-s-opportunity"></i>
              {{ $t('feedBack.orderTipInfo') }}
            </div>
            <div class="evaluate-pop-content">
              <div class="star-content">
                <div class="line">
                  <div class="labelTxt input">{{ $t('feedBack.module') }}</div>
                  <el-select
                    filterable
                    v-model="evaluateForm.service"
                    :placeholder="$t('common.pleaseSlect')"
                    clearable
                  >
                    <el-option
                      v-for="(item, index) in evaluateForm.serviceList"
                      :key="`${item.value}/${index}`"
                      :label="item.name"
                      :value="item.name"
                    >
                    </el-option>
                  </el-select>
                </div>
                <div class="line">
                  <div class="labelTxt">{{ $t('feedBack.satisfaction') }}</div>
                  <el-rate
                    class="star"
                    v-model="evaluateForm.satisfaction"
                    show-text
                    void-icon-class="el-icon-star-on"
                    void-color="#E4E4E4"
                  >
                  </el-rate>
                  <!-- <p>5.00分</p> -->
                </div>
                <div class="line">
                  <div class="labelTxt">{{ $t('feedBack.fluency') }}</div>
                  <el-rate
                    class="star"
                    v-model="evaluateForm.fluency"
                    show-text
                    void-icon-class="el-icon-star-on"
                    void-color="#E4E4E4"
                  >
                  </el-rate>
                  <!-- <p>5.00分</p> -->
                </div>
              </div>
              <div class="line">
                <div class="labelTxt">{{ $t('feedBack.yourOpinion') }}</div>
                <el-input
                  type="textarea"
                  v-model="evaluateForm.feedback"
                  :placeholder="$t('feedBack.feedbackPh')"
                  :autosize="{ minRows: 6 }"
                  maxlength="200"
                  show-word-limit
                >
                </el-input>
              </div>
              <div class="anonymous">
                <el-checkbox v-model="evaluateForm.checked"
                  >{{ $t('feedBack.anonymous') }}</el-checkbox
                >
                <p class="txt">
                  <i class="el-icon-warning-outline"></i>
                  {{ $t('feedBack.anonymousPh') }}
                </p>
              </div>
              <div class="foot">
                <div class="btns">
                  <el-button
                    class="submit"
                    type="primary"
                    @click="submit"
                    :disabled="canSubmit"
                    >{{ $t('feedBack.submit') }}</el-button
                  >
                  <el-button class="cancel" @click="cancel">{{ $t('feedBack.cancel') }}</el-button>
                </div>
                <p class="txt" @click="linkEvaluation">{{ $t('feedBack.allComments') }}</p>
              </div>
            </div>
          </div>
          <div slot="reference" class="feedback-progress" :class="{active: visible}" @click="linkConmment">
            <img v-undrag src="../../assets/images/menu/评价图标.png" />
            <p style="color: #fff">{{ $t('feedBack.conmment') }}</p>
          </div>
        </el-popover>
        <div @click="linkServiceSupport" class="feedback-progress" :class="{active: active === 'support'}">
          <img v-undrag src="../../assets/images/menu/ic_联系人.png" />
          <p>{{ $t('feedBack.owner') }}</p>
        </div>
      </template>
      <div v-if="extend" @click="switchButton" class="switch-button">
        <i class="el-icon-arrow-up" style="color: #666"></i>
      </div>
      <div v-else @click="switchButton" class="switch-button">
        <i class="el-icon-arrow-down" style="color: #666"></i>
      </div>
    </div>
    <apply ref="apply" @close="handleClose" v-if="applyShow"></apply>
  </div>
</template>

<script>
import { mapGetters } from 'pinia'
import { addEvaluete } from '@/majun/src/api/home'
import Apply from './Apply.vue'
let isDrag = false
export default {
  data () {
    return {
      extend: false,
      visible: false,
      applyShow: false,
      evaluateForm: {
        rule: '',
        tool: '',
        service: '',
        feedback: '',
        satisfaction: 0,
        fluency: 0,
        serviceList: [],
        checked: ''
      },
      active: ''
    }
  },
  components: {
    Apply
  },
  computed: {
    ...mapGetters(['getUser']),
    canSubmit () {
      let status =
        this.evaluateForm.service === '' ||
        this.evaluateForm.satisfaction === 0 ||
        this.evaluateForm.serviceList === ''
      return status
    }
  },
  watch: {
    '$route.path': {
      deep: true,
      handler: function () {
        this.getActive()
      }
    }
  },
  directives: {
    drag: function (el) {
      let dragBox = el // 获取当前元素
      dragBox.onmousedown = e => {
        isDrag = false
        // 记录初始位置
        const initLeft = dragBox.offsetLeft
        const initTop = dragBox.offsetTop
        // 算出鼠标相对元素的位置
        let disX = e.clientX - dragBox.offsetLeft
        let disY = e.clientY - dragBox.offsetTop
        document.onmousemove = e => {
          // 用鼠标的位置减去鼠标相对元素的位置，得到元素的位置
          let left = e.clientX - disX
          let top = e.clientY - disY
          if (left <= 0) {
            left = 0
          }
          if (left >= document.body.clientWidth - dragBox.clientWidth) {
            left = document.body.clientWidth - dragBox.clientWidth
          }
          if (top <= 0) {
            top = 0
          }
          if (top >= document.body.clientHeight - dragBox.clientHeight) {
            top = document.body.clientHeight - dragBox.clientHeight
          }
          // 移动当前元素
          dragBox.style.left = left + 'px'
          dragBox.style.top = top + 'px'
        }
        document.onmouseup = e => {
          // 判断是否发生移动
          if (initLeft !== dragBox.offsetLef && initTop !== dragBox.offsetTop) {
            isDrag = true
          }
          // 鼠标弹起来的时候不再移动
          document.onmousemove = null
          // 预防鼠标弹起来后还会循环（即预防鼠标放上去的时候还会移动）
          document.onmouseup = null
          const childList = [...dragBox.children]
        }
      }
      window.onresize = () => {
        dragBox.style.left = document.body.clientWidth - 66 + 'px'
        dragBox.style.top = (document.body.clientHeight - 300) / 2 + 'px'
      }
    },
    undrag: function (el) {
      const element = el
      element.ondragstart = () => {
        return false
      }
    }
  },
  methods: {
    getActive () {
      const path = this.$route.path
      if (path.includes('suport-service')) {
        this.active = 'support'
      } else if (path.includes('servicerecord')) {
        this.active = 'progress'
      } else {
        this.active = ''
      }
    },
    switchButton () {
      this.extend = !this.extend
    },
    submit () {
      let data = {
        serviceModule: this.evaluateForm.service,
        serviceLevel: this.evaluateForm.satisfaction,
        content: this.evaluateForm.feedback,
        useFluency: this.evaluateForm.fluency,
        anonymous: this.evaluateForm.checked ? 1 : 0
      }
      addEvaluete(data).then(res => {
        if (res.code === 200) {
          this.$message({
            message: '评论成功',
            type: 'success'
          })
        }
        this.cancel()
      })
    },
    cancel () {
      this.$refs.elPopver.doClose()
      this.clearForm()
      this.getActive()
    },
    clearForm () {
      this.evaluateForm.service = this.evaluateForm.feedback =
      this.evaluateForm.checked = ''
      this.evaluateForm.fluency = this.evaluateForm.satisfaction = 0
    },

    linkEvaluation () {
      this.$router.push('/evaluation')
      this.visible = false
      this.applyShow = false
    },
    async linkConmment () {
      if (isDrag) return // 拖动弹窗过后，禁止触发点击事件
      this.visible = !this.visible
      this.applyShow = false
      this.active = ''
      if (!this.evaluateForm.serviceList || !this.evaluateForm.serviceList.length) {
        this.evaluateForm.serviceList = await this.getServiceModules()
      }
    },
    linkApply () {
      if (isDrag) return
      this.applyShow = true
      this.visible = false
      this.active = ''
      this.$nextTick(() => {
        this.$refs['apply'].openDialog()
      })
    },
    linkServicerecord () {
      if (isDrag) return
      this.applyShow = false
      this.visible = false
      this.active = 'progress'
      this.$router.push('/servicerecord')
    },
    linkServiceSupport () {
      if (isDrag) return
      this.applyShow = false
      this.visible = false
      this.active = 'support'
      this.$router.push('/suport-service')
    },
    handleClose () {
      this.applyShow = false
      this.getActive()
    }
  }
}
</script>

<style lang="less" scoped>
.feedback {
  transform: scale(0.9);
  user-select: none;
  * {
    user-select: none;
  }
  width: 50px;
  text-align: center;
  position: fixed;
  right: 10px;
  top: calc(50% - 80px);
  z-index: 3000;
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  padding: 10px 0 0;
  font-size: 12px;
  cursor: pointer;
  .feedback-progress {
    width: 56px;
    height: 56px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    background-color: #333662;
    border-radius: 12px;
    margin-top: 11px;
    color: #fff;
    p {
      margin-top: 5px;
      font-size: 12px;
    }
    &:hover,
    &.active{
      background-color: #4971ff;
    }
  }
  .feedback-feedback {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    background-color: #333662;
    width: 56px;
    height: 73px;
    border-radius: 53px;
    p {
      margin-top: 5px;
      font-size: 12px;
      color: #fff;
    }
    &:hover,
    &.active{
      background-color: #4971ff;
    }
  }
  i {
    font-size: 18px;
  }
  .switch-button {
    width: 56px;
    margin-top: 5px;
    color: #ccc;
  }
}
</style>
<style lang="less">
.el-select-dropdown {
  z-index: 20000 !important;
}
.el-popover.commentPopover {
  top: 0;
  left: 0;
  bottom: -10px;
  right: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(51, 71, 98, 0.5) !important;
  .popper__arrow {
    right: 67px !important;
  }
  .commentMain {
    min-width: 400px;
    height: auto;
    box-shadow: 0px 5px 16px 0px rgba(140, 140, 140, 0.18);
    border-radius: 16px;
    padding: 20px;
    position: absolute;
    bottom: 50px;
    right: 73px;
    background-color: #fff;
    .title {
      font-size: 18px;
      color: #000000;
      font-weight: 500;
      margin-bottom: 20px;
    }
    .tips {
      height: 40px;
      line-height: 40px;
      background-color: rgba(250, 182, 35, 0.1);
      color: #fab623;
      font-size: 14px;
      text-align: center;
    }
    .evaluate-pop-content {
      height: auto;
      .star-content {
        margin-top: 20px;
        .line {
          display: flex;
          flex-wrap: nowrap;
          margin-bottom: 30px;
          .labelTxt {
            width: 105px;
            text-align: left;
            font-size: 14px;
            font-weight: 400;
            color: #666666;
            line-height: 20px;
            &.input {
              line-height: 40px;
            }
          }
          .el-select {
            width: 230px;
            .el-input__inner {
              border: 1px solid #eeeeee;
              background-color: #f5f6f8;
              &::placeholder {
                color: #000;
                font-weight: 500;
                font-size: 14px;
              }
            }
          }
          .el-rate {
            width: 230px;
            .el-rate__item {
              .el-rate__icon {
                font-size: 22px;
                margin-right: 14px;
              }
            }
            .el-rate__text {
              margin-left: 18px;
            }
          }
        }
      }
      .line .el-textarea {
        margin-top: 15px;
        .el-textarea__inner {
          background-color: #f5f6f8;
          &::placeholder {
            font-size: 14px;
            font-weight: 500;
            color: #979fa7;
          }
        }
      }
      .anonymous {
        display: flex;
        flex-wrap: nowrap;
        margin-top: 20px;
        height: 20px;
        line-height: 20px;
        color: #666666;
        .el-checkbox__label {
          font-size: 12px;
        }
        .txt {
          color: #999999;
          font-size: 12px;
          margin-left: 60px;
        }
      }
      .foot {
        margin-top: 40px;
        display: flex;
        justify-content: space-between;
        height: 40px;
        line-height: 40px;
        .btns {
          .el-button {
            padding: 12px 41px;
            font-size: 14px;
            //   color:#ffffff;
            border-radius: 8px;
            &.submit {
              //     background-color: #4971FF;
              border: 1px solid #f0f4f5;
            }
          }
        }
        .txt {
          font-size: 14px;
          font-weight: 400;
          color: #4971ff;
          cursor: pointer;
        }
      }
    }
  }
}
</style>
