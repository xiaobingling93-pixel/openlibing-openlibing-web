<template>
  <div class="cl-repos-form">
    <div class="cl-base">
      <el-form
        :model="reposForm"
        ref="reposForm"
        label-width="115px"
        label-position="left"
        :rules="rules"
        :disabled="disabled"
      >
        <div class="left">
          <el-form-item :label="$t('staticCheck.applicant')" prop="applyUserName">
            <el-input disabled v-model="reposForm.applyUserName"></el-input>
          </el-form-item>
          <el-form-item :label="$t('communityPanel.domain')" prop="branchRepo.domain">
            <el-select
              :placeholder="$t('controlCenter.selectField')"
              v-model="reposForm.branchRepo.domain"
              :disabled="isCmtMng || isEditor"
              @change="handleSelectPro"
            >
              <el-option
                v-for="item in domainList"
                :key="item.domain"
                :label="item.domain"
                :value="item.domain"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('common.project')" prop="branchRepo.projectName">
            <el-select
              :placeholder="$t('home.hint.plzSelectPro')"
              :disabled="isCmtMng || isEditor"
              v-model="reposForm.branchRepo.projectName"
              @change="getRuleSet"
            >
              <el-option
                v-for="item in projectList"
                :key="item"
                :label="renameProjectName(item)"
                :value="item"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('warehouse.WarehouseName')" prop="branchRepo.repoName">
            <el-input
              v-model="reposForm.branchRepo.repoName"
              :disabled="isEditor"
              :placeholder="$t('warehouse.enterWarehouseName')"
            ></el-input>
          </el-form-item>
          <el-form-item :label="$t('warehouse.WarehouseBranch')" prop="branchRepo.repoBranchName">
            <el-input
              :disabled="isEditor"
              :placeholder="$t('warehouse.enterWarehouseBranch')"
              v-model="reposForm.branchRepo.repoBranchName"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item prop="branchRepo.repoUrl">
            <span slot="label">
              {{ $t('warehouse.warehouseAddress') }}
              <el-tooltip
                popper-class="repoUrlTooltip"
                effect="dark"
                placement="top"
              >
                <div slot="content" style="line-height: 24px;">
                  <div>{{ $t('warehouse.GiteeExample') }}：{{ `${GITEE_BASE_URL}/xxx.git` }}</div>
                  <div>{{ $t('warehouse.GitLabExample') }}：{{ `${GITLAB_BASE_URL}/xxx.git` }}</div>
                  <div>{{ $t('warehouse.GitCodeExample') }}：{{ `${GITCODE_BASE_URL}/xxx.git` }}</div>
                </div>
                <img src="@/majun/src/assets/images/release/question.png" alt="" class="imgIcon">
              </el-tooltip>
            </span>
            <el-input
              :disabled="isEditor"
              :placeholder="$t('warehouse.Example')+ '：' + REPO_URL_EXAMPLE"
              v-model="reposForm.branchRepo.repoUrl"
            ></el-input>
          </el-form-item>
          <el-form-item :label="$t('warehouse.Year')" prop="branchRepo.year">
            <span slot="label">
              {{ $t('warehouse.Year') }}
              <!-- <el-tooltip placement="top">
                <div slot="content">
                  第一行信息
                </div>
                <i class="el-icon-question"></i>
              </el-tooltip> -->
            </span>
            <el-date-picker
              v-model="reposForm.branchRepo.year"
              type="year"
              value-format="yyyy"
              :placeholder="$t('cve.dateTip')"
            >
            </el-date-picker>
          </el-form-item>
          <el-form-item
            :label="$t('warehouse.visibility')"
            prop="branchRepo.repoType"
            :error="isPrivateRepo"
          >
            <el-radio-group v-model="reposForm.branchRepo.repoType">
              <el-radio
                v-for="item in typeList"
                :label="item.value"
                :key="item.value"
                >{{ item.label }}</el-radio
              >
            </el-radio-group>
            <div class="tip">
              {{ tip }}
            </div>
          </el-form-item>
          <el-form-item
            :label="$t('warehouse.IsDailyInspection')"
            prop="branchRepo.enableDailyCheck"
            label-width="140px"
            class="alignRight"
          >
            <el-switch
              v-model="reposForm.branchRepo.enableDailyCheck"
            ></el-switch>
          </el-form-item>
          <!-- <el-form-item label="备注" prop="applyContent">
          <el-input
            type="textarea"
            placeholder="请输入备注"
            v-model="reposForm.applyContent"
          ></el-input>
        </el-form-item> -->
          <el-form-item
            :label="$t('warehouse.IsAntiPoisonEnabled')"
            prop="branchRepo.aniPoisoningCheck"
            label-width="146px"
            class="alignRight"
          >
            <el-switch
              v-model="reposForm.branchRepo.aniPoisoningCheck"
              @change="poisoningCheckChange"
            ></el-switch>
          </el-form-item>
          <el-form-item
            :label="$t('warehouse.IsTargetWarehouse')"
            prop="branchRepo.target"
            label-width="140px"
            class="alignRight"
          >
            <span slot="label">
              {{ $t('warehouse.IsTargetWarehouse') }}
              <el-tooltip placement="top">
                <div slot="content">
                 {{ $t('warehouse.warehouseTip') }}
                </div>
                <i class="el-icon-question"></i>
              </el-tooltip>
            </span>
            <el-switch v-model="reposForm.branchRepo.target"></el-switch>
          </el-form-item>
          <el-form-item
            :label="$t('warehouse.IsSyncRepoUser')"
            prop="branchRepo.isSyncUser"
            label-width="140px"
            class="alignRight"
          >
            <el-switch
              v-model="reposForm.branchRepo.isSyncUser"
            ></el-switch>
          </el-form-item>
        </div>
        <div class="right">
          <el-form-item :label="$t('warehouse.InspectionTools')">
            <el-select v-model="reposForm.branchRepo.tools" multiple clearable>
              <el-option label="CodeCheck" value="codecheck" :disabled="optionDisabled"></el-option>
              <el-option label="SCA" value="sca"></el-option>
              <el-option label="AntiPoison" value="poisoning"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('ruleConfigure.language')" prop="languages">
            <el-select
              :placeholder="$t('ruleConfigure.plzlanguage')"
              v-model="reposForm.languages"
              multiple
              @visible-change="ruleChange"
              @remove-tag="ruleChange(false)"
              ref="reqMsgRef"
            >
              <el-option
                v-for="lg in language"
                :key="lg.value"
                :label="lg.lg"
                :value="lg.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <div class="repo-rule-set" v-show="isShowRuleSet">
            <i class="iconfont icon-bitian" style="color: red"></i
            ><span>{{ $t('warehouse.WarehouseRuleSet') }}</span>
          </div>
          <div class="main-wrap" v-show="isShowRuleSet">
            <el-table :data="rulesColection" border>
              <el-table-column :label="$t('ruleConfigure.language')">
                <template slot-scope="scope">
                  {{ getLg(scope.row.language) }}
                </template>
              </el-table-column>
              <el-table-column
                :label="$t('warehouse.CodeCheckRuleSet')"
                fit
                v-if="reposForm.branchRepo.enableDailyCheck"
              >
                <template slot-scope="scope">
                  <el-select
                    v-model="scope.row.ruleSetId"
                    :placeholder="$t('warehouse.PlsCodeCheckRuleSet')"
                    :disabled="optionDisabled"
                    size="mini"
                    style="width: 100%"
                  >
                    <el-option
                      v-for="(item, index) in scope.row.ruleList"
                      :key="index"
                      :label="item.templateName"
                      :value="item.templateId"
                    >
                    </el-option>
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column
                :label="$t('common.poisoningRule')"
                fit
                v-if="reposForm.branchRepo.aniPoisoningCheck"
              >
                <template slot-scope="scope">
                  <el-select
                    v-model="scope.row.poisoningRuleId"
                    :placeholder="$t('warehouse.PlsAntiPoisonRuleSet')"
                    size="mini"
                    style="width: 100%"
                  >
                    <el-option
                      v-for="(item, index) in scope.row.poisonRuleList"
                      :key="index"
                      :label="item.templateName"
                      :value="item.templateId"
                    >
                    </el-option>
                  </el-select>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </el-form>
    </div>
    <div class="dialogBtns" v-if="!disabled">
      <el-button type="primary" size="small" @click="submitForm"
        >{{ $t('feedBack.submit') }}</el-button
      >
      <el-button @click="resetForm" size="small">{{ $t('feedBack.cancel') }}</el-button>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'pinia'
import { reposEntry } from '@/majun/src/api/home'
import { communityAndDomain, updateRepo, getRepoInfo } from '@/majun/src/api/system'
import { getRuleSetList, getAllPoisoningRule } from '@/majun/src/api/ruleSet'
import { getRoleCommunity, languageList, formatLanguage } from '@/majun/src/utils/common'
import { nanoid } from 'nanoid'
import {
  REPO_URL_EXAMPLE,
  GITEE_BASE_URL,
  GITLAB_BASE_URL,
  GITCODE_BASE_URL
} from '@/majun/src/assets/js/config.json'

const language = [
  'js',
  'go',
  'cpp',
  'css',
  'php',
  'html',
  'java',
  'csharp',
  'python',
  'typescript',
  'Ruby'
]
export default {
  props: {
    formData: {
      type: Object,
      default: () => {
        return {}
      }
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data () {
    return {
      domainList: [],
      typeList: [
        {
          label: this.$t('warehouse.private'),
          value: 'private',
          tip: this.$t('warehouse.privateTip')
        },
        {
          label: this.$t('warehouse.InternalOpenSource'),
          value: 'internal_source',
          tip: this.$t('warehouse.InternalOpenSourceTip')
        },
        {
          label: this.$t('warehouse.ExternalOpenSource'),
          value: 'public',
          tip: this.$t('warehouse.ExternalOpenSourceTip')
        }
      ],
      isCmtMng: false,
      isEditor: false,
      branchList: ['master'],
      language: languageList,
      repoTypeList: [],
      isPrivateRepo: '',
      reposForm: {
        branchRepo: {
          domain: '',
          projectName: '',
          repoName: '',
          repoUrl: '',
          manifestBranchName: 'master',
          repoBranchName: 'master',
          enableDailyCheck: true,
          aniPoisoningCheck: true,
          isSyncUser: false,
          repoType: 'private',
          year: '',
          target: false
        },
        languages: [],
        applyUserName: '',
        applyContent: '',
        committerType: '',
        id: ''
      },
      rules: {
        applyUserName: [{ required: true }],
        applyContent: [{ max: 50, message: this.$t('warehouse.lessThan50'), trigger: 'blur' }],
        languages: [{ required: true, message: this.$t('common.pleaseSlect'), trigger: 'change' }],
        committerType: [
          { required: true, message: this.$t('common.pleaseSlect'), trigger: 'change' }
        ],
        'branchRepo.domain': [
          { required: true, message: this.$t('common.pleaseSlect'), trigger: 'change' }
        ],
        'branchRepo.projectName': [
          { required: true, message: this.$t('feedBack.enter'), trigger: 'blur' }
        ],
        'branchRepo.repoName': [
          { required: true, message: this.$t('feedBack.enter'), trigger: 'blur' }
        ],
        'branchRepo.repoUrl': [
          { required: true, message: this.$t('feedBack.enter'), trigger: 'blur' },
          {
            // pattern: /^(http|ftp|https):\/\/([\w_-]+(?:(?:\.[\w_-]+)+))([\w.,@?^=%&:/~+#-]*[\w@?^=%&/~+#-])?/,
            pattern: /^(https:\/\/source\.openeuler\.sh\/|https:\/\/gitee\.com\/|https:\/\/gitcode\.com\/).*\.git$/,
            message: this.$t('warehouse.addressIncorrect'),
            trigger: 'blur'
          }
        ],
        'branchRepo.repoBranchName': [
          { required: true, message: this.$t('feedBack.enter'), trigger: 'blur' }
        ],
        'branchRepo.enableDailyCheck': [
          { required: true, message: this.$t('common.pleaseSlect'), trigger: 'change' }
        ],
        'branchRepo.aniPoisoningCheck': [
          { required: true, message: this.$t('common.pleaseSlect'), trigger: 'change' }
        ],
        'branchRepo.isSyncUser': [
          { required: true, message: this.$t('common.pleaseSlect'), trigger: 'change' }
        ],
        'branchRepo.repoType': [
          { required: true, message: this.$t('common.pleaseSlect'), trigger: 'change' }
        ],
        'reposForm.committerType': [
          { required: true, message: this.$t('common.pleaseSlect'), trigger: 'change' }
        ]
      },
      rulesColection: [],
      ruleSet: new Map(),
      isShowRuleSet: false,
      ruleSetList: [],
      allPoisoningRule: {},
      projectList: [],
      REPO_URL_EXAMPLE,
      GITEE_BASE_URL,
      GITLAB_BASE_URL,
      GITCODE_BASE_URL,
      optionDisabled: false
    }
  },

  components: {},

  computed: {
    ...mapGetters(['getUser']),
    tip () {
      let checked = this.typeList.find(
        item => item.value === this.reposForm.branchRepo.repoType
      )
      return checked && checked.tip
    }
  },
  async created () {
    await this.init()
  },
  beforeDestroy () {
    this.$emit('upDatedApplyList')
  },

  methods: {
    // 开启AntiPoison
    poisoningCheckChange () {
      this.rulesColection.forEach(item => {
        item.poisoningRuleId = ''
      })
    },
    getLg (language) {
      return formatLanguage(language)
    },
    async init () {
      await this.getCmtAndDomain()
      if (Object.keys(this.formData).length) {
        this.isEditor = true
        let { result } = await getRepoInfo({ id: this.formData.id })
        result = result || {}
        this.reposForm.branchRepo = {
          ...result,
          ...(result.branchRepo || {})
        }
        this.reposForm.id = this.reposForm.branchRepo.id
        this.reposForm.languages = this.formatFormLg(this.reposForm.branchRepo.languages)
        this.reposForm.applyUserName = result.applyUserName

        this.optionDisabled = !!(result.branchRepo && result.branchRepo.parentTaskId)

        this.getRulesTableDatas()
        this.$nextTick(() => {
          this.ruleChange(false)
        })
      } else {
        this.isEditor = false
        this.reposForm.applyUserName = this.getUser.name
      }
    },
    formatRuleColectionRow (item, type) {
      const tmpLg = formatLanguage(item.language)
      const index = this.rulesColection.findIndex(rule => formatLanguage(rule.language) === tmpLg)
      const tmpInfo = {}
      if (type === 'codecheck') {
        tmpInfo.ruleList = this.ruleSet.get(tmpLg)
        tmpInfo.ruleSetId = item.ruleset_id
      } else {
        tmpInfo.poisonRuleList = this.allPoisoningRule[tmpLg]
        tmpInfo.poisoningRuleId = item.ruleSetId
      }
      if (index > -1) {
        let tmpRule = this.rulesColection[index]
        tmpRule = {
          ...tmpRule,
          ...tmpInfo
        }
        this.rulesColection.splice(index, 1, tmpRule)
      } else {
        let info = {
          id: nanoid(),
          language: item.language,
          ruleSetId: '',
          poisoningRuleId: '',
          poisonRuleList: [],
          ruleList: []
        }
        info = {
          ...info,
          ...tmpInfo
        }
        this.rulesColection.splice(this.rulesColection.length, 0, info)
      }
    },
    async getRulesTableDatas () {
      await this.getRuleSet()
      const { antiLanguages, codechecklanguages } = this.reposForm.branchRepo
      if (Array.isArray(antiLanguages)) {
        antiLanguages.forEach(item => {
          this.formatRuleColectionRow(item, 'anti')
        })
      }
      if (Array.isArray(codechecklanguages)) {
        codechecklanguages.forEach(item => {
          this.formatRuleColectionRow(item, 'codecheck')
        })
      }
    },
    formatFormLg (lgs) {
      if (!lgs) return []
      const res = lgs.map(lg => {
        if (lg === 'js') return 'JavaScript'
        const tmp = languageList.find(item => item.value.toLowerCase() === lg.toLowerCase())
        return tmp ? tmp.value : lg
      })
      return res
    },
    cumputedRulesColection () {
      return this.rulesColection.map(item => {
        const poisonRuleList = this.allPoisoningRule[formatLanguage(item.language)] || []
        const ruleList = this.ruleSet.get(formatLanguage(item.language)) || []
        return { ...item, ruleList, poisonRuleList }
      })
    },
    async getCmtAndDomain () {
      try {
        let { result } = await communityAndDomain()
        if (!result) {
          // 获取登录用户信息
          this.domainList = getRoleCommunity()
          return
        }
        result.forEach(item => {
          let isExit = this.domainList.findIndex(
            k => k && k.domain === item.domain
          )
          if (isExit < 0) {
            this.domainList.push({
              domain: item.domain,
              projectList: [item.projectName]
            })
          } else {
            this.domainList[isExit].projectList.push(item.projectName)
          }
        })
      } catch (error) {
        this.$message.error(this.$t('warehouse.getInfoFailed'))
      }
    },
    handleSelectPro (value) {
      this.projectList = []
      this.reposForm.branchRepo.projectName = ''
      if (value) {
        let inDomain = this.domainList.find(k => k.domain === value)
        if (inDomain && inDomain.projectList) {
          this.projectList = inDomain.projectList
        }
      }
    },

    ruleChange () {
      let arr = []
      this.reposForm.languages.forEach(item => {
        const tag = this.rulesColection.find(element => {
          return formatLanguage(element.language) === formatLanguage(item)
        })
        if (tag) {
          arr.push(tag)
        } else {
          const poisonRuleList = this.allPoisoningRule[formatLanguage(item)] || []
          const ruleList = this.ruleSet.get(formatLanguage(item)) || []
          arr.push({
            id: nanoid(),
            language: item,
            ruleSetId: '',
            poisoningRuleId: '',
            poisonRuleList,
            ruleList
          })
        }
      })
      this.rulesColection = arr
      this.reposForm.languages.length && (this.isShowRuleSet = true)
      if(this.reposForm.languages.length) {
        const { domain, projectName } = this.reposForm.branchRepo
        if(!domain || !projectName) {
          this.$message.warning('请选择领域和组织！')
        } else {
          this.isShowRuleSet = true
        }
      }
    },
    async getAllPoisoningRule () {
      const { result } = await getAllPoisoningRule({
        projectName: this.reposForm.branchRepo.projectName
      })
      this.allPoisoningRule = {}
      result.forEach(item => {
        const tmpLg = formatLanguage(item.language)
        if (this.allPoisoningRule[tmpLg]) {
          this.allPoisoningRule[tmpLg].push({
            templateId: item.id,
            templateName: item.templateName
          })
        } else {
          this.allPoisoningRule[tmpLg] = [
            {
              templateId: item.id,
              templateName: item.templateName
            }
          ]
        }
      })
      const commonRule = result.find(item => item.language === '')
      if (commonRule) {
        for (let language of this.language) {
          if (this.allPoisoningRule[language.lg]) {
            this.allPoisoningRule[language.lg].push({
              templateId: commonRule.id,
              templateName: commonRule.templateName
            })
          } else {
            this.allPoisoningRule[language.lg] = [
              {
                templateId: commonRule.id,
                templateName: commonRule.templateName
              }
            ]
          }
        }
      }
    },
    resetForm () {
      this.rulesColection = []
      this.$emit('update:switchForm', false)
    },

    async getRuleSet () {
      await this.getAllPoisoningRule()
      this.rulesColection = []
      this.ruleSet = new Map()
      let { result } = await getRuleSetList({
        projectName: this.reposForm.branchRepo.projectName
      })
      result &&
        result.forEach(item => {
          const tmpLg = formatLanguage(item.language)
          if (this.ruleSet.has(tmpLg)) {
            let ruleSetList = this.ruleSet.get(tmpLg)
            ruleSetList = [
              ...ruleSetList,
              { templateId: item.templateId, templateName: item.templateName }
            ]
            this.ruleSet.set(tmpLg, ruleSetList)
          } else {
            this.ruleSet.set(tmpLg, [
              { templateId: item.templateId, templateName: item.templateName }
            ])
          }
        })
        
      this.ruleChange()
    },
    setAddRepoParam () {
      let {
        branchRepo,
        languages,
        applyContent,
        committerType
      } = this.reposForm
      return {
        branchRepo,
        applyContent,
        committerType,
        sigInfo: {
          projectName: branchRepo.projectName,
          repoNameEn: branchRepo.repoName,
          languages
        },
        ruleSetVo: {
          projectName: branchRepo.projectName,
          repoNameEn: branchRepo.repoName,
          checkRuleSets: this.rulesColection
            .map(item => {
              return {
                language: item.language,
                ruleSetId: item.poisoningRuleId
              }
            })
            .filter(item => item.ruleSetId)
        },
        sigRuleSetVo: {
          projectName: branchRepo.projectName,
          repoNameEn: branchRepo.repoName,
          languages: this.rulesColection.map(item => {
            return {
              'language': item.language,
              'ruleset_id': item.ruleSetId
            }
          })
        }
      }
    },
    handleAddRepo () {
      let isEmpty = this.rulesColection.some(item => item.ruleSetId === '')
      let data
      if (isEmpty) {
        this.$message({ type: 'error', message: '仓库规则集有空值,请检查!' })
        return
      } else {
        data = this.setAddRepoParam()
      }
      reposEntry(data).then(res => {
        if (res.code === 200) {
          const {
            projectName,
            repoName,
            enableDailyCheck,
            repoType
          } = this.reposForm.branchRepo
          this.$emit('update:switchForm', false)
        } else {
          this.$message.error(res.message)
        }
      }).catch(err => {
        this.$message.error(err.message)
      })
    },
    handleUpdateRepo () {
      const {
        projectName,
        repoName,
        repoType,
        enableDailyCheck,
        aniPoisoningCheck,
        year,
        target,
        tools,
        isSyncUser,
        repoBranchName
      } = this.reposForm.branchRepo
      let data = {
        id: this.reposForm.id,
        languages: this.reposForm.languages,
        repoType,
        isEnableDailyCheck: enableDailyCheck,
        isAniPoisoningCheck: aniPoisoningCheck,
        year: year || '',
        isTarget: target,
        tools: tools,
        projectName,
        repoName,
        branchName: repoBranchName,
        isSyncUser,
        ruleSetVo: {
          languages: this.optionDisabled ? [] : this.rulesColection
            .map(item => {
              return {
                language: item.language,
                ruleset_id: item.ruleSetId
              }
            })
            .filter(item => item.ruleset_id),
          checkRuleSets: this.rulesColection
            .map(item => {
              return {
                language: item.language,
                ruleSetId: item.poisoningRuleId
              }
            })
            .filter(item => item.ruleSetId)
        }
      }
      updateRepo(data).then(res => {
        if (res.code === 200) {
          this.$emit('update:switchForm', false)
        } else {
          this.$message.error(res.message)
        }
      })
    },

    submitForm () {
      this.$refs['reposForm'].validate(valid => {
        if (valid) {
          this.isEditor ? this.handleUpdateRepo() : this.handleAddRepo()
        } else {
          return false
        }
      })
    },
    cancelSubmit () {},
    getName (value) {
      let item = this.typeList.find(item => value === item.value)
      return item ? item.label : ' '
    }
  }
}
</script>
<style lang="less" scoped>
.cl-repos-form {
  height: 100%;
  margin: 0 auto;
  padding: 1px;
  box-sizing: border-box;
  .el-form {
    display: flex;
    justify-content: space-around;
    .left {
      width: 50%;
      padding-right: 55px;
      border-right: 2px dashed #cfd5e3;
    }
    .right {
      width: 50%;
      padding-left: 55px;
    }
    .el-select {
      width: 100%;
    }
    .el-date-editor {
      width: 100%;
    }
  }
  .main-wrap {
    width: 100%;
    max-height: 500px;
    overflow-y: auto;
    margin-top: 12px;
    box-sizing: border-box;
    border: 1px solid #dcdfe6;
  }
  .repo-rule-set {
    width: 100%;
    font-size: 14px;
  }
}
.tip {
  background: #fffdcf;
  border-radius: 4px;
  padding: 6px 10px;
  color: #666666;
  line-height: 24px;
}
</style>
<style lang="less">
.repoUrlTooltip.el-tooltip__popper{
  width: 300px;
  line-height: 24px;
}
</style>
