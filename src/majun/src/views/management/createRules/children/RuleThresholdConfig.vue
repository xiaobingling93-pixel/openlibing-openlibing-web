<template>
  <div class="threshold">
    <el-form label-width="auto">
      <el-form-item
        v-for="(item, index) in thresholdList"
        :key="'threshold_'+index"
        :label="$t(item.nameZH)"
      >
        <el-input
          v-model="item.optionValue"
          size="small"
          @change="changeSavaButtonStatus($event, item.initOptionValue)"
        >
          <template slot="append" v-if="item.unit">{{ $t(item.unit) }}</template>
        </el-input>
      </el-form-item>
      <el-form-item
        v-for="(item, index) in localThreshold"
        :key="'local_'+index"
        :label="$t(item.nameZH)"
      >
        <el-input
          v-model="item.optionValue"
          @change="changeSavaButtonStatus($event, item.initOptionValue)"
          size="small"
        >
          <template slot="append" v-if="item.unit">{{ $t(item.unit) }}</template>
        </el-input>
      </el-form-item>
    </el-form>
    <div class="submit">
      <el-button
        type="primary"
        size="small"
        @click="handleEditedThreshold"
        :disabled="isSaveButtonHighLight"
        >保存</el-button
      >
      <!-- <el-button size="small">取消</el-button> -->
    </div>
  </div>
</template>

<script>
import { getThreshold, thresholdConfig } from '@/majun/src/api/ruleSet'
import { thresholdList, localThreshold } from './ruleConfig'
export default {
  props: {
    language: String,
    templateName: String
  },
  data () {
    return {
      ruleThresholdList: [],
      localThreshold: JSON.parse(JSON.stringify(localThreshold)),
      thresholdList: JSON.parse(JSON.stringify(thresholdList)),
      isSaveButtonHighLight: true,
      count: 0
    }
  },

  components: {},

  computed: {
    getRuleSetInfor () {
      return this.$route.query
    }
  },

  watch: {
    language () {
      this.getThreshold()
    }
  },

  mounted () {
    this.getThreshold()
  },
  methods: {
    changeSavaButtonStatus (curValue, initValue) {
      if (!curValue) {
        this.isSaveButtonHighLight = true
      } else {
        this.isSaveButtonHighLight = curValue === initValue
      }
    },
    getThreshold () {
      this.ruleThresholdList = []
      let { projectName, templateId } = this.getRuleSetInfor
      if (this.language) {
        getThreshold(projectName, templateId, this.language)
          .then(res => {
            if (res.code === 200) {
              if (res.result && res.result.listTemplateRules) {
                this.ruleThresholdList = res.result.listTemplateRules.info || []
                this.thresholdList.forEach(item => {
                  let findItem = res.result.listTemplateRules.info.find(k =>
                    k['rule_name'].includes(item.codeName)
                  )
                  if (findItem) {
                    item.optionValue =
                  (findItem['rule_config_list'].length &&
                    findItem['rule_config_list'][0]['option_value']) ||
                  0
                    item.initValue = item.optionValue
                  }
                })
              }
              if (res.result.attributes) {
                this.localThreshold.forEach(item => {
                  item.optionValue = res.result.attributes[item.nameEn]
                  item.initValue = item.optionValue
                })
              }
            } else {
              if (res.code && res.message) {
                this.$message.error(res.message)
              }
            }
          })
          .catch(err => {
            throw new Error(err.messgae)
          })
      }
    },
    handleEditedThreshold () {
      const { projectName, templateId } = this.getRuleSetInfor
      const data = {
        templateId: templateId,
        templateName: this.templateName,
        language: this.language,
        isDefault: '0',
        ruleIds: '',
        uncheckIds: '',
        customAttributes: [],
        ruleAttributes: {}
      }
      let customAttributesRules = []
      this.ruleThresholdList
        .filter(item => item['rule_config_list'] && item['rule_config_list'].length)
        .forEach(item => {
          const findChangeValue = this.thresholdList.find(k => item['rule_name'].includes(k.codeName))
          const optionValue = findChangeValue && findChangeValue.optionValue ? findChangeValue.optionValue : 0
          const ruleConfigs = item['rule_config_list'].map(v => {
            v['option_value'] = optionValue
            v['default_value'] = optionValue
            v['template_id'] = templateId
            return { ...v }
          })
          customAttributesRules.push({
            'rule_id': item['rule_id'],
            value: '2',
            'rule_config_list': ruleConfigs
          })
          data.ruleIds += item['rule_id'] + ','
        })
      data.customAttributes.push({
        attribute: 'severity',
        rules: customAttributesRules
      })
      const tempAttribute = [...this.thresholdList, ...this.localThreshold]
      tempAttribute.forEach(item => {
        data.ruleAttributes[item.nameEn] = item.optionValue
      })
      thresholdConfig(data, projectName).then(res => {
        if (res.code === 200) {
          this.$message({ type: 'success', message: res.message })
          this.getThreshold()
        } else {
          this.$message({ type: 'error', message: res.message })
        }
      }).catch(error => {
        this.$message({ type: 'error', message: error.message })
      })
    }
  }
}
</script>
<style lang="less" scoped>
.threshold {
  padding: 0 20px;
  .el-form {
    width: 100%;
    display: flex;
    justify-content: flex-start;
    flex-wrap: wrap;
    .el-form-item{
      width: calc(32% - 10px);
      margin-bottom: 20px;
      margin-right: 30px;
    }
  }
  .submit {
    text-align: center;
    margin-top: 30px;
  }
}
</style>
