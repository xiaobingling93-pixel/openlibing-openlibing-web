<template>
  <div class="ediotor-rules">
    <div class="left common">
          <myDialog
      :showDialog="isShowDialog"
      :width="'640px'"
      :title="'检查参数'"
      @cancelClick="handleClose"
      @confirmClick="handleConfirmForm"
      @close="handleClose"
    >
      <el-form :model="paramsForm" ref="paramsForm" :rules="rules" label-width="130px" label-position="left" >
        <el-form-item label="检查工具" prop="checkTool">
          <el-select v-model="paramsForm.checkTool" style="width:100%" @change="changeCheckTool">
            <el-option v-for="item in checkParams" :key="item.name" :label="item.name" :value="item.name"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item v-for="item in formItemMap" :key="item.cfg_key" >
          <template slot="label">
            <span>{{item.name}}</span>
            <el-tooltip class="item" effect="dark" :content="item.description" placement="top">
             <i class="el-icon-warning-outline"></i>
           </el-tooltip>
          </template>
          <el-select
            v-model="item.default_value"
            style="width:100%"
            v-if="item.type===2"
            @change="handleChange($event,item.cfg_key)"
          >
            <el-option v-for="i in item.option_value.split(',')" :key="i" :label="i" :value="i"></el-option>
          </el-select>
          <el-input v-model="item.default_value" v-else></el-input>
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="paramsForm.isUse"></el-switch>
        </el-form-item>
      </el-form>
    </myDialog>
      <div>
        <div class="mj-title">
          <span>已包含语言</span>
        </div>
        <ul>
          <li
            @click.stop="handleClick(item)"
            v-for="item in languageList"
            :key="item.template_id"
            :class="[item.hightligt ? 'mg-click' : '']"
          >
            <div class="mj-ul-item">
              <span>{{ getLg(item.language) }}</span>
              <el-switch
                active-color="#4971FF"
                inactive-color="#BFC4D3"
                active-value="selected"
                inactive-value="optional"
                v-model="item.type"
                @click.stop.native
                @change="handleInvoke($event, item)"
              ></el-switch>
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
          <div>
            <span>启用规则集</span>
            <el-tooltip class="item" effect="dark" placement="top-start">
              <span slot="content">
                新启用的规则集将在下次检查生效,当前启用规则集:{{
                currRuleSetName
                }}
              </span>
              <!-- <i class="iconfont icon-xinxi"></i> -->
              <i class="el-icon-question"></i>
            </el-tooltip>
          </div>
          <div>
            <!-- <el-button type="primary" @click="editorCheckParams">检查参数</el-button> -->
          </div>
        </div>
        <ul>
          <li
            v-for="item in ruleList"
            :key="item.templateId"
            :class="[
              item.currentUse ? 'higglight' : '',
              item.isEnabled ? '' : 'disenbled',
            ]"
            @click="handleChangeRuleSet(item)"
          >
            <div class="mj-li-top padding-common" :class="[item.isDefaultTemplate === '0' ? 'custom' : '']">
              <span :title="item.templateName">{{ item.templateName }}</span>
              <div class="mj-out" :class="[item.currentUse ? 'borderSize' : '']">
                <div class="mj-in" v-if="item.currentUse"></div>
              </div>
            </div>
            <div class="mj-li-minddle padding-common">
              <div>
                <span>
                  {{
                  item.isDefaultTemplate
                  | formatStatus({ '0': '自定义', '1': '系统内置' })
                  }}
                </span>
              </div>
            </div>
            <div class="padding-common mj-li-bottom">
              <i class="iconfont icon-daima"></i>
              <span>{{ getLg(item.language) }}</span>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
import myDialog from '@/majun/src/components/myDialog.vue'
import { nanoid } from 'nanoid'
import { formatLanguage } from '@/majun/src/utils/common'
import { updatedRules, getRuleSetList, queryRules, codeCheckParams, setCodeCheckParams } from '@/majun/src/api/ruleSet'

export default {
  data () {
    return {
      rulesColection: [
        {
          id: nanoid(),
          language: '',
          ruleSetId: '',
          isDelete: true,
          isBan: false
        }
      ],
      labelPosition: 'left',
      ruleSet: new Map(),
      isOpen: false,
      languageList: [],
      ruleList: [],
      currRuleSetName: '',
      isEnabled: false,
      isShowDialog: false,
      checkParams: null,
      paramsForm: {
        isUse: false,
        checkTool: '',
        checkId: ''
      },
      formItemMap: [],
      targetRule: null,
      rules: {
        checkTool: [ { required: true, message: '请选择检查工具', trigger: 'change' } ]
      }
    }
  },
  watch: {
    '$i18n.locale': {
      immediate: true,
      deep: true,
      handler (value) {
        if (value === 'en_US') {
          this.labelPosition = 'top'
        } else {
          this.labelPosition = 'left'
        }
      }
    }
  },
  components: { myDialog },

  computed: {
    ruleForm () {
      return { ...this.$route.params, ...this.$route.query }
    }
  },

  async mounted () {
    await this.getRuleSet()
  },
  methods: {
    async editorCheckParams () {
      this.checkParams = null
      this.targetRule = this.ruleList.find(i => i.currentUse)
      let { codecheckTaskId: taskId, project: projectName } = this.ruleForm
      this.isShowDialog = true
      if (this.targetRule) {
        try {
          let { templateId: ruleId, language } = this.targetRule
          let { code, result } = await codeCheckParams({ taskId, language, ruleId }, projectName)
          if (code === 200 && result) {
            this.checkParams = result
            if (result.length === 1) {
              this.changeCheckTool(result[0].name)
              this.paramsForm.checkTool = result[0].name
            }
          }
        } catch (error) {
          throw new Error(error)
        }
      }
    },
    handleClose () {
      this.$refs.paramsForm.resetFields()
      this.paramsForm = {
        isUse: false,
        checkTool: '',
        checkId: ''
      }
      this.checkParams = null
      this.formItemMap = []
      this.isShowDialog = false
    },
    handleConfirmForm () {
      let { templateId: ruleId, language } = this.targetRule
      let status = this.paramsForm.isUse ? 'on' : 'off'
      this.$refs['paramsForm'].validate((valid) => {
        if (valid) {
          let data = {
            checkId: this.paramsForm.checkId,
            status,
            rulesetId: 'e8b11e48dd454016b510b4642e60e6e3',
            language,
            checkSettings: []
          }
          this.formItemMap.forEach(item => {
            data.checkSettings.push(
              {
                'cfg_key': item.cfg_key,
                'cfg_value': item.default_value,
                status
              }
            )
          })
          let taskId = '4f046e22f2f14d7886ce03aff6382e13'
          setCodeCheckParams(data, 'openMajun', taskId).then(res => {
            if (res.code === 200) {
              this.$message({type: 'success', message: res.message})
              this.handleClose()
            } else {
              this.$message({type: 'error', message: res.message})
            }
          })
        } else {
          return false
        }
      })
    },
    changeCheckTool (value) {
      this.paramsForm.isUse = false
      this.formItemMap = []
      let target = this.checkParams.find(k => k.name === value)
      this.paramsForm.checkId = target.check_id
      this.paramsForm.isUse = target.checker_configs[0].status === 'on'
      let list = JSON.parse(JSON.stringify(target.checker_configs))
      let hasCompileTools = list.find(k => k.name.includes('编译工具'))
      if (hasCompileTools) {
        this.formItemMap.push(hasCompileTools)
        if (hasCompileTools.default_value) {
          let filterResult = list.filter(k => k.name.includes(hasCompileTools.default_value))
          this.formItemMap.push(...filterResult)
        }
      } else {
        this.formItemMap = list
      }
    },
    handleChange (value, key) {
      let item = this.formItemMap.find(k => k.default_value === value)
      let target = this.checkParams.find(k => k.name === this.paramsForm.checkTool)
      let list = target.checker_configs.filter(k => k.name.includes(value))
      if (!key.includes('Version')) { // 版本为切换不重置 formItemMap
        this.paramsForm.isUse = false
        this.formItemMap = JSON.parse(JSON.stringify([item, ...list]))
      }
    },
    handleClick (value) {
      this.languageList.forEach((item) => (item.hightligt = false))
      value.hightligt = true
      this.currRuleSetName = value.template_name
      this.ruleList = this.ruleSet.get(formatLanguage(value.language)) || []
      this.hanleIsClick()
    },
    async hanleIsClick (flag = false) {
      try {
        let list = this.languageList
        let changeStatus
        if (flag) {
          let res = await queryRules(this.ruleForm.codecheckTaskId)
          list = res && this.handleToSort(res.result)
          this.languageList = list
        }
        let result = null
        if (this.ruleList && this.ruleList.length) {
          result = list.find(item => formatLanguage(item.language) === formatLanguage(this.ruleList[0].language))
        }
        result && (changeStatus = result.type === 'selected')
        this.ruleList.forEach((ix) => {
          ix.isEnabled = changeStatus
        })
      } catch (error) {
        throw new Error(error.message)
      }
    },
    handleInvoke (e, itemValue) {
      let newRuleList = this.languageList.map((item) => {
        if (item.language === itemValue.language) {
          return {
            ruleSetId: item.template_id,
            language: item.language,
            ifUse: e === 'optional' ? '0' : '1'
          }
        } else {
          return {
            ruleSetId: item.template_id,
            language: item.language,
            ifUse: item.type === 'optional' ? '0' : '1'
          }
        }
      })
      if (e === 'selected') {
        this.$confirm(
          `当前任务是否要开启【${itemValue.language}】语言检查?`,
          '提示',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'info'
          }
        )
          .then(() => {
            this.banRuleItem(newRuleList)
            this.handleAddLog('设置任务检查语言', '开启')
          })
          .catch(() => {
            itemValue.type = e === 'selected' ? 'optional' : 'selected'
          })
      } else {
        this.banRuleItem(newRuleList, true)
        this.handleAddLog('设置任务检查语言', '关闭', itemValue.language)
      }
    },
    handleAddLog (operation, remark, lg = '') {
      this.addLogGlobal({
        tableName: 'inspectionTask_log',
        operationModule: '检测中心',
        projectName: this.ruleForm.project,
        repoName: this.ruleForm.repo,
        branchName: this.ruleForm.branch,
        operation,
        remark: `任务${this.ruleForm.taskName}${remark}${lg}语言检查`
      })
    },
    handleChangeRuleSet (itemValue) {
      let isConfirm = false
      let newRuleList = this.languageList.map((item) => {
        if (formatLanguage(item.language) === formatLanguage(itemValue.language)) {
          isConfirm = item.type === 'selected'
          return {
            ruleSetId: itemValue.templateId,
            language: item.language,
            ifUse: item.type === 'optional' ? '0' : '1'
          }
        } else {
          return {
            ruleSetId: item.template_id,
            language: item.language,
            ifUse: item.type === 'optional' ? '0' : '1'
          }
        }
      })
      if (isConfirm) {
        this.$confirm(
          `当前任务是否要切换成【${itemValue.templateName}】规则集检查?`,
          '提示',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'info'
          }
        )
          .then(() => {
            this.banRuleItem(newRuleList)
            this.ruleList.forEach((item) => (item.currentUse = false))
            itemValue.currentUse = true
            this.handleAddLog('设置任务规则集', '换成')
          })
          .catch(() => { })
      }
    },
    getLg (lg) {
      return formatLanguage(lg)
    },
    async getRuleSet (hide = false) {
      try {
        this.ruleSet = new Map()
        this.ruleList = []
        let { result } = await getRuleSetList(
          {
            projectName: this.ruleForm.project
          },
          hide
        ) // 获取所有规则集
        result &&
          result.forEach((item) => {
            const tmpLg = formatLanguage(item.language)
            if (this.ruleSet.has(tmpLg)) {
              let ruleSetList = this.ruleSet.get(tmpLg)
              ruleSetList = [...ruleSetList, item]
              this.ruleSet.set(tmpLg, ruleSetList)
            } else {
              this.ruleSet.set(tmpLg, [item])
            }
          })
        let res = await queryRules(this.ruleForm.codecheckTaskId) // 获取任务启用的规则集
        res.result &&
          res.result.forEach((item) => {
            const tmpLg = formatLanguage(item.language)
            let ruleSetList = this.ruleSet.get(tmpLg) || []
            ruleSetList.forEach((ix) => {
              ix.isEnabled = item.type === 'selected'
              ix.currentUse = ix.templateId === item.template_id
              return ix
            })
            this.ruleSet.set(tmpLg, ruleSetList)
            if (!this.ruleList || !this.ruleList.length) {
              item.hightligt = item.type === 'selected'

              this.currRuleSetName = item.template_name
              this.ruleList =
                item.type === 'selected'
                  ? this.ruleSet.get(tmpLg)
                  : []
            }
          })
        this.languageList = res.result && this.handleToSort(res.result)
      } catch (error) {
        throw new Error(error.message)
      }
    },
    handleToSort (arr) {
      try {
        let reuslt = arr.sort((a, b) => {
          let A = a.type.toUpperCase()
          let B = b.type.toUpperCase()
          if (A < B) {
            return 1
          }
          if (A > B) {
            return -1
          }
          return 0
        })
        return reuslt
      } catch (error) {
        return []
      }
    },
    // 禁用/启用
    banRuleItem (ruleSets, hide = false) {
      const { codecheckTaskId, project, repo, branch } = this.ruleForm
      let data = {
        taskId: codecheckTaskId,
        projectName: project,
        repoName: repo,
        branchName: branch,
        ruleSets: ruleSets,
        status: '1'
      }
      updatedRules(data, hide)
        .then((res) => {
          if (res.code === 200) {
            this.$message({ type: 'success', message: res.message })
            this.hanleIsClick(true)
          } else {
            this.$message({ type: 'error', message: res.message })
          }
        })
    }
  }
}
</script>
<style lang='less' scoped>
.ediotor-rules{
  height: 100%;
  overflow-y: auto;
  .common{
    height: 100%;
    overflow-y: auto;
  }
}
</style>
