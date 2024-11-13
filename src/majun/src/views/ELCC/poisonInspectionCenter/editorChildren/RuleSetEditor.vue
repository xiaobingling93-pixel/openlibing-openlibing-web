<template>
  <div class="ediotor-rules">
    <div class="left common">
      <el-scrollbar style="height: 100%">
        <div class="mj-title">
          <span>已包含语言</span>
        </div>
        <ul>
          <li
            @click.stop="handleClick(item)"
            v-for="item in languageList"
            :key="item.template_id"
            :class="[item.language === currentLanguage ? 'mg-click' : '']"
          >
            <div class="mj-ul-item">
              <span>{{ formatLg(item.language) }}</span>
              <el-switch
                active-color="#4971FF"
                inactive-color="#BFC4D3"
                v-model="item.isEnable"
                @click.stop.native
                @change="handleInvoke(item)"
              ></el-switch>
            </div>
            <div class="mj-rule-name">
              <span>{{ item.rule && item.rule.templateName }}</span>
            </div>
          </li>
        </ul>
      </el-scrollbar>
    </div>
    <div class="right common">
      <el-scrollbar style="height: 100%">
        <div class="mj-title">
          <div>
            <span>启用规则集</span>
            <el-tooltip class="item" effect="dark" placement="top-start">
              <span slot="content">
                新启用的规则集将在下次检查生效,当前启用规则集:{{
                  currRuleSetName
                }}
              </span>
              <i class="iconfont icon-xinxi"></i>
            </el-tooltip>
          </div>
        </div>
        <ul>
          <li
            v-for="item in ruleList"
            :key="item.templateId"
            :class="[
              ischeckdRule(item) ? 'higglight' : '',
              canEditor() ? '' : 'disenbled'
            ]"
            @click="handleChangeRuleSet(item)"
          >
            <div
              class="mj-li-top padding-common"
              :class="[item.defaultTemplate === 1 ? 'custom' : '']"
            >
              <span class="ellipsis" :title="item.templateName">{{ item.templateName }}</span>
              <div
                class="mj-out"
                :class="[ischeckdRule(item) ? 'borderSize' : '']"
              >
                <div class="mj-in" v-if="ischeckdRule(item)"></div>
              </div>
            </div>
            <div class="mj-li-minddle padding-common">
              <div>
                <span>
                  {{
                    String(item.defaultTemplate)
                      | formatStatus({ '1': '自定义', '0': '系统内置' })
                  }}
                </span>
              </div>
              <div class="mj-rule-des">
                <span></span>
              </div>
            </div>
            <div class="padding-common mj-li-bottom">
              <i class="iconfont icon-daima"></i>
              <span>{{ formatLg(item.language) }}</span>
            </div>
          </li>
        </ul>
      </el-scrollbar>
    </div>
  </div>
</template>

<script>
import myDialog from '@/majun/src/components/myDialog.vue'
import { lgComparisontable } from '@/majun/src/utils/common'
import {
  getAllPoisoningRule,
  codeCheckParams,
  setCodeCheckParams,
  updatePoisonRule
} from '@/majun/src/api/ruleSet'
import { getRepoDetal } from '@/majun/src/api/antiPoisoning'
import { language } from '../../../management/createRules/children/ruleConfig'
export default {
  data () {
    return {
      labelPosition: 'left',
      isOpen: false,
      languageList: [
        { language: 'JavaScript', isEnable: false, rule: '' },
        { language: 'Go', isEnable: false, rule: '' },
        { language: 'cpp', isEnable: false, rule: '' },
        { language: 'CSS', isEnable: false, rule: '' },
        { language: 'PHP', isEnable: false, rule: '' },
        { language: 'HTML', isEnable: false, rule: '' },
        { language: 'Java', isEnable: false, rule: '' },
        { language: 'csharp', isEnable: false, rule: '' },
        { language: 'Python', isEnable: false, rule: '' },
        { language: 'TypeScript', isEnable: false, rule: '' },
        { language: 'RUBY', isEnable: false, rule: '' },
        { language: 'Rust', isEnable: false, rule: '' }
      ],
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
        checkTool: [
          { required: true, message: '请选择检查工具', trigger: 'change' }
        ]
      },
      allPoisoningRule: {},
      currentLanguage: '',
      defaultRule: ''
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
    },
    currentLanguage: {
      immediate: true,
      handler () {
        this.ruleList = this.allPoisoningRule[this.currentLanguage]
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
    await this.getEnableRule()
    this.currentLanguage = 'JavaScript'
  },
  methods: {
    // 是否当前选中规则
    ischeckdRule (rule) {
      let findData = this.languageList.find(
        item => item.language === this.currentLanguage
      )
      if (findData.rule) {
        return findData.rule.id === rule.id
      }
    },
    // 是否可编辑
    canEditor () {
      return this.languageList.find(
        item => item.language === this.currentLanguage
      ).isEnable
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

    handleChange (value, key) {
      let item = this.formItemMap.find(k => k.default_value === value)
      let target = this.checkParams.find(
        k => k.name === this.paramsForm.checkTool
      )
      let list = target.checker_configs.filter(k => k.name.includes(value))
      if (!key.includes('Version')) {
        // 版本为切换不重置 formItemMap
        this.paramsForm.isUse = false
        this.formItemMap = JSON.parse(JSON.stringify([item, ...list]))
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
    handleClick (value) {
      this.currentLanguage = value.language
    },
    handleInvoke (item) {
      if (item.isEnable) {
        this.$confirm(
          `当前任务是否要开启【${item.language}】语言检查?`,
          '提示',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'info'
          }
        )
          .then(() => {
            this.updatePoisonRule()
          })
          .catch(() => {
            item.isEnable = false
          })
      } else {
        this.updatePoisonRule()
      }
    },
    handleChangeRuleSet (rule) {
      if (!this.canEditor(rule)) {
        return
      }
      this.$confirm(
        `当前任务是否要切换成【${rule.templateName}】规则集检查?`,
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'info'
        }
      ).then(() => {
        this.languageList.forEach(item => {
          if (item.language === this.currentLanguage) {
            item.rule = rule
          }
        })
        this.updatePoisonRule()
      })
    },
    async updatePoisonRule () {
      const antiCheckRules = this.languageList
        .filter(item => item.isEnable)
        .map(item => {
          return {
            ruleSetId: item.rule && item.rule.id,
            language: item.language
          }
        })
      await updatePoisonRule({
        id: this.$route.params.repoId,
        antiCheckRules,
        remark: `修改${antiCheckRules.language}语言规则集`
      })
    },
    formatLg (language) {
      switch (language) {
        case 'cpp':
          return 'C/C++'
        case 'javascript':
          return 'JavaScript'
        case 'go':
          return 'Go'
        case 'css':
          return 'CSS'
        case 'php':
          return 'PHP'
        case 'html':
          return 'HTML'
        case 'java':
          return 'Java'
        case 'csharp':
          return 'C#'
        case 'python':
          return 'Python'
        case 'typescript':
          return 'TypeScript'
        case 'RUBY':
          return 'Ruby'
        case '':
          return '通用语言'
        default:
          return language
      }
    },
    async getRuleSet () {
      this.allPoisoningRule = {}
      this.ruleList = []
      let { result } = await getAllPoisoningRule({
        projectName: this.ruleForm.taskName
      })
      // 获取所有规则集
      result.forEach(item => {
        if (this.allPoisoningRule[item.language]) {
          this.allPoisoningRule[item.language].unshift(item)
        } else {
          this.allPoisoningRule[item.language] = [item]
        }
      })
      const commonRule = result.find(item => item.language === '')
      if (commonRule) {
        this.defaultRule = commonRule
        for (let languageitem of this.languageList) {
          if (this.allPoisoningRule[languageitem.language]) {
            this.allPoisoningRule[languageitem.language].unshift(commonRule)
          } else {
            this.allPoisoningRule[languageitem.language] = [commonRule]
          }
        }
      }
    },
    // 获取启动的规则
    async getEnableRule () {
      const {
        result: { antiCheckRules }
      } = await getRepoDetal({ id: this.$route.params.repoId })
      this.languageList.forEach(item => {
        item.rule = this.defaultRule
        if (
          antiCheckRules.some(element => element.language === item.language)
        ) {
          item.isEnable = true
          item.rule = this.allPoisoningRule[item.language].find(element => {
            return (
              antiCheckRules.find(
                enableData => enableData.language === item.language
              ).ruleSetId === element.id
            )
          })
        } else {
          item.isEnable = false
        }
      })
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
    }
    // 禁用/启用
  }
}
</script>
<style lang="less" scoped>

</style>
