<template>
  <div class="rule-list-container">
    <div class="rule-list-head">
      <el-form
        class="container-header center"
        label-width="auto"
        :model="ruleSet"
      >
        <el-form-item :label="$t('ruleConfigure.filterCommunity')">
          <el-select
            v-model="ruleSet.projectName"
            size="small"
            filterable
            @change="handFilleter"
          >
            <el-option
              v-for="(item, index) in projectList"
              :label="renameProjectName(item)"
              :value="item"
              :key="index"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('ruleConfigure.filterLanguage')">
          <el-select
            v-model="ruleSet.language"
            size="small"
            @change="handFilleter"
            clearable
          >
            <el-option
              v-for="(item, index) in language"
              :label="item.lg"
              :value="item.value"
              :key="index"
            >
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <el-button
        v-if="!canHandle('rule_set_config:add')"
        type="primary"
        @click="handleDialog({ option: 'add' })"
        ><i class="el-icon-plus"></i> {{ $t('ruleConfigure.addRulseSet') }}</el-button
      >
    </div>
    <div class="cl-table">
      <el-scrollbar style="height: 100%;" v-if="isEmpty">
        <rule-table
          v-for="(item, index) in dataList"
          :key="index"
          :table-data="item"
          @option="handleDialog"
          @changeCreator="changeCreator"
          @exportRuleSets="exportRuleSet"
          @defaultRuleSet="handleDefaultRuleSet"
        >
        </rule-table>
      </el-scrollbar>
      <div v-else class="no-data">
        <empty />
      </div>
    </div>
    <el-dialog
      :width="'30%'"
      :title="$t('ruleConfigure.changeCreator')"
      :visible.sync="showDialog"
      custom-class="backendDialog"
      @close="closeDialog"
    >
      <el-form
        label-position="left"
        label-width="auto"
        ref="elForm"
        :model="formInCreator"
      >
        <el-form-item :label="$t('management.giteeUniqueIdentifier')">
          <el-input
            :value="formInCreator.currentCreator"
            :disabled="true"
          ></el-input>
        </el-form-item>
        <el-form-item
          :label="$t('management.giteeNewUniqueIdentifier')"
          prop="newCreatorId"
          :rules="[{ required: true, message: $t('management.plzEnterGiteeUniqueIdentifier') }]"
        >
          <el-input v-model="formInCreator.newCreatorId"></el-input>
        </el-form-item>
      </el-form>
      <div class="dialogBtns">
        <el-button @click="submitForm" type="primary"
          >{{ $t('platformRelease.confirm') }}</el-button
        >
        <el-button @click="closeDialog" type="info">{{ $t('platformRelease.cancel') }}</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { mapGetters } from 'pinia'
import RuleTable from './RuleTable'
import { getRoleCommunity, formatTime, download, languageList, formatLanguage } from '@/majun/src/utils/common'
import {
  getRuleSetList,
  deleteRuleSet,
  changeCreator,
  exportRuleSet,
  setDefaultRuleSet
} from '@/majun/src/api/ruleSet'
import { communityAndDomain } from '@/majun/src/api/system'
import Empty from '../../../../components/Empty.vue'
import MyDialog from '../../../../components/myDialog.vue'

export default {
  data () {
    return {
      language: languageList,
      dataList: [],
      isEmpty: true,
      ruleSet: {
        projectName: '',
        language: ''
      },
      projectList: [],
      isAdmin: false,
      showDialog: false,
      formInCreator: {
        currentCreator: '',
        newCreatorId: '',
        projectName: '',
        templateId: '',
        templateName: ''
      }
    }
  },

  components: { RuleTable, Empty, MyDialog },

  computed: {
    ...mapGetters(['getUser'])
  },

  created () {
    this.init()
  },

  methods: {
    async init () {
      await this.getCommunity()
      this.getRuleSetList()
    },
    handleDefaultRuleSet (data) {
      let { templateId, language, projectName, templateName } = data
      setDefaultRuleSet({ templateId, language }, projectName)
        .then(res => {
          if (res.code === 200) {
            this.$message({ type: 'success', message: res.message })
            this.getRuleSetList()
          } else {
            this.$message.error(res.message)
          }
        })
        .catch(err => {
          throw new Error(err.message)
        })
    },
    async exportRuleSet (data) {
      try {
        const tableName = data.templateName + '_' + formatTime() + '.xlsx'
        let res = await exportRuleSet(
          data.templateId,
          data.projectName,
          data.templateName,
          data.language
        )
        let blob = new Blob([res])
        let url = URL.createObjectURL(blob)
        download(url, tableName)
        URL.revokeObjectURL(url)
      } catch (error) {
        throw new Error(error.message)
      }
    },
    handleDialog (options) {
      let { option, raw, isDisabled } = options
      switch (option) {
        case 'config':
          !isDisabled
            ? this.linkToRuleConfig(option, {
              templateId: raw.templateId,
              projectName: raw.account
            })
            : this.$message({ type: 'info', message: '无权修改此规则集' })
          break
        case 'add':
          this.linkToRuleConfig(option, {})
          break
        case 'copy':
          this.linkToRuleConfig(option, {
            templateId: raw.templateId,
            projectName: raw.account
          })
          break
        case 'query':
          this.linkToRuleConfig('config', {
            templateId: raw.templateId,
            projectName: raw.account,
            isDefaultTemplate: this.isOptionAuth(raw) ? '0' : '1'
          })
          break
        case 'delete':
          !isDisabled
            ? this.handleDelete(raw)
            : this.$message({ type: 'info', message: '无权删除此规则集' })
      }
    },

    isOptionAuth (raw) {
      if (this.getUser.giteeLogin !== raw.userLogin) {
        if (!this.isAdmin) {
          return false
        } else {
          return true
        }
      } else {
        return true
      }
    },

    linkToRuleConfig (option, query) {
      this.$router.push({
        path: `/protectiveNet/ruleset/customConfig/${option}`,
        query
      })
    },

    handleDelete (raw) {
      this.$confirm(
        this.$t('ruleConfigure.confirmDelete'),
        this.$t('ruleConfigure.tipTitle'),
        {
          distinguishCancelAndClose: true,
          confirmButtonText: this.$t('common.confirm'),
          cancelButtonText: this.$t('common.cancel')
        }
      ).then(async () => {
        let result = await deleteRuleSet(
          raw.templateId,
          this.ruleSet.projectName,
          raw.templateName,
          raw.language,
          `删除社区【${raw.account}】下${raw.language}中的【${raw.templateName}】规则集`
        )
        if (result.code === 200) {
          this.getRuleSetList()
          this.$message({ type: 'success', message: result.message })
        } else {
          this.$message.error(result.message)
        }
      })
    },

    changeCreator (raw) {
      if (!this.isAdmin) {
        this.$message({
          type: 'info',
          message: '无权修改规则集的创建者'
        })
        return
      }
      this.formInCreator.currentCreator = raw.userLogin
      this.formInCreator.projectName = raw.account
      this.formInCreator.templateId = raw.templateId
      this.formInCreator.templateName = raw.templateName
      this.showDialog = true
    },
    closeDialog () {
      this.$refs['elForm'].resetFields()
      this.showDialog = false
      this.formInCreator = {
        currentCreator: '',
        newCreatorId: '',
        projectName: '',
        templateId: ''
      }
    },
    submitForm () {
      this.$refs['elForm'].validate(valid => {
        if (valid) {
          let data = {
            projectName: this.formInCreator.projectName,
            templateId: this.formInCreator.templateId,
            userLogin: this.formInCreator.newCreatorId
          }
          changeCreator(data)
            .then(res => {
              if (res.code === 200) {
                this.$message({
                  type: 'success',
                  message: res.message
                })
                this.closeDialog()
                this.getRuleSetList()
              } else {
                this.$message({
                  type: 'error',
                  message: res.message
                })
              }
            })
            .catch(err => {
              this.$message({
                type: 'error',
                message: err.message
              })
            })
        }
      })
    },
    handFilleter () {
      this.getRuleSetList()
    },
    getRuleSetList () {
      this.dataList = []
      this.isEmpty = false
      getRuleSetList(this.ruleSet).then(res => {
        res &&
          res.result &&
          res.result.forEach(item => {
            item.creatorName || (item.creatorName = 'System')
            item.userLogin || (item.userLogin = 'System')
            let isExit = this.dataList.findIndex(
              itex => itex && formatLanguage(itex.language) === formatLanguage(item.language)
            )
            if (isExit < 0) {
              this.dataList.push({
                language: item.language,
                count: 1,
                tableDatas: [item]
              })
            } else {
              this.dataList[isExit].count++
              this.dataList[isExit].tableDatas.push(item)
            }
          })
        this.isEmpty = !!this.dataList.length
      })
    },

    async getCommunity () {
      try {
        this.projectList = []
        let { result } = await communityAndDomain()
        this.isAdmin = !!result
        if (!result) {
          // 获取登录用户信息
          let domainList = getRoleCommunity()

          domainList.forEach(item => {
            this.projectList = [...this.projectList, ...item.projectList]
          })
        } else {
          result.forEach(item => {
            if (!this.projectList.includes(item.projectName)) {
              this.projectList.push(item.projectName)
            }
          })
        }
        this.projectList.sort((a, b) => {
          if (a.toUpperCase() < b.toUpperCase()) {
            return 1
          }
          if (a.toUpperCase() > b.toUpperCase()) {
            return -1
          }
          return 0
        })
        if (this.$route.params.id) {
          this.ruleSet.projectName = this.$route.params.id
        } else {
          this.ruleSet.projectName = this.projectList[0]
        }
      } catch (error) {
        throw new Error(error)
      }
    }
  }
}
</script>
