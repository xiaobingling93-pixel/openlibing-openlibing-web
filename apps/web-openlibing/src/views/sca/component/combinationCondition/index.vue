<template>
  <div class="combinationCondition-container">
    <el-popover
      title=""
      placement="bottom"
      popper-class="combinationConditionPopper"
      trigger="manual"
      :visible="visible"
      :width="1300"
    >
      <template #default>
        <!-- <div v-show="onSelect && conditionList.length === 0" class="con-select"> -->
        <div class="con-select">
          <el-form
            ref="form"
            label-position="left"
            label-width="70px"
          >
            <el-row :gutter="20">
              <el-col
                v-for="con in combinationCondition.filter((v) => !v.hidden)"
                :key="con.key"
                :span="8"
              >
                <el-form-item :key="con.key" :label="con.label">
                  <template v-if="con.type === 'input'">
                    <el-input
                      :ref="`input${con.key}`"
                      v-model.trim="con.value"
                      :class="{ 'hava-value': con.value }"
                      clearable
                      :placeholder="con.placeholder || '请输入'"
                      @keyup.enter.native="updateConditionList"
                    />
                  </template>
                  <template v-else-if="con.type === 'radio'">
                    <el-select
                      :ref="`radio${con.key}`"
                      v-model="con.value"
                      :class="{ 'hava-value': con.value }"
                      clearable
                      placeholder="请选择"
                    >
                      <el-option
                        v-for="v in con.valueList"
                        :key="v.value"
                        :label="v.label"
                        :value="v.value"
                      />
                    </el-select>
                  </template>
                  <template v-else-if="con.type === 'checkbox'">
                    <el-select
                      :ref="`checkbox${con.key}`"
                      v-model="con.value"
                      :class="{ 'hava-value': !isEmptyValue(con.value) }"
                      multiple
                      clearable
                      placeholder="请选择"
                      collapse-tags
                    >
                      <el-option
                        v-for="v in con.valueList"
                        :key="v.value"
                        :label="v.label"
                        :value="v.value"
                      />
                    </el-select>
                  </template>
                  <template v-else-if="con.type === 'date'">
                    <el-date-picker
                      :ref="`date${con.key}`"
                      v-model="con.value"
                      :class="{ 'hava-value': con.value }"
                      clearable
                      type="date"
                      value-format="YYYY-MM-DD"
                    />
                  </template>
                  <template v-else-if="con.type === 'datetime'">
                    <el-date-picker
                      :ref="`datetime${con.key}`"
                      v-model="con.value"
                      :class="{ 'hava-value': con.value }"
                      clearable
                      type="datetime"
                      value-format="YYYY-MM-DD HH:mm:ss"
                    />
                  </template>
                  <template v-else-if="con.type === 'daterange'">
                    <el-date-picker
                      :ref="`daterange${con.key}`"
                      v-model="con.value"
                      :class="{ 'hava-value': !isEmptyValue(con.value) }"
                      clearable
                      type="daterange"
                      value-format="YYYY-MM-DD"
                      range-separator="至"
                      start-placeholder="开始日期"
                      end-placeholder="结束日期"
                    />
                  </template>
                  <template v-else-if="con.type === 'datetimerange'">
                    <el-date-picker
                      :ref="`datetimerange${con.key}`"
                      v-model="con.value"
                      :class="{ 'hava-value': !isEmptyValue(con.value) }"
                      clearable
                      type="datetimerange"
                      value-format="YYYY-MM-DD HH:mm:ss"
                      range-separator="至"
                      start-placeholder="开始时间"
                      end-placeholder="结束时间"
                    />
                  </template>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                :offset="
                  (2 -
                    (combinationCondition.filter((v) => !v.hidden).length % 3)) *
                    8
                "
                class="buttons"
              >
                <el-button
                  type="primary"
                  @click="updateConditionList"
                >搜索</el-button>
                <el-button
                  @click="updateConditionList(false, false)"
                >重置</el-button>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </template>
      <template #reference>
        <div
          class="combinationCondition"
          :class="{ active: visible }"
        >
          <div v-if="conditionList.length > 0" class="con-show">
            <template v-for="(con, index) in conditionList">
              <el-tag
                v-if="index < defaultIndex"
                :key="con.key"
                closable
                type="info"
                class="clickable"
                @close="tagHandleClose(index)"
                @click="updateConditionListByTag(con)"
              >
                <span style="color: #666666">{{ con.label }}：</span>
                <span style="color: #000000" class="con-text">{{ con.valueLabel }}</span>
              </el-tag>
            </template>
            <span v-if="conditionList.length > defaultIndex" style="margin-right: 12px">...</span>
            <!-- <div class="sub-buttons" style="text-align: left; margin: 0 5px">
              <el-button
                type="primary"
                size="small"
                @click="updateConditionList(false, true, false)"
              >修改过滤条件</el-button>
              <el-button
                size="small"
                @click="updateConditionList(false, false)"
              >清空过滤条件</el-button>
            </div> -->
          </div>
          <div
            class="filter-btn"
            @click="popoverVisible"
          >
            <span>所有筛选</span>
            <el-icon style="margin-left: 5px">
              <CaretTop v-if="visible" />
              <CaretBottom v-else />
            </el-icon>
          </div>
        </div>
      </template>
    </el-popover>
    <template v-if="isMore">
      <el-tooltip content="筛选条件配置" placement="top">
        <i class="el-icon-setting" @click="settingCC" />
      </el-tooltip>
      <el-dialog
        class="settingDialog"
        title="筛选条件配置"
        :visible.sync="dialogVisible"
      >
        <el-checkbox
          v-model="checkAll"
          :indeterminate="isIndeterminate"
          @change="ccHandleCheckAllChange"
        >全选</el-checkbox>
        <div style="margin: 15px 0" />
        <el-checkbox-group v-model="checkedCC" @change="cchandleCheckedChange">
          <el-checkbox
            v-for="cc in newCombinationCondition"
            :key="cc.key"
            :label="cc.key"
          >{{ cc.label }}</el-checkbox>
        </el-checkbox-group>
        <span slot="footer" class="dialog-footer">
          <el-button
            size="small"
            @click="dialogVisible = false"
          >取 消</el-button>
          <el-button
            size="small"
            type="primary"
            @click="settingSubmit"
          >确 定</el-button>
        </span>
      </el-dialog>
    </template>
  </div>
</template>

<script>
import util from '@/utils/UtilCompent'
import { CaretBottom, CaretTop } from "@element-plus/icons-vue";

export default {
  name: 'CombinationCondition',
  model: {
    prop: 'condition',
    event: 'updateCondition'
  },
  props: {
    condition: {
      type: Object,
      default: function() {
        return {}
      }
    },
    combinationCondition: {
      required: true,
      type: Array,
      default: function() {
        return []
      }
    },
    isMore: {
      type: Boolean,
      default: function() {
        return false
      }
    },
    labelWidth: {
      type: Number,
      default: function() {
        return 150
      }
    },
    defaultIndex: {
      type: Number,
      default: function() {
        return 3
      }
    }
  },
  data() {
    return {
      conditionList: [
      ],
      oldCondition: {}, // 用来记录上一次的条件，如果没变化的话，就不调用上层组件的change方法
      isSubmit: true, // 用来阻止 手动触发条件变更时watch的监听动作
      isIndeterminate: false, // 更多条件设置-半选状态
      checkAll: false, // 更多条件设置-全选状态
      checkedCC: [], // 更多条件设置-选中的条件
      newCombinationCondition: [], // 更多条件设置-条件集合
      dialogVisible: false,
      onSelect: false, // 条件选择打开的状态，默认是关闭上的，需用户手动触发打开
      isEmptyValue: util.isEmptyValue,
      visible: false
    }
  },
  computed: {
    // ...mapGetters(['conditionSetting'])
  },
  watch: {
    condition: {
      handler(nVal, oVal) {
        debugger
        // 这个watch主要用来监听 外部业务触发condition的改变时 的逻辑
        if (!this.isSubmit) {
          if (JSON.stringify(nVal) !== JSON.stringify(oVal)) {
            this.init(nVal)
            this.$emit('change', nVal)

            // 判断条件筛选中是否含有意义的筛选项
            this.onSelect = false
            for (const key in this.condition) {
              const val = this.condition[key]
              if (this.combinationCondition.some((item) => item.key === key) && val && val.length) {
                this.onSelect = true
              }
            }
          }
        }
      },
      deep: true
    }
  },
  created() {
    // 要set Value,否则无法自适应响应
    this.combinationCondition.forEach((con) => {
      // if (['input', 'radio', 'datetime', 'date'].includes(con.type)) {
      //   this.$set(con, 'value', '')
      // } else {
      //   this.$set(con, 'value', [])
      // }
      if (['input', 'radio', 'datetime', 'date'].includes(con.type)) {
        con.value = ''  // 直接赋值，不需要 $set
      } else {
        con.value = []  // 直接赋值，不需要 $set
      }
    })

    // bus.$on('clearFilter', this.clearCon)
  },
  mounted() {
    this.$nextTick().then(() => {
      this.init(this.condition)
      this.isSubmit = false

      // 判断条件筛选中是否含有意义的筛选项
      for (const key in this.condition) {
        if (!util.isEmptyValue(this.condition[key])) {
          this.onSelect = true
        }
      }
    })

    if (this.isMore) {
      this.parseCheckedCC()
      this.newCombinationCondition = util.clone(this.combinationCondition)
    }
  },
  beforeDestroy() {
    // bus.$off('clearFilter', this.clearCon)
  },
  methods: {
    popoverVisible() {
      this.visible = !this.visible
      this.onSelect = !this.onSelect
    },
    clearCon: function () {
      this.updateConditionList(false, false)
    },
    init(cd = {}) {
      // 将格式化好的条件进行还原，并初始化conditionList
      this.conditionList = []
      // Object.keys(cd).forEach(key => {
      //   const c = this.combinationCondition.find(c => c.key === key) || null
      //   if (c) {
      //     c.value = cd[key]
      //     if (this.conSwitch(c)) {
      //       this.conditionList.push(c)
      //     }
      //   }
      // })
      this.combinationCondition.forEach(c => {
        const tmpKey = Object.keys(cd).find(key => c.key === key) || null
        if(tmpKey) {
          c.value = cd[tmpKey]
          if (this.conSwitch(c)) {
            this.conditionList.push(c)
          }
        } else {
          c.value = null
        }
      })
    },

    /** *****************筛选条件配置 开始******************* */
    // 解析用户配置的条件项
    parseCheckedCC() {
      this.checkedCC = this.combinationCondition
        .filter((v) => {
          return !v.hidden
        })
        .map((v) => {
          return v.key
        })
      return this.checkedCC
    },

    // 打开条件设置
    settingCC() {
      // 存在选取后点取消按钮的操作,所以每次打开都要更新全选和半选状态
      this.cchandleCheckedChange(this.parseCheckedCC())
      this.dialogVisible = true
    },

    // 为条件列表中的条件设置显隐
    setHidden() {
      this.combinationCondition.forEach((cc) => {
        cc.hidden = this.checkedCC.indexOf(cc.key) === -1
      })
    },

    // 条件设置确认
    settingSubmit() {
      this.dialogVisible = false
      this.setHidden()

      // 更新vuex里的配置，方便后续使用
      // this.conditionSetting[this.conditionStr] = this.checkedCC
      // this.$store.dispatch('config/setConditionSetting', this.conditionSetting)
    },

    // 条件设置-全选
    ccHandleCheckAllChange(value) {
      this.checkedCC = value
        ? this.newCombinationCondition.map((v) => {
          return v.key
        })
        : []
      this.newCombinationCondition.forEach((cc) => {
        cc.hidden = !value
      })
      this.isIndeterminate = false
    },

    // 条件设置-单选
    cchandleCheckedChange(value) {
      const checkedCount = value.length
      const cl = this.newCombinationCondition.length
      this.checkAll = checkedCount === cl
      this.isIndeterminate = checkedCount > 0 && checkedCount < cl
    },

    /** *****************筛选条件配置 结束******************* */

    /** *****************选择条件 开始******************* */

    // 先择好条件后，需要将对应条件进行初始化：value
    initCd(condition) {
      if (['input', 'radio', 'datetime', 'date'].includes(condition.type)) {
        condition.value = ''
      } else {
        condition.value = []
      }
      return condition
    },

    // 关闭已选的条件
    tagHandleClose(index) {
      // 存在设值框打开，点击X来关闭条件的情况，会再走一次close()方法，进而再次调用该方法的情况，此时conditionList里已经没该值了，会报错的问题
      if (this.conditionList[index]) {
        this.initCd(this.conditionList[index])

        // 关闭已选的条件时候，把conditionList里对应的内容都删除调
        this.conditionList.splice(index, 1)
        this.submit()

        if (this.conditionList.length === 0) {
          // 条件都清空完了，回到初始状态
          this.onSelect = false
        }
      }
    },

    // 清空所有筛选条件
    clear() {
      this.combinationCondition.forEach((con) => {
        this.initCd(con)
      })
    },

    /** *****************选择条件 结束******************* */

    /** *****************填充条件 开始******************* */
    // 条件选择完毕，组装conditionList
    updateConditionList(flag = true, onSelect = true, hasSubmit = true, clearCondition = true) {
      if (!onSelect) {
        // 回归初始状态，需要走一遍重置重置
        this.clear()
      }
      if(clearCondition) {
        this.conditionList = []
      }
      if (flag) {
        this.combinationCondition.forEach((con) => {
          if (this.conSwitch(con)) {
            this.conditionList.push(con)
          }
        })

        if (this.conditionList.length === 0) {
          this.onSelect = false
        }
      } else {
        this.onSelect = onSelect
      }

      // 修改过滤条件时，不需要重新提交
      if (hasSubmit) {
        this.submit()
      }
    },

    // 点击单个条件，直接快速修改
    updateConditionListByTag(con) {
      this.updateConditionList(false, true, false, false)
      setTimeout(() => {
        if (con.type !== 'input') {
          this.$refs[con.type + con.key][0].$el.click()
        } else {
          this.$refs[con.type + con.key][0].focus()
        }
      }, 300)
      this.visible = !this.visible
    },

    // 提交
    submit() {
      const params = {}
      this.conditionList.forEach((cd) => {
        params[cd.key] = cd.value
      })

      // 有历史条件时，判断最新的条件和历史条件是否一致
      let noChange = false
      if (!util.isEmptyValue(this.oldCondition)) {
        noChange = JSON.stringify(this.oldCondition) === JSON.stringify(params)
      }

      // 条件有变化的时候，才需要触发
      if (!noChange) {

        // 如果是通过手动选择条件->点击确定提交 的情况，改变了condtion后，无需走conditon的watch
        this.isSubmit = true
        this.$emit('updateCondition', params)
        this.$nextTick(() => {
          this.$emit('change', params)

          // 回调触发后，将标记改回false，外部业务触发condition的改变时，需要走watch的逻辑
          this.isSubmit = false
        })
      }
      this.oldCondition = params
      this.visible = false
    },

    // 用来生成条件展示内容
    conSwitch(con) {
      let flag = true // 用于判断该条件是否被选上
      if (!util.isEmptyValue(con.value)) {
        switch (con.type) {
          case 'input':
          case 'date':
          case 'datetime':
            con.valueLabel = con.value
            break
          case 'radio':
            // 单选条件是个字符串，需要将值对应的label拿出来
            con.valueList.forEach((v) => {
              if (v.value === con.value) {
                con.valueLabel = v.label
              }
            })
            break
          case 'checkbox': {
            // 多选条件是个数组，需要将值对应的label拿出来格式化
            let str = ''
            con.valueList.forEach((v) => {
              if (con.value.includes(v.value)) {
                str += v.label + '|'
              }
            })
            con.valueLabel = str.substr(0, str.length - 1)
            break
          }
          case 'daterange':
          case 'datetimerange': {
            // 日期、时间选择是个数组，需要将对应的值拿出来格式化
            con.valueLabel = con.value.join('至')
            break
          }
          default:
            flag = false
            break
        }
      } else {
        flag = false
      }

      return flag
    },
  }
}
</script>

<style lang="scss" scoped>
.hava-value {
  border-color: #5170ff;
  >>> .el-input__inner {
    border-color: #5170ff;
  }
}
.buttons{
  display: flex;
  justify-content: flex-end;
  align-items: center;
  .el-button{
    width: 88px;
  }
}

.el-icon-setting {
  color: #5a6788;
  cursor: pointer;
  border: 1px solid #d1d5dd;
  padding: 6px;
  border-radius: 2px;
  position: absolute;
  font-size: 18px;
  left: 155px;
  top: 0px;

  &:hover {
    border-color: #999999;
  }
}

.settingDialog {
  >>> .el-checkbox {
    width: 110px;
    margin-bottom: 10px;
    min-width: 118px;
  }
}
.combinationCondition {
  border: 1px solid #dcdfe6ff;
  border-radius: 4px;
  padding: 0 8px;
  font-size: 14px;
  cursor: pointer;
  overflow-x: auto;
  height: 32px;
  overflow-y: hidden;
  white-space: nowrap;
  display: flex;
  align-items: center;
  justify-content: space-around;
  .filter-btn{
    font-size: 14px;
    cursor: pointer;
    display: flex;
    align-items: center;
    color: #323639;
  }
  &.active{
    border-color: #b3d8ffff;
    background-color: #ecf5ffff;
    .filter-btn{
      color: #4971ff;
    }
  }
  &.no-bottom {
    background: #f2f4f4;
    height: 38px;
    border-radius: 2px 2px 0 0;
    border-bottom: none;
    margin-top: 10px;

    .clear {
      transform: rotate(180deg);
    }
  }
}

.cc {
  display: inline-block;
  position: relative;
  border-radius: 2px;
  background: #fff;
  width: 100%;
  vertical-align: bottom;
  &:hover {
    border-color: #999999;
  }

  .clear {
    color: #d1d5dd;
    position: absolute;
    right: 8px;
    font-size: 14px;
    cursor: pointer;
    transform: none;
    &:hover {
      color: #999999;
    }
  }

  .con-select {
    margin-top: 15px;
    border: 1px solid #e5e5e5;
    background: #f4f7ff;
    border-radius: 2px;
    padding: 15px 20px 0;

    >>> .el-select {
      width: 100%;
    }

    >>> .el-date-editor {
      width: 100%;
    }

    >>> .el-form--label-top .el-form-item__label {
      padding: 0;
    }
  }
}

</style>
<style lang="scss">
.el-input__icon,
.el-range-input {
  color: #000000;
  &::placeholder {
    color: #cfd5e3;
    font-size: 14px;
  }
}
.el-date-editor .el-range-separator {
  padding: 0;
}
.el-range-editor--small .el-range-separator {
  line-height: 24px;
  font-size: 13px;
  padding: 0 !important;
}
.combinationCondition-container {
  display: inline-block;
  width: auto;
  .con-show {
    .el-tag {
      margin-right: 3px;
      background-color: #ecf5ffff;
      border: 1px solid #b3d8ffff;
      height: 26px;
      font-size: 14px;
      border-radius: 4px;
      color: #71757f;
      font-size: 12px;
      .con-text{
        max-width: 100px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }
}
.el-popover.combinationConditionPopper{
  background-color: #ffffff;
  box-shadow: 0px 4px 12px 5px rgba(0, 0, 0, 0.16);
  border-radius: 4px;
  padding: 18px;
  .el-form {
    .el-form-item {
      margin-bottom: 16px;
      margin-right: 0px;
    }
    .el-form-item__label {
      color: #71757f;
      font-weight: normal;
    }
    .el-form-item__content {
      .el-input__inner,
      .el-textarea__inner {
        color: #252b3a;
        font-size: 14px;
        &::placeholder {
          color: #babbc0;
          font-size: 14px;
        }
      }
      .el-select {
        width: 100%;
        .el-select__input {
          color: #252b3a;
          &::placeholder {
            color: #babbc0;
            font-size: 14px;
          }
        }
        .el-input__icon {
          line-height: 36px;
        }
        .el-tag{
          color: #252b3a;
        }
      }
      .el-input__count {
        background-color: transparent;
      }
      .el-radio-group,
      .el-radio {
        .el-radio__label {
          color: #babbc0;
        }
      }
      .el-input__icon,
      .el-range-input {
        color: #252b3a;
        &::placeholder {
          color: #babbc0;
          font-size: 14px;
        }
      }
      .el-date-editor--daterange.el-input,
      .el-date-editor--daterange.el-input__inner,
      .el-date-editor--timerange.el-input,
      .el-date-editor--timerange.el-input__inner {
        width: 100%;
        color: #252b3a;
      }
    }
  }
}
</style>
