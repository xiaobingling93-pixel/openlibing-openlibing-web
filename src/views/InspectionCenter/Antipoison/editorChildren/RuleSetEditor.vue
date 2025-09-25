<template>
  <div class="ediotor-rules">
    <div class="left common">
      <el-scrollbar style="height: 100%">
        <div class="mj-title"><span>已包含语言</span></div>
        <ul>
          <li v-for="item in language" :key="item.language"
              :class="{ 'mg-click': item.language === currentLanguage }" @click.stop="handleClick(item)">
            <div class="mj-ul-item">
              <span>{{ formatLg(item.language) }}</span>
              <el-switch v-model="item.isEnable" active-color="#4971FF" 
                         inactive-color="#BFC4D3" @click.stop @change="handleInvoke(item)"/>
            </div>
            <div class="mj-rule-name">
              <span>{{ item.rule?.templateName }}</span>
            </div>
          </li>
        </ul>
      </el-scrollbar>
    </div>

    <div class="right common">
      <el-scrollbar style="height: 100%">
        <div class="mj-title">
          <div class="ow-flex-center">
            <span>启用规则集</span>
            <el-tooltip effect="dark" placement="top-start">
              <template #content>
                新启用的规则集将在下次检查生效，当前启用规则集：{{ currRuleSetName }}
              </template>
              <el-icon style="margin-left: 10px"><QuestionFilled/></el-icon>
            </el-tooltip>
          </div>
        </div>
        <ul>
          <li v-for="item in ruleList" :key="item.id"
              :class="[isCheckedRule(item) ? 'higglight' : '',canEditor() ? '' : 'disenbled']"
              @click="handleChangeRuleSet(item)">
            <div class="mj-li-top padding-common" :class="[item.defaultTemplate === 1 ? 'custom' : '']">
              <span class="ellipsis" :title="item.templateName">
                {{ item.templateName }}
              </span>
              <div class="mj-out" :class="[isCheckedRule(item) ? 'borderSize' : '']">
                <div v-if="isCheckedRule(item)" class="mj-in" />
              </div>
            </div>
            <div class="mj-li-minddle padding-common">
              <div>
                <span>{{String(item.defaultTemplate) || formatStatus({ '1': '自定义', '0': '系统内置' }) }}</span>
              </div>
              <div class="mj-rule-des"><span /></div>
            </div>
            <div class="padding-common mj-li-bottom">
              <i class="iconfont icon-daima" />
              <span>{{ formatLg(item.language) }}</span>
            </div>
          </li>
        </ul>
      </el-scrollbar>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import {QuestionFilled} from "@element-plus/icons-vue";
import {languageList} from "@/majun/src/utils/common";
// import {
//   getAllPoisoningRule,
//   updatePoisonRule
// } from '@/api/ruleSet'
// import { getRepoDetal } from '@/api/antiPoisoning'

/* -------------------- setup -------------------- */
const route = useRoute()

/* -------------------- data -------------------- */

const language = ref(languageList)
const ruleList = ref([])
const currRuleSetName = ref('')
const allPoisoningRule = reactive({})
const currentLanguage = ref('JavaScript')
const defaultRule = ref('')

/* -------------------- computed -------------------- */
const ruleForm = computed(() => ({ ...route.params, ...route.query }))

/* -------------------- lifecycle -------------------- */
onMounted(async () => {
  // await getRuleSet()
  // await getEnableRule()
  currentLanguage.value = 'JavaScript'
})

/* -------------------- methods -------------------- */
function formatLg (language) {
  const map = {
    cpp: 'C/C++',
    javascript: 'JavaScript',
    go: 'Go',
    css: 'CSS',
    php: 'PHP',
    html: 'HTML',
    java: 'Java',
    csharp: 'C#',
    python: 'Python',
    typescript: 'TypeScript',
    RUBY: 'Ruby',
    '': '通用语言'
  }
  return map[language] || language
}

function formatStatus (val, map) {
  return map[val] || ''
}

function isCheckedRule (rule) {
  const find = language.value.find(i => i.language === currentLanguage.value)
  return find?.rule?.id === rule.id
}

function canEditor () {
  return language.value.find(i => i.language === currentLanguage.value)?.isEnable
}

function handleClick (value) {
  currentLanguage.value = value.language
}

async function handleInvoke (item) {
  if (item.isEnable) {
    try {
      await ElMessageBox.confirm(
          `当前任务是否要开启【${item.language}】语言检查?`,
          '提示',
          { confirmButtonText: '确定', cancelButtonText: '取消', type: 'info' }
      )
      await updatePoisonRuleFn()
    } catch {
      item.isEnable = false
    }
  } else {
    await updatePoisonRuleFn()
  }
}

async function handleChangeRuleSet (rule) {
  if (!canEditor()) return
  try {
    await ElMessageBox.confirm(
        `当前任务是否要切换成【${rule.templateName}】规则集检查?`,
        '提示',
        { confirmButtonText: '确定', cancelButtonText: '取消', type: 'info' }
    )
    language.value.forEach(item => {
      if (item.language === currentLanguage.value) item.rule = rule
    })
    await updatePoisonRuleFn()
  }  catch(e) {
    console.error(e)
  }
}

async function updatePoisonRuleFn () {
  const antiCheckRules = language.value
      .filter(item => item.isEnable)
      .map(item => ({
        ruleSetId: item.rule?.id,
        language: item.language
      }))
  await updatePoisonRule({
    id: route.params.repoId,
    antiCheckRules,
    remark: `修改${antiCheckRules.language}语言规则集`
  })
}

async function getRuleSet () {
  Object.keys(allPoisoningRule).forEach(k => delete allPoisoningRule[k])
  const { result } = await getAllPoisoningRule({ projectName: ruleForm.value.taskName })
  result.forEach(item => {
    if (allPoisoningRule[item.language]) {
      allPoisoningRule[item.language].unshift(item)
    } else {
      allPoisoningRule[item.language] = [item]
    }
  })
  const commonRule = result.find(i => i.language === '')
  if (commonRule) {
    defaultRule.value = commonRule
    language.value.forEach(lang => {
      if (allPoisoningRule[lang.language]) {
        allPoisoningRule[lang.language].unshift(commonRule)
      } else {
        allPoisoningRule[lang.language] = [commonRule]
      }
    })
  }
}

async function getEnableRule () {
  const {
    result: { antiCheckRules }
  } = await getRepoDetal({ id: route.params.repoId })

  language.value.forEach(item => {
    item.rule = defaultRule.value
    const found = antiCheckRules.find(e => e.language === item.language)
    if (found) {
      item.isEnable = true
      item.rule = allPoisoningRule[item.language]?.find(
          e => e.id === found.ruleSetId
      )
    } else {
      item.isEnable = false
    }
  })
}

watch(currentLanguage, () => {
  ruleList.value = allPoisoningRule[currentLanguage.value] || []
})

</script>
<style lang="less" scoped>

</style>
