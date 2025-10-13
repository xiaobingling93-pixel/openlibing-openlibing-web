<template>
  <div class="changeAdviceDrawer">
    <el-drawer
      :title="changeAdvice.ruleName"
      v-model="adviceShowComputed"
      direction="rtl"
      size="50%"
      :destroy-on-close="true"
      @close="drawerClose"
    >
      <div class="adviceContent">
        <div class="ci-detail-etime">
            <ul>
              <li>
                {{ $t('ruleConfigure.severity') }}：
                <span>
                  <i
                    :class="
                      hadnleRuleSeverity(changeAdvice.ruleSeverity, true)
                    "
                  ></i>
                  {{
                    $t(
                      hadnleRuleSeverity(changeAdvice.ruleSeverity, false)
                    )
                  }}
                </span>
              </li>
              <li v-if="changeAdvice.ruleTages">
                {{ $t('ruleConfigure.tag') }}：
                <span class="cl-tag">{{ changeAdvice.ruleTages }}</span>
              </li>
              <li v-if="changeAdvice.ruleLanguage">
                {{ $t('ruleConfigure.language') }}：
                <span>{{ changeAdvice.ruleLanguage }}</span>
              </li>
            </ul>
          </div>
        <div class="errorExample">
          <div class="title">
            <img src="@/assets/images/release/question.png" alt="" />
            {{ $t("staticCheck.changeAdvice.ruledec") }}
          </div>
          <div
            v-html="xssFilter('<pre>' + changeAdvice.ruleDesc + '</pre>')"
            class="bg"
            v-if="changeAdvice.ruleDesc"
          ></div>
          <div v-else class="bg">{{ $t("CVETable.None") }}</div>
        </div>
        <div class="rightExample">
          <div class="title">
            <img src="@/assets/images/staticCheck/pass.png" alt="" />
            {{ $t("staticCheck.changeAdvice.rightExample") }}
          </div>
          <div
            v-html="xssFilter('<pre>' + changeAdvice.rightExample + '</pre>')"
            class="bg"
            v-if="changeAdvice.rightExample"
          ></div>
          <div v-else class="bgNone">{{ $t("CVETable.None") }}</div>
        </div>
        <div class="errorExample">
          <div class="title">
            <img src="@/assets/images/staticCheck/fail.png" alt="" />
            {{ $t("staticCheck.changeAdvice.errorExample") }}
          </div>
          <div
            v-html="xssFilter('<pre>' + changeAdvice.errorExample + '</pre>')"
            class="bg"
            v-if="changeAdvice.errorExample"
          ></div>
          <div v-else class="bgNone">{{ $t("CVETable.None") }}</div>
        </div>
        <div class="changeAdvice">
          <div class="title">
            <img src="@/assets/images/staticCheck/edit.png" alt="" />
            {{ $t("staticCheck.changeAdvice.changeAdvice") }}
          </div>
          <div
            v-html="xssFilter('<pre>' + changeAdvice.reviseOpinion + '</pre>')"
            class="bg"
            v-if="changeAdvice.reviseOpinion"
          ></div>
          <div v-else class="bgNone">{{ $t("CVETable.None") }}</div>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script>
import { xssFilter } from '@/utils/until.js'

export default {
  name: 'ChangeAdvice',
  setup() {
    return {
      xssFilter
    }
  },
  data () {
    return {
      timeStart: '',
      timeEnd: '',
      time: '',
      changeDialogOldH: 350,
      isFull: false
    }
  },
  props: {
    mainContentDom: {
      type: Object
    },
    changeAdvice: {
      type: Object
    },
    adviceShow: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    adviceShowComputed: {
      get() {
        return !!this?.adviceShow;
      },
      set(newValue) {
        this.$emit('update:adviceShow', newValue);
      },
    },
  },
  methods: {
    hadnleRuleSeverity (value, isClass) {
      if (value === '0') {
        return isClass ? 'deadly' : 'staticCheck.detail.question.terminal'
      }
      if (value === '1') {
        return isClass ? 'serious' : 'staticCheck.detail.question.serious'
      }
      if (value === '2') {
        return isClass ? 'general' : 'staticCheck.detail.question.normal'
      }
      if (value === '3') {
        return isClass ? 'prompt' : 'staticCheck.detail.question.hint'
      }
    },
    drawerClose () {
      this.$emit('drawerClose')
    },
    // 获取此刻时间
    getTimeNow () {
      let now = new Date()
      return now.getTime()
    },
    // 鼠标按下触发
    holdDown () {
      this.timeStart = this.getTimeNow()
      this.time = setInterval(() => {
        this.timeEnd = this.getTimeNow()
        if (this.timeEnd - this.timeStart > 30) {
          clearInterval(this.time)
          this.mainContentDom.addEventListener(
            'mousemove',
            this.mouserMoveListen,
            false
          )
          this.mainContentDom.addEventListener(
            'mouseup',
            () => {
              this.mainContentDom.removeEventListener(
                'mousemove',
                this.mouserMoveListen,
                false
              )
            },
            false
          )
        }
      })
    },
    // 鼠标移动
    mouserMoveListen (e) {
      this.$refs.changeAdviceDialog.style.height =
        document.body.clientHeight - e.clientY + 'px'
      this.changeDialogOldH = document.body.clientHeight - e.clientY
    },
    holdUp () {
      clearInterval(this.time)
    },
    changeDialogSize () {
      if (!this.isFull) {
        this.changeDialogOldH = this.$refs.changeAdviceDialog.style.heigh
        this.isFull = true
      } else {
        this.isFull = false
        this.changeDialogOldH = 350
      }
    },
    closeDialog () {
      this.$emit('closeDialog', { key: 'close' })
    }
  },
  mounted () {}
}
</script>

<style lang="less" scoped>
// 修复建议
.changeAdviceDrawer {
  position: relative;
  z-index: 4000;
  .adviceContent {
    padding: 10px 20px 0;
    width: 100%;
    height: 100%;
    overflow: auto;
    box-sizing: border-box;
    padding-bottom: 100px;
    > div {
      margin-bottom: 30px;
    }
    .ci-detail-etime {
      .deadly {
          background-color: #f06178;
        }
        .serious {
          background-color: #f06178;
        }
        .general {
          background-color: #7361e1;
        }
        .prompt {
          background-color: #e4bb7d;
        }
      ul {
        display: flex;
        justify-content: flex-start;
        align-items: center;
        font-size: 14px;
        li{
          background-color: #FFFFFF;
          border-radius: 4px;
          padding: 6px 8px;
          color: #999999;
          margin-right: 20px;
          span{
            color: #333;
            >i{
              display: inline-block;
              width: 8px;
              height: 8px;
              border-radius: 50%;
              margin-right: 8px;
            }
          }
        }
      }
    }
    .rightExample {
      // .title::before {
      //   background-color: #58db80;
      // }
    }
    .errorExample {
      // .title::before {
      //   background-color: #f2637b;
      // }
    }
    .changeAdvice {
      // .title::before {
      //   background-color: #1387ff;
      // }
      .title img {
        height: 16px;
        padding-left: 2px;
      }
    }
    .title {
      position: relative;
      // padding-left: 10px;
      margin-bottom: 10px;
      font-size: 14px;
      font-weight: bold;
      color: #000000;
      display: flex;
      align-items: center;
      img {
        height: 18px;
        margin-right: 6px;
      }
    }
    .title::before {
      content: "";
      position: absolute;
      left: 0;
      top: 2px;
      height: 16px;
      width: 4px;
      border-radius: 4px;
    }
  }
  .bg {
    background: #f4f4f4;
    border: 1px solid #e7eaf3;
    border-radius: 8px;
    padding: 20px;
    overflow: auto;
    line-height: 24px;
    pre {
      font-size: 14px;
      color: #000000;
      letter-spacing: 0;
      font-weight: 400;
    }
    // &.advice {
    //   background: white;
    //   color: #000000;
    // }
  }
  .bgNone {
    background: #f4f4f4;
    border: 1px solid #e7eaf3;
    border-radius: 8px;
    padding: 20px;
    font-size: 12px;
    color: #000000;
    &.advice {
      background: white;
      color: #000000;
    }
  }
}
</style>
<style lang="less">
.changeAdviceDrawer {
  .el-drawer__header {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 15px;
    color: #000000;
  }
}
</style>
