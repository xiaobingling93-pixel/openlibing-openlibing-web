<template>
  <div class="SensitiveConfig-container">
    <div class="dialog-title">查询到{{ projectName }}社区，敏感词正则表达式如下：</div>
    <div class="dialog-box">
      <div
        class="box-item"
        v-for="item in dataList"
        :key="item['sensitive_set_id']"
        :class="[
          item.checked ? 'higglight' : ''
        ]"
      >
        <div
          class="mj-li-top padding-common"
          :class="[item.isDefaultTemplate === '0' ? 'custom' : '']"
          @click="handleChangeSensitiveSet(item)"
        >
          <span :title="item['sensitive_set_name']">{{ item['sensitive_set_name'] }}</span>
          <div
            class="mj-out"
            :class="[item.checked ? 'borderSize' : '']"
          >
            <div class="mj-in" v-if="item.checked"></div>
          </div>
        </div>
        <div
          class="mj-li-minddle padding-common"
          :title="item['sensitive_ids'].join(',')"
          @click="goPath(item)"
        >
          唯一标识：
          {{
            item['sensitive_ids'].join(',')
          }}
        </div>
      </div>
    </div>
    <div class="dialogBtns">
      <el-button @click="submitForm" v-if="dataList.length" type="primary"
        >确认</el-button
      >
      <el-button @click="$emit('closeDialog')" type="info">取消</el-button>
    </div>
  </div>
</template>

<script>
import { getSensitiveSetByProjectName, getActiveSensitive } from '@/majun/src/api/ruleSet'
import { windowOpenNewTab } from '@/majun/src/utils/until';
export default {
  name: 'SensitiveConfig',
  props: {
    projectName: {
      type: String,
      default: ''
    },
    sensitiveInfo: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data () {
    return {
      dataList: [],
      checkedItemId: ''
    }
  },

  components: {

  },

  computed: {
  },

  mounted () {
    this.getDataList()
  },
  beforeDestroy () {

  },

  methods: {
    getDataList () {
      getSensitiveSetByProjectName({
        projectName: this.projectName
      }).then(res => {
        const { code, result } = res
        if (code === 200) {
          result.forEach(item => {
            item.checked = false
          })
          this.dataList = result
          if (this.sensitiveInfo) {
            this.getActiveSensitive()
          }
        }
      })
    },
    getActiveSensitive () {
      getActiveSensitive({
        projectName: this.projectName,
        templateId: this.$route.query.templateId,
        ruleName: this.sensitiveInfo.ruleName
      }).then(res => {
        const { code, result } = res
        if (code === 200 && result) {
          this.formatChecked(result)
        }
      })
    },
    formatChecked (value) {
      this.dataList.forEach(item => {
        if (value === item['sensitive_rule_set_id']) {
          item.checked = true
        } else {
          item.checked = false
        }
      })
    },
    handleChangeSensitiveSet (data) {
      this.checkedItemId = data['sensitive_rule_set_id']
      this.formatChecked(data['sensitive_rule_set_id'])
    },
    submitForm () {
      this.$emit('handleConfirm', this.checkedItemId)
    },
    goPath (item) {
      const query = {
        ruleSetId: item.sensitive_rule_set_id,
        projectName: this.projectName,
        sensitiveSetName: item.sensitive_set_name,
        isDisabled: '1'
      }
      const { href } = this.$router.resolve({
        path: `/management/sensitiveWordSet/customConfig/config`,
        query: {
          query: encodeURIComponent(JSON.stringify(query))
        }
      })
      windowOpenNewTab(href)
    }
  }
}
</script>

<style lang="less" scoped>
.SensitiveConfig-container{
  .dialog-title{
    color: #4971FF;
  }
  .dialog-box {
    display: flex;
    justify-content: flex-start;
    flex-wrap: wrap;
    width: 100%;
    .box-item {
      border: 1px solid #E5E5E5;
      background-color: #ffffff;
      border-radius: 8px;
      width: calc(33% - 20px);
      padding: 20px 15px 20px 20px;
      margin-top:24px;
      margin-left: 10px;
      margin-right: 10px;
      &.disenbled {
        cursor: not-allowed;
        background-color: #F9F7F8;
        .mj-li-top span{
          color: #B8B8B8;
        }
      }
      .mj-li-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15px;
        position: relative;
        cursor: pointer;
        span {
          font-size: 14px;
          font-weight: bold;
          color: #000;
          // word-break: break-all;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .mj-out {
          flex-shrink: 0;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 1px solid #D2D2D2;
          display: flex;
          justify-content: center;
          align-items: center;
          .mj-in {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background-color: #fff;
          }
        }
        .borderSize {
          background-color: #4971FF;
        }
        &:hover span{
          color: #4971FF;
        }
      }
      .mj-li-minddle {
        font-size: 14px;
        color: #666666;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;
        -webkit-line-clamp: 3;
        cursor: pointer;
        &:hover{
          color: #4971FF;
        }
        span {
          margin-bottom: 10px;
        }
      }
      &.higglight {
        background-color: #F4F7FF;
        border: 1px solid #4971FF;
        border-left: 5px solid #4971FF;
        .mj-li-top span{
          color: #000;
        }
      }

    }
  }
}

</style>
