<template>
  <div class="threshold">
    <el-form label-width="auto">
      <el-form-item v-for="(item, index) in thresholdListConfig" :key="'threshold_' + index" :label="$t(item.nameZH)">
        <el-input v-model="item.optionValue" size="small" @change="changeSavaButtonStatus($event, item.initValue)">
          <template v-if="item.unit" #append>{{ $t(item.unit) }}</template>
        </el-input>
      </el-form-item>

      <el-form-item v-for="(item, index) in localThresholdConfig" :key="'local_' + index" :label="$t(item.nameZH)">
        <el-input v-model="item.optionValue" size="small"
                  @change="changeSavaButtonStatus($event, item.initValue)">
          <template v-if="item.unit" #append>{{ $t(item.unit) }}</template>
        </el-input>
      </el-form-item>
    </el-form>

    <div class="submit">
      <el-button type="primary" :disabled="isSaveButtonHighLight" @click="handleEditedThreshold">
        保存
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { thresholdList, localThreshold } from './ruleConfig'
import {getThreshold, thresholdConfig} from "@/api/ruleSetAndInspection/api";
import { useAppStore } from "@/stores/app";

const props = defineProps({
  language: { type: String, default: '' },
  templateName: { type: String, default: '' }
})
const emit = defineEmits(['refresh'])

const route = useRoute()
const app = useAppStore()

/* ---------- 数据 ---------- */
const thresholdListConfig = reactive(JSON.parse(JSON.stringify(thresholdList)))
const localThresholdConfig = reactive(JSON.parse(JSON.stringify(localThreshold)))
const isSaveButtonHighLight = ref(true)
const ruleThresholdList = ref([])

const getRuleSetInfor = computed(() => route.query)

/* ---------- function ---------- */
function changeSavaButtonStatus(cur, init) {
  isSaveButtonHighLight.value = !cur || cur === init
}

async function getThresholdData() {
  const { templateId } = getRuleSetInfor.value
  if (!props.language) return
  try {
    const res = await getThreshold({
      params: {
        projectId: app.projectInfo.projectId,
        templateId: templateId,
        languages: props.language
      }
    })
    if (res.code === 200) {
      ruleThresholdList.value = res.result?.listTemplateRules?.info || []
      thresholdListConfig.forEach(item => {
        const hit = ruleThresholdList.value.find(k => k.rule_name.includes(item.codeName))
        if (hit?.rule_config_list?.length) {
          item.optionValue = hit.rule_config_list[0].option_value || 0
          item.initValue = item.optionValue
        }
      })
      if (res.result?.attributes) {
        localThresholdConfig.forEach(item => {
          item.optionValue = res.result.attributes[item.nameEn]
          item.initValue = item.optionValue
        })
      }
    } else {
      ElMessage.error(res.message)
    }
  } catch (e) {
    ElMessage.error(e.message)
  }
}

async function handleEditedThreshold() {
  const { templateId } = getRuleSetInfor.value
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
  const customRules = []
  const ruleList = ruleThresholdList.value|| []
  ruleList
      .filter(item => item.rule_config_list?.length)
      .forEach(item => {
        const hit = thresholdListConfig.find(k => item.rule_name.includes(k.codeName))
        const val = hit?.optionValue || 0
        const ruleConfigs = item.rule_config_list.map(v => ({
          ...v,
          option_value: val,
          default_value: val,
          template_id: templateId
        }))
        customRules.push({
          rule_id: item.rule_id,
          value: '2',
          rule_config_list: ruleConfigs
        })
        data.ruleIds += item.rule_id + ','
      })
  data.customAttributes.push({ attribute: 'severity', rules: customRules })

  const temp = [...thresholdListConfig, ...localThresholdConfig]
  temp.forEach(item => (data.ruleAttributes[item.nameEn] = item.optionValue))
  const res = await thresholdConfig({
    data: { ...data },
    params: { projectId: app.projectInfo.projectId, }
  })
  if (res.code === 200) {
    ElMessage.success(res.message)
    await getThresholdData()
    emit('refresh')
  } else {
    ElMessage.error(res.message)
  }
}

/* ---------- 生命周期 ---------- */
onMounted(() => getThresholdData())
watch(() => props.language, () => getThresholdData())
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