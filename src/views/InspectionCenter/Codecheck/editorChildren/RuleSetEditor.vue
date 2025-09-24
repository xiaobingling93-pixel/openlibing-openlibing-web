<template>
  <div class="ediotor-rules">
    <div class="left common">
      <el-dialog v-if="isShowDialog" v-model="isShowDialog" width="640px"
                title="检查参数" @close="handleClose">
        <el-form ref="paramsFormRef" :model="paramsForm" 
                 :rules="rules" label-width="130px" label-position="right">
          <el-form-item label="检查工具" prop="checkTool">
            <el-select v-model="paramsForm.checkTool" style="width: 100%" @change="changeCheckTool">
              <el-option v-for="item in checkParams" :key="item.name"
                         :label="item.name" :value="item.name"/>
            </el-select>
          </el-form-item>

          <el-form-item v-for="item in formItemMap" :key="item.cfg_key">
            <template #label>
              <span>{{ item.name }}</span>
              <el-tooltip class="item" effect="dark" :content="item.description" placement="top">
                <el-icon style="margin-left: 4px"><Warning /></el-icon>
              </el-tooltip>
            </template>
            <el-select v-if="item.type === 2" v-model="item.default_value" style="width: 100%"
                       @change="handleChange($event, item.cfg_key)">
              <el-option v-for="i in item.option_value.split(',')" :key="i" :label="i" :value="i"/>
            </el-select>
            <el-input v-else v-model="item.default_value" />
          </el-form-item>

          <el-form-item label="启用">
            <el-switch v-model="paramsForm.isUse" />
          </el-form-item>
        </el-form>
        <template #footer>
          <div class="dialog-footer" style="text-align: center">
            <el-button type="primary" @click="handleConfirmForm">确认</el-button>
            <el-button @click="handleClose">取消</el-button>
          </div>
        </template>
      </el-dialog>
      <div>
        <div class="mj-title">
          <span>已包含语言</span>
        </div>
        <ul>
          <li v-for="item in languageList" :key="item.template_id" :class="{ 'mg-click': item.hightligt }" @click.stop="handleClick(item)"
          >
            <div class="mj-ul-item">
              <span>{{ getLg(item.language) }}</span>
              <el-switch v-model="item.type" active-value="selected" 
                         inactive-value="optional" active-color="#4971FF" 
                         inactive-color="#BFC4D3" @click.stop @change="handleInvoke($event, item)"/>
            </div>
            <div class="mj-rule-name">
              <span>{{ item.template_name }}</span>
            </div>
          </li>
        </ul>
      </div>
    </div>

    <div class="right common">
      <div>
        <div class="mj-title">
          <div class="ow-flex-center">
            <span>启用规则集</span>
            <el-tooltip class="item" effect="dark" placement="top-start">
              <template #content>
                新启用的规则集将在下次检查生效，当前启用规则集：{{ currRuleSetName }}
              </template>
              <el-icon style="margin-left: 10px"><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
        </div>

        <ul>
          <li v-for="item in ruleList" :key="item.templateId"
              :class="[item.currentUse ? 'higglight' : '',item.isEnabled ? '' : 'disenbled']">
            <div class="mj-li-top padding-common" :class="[item.isDefaultTemplate === '0' ? 'custom' : '']">
              <span class="mj-name" :title="item.templateName" @click="goRulePage(item)">
                {{ item.templateName }}
              </span>
              <div class="mj-out" :class="[item.currentUse ? 'borderSize' : '']" @click="handleChangeRuleSet(item)">
                <div v-if="item.currentUse" class="mj-in" />
              </div>
            </div>
            <div class="mj-li-minddle padding-common">
              <div>
                <span>{{formatStatus(item.isDefaultTemplate, {'0': '自定义', '1': '系统内置'}) }}</span>
              </div>
            </div>
            <div class="padding-common mj-li-bottom">
              <i class="iconfont icon-daima" />
              <span>{{ getLg(item.language) }}</span>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
/* -------------------- imports -------------------- */
import { ref, reactive, computed, onMounted, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Warning, QuestionFilled } from '@element-plus/icons-vue'
import myDialog from '@/components/myDialog.vue'
// import { formatLanguage } from '@/utils/common'
// import {
//   updatedRules,
//   getRuleSetList,
//   queryRules,
//   codeCheckParams,
//   setCodeCheckParams
// } from '@/api/ruleSet'

/* -------------------- setup -------------------- */
const route = useRoute()
const router = useRouter()

/* -------------------- static -------------------- */
const paramsFormRef = ref()

/* -------------------- reactive / ref -------------------- */
const languageList = ref([])
const ruleList = ref([])
const currRuleSetName = ref('')
const isShowDialog = ref(false)
const checkParams = ref(null)
const formItemMap = ref([])
const targetRule = ref(null)

const paramsForm = reactive({
  isUse: false,
  checkTool: '',
  checkId: ''
})

const rules = {
  checkTool: [{ required: true, message: '请选择检查工具', trigger: 'change' }]
}

const ruleSet = reactive(new Map())

/* -------------------- computed -------------------- */
const ruleForm = computed(() => ({ ...route.params, ...route.query }))

/* -------------------- lifecycle -------------------- */
onMounted(async () => {
  await getRuleSet()
})

/* -------------------- methods -------------------- */
function formatStatus (val, map) {
  return map[val] || ''
}

function getLg (lg) {
  return formatLanguage(lg)
}

function handleClick (value) {
  languageList.value.forEach(item => (item.hightligt = false))
  value.hightligt = true
  currRuleSetName.value = value.template_name
  ruleList.value = ruleSet.get(formatLanguage(value.language)) || []
  handleIsClick()
}

async function handleIsClick (flag = false) {
  try {
    let list = languageList.value
    if (flag) {
      const res = await queryRules(ruleForm.value.codecheckTaskId)
      list = handleToSort(res.result)
      languageList.value = list
    }
    let changeStatus = null
    if (ruleList.value.length) {
      const result = list.find(
          item =>
              formatLanguage(item.language) ===
              formatLanguage(ruleList.value[0].language)
      )
      changeStatus = result?.type === 'selected'
    }
    ruleList.value.forEach(ix => {
      ix.isEnabled = changeStatus
    })
  } catch (e) {
    console.error(e)
  }
}

async function handleInvoke (e, itemValue) {
  const newRuleSets = languageList.value.map(item => ({
    ruleSetId: item.template_id,
    language: item.language,
    ifUse: item.language === itemValue.language ? (e === 'selected' ? '1' : '0') : (item.type === 'optional' ? '0' : '1')
  }))

  if (e === 'selected') {
    try {
      await ElMessageBox.confirm(
          `当前任务是否要开启【${itemValue.language}】语言检查?`,
          '提示',
          { confirmButtonText: '确定', cancelButtonText: '取消', type: 'info' }
      )
      await banRuleItem(newRuleSets)
      handleAddLog('设置任务检查语言', '开启')
    } catch {
      itemValue.type = 'optional'
    }
  } else {
    await banRuleItem(newRuleSets, true)
    handleAddLog('设置任务检查语言', '关闭', itemValue.language)
  }
}

function handleAddLog (operation, remark, lg = '') {
  // 假设存在全局方法 addLogGlobal
  // addLogGlobal({ ... })
}

async function handleChangeRuleSet (itemValue) {
  const newRuleSets = languageList.value.map(item => ({
    ruleSetId:
        formatLanguage(item.language) === formatLanguage(itemValue.language)
            ? itemValue.templateId
            : item.template_id,
    language: item.language,
    ifUse: item.type === 'optional' ? '0' : '1'
  }))

  const isConfirm = languageList.value.find(
      item => formatLanguage(item.language) === formatLanguage(itemValue.language)
  )?.type === 'selected'

  if (!isConfirm) return

  try {
    await ElMessageBox.confirm(
        `当前任务是否要切换成【${itemValue.templateName}】规则集检查?`,
        '提示',
        { confirmButtonText: '确定', cancelButtonText: '取消', type: 'info' }
    )
    await banRuleItem(newRuleSets)
    ruleList.value.forEach(item => (item.currentUse = false))
    itemValue.currentUse = true
    handleAddLog('设置任务规则集', '换成')
  } catch(e) {
    console.error(e)
  }
}

async function banRuleItem (ruleSets, hide = false) {
  const { codecheckTaskId, project, repo, branch } = ruleForm.value
  const data = {
    taskId: codecheckTaskId,
    projectName: project,
    repoName: repo,
    branchName: branch,
    ruleSets,
    status: '1'
  }
  const res = await updatedRules(data, hide)
  if (res.code === 200) {
    ElMessage.success(res.message)
    await handleIsClick(true)
  } else {
    ElMessage.error(res.message)
  }
}

async function getRuleSet (hide = false) {
  try {
    Object.clear ? Object.clear(ruleSet) : ruleSet.clear()
    const { result } = await getRuleSetList(
        { projectName: ruleForm.value.project },
        hide
    )
    result?.forEach(item => {
      const lg = formatLanguage(item.language)
      ruleSet.set(lg, [...(ruleSet.get(lg) || []), item])
    })

    const res = await queryRules(ruleForm.value.codecheckTaskId)
    if (res.result) {
      res.result.forEach(item => {
        const lg = formatLanguage(item.language)
        const list = ruleSet.get(lg) || []
        list.forEach(ix => {
          ix.isEnabled = item.type === 'selected'
          ix.currentUse = ix.templateId === item.template_id
        })
        ruleSet.set(lg, list)

        if (!ruleList.value.length) {
          item.hightligt = item.type === 'selected'
          currRuleSetName.value = item.template_name
          ruleList.value = item.type === 'selected' ? list : []
        }
      })
      languageList.value = handleToSort(res.result)
    }
  } catch (e) {
    console.error(e)
  }
}

function handleToSort (arr) {
  try {
    return arr.sort((a, b) => {
      const A = a.type.toUpperCase()
      const B = b.type.toUpperCase()
      return A < B ? 1 : A > B ? -1 : 0
    })
  } catch {
    return []
  }
}

async function editorCheckParams () {
  checkParams.value = null
  targetRule.value = ruleList.value.find(i => i.currentUse)
  if (!targetRule.value) return

  isShowDialog.value = true
  const { codecheckTaskId: taskId, project } = ruleForm.value
  const { templateId: ruleId, language } = targetRule.value

  try {
    const { code, result } = await codeCheckParams({ taskId, language, ruleId }, project)
    if (code === 200 && result) {
      checkParams.value = result
      if (result.length === 1) {
        changeCheckTool(result[0].name)
        paramsForm.checkTool = result[0].name
      }
    }
  } catch (e) {
    console.error(e)
  }
}

function handleClose () {
  paramsFormRef.value?.resetFields()
  Object.assign(paramsForm, {
    isUse: false,
    checkTool: '',
    checkId: ''
  })
  checkParams.value = null
  formItemMap.value = []
  isShowDialog.value = false
}

function handleConfirmForm () {
  paramsFormRef.value?.validate(async valid => {
    if (!valid) return

    const { templateId: ruleSetId, language } = targetRule.value
    const status = paramsForm.isUse ? 'on' : 'off'

    const data = {
      checkId: paramsForm.checkId,
      status,
      ruleSetId: 'e8b11e48dd454016b510b4642e60e6e3', // 示例
      language,
      checkSettings: formItemMap.value.map(item => ({
        cfg_key: item.cfg_key,
        cfg_value: item.default_value,
        status
      }))
    }

    const taskId = '4f046e22f2f14d7886ce03aff6382e13' // 示例
    const res = await setCodeCheckParams(data, 'openMajun', taskId)
    if (res.code === 200) {
      ElMessage.success(res.message)
      handleClose()
    } else {
      ElMessage.error(res.message)
    }
  })
}

function changeCheckTool (value) {
  paramsForm.isUse = false
  formItemMap.value = []
  const target = checkParams.value.find(k => k.name === value)
  if (!target) return

  paramsForm.checkId = target.check_id
  paramsForm.isUse = target.checker_configs[0]?.status === 'on'

  let list = JSON.parse(JSON.stringify(target.checker_configs))
  const hasCompileTools = list.find(k => k.name.includes('编译工具'))
  if (hasCompileTools) {
    formItemMap.value.push(hasCompileTools)
    if (hasCompileTools.default_value) {
      const filterResult = list.filter(k => k.name.includes(hasCompileTools.default_value))
      formItemMap.value.push(...filterResult)
    }
  } else {
    formItemMap.value = list
  }
}

function handleChange (value, key) {
  const item = formItemMap.value.find(k => k.default_value === value)
  const target = checkParams.value.find(k => k.name === paramsForm.checkTool)
  const list = target.checker_configs.filter(k => k.name.includes(value))
  if (!key.includes('Version')) {
    paramsForm.isUse = false
    formItemMap.value = JSON.parse(JSON.stringify([item, ...list]))
  }
}

function goRulePage (item) {
  router.push({
    path: '/protectiveNet/ruleset/customConfig/config',
    query: {
      templateId: item.templateId,
      projectName: item.account,
      type: 'inspection'
    }
  })
}
</script>

<style lang="less" scoped>
.ediotor-rules {
  height: 100%;
  overflow-y: auto;
  .common {
    height: 100%;
    overflow-y: auto;
  }
}
</style>