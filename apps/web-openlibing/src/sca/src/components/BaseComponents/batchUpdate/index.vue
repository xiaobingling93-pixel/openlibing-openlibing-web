<template>
  <div v-if="visible" class="cc">
    <div ref="combinationCondition" class="combinationCondition">
      <ul class="conditonLabel" style="">
        <li
          v-for="(con, index) in conditionList"
          :key="con.key"
          class="conditonLabelLi"
        >
          <el-popover
            placement="bottom-start"
            trigger="click"
            :append-to-body="false"
            :popper-class="`popoverType-${con.type}`"
            @hide="close(con, index)"
            @show="open(con, index)"
          >
            <div v-if="con.type === 'input'">
              <el-input
                :ref="`input${con.key}`"
                v-model="con.valueTemp"
                size="small"
                clearable
              />
            </div>
            <div v-if="con.type === 'radio'">
              <ul
                style="
                  padding-left: 0px;
                  margin: 0px;
                  max-height: 350px;
                  overflow-y: auto;
                "
              >
                <li
                  v-for="v in con.valueList"
                  :key="v.value"
                  class="el-dropdown-menu__item"
                  :class="{ selected: con.valueTemp === v.value }"
                  @click="(con.valueTemp = v.value) && submit(con);"
                >
                  {{ v.label }}
                </li>
              </ul>
            </div>
            <div v-if="con.type === 'checkbox'">
              <el-checkbox
                v-model="checkAll"
                :indeterminate="isIndeterminate"
                @change="handleCheckAllChange($event, con)"
                >全选</el-checkbox
              >
              <div style="margin: 10px 0" />
              <el-checkbox-group
                v-model="con.valueTemp"
                @change="handleCheckedChange($event, con)"
              >
                <el-checkbox
                  v-for="v in con.valueList"
                  :key="v.value"
                  style="display: block; margin-bottom: 5px"
                  :label="v.value"
                  >{{ v.label }}</el-checkbox
                >
              </el-checkbox-group>
            </div>
            <div v-if="con.type !== 'radio'" style="margin-top: 10px">
              <el-button size="mini" @click="popoverClick(con)">取消</el-button>
              <!-- input类型，单独有个清空按钮，用来判断是没选，还是就是清空 -->
              <el-button
                v-if="con.type === 'input'"
                type=""
                size="mini"
                @click="
                  !(con.valueTemp = '') && (con.value = 'clear') && submit(con)
                "
                >清空</el-button
              >
              <el-button
                type="primary"
                size="mini"
                :disabled="isEmptyValue(con.valueTemp)"
                @click="submit(con)"
                >确定</el-button
              >
            </div>
            <template v-slot:reference>
              <div
                :ref="con.key"
                class="otw valueLabel"
                :class="{ active: con.isActive }"
                :title="con.label"
                :style="{ width: `${width}px` }"
              >
                <i class="el-icon-arrow-down" style="margin-right: 5px" />
                {{ con.valueLabel || con.label }}
              </div>
            </template>
          </el-popover>
        </li>
      </ul>
      <el-button type="primary" size="small" @click="setCondition"
        >更新</el-button
      >
      <el-button size="small" @click="closeBatchUpdate">取消</el-button>
    </div>
  </div>
</template>

<script>
import util from '@/sca/src/utils/UtilCompent';
import mixinReq from '@/sca/src/minixs/mixinReqs';

export default {
  name: 'BatchUpdate',
  mixins: [mixinReq],
  props: {
    combinationCondition: {
      required: true,
      type: Array,
      default: function () {
        return [];
      },
    },
    visible: {
      required: true,
      type: Boolean,
      default: function () {
        return false;
      },
    },
    width: {
      required: false,
      type: Number,
      default: function () {
        return 150;
      },
    },
  },
  data() {
    return {
      conditionList: [],
      selectConditionKeys: [], // 用来汇总已经选择了的条件的key，方便选其他条件时，将已选的排除在外
      isIndeterminate: false, // 全选半选样式控制
      checkAll: false,
    };
  },
  computed: {
    placeholder() {
      if (this.conditionList.length === 0) {
        return '搜索或匹配你需要的结果...';
      } else if (this.conditionList.length < this.combinationCondition.length) {
        return '更多...';
      }
      return '';
    },
  },
  watch: {
    visible(val) {
      // 重新打开之后，需要初始化，避免带上之前的值
      if (val) {
        this.init();
      }
    },
  },
  mounted() {
    this.init();
  },
  methods: {
    init() {
      this.selectConditionKeys = [];
      this.conditionList = [];
      this.isIndeterminate = false;
      this.combinationCondition.forEach((cc) => {
        this.handleCommand(cc);
      });
    },
    closeBatchUpdate() {
      this.$emit('update:visible', false);
      this.$emit('closeBatchUpdate');
    },

    // 清空所有筛选条件
    clear() {
      this.selectConditionKeys = [];
      this.conditionList = [];
      this.submit();
    },

    // 模板语法中无法使用依赖，只能再次封装
    isEmptyValue(value) {
      return util.isEmptyValue(value);
    },

    // 具体条件选择框通过代码方式开启关闭
    popoverClick(con) {
      if (con.key) {
        this.$refs[con.key][0].click();
      }
    },

    // 开启具体条件选择框时的回调，需要计算滚动条偏移量，保证弹框出现在可视区域范围内
    open(con, index) {
      // 如果是输入框，获取焦点
      if (con.type === 'input') {
        this.$nextTick(() => {
          this.$refs[`input${con.key}`][0].focus();
        });
      }
      con.isActive = true;
    },

    // 关闭具体条件选择框时的回调
    close(con, index) {
      // 如果没有选择具体的条件，把类目一并删除
      if (util.isEmptyValue(con.value)) {
        this.tagHandleClose(index);
      }
      con.isActive = false;
    },
    conSwitch(con) {
      let unexpected = false; // 用于判断该条件是否在范围之内，用于条件回填时，多个业务组件切换的情况
      switch (con.type) {
        case 'input':
          if (!con.valueTemp && con.value === 'clear') {
            con.valueLabel = '清空';
          } else {
            con.valueLabel = con.valueTemp;
            con.value = con.valueTemp;
          }
          break;
        case 'radio':
          // 单选条件是个字符串，需要将值对应的label拿出来
          con.valueList.forEach((v) => {
            if (v.value === con.valueTemp) {
              con.valueLabel = v.label;
            }
          });
          con.value = con.valueTemp;
          break;
        case 'checkbox': {
          // 多选条件是个数组，需要将值对应的label拿出来格式化
          let str = '';
          con.valueList.forEach((v) => {
            if (con.valueTemp.includes(v.value)) {
              str += v.label + '|';
            }
          });
          con.valueLabel = str.substr(0, str.length - 1);
          con.value = con.valueTemp;
          break;
        }
        default:
          unexpected = true;
          break;
      }
      return unexpected;
    },

    // 具体条件选择完毕确认回调
    submit(con = {}) {
      this.conSwitch(con);
      this.$forceUpdate();
      this.popoverClick(con);
    },
    setCondition() {
      const params = {};
      this.conditionList.forEach((cd) => {
        // 没值的情况，不传
        if (cd.value.length > 0) {
          params[cd.key] = cd.value;
        }
      });
      if (util.isEmptyValue(params)) {
        this.$message({
          message: '请选择需要更新的内容',
          type: 'warning',
        });
        return;
      }
      this.$emit('setCondition', params);
      this.$emit('update:visible', false);
    },

    // 多选条件时 选择全选
    handleCheckAllChange(value, con) {
      con.valueTemp = value
        ? con.valueList.map((v) => {
            return v.value;
          })
        : [];
      this.isIndeterminate = false;
    },

    // 多选条件时 逐个选择
    handleCheckedChange(value, con) {
      const checkedCount = value.length;
      this.checkAll = checkedCount === con.valueList.length;
      this.isIndeterminate =
        checkedCount > 0 && checkedCount < con.valueList.length;
    },

    // 选择条件类型
    handleCommand(condition) {
      const newCD = util.clone(condition);
      if (['input', 'radio'].includes(newCD.type)) {
        newCD.value = '';
        newCD.valueTemp = '';
      } else {
        newCD.value = [];
        newCD.valueTemp = [];
      }
      newCD.isActive = false;
      this.conditionList.push(newCD);
      this.selectConditionKeys.push(newCD.key);
    },

    // 关闭已选的条件
    tagHandleClose(index) {
      // 必须放在第一行，下面将会被清空
      const value = this.conditionList[index].value;

      // 如果关闭条件前，是有值的，关闭后需要重新调用提交接口，没有值的话，无需提交
      if (value) {
        this.submit();
      }
    },
  },
};
</script>
<style lang="scss" scoped>
::-webkit-scrollbar {
  width: 4px;
  height: 4px;
  background: rgba(0, 0, 0, 0.1);
}
.cc {
  // position: relative;
  // border: 1px solid #D1D5DD;
  // border-radius: 2px;
  // background: #fff;
  .el-tag {
    height: 30px;
  }
  &:hover {
    border-color: #999999;
  }
  &:focus-within {
    border-color: #5170ff;
  }
  .valueLabel {
    text-align: center;
    background-color: #fff;
    border-color: #b3d8ff;
    color: #5170ff;
    display: inline-block;
    height: 32px;
    padding: 0 10px;
    line-height: 30px;
    font-size: 14px;
    border: 1px solid #d9ecff;
    border-radius: 4px;
    box-sizing: border-box;
    white-space: nowrap;
    cursor: pointer;
    &.active {
      background-color: #5170ff;
      color: #fff;
    }
    .el-icon-arrow-down {
      margin-right: 5px;
      float: left;
      position: relative;
      top: 10px;
    }
  }
  .iconfliter {
    margin: 7px;
    color: #999999;
    position: absolute;
  }
  .clear {
    color: #d1d5dd;
    position: absolute;
    right: 8px;
    top: 8px;
    font-size: 14px;
    cursor: pointer;
    &:hover {
      color: #999999;
    }
  }
  .combinationCondition {
    display: flex;
    //margin-left:30px;
    width: calc(100% - 60px);
    margin-top: 10px;
    overflow-x: auto;
    height: 32px;
    overflow-y: hidden;
    white-space: nowrap;

    .el-button--mini {
      height: 31px;
    }
    .coditionType {
      font-size: 14px;
      min-width: 40px;
      flex: 1;
      >>> .el-input__inner {
        background-color: #fff;
        color: #c0c4cc;
        cursor: pointer;
        border: none;
        padding-left: 0px;
      }
      >>> .el-popover {
        padding: 0;
      }
    }
    .conditonLabel {
      //display: inline-block;
      margin: 0px;
      padding-left: 0px;
      .conditonLabelLi {
        display: inline-block;
        margin-right: 5px;
        // &:not(:last-child){
        //     margin-right: 15px;
        // }
      }
      .el-button--mini {
        height: auto;
      }
      >>> .popoverType-radio {
        padding: 0px;
      }
    }
    .el-select-dropdown__list {
      padding: 0;
    }
    .el-select-dropdown__item {
      padding: 0 5px;
      height: 25px;
      line-height: 25px;
    }
  }
}
</style>
