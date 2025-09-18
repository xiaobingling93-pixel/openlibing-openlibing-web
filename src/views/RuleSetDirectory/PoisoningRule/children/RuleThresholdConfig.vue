<template>
  <div class="threshold">
    <el-form label-width="120px">
      <el-form-item
          v-for="(item, index) in thresholdListRef"
          :key="'threshold_' + index"
          :label="$t(item.nameZH)"
      >
        <el-input
            v-model="item.optionValue"
            size="small"
            @change="changeSavaButtonStatus($event, item.initOptionValue)"
        >
          <template v-if="item.unit" #append>{{ $t(item.unit) }}</template>
        </el-input>
      </el-form-item>

      <el-form-item
          v-for="(item, index) in localThresholdRef"
          :key="'local_' + index"
          :label="$t(item.nameZH)"
      >
        <el-input
            v-model="item.optionValue"
            size="small"
            @change="changeSavaButtonStatus($event, item.initOptionValue)"
        >
          <template v-if="item.unit" #append>{{ $t(item.unit) }}</template>
        </el-input>
      </el-form-item>
    </el-form>

    <div class="submit">
      <el-button
          type="primary"
          :disabled="isSaveButtonHighLight"
          @click="handleEditedThreshold"
      >
        {{ $t('ruleConfigure.save') }}
      </el-button>
    </div>
  </div>
</template>

<script setup>
import {computed, ref, watch} from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
// import { getThresholdAxios, thresholdConfig } from '@/api/ruleSet'
import { thresholdList, localThreshold } from './ruleConfig.js'

/* -------------------- setup --------------------*/
const route = useRoute()

/* -------------------- props -------------------- */
const props = defineProps({
  language: String,
  templateName: String
})

/* -------------------- state -------------------- */
const thresholdListRef = ref(JSON.parse(JSON.stringify(thresholdList)))
const localThresholdRef = ref(JSON.parse(JSON.stringify(localThreshold)))
const isSaveButtonHighLight = ref(true)
const ruleThresholdList = ref([])

/* -------------------- computed -------------------- */
const getRuleSetInfor = computed(() => route.query)

/* -------------------- watch -------------------- */
watch(
  () => props.language,
  () => getThreshold(),
  { immediate: true }
)

/* -------------------- methods -------------------- */
function changeSavaButtonStatus (curValue, initValue) {
  isSaveButtonHighLight.value = !curValue || curValue === initValue
}

function getThreshold () {
  const { projectName, templateId } = getRuleSetInfor.value
  if (!props.language) return
  getThresholdAxios(projectName, templateId, props.language)
    .then(res => {
      if (res?.result?.listTemplateRules) {
        ruleThresholdList.value = res.result.listTemplateRules.info || []
        thresholdListRef.value.forEach(item => {
          const find = res.result.listTemplateRules.info.find(k =>
            k.rule_name.includes(item.codeName)
          )
          if (find?.rule_config_list?.length) {
            item.optionValue = find.rule_config_list[0].option_value || 0
            item.initOptionValue = item.optionValue
          }
        })
      }
      if (res.result.attributes) {
        localThresholdRef.value.forEach(item => {
          item.optionValue = res.result.attributes[item.nameEn]
          item.initOptionValue = item.optionValue
        })
      }
    })
    .catch(err => {
      ElMessage.error(err.message)
    })
}

function handleEditedThreshold () {
  const { projectName, templateId } = getRuleSetInfor.value
  const data = getThresholdParam(templateId)
  thresholdConfig(data, projectName)
    .then(res => {
      if (res.code === 200) {
        ElMessage.success(res.message)
        getThreshold()
      } else {
        ElMessage.error(res.message)
      }
    })
    .catch(err => {
      ElMessage.error(err.message)
    })
}

function getThresholdParam (templateId) {
  const data = {
    templateId,
    templateName: props.templateName,
    language: props.language,
    isDefault: '0',
    ruleIds: '',
    uncheckIds: '',
    customAttributes: [],
    ruleAttributes: {}
  }
  const customAttributesRules = []
  ruleThresholdList.value
    .filter(item => item.rule_config_list?.length)
    .forEach(item => {
      const find = thresholdListRef.value.find(k =>
        item.rule_name.includes(k.codeName)
      )
      const ruleConfigs = item.rule_config_list.map(v => ({
        ...v,
        option_value: find?.optionValue || 0,
        default_value: find?.optionValue || 0,
        template_id: templateId
      }))
      customAttributesRules.push({
        rule_id: item.rule_id,
        value: '2',
        rule_config_list: ruleConfigs
      })
      data.ruleIds += item.rule_id + ','
    })
  data.customAttributes.push({
    attribute: 'severity',
    rules: customAttributesRules
  })
  const tempAttribute = [...thresholdListRef.value, ...localThresholdRef.value]
  tempAttribute.forEach(item => {
    data.ruleAttributes[item.nameEn] = item.optionValue
  })
  return data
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
    .el-form-item {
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