<template>
  <div class="rule-config-container">
    <div class="rule-config-breadcrumb">
      <el-breadcrumb separator-class="el-icon-arrow-right">
        <el-breadcrumb-item
          :to="{
            path: '/protectiveNet/poisoningRuleconfigure',
            query: { activeName: 'RulesList' }
          }"
        >
          <span>{{ $t('ruleConfigure.ruleSet') }}</span>
        </el-breadcrumb-item>
        <el-breadcrumb-item>{{
          $t('ruleConfigure.ruleSetConfig')
        }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <div class="config-main">
      <div class="rule-config-head">
        <div class="subTitle">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          {{ $t('ruleConfigure.basicInformation') }}
        </div>
        <el-form
          :model="ruleInForm"
          :rules="rules"
          ref="ruleForm"
          label-width="auto"
          class="demo-ruleForm"
        >
          <el-form-item
            :label="$t('communityPanel.community')"
            prop="projectName"
            :class="[option === 'copy' ? 'copy' : '']"
          >
            <el-select
              v-model="ruleInForm.projectName"
              :placeholder="$t('communityPanel.community')"
              :disabled="isConfig"
              @change="clearBaseRuleSet"
              size="mini"
            >
              <el-option
                v-for="item in projectList"
                :label="renameProjectName(item)"
                :value="item"
                :key="item"
              >
              </el-option>
            </el-select>
            <span class="copy-to" v-if="option === 'copy'">{{ $t('ruleConfigure.copyTo') }}</span>
            <el-select
              v-if="option === 'copy'"
              v-model="copyProjectName"
              :placeholder="$t('communityPanel.community')"
              size="mini"
            >
              <el-option label="none" value></el-option>
              <el-option
                v-for="item in projectList"
                :label="renameProjectName(item)"
                :value="item"
                :key="item"
                :disabled="item === ruleInForm.projectName"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item
            :label="$t('ruleConfigure.language')"
            prop="language"
            :error="lgEmptyTip"
          >
            <el-select
              v-model="ruleInForm.language"
              :placeholder="$t('ruleConfigure.plzlanguage')"
              :disabled="isConfig"
              size="mini"
              @change="handleSelectLg"
            >
              <el-option
                v-for="item in language"
                :label="item.lg"
                :value="item.value"
                :key="item.lg"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item
            :label="$t('ruleConfigure.poisoningRuleID')"
            prop="ruleSetName"
            label-width="120px"
          >
            <el-input
              v-model="ruleInForm.ruleSetName"
              size="mini"
              :disabled="option === 'config'"
              :placeholder="$t('ruleConfigure.repeat')"
            ></el-input>
          </el-form-item>
          <el-form-item :label="$t('ruleConfigure.base')" prop="baseRuleSet">
            <el-select
              v-model="ruleInForm.baseRuleSet"
              clearable
              :disabled="isConfig"
              @change="handleRuleSetID"
              size="mini"
            >
              <el-option
                v-for="item in baseList"
                :label="item.templateName"
                :value="item.id"
                :key="item.templateId"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <div class="rule-config-main">
        <div class="subTitle">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          {{ $t('ruleConfigure.ruleSetConfig') }}
        </div>
        <el-container>
          <split-pane
            ref="splitPane"
            :min-percent="0"
            :default-percent="defaultPercent"
            split="vertical"
            style="width: 100%"
          >
            <template slot="paneL">
              <!-- <el-scrollbar style="height: 100%"> -->
              <div style="height: 100%;width: 100%;">
                <rule-menu
                  :filterNodes="ruleNodes"
                  :defaultExpandKeys="defaultExpandKeys"
                  :showCheckbox="false"
                  :defaultNodeClass="hightlightNodeClass"
                  @handleSelectNode="handleSelectNode"
                  @handleSearch="handleSearch"
                  ref="menutree"
                ></rule-menu>
              </div>
              <!-- </el-scrollbar> -->
            </template>
            <template slot="paneR">
              <div class="cl-config-cnt">
                <div class="cl-config-table">
                  <el-table
                    ref="multipleTable"
                    :data="ruleList"
                    tooltip-effect="dark"
                    style="width: 100%"
                    height="100%"
                    border
                    @select="handleSelectionChange"
                    @select-all="handleSelectAll"
                  >
                    <template slot="empty">
                      <Empty />
                    </template>
                    <el-table-column
                      type="selection"
                      width="55"
                      :selectable="isSelection"
                    ></el-table-column>
                    <el-table-column
                      show-overflow-tooltip
                      :label="$t('ruleConfigure.poisoningRuleID')"
                    >
                      <template slot-scope="scope">
                        <span
                          @click="showRuleDetail(scope.row)"
                          class="link"
                          >{{ scope.row.ruleName }}</span
                        >
                      </template>
                    </el-table-column>
                    <!-- <el-table-column prop="name" :label="$t('ruleConfigure.severity')" width="120">
                      <template slot-scope="scope">
                        <i class="icon-image" :class="handleBg(scope.row.ruleSeverity)"></i>
                        {{
                        scope.row.ruleSeverity
                        | formatStatus({
                        0: $t('staticCheck.detail.question.terminal'),
                        1: $t('staticCheck.detail.question.serious'),
                        2: $t('staticCheck.detail.question.normal'),
                        3: $t('staticCheck.detail.question.hint')
                        })
                        }}
                      </template>
                    </el-table-column> -->
                    <el-table-column
                      prop="ruleLanguage"
                      :label="$t('ruleConfigure.language')"
                      width="120"
                    >
                    </el-table-column>
                    <el-table-column
                      prop="ruleTages"
                      :label="$t('ruleConfigure.tag')"
                      width="180"
                    ></el-table-column>
                    <el-table-column
                      prop="options"
                      :label="$t('ruleConfigure.option')"
                      width="180"
                    >
                      <template slot-scope="{ row }">
                        <el-button
                          type="text"
                          v-if="row.sensitiveFlag"
                          @click="setSensitiveWords(row)"
                        >
                          {{
                            row.ruleConfigList[0].option_name || '阈值配置'
                          }}</el-button
                        >
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
                <div class="cl-submit">
                  <el-button
                    type="primary"
                    size="mini"
                    :disabled="isSave"
                    @click="submitForm"
                  >
                    {{ $t('ruleConfigure.save') }}</el-button
                  >
                  <div
                    class="cl-new-num"
                    v-if="newRule.length || oldRule.length"
                  >
                    <span v-if="newRule.length">
                      {{ $t('ruleConfigure.newOpen') }} {{ newRule.length }}
                      {{ $t('ruleConfigure.twig') }},
                    </span>
                    <span v-if="oldRule.length">
                      {{ $t('ruleConfigure.newClose') }} {{ oldRule.length
                      }} {{ $t('ruleConfigure.twig') }}
                    </span>
                  </div>
                </div>
              </div>
            </template>
          </split-pane>
        </el-container>
      </div>
      <!-- <div class="rule-config-main" v-if="option === 'config'">
        <div class="subTitle">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          {{ $t('ruleConfigure.RuleThresholdConfiguration') }}
        </div>
        <rule-threshold-config
          :language="ruleInForm.language"
          :template-name="ruleSet ? ruleSet.templateName : ''"
        ></rule-threshold-config>
      </div> -->
    </div>
    <!-- 规则详情弹窗 -->
    <el-drawer
      :visible.sync="drawer"
      direction="rtl"
      size="40%"
      :withHeader="false"
      @close="beforeClose"
    >
      <template v-if="isEmpty">
        <div v-if="Object.keys(ruleDetail).length">
          <div class="header">
            <div class="rule-title">
              <span>{{ ruleDetail['ruleName'] }}</span>
            </div>
            <div class="rule-desc">
              <ul>
                <li v-if="handleBg(ruleDetail['ruleSeverity'])">
                  {{ $t('ruleConfigure.severity') }}：
                  <i :class="handleBg(ruleDetail['ruleSeverity'])"></i>
                  <span>
                    {{
                      ruleDetail['ruleSeverity']
                        | formatStatus({
                          0: $t('staticCheck.detail.question.terminal'),
                          1: $t('staticCheck.detail.question.serious'),
                          2: $t('staticCheck.detail.question.normal'),
                          3: $t('staticCheck.detail.question.hint')
                        })
                    }}
                  </span>
                </li>
                <li v-if="ruleDetail['ruleTages']">
                  {{ $t('ruleConfigure.tag') }}：
                  <span>{{ ruleDetail['ruleTages'] }} codemars</span>
                </li>
                <li>
                  {{ $t('ruleConfigure.language') }}：
                  <span>{{ ruleDetail['ruleLanguage'] }}</span>
                </li>
              </ul>
            </div>
          </div>
          <div class="scroll-wrap">
            <el-scrollbar style="height: calc(100% - 90px)">
              <div class="drawer-mian">
                <div class="cl-pdetail-code" v-if="ruleDetail['ruleDesc']">
                  <span v-html="xssFilter(ruleDetail.ruleDesc)"></span>
                </div>
                <RuleDetailCode v-if="ruleDetail" :ruleDetail="ruleDetail" />
              </div>
            </el-scrollbar>
          </div>
        </div>
        <div v-else></div>
      </template>
      <template v-else>
        <empty></empty>
      </template>
    </el-drawer>
    <!-- 敏感词弹窗 -->
    <my-dialog
      :title="'选项'"
      :showDialog="isVisited"
      :width="'950px'"
      @cancelClick="handleCancel"
      @close="handleCancel"
      @confirmClick="confirmClick"
    >
      <div class="e-row">
        <div class="el-col-1">
          <div class="el-tip">
            <div>
              <img src="@/majun/src/assets/images/style.png" alt />
              <span>{{ textTitle }}</span>
            </div>
            <div class="tip-text" v-if="textTitle.includes('敏感词')">
              <i class="el-icon-warning-outline"></i>
              <span>多个敏感词请用英文","隔开;</span>
            </div>
          </div>
          <div class="el-search">
            <el-input
              placeholder="请输入关键词"
              clearable
              v-model="lightKey"
              prefix-icon="el-icon-search"
              @change="handleLight"
            ></el-input>
          </div>
        </div>
        <div
          :class="['el-col-2', { 'error-border': !valid }]"
          :contenteditable="isCanAddWord"
          v-debounce.input="getEditorValue"
          ref="editor"
        ></div>
        <div
          class="add-word"
          @click.stop="handleAddWord"
          v-if="!isCanAddWord && textTitle.includes('敏感词')"
        >
          + 新增敏感词
        </div>
        <div class="limit">
          <span>{{ (sensitiveWord && sensitiveWord.length) || 0 }}</span> /
          <span>5000</span>
        </div>
        <div v-if="!valid" class="error">
          <i class="el-icon-error"></i>
          <span>{{ errorMessage }}</span>
        </div>
      </div>
    </my-dialog>
  </div>
</template>

<script>
import RuleMenu from './RuleMenu.vue'
import splitPane from 'vue-splitpane'
import Empty from '../../../../components/Empty.vue'
import MyDialog from '@/majun/src/components/myDialog'
import RuleThresholdConfig from './RuleThresholdConfig'
import { communityAndDomain } from '@/majun/src/api/system'
import {
  addPoisoningRuleSet,
  getPoisoningRuleGroup,
  getPoisoningRuleSetList,
  getPoisoningRuleConfig,
  thresholdConfig
} from '@/majun/src/api/ruleSet'
import { RuleNodes } from './ruleConfig'
import { loadMore } from '@/majun/src/utils/loading'
import { getRoleCommunity, languageList } from '@/majun/src/utils/common'
import { mapGetters } from 'pinia'
import RuleDetailCode from '../../createRules/children/RuleDetailCode.vue'

const DEFLAULT_PERCENT_MAX = 18
const DEFLAULT_PERCENT_MIN = 0
const THRESHOLD = 8
const ruleSetItem = {
  // 规则查询条件
  templateId: '',
  ruleIds: null,
  type: '',
  ruleName: '',
  ruleSeverity: '',
  language: '',
  pageNum: 1,
  pageSize: 20,
  ruleTag: ''
}
const groupForm = {
  language: '',
  ruleSeverity: '',
  ruleTag: '',
  ruleName: '',
  type: '',
  ruleIds: ''
}
const severity = {
  critical: '0',
  major: '1',
  minor: '2',
  suggestion: '3'
}
export default {
  data () {
    return {
      isShow: false,
      ruleNodes: JSON.parse(JSON.stringify(RuleNodes)),
      language: languageList,
      defaultExpandKeys: ['severityReport', 'userStatusReport'],
      hightlightNodeClass: ['userStatusReport-|-enable'],
      projectList: [],
      baseList: [],
      ruleList: [],
      selectRule: [],
      tagReport: [],
      ruleDetail: {},
      copyProjectName: '',
      isConfig: false,
      isSave: true,
      drawer: false,
      isEmpty: true,
      lgEmptyTip: '',
      ruleInForm: {
        // 表单
        ruleSetName: '',
        language: '',
        baseRuleSet: '',
        projectName: ''
      },
      rules: {
        ruleSetName: [
          {
            required: true,
            message: this.$t('ruleConfigure.RulesetCannotEmpty'),
            trigger: 'blur'
          },
          { min: 3, message: this.$t('ruleConfigure.greaterThan3'), trigger: 'blur' }
        ],
        projectName: [
          {
            required: true,
            message: this.$t('ruleConfigure.CommunityCannotEmpty'),
            trigger: 'change'
          }
        ],
        language: [
          {
            required: true,
            message: this.$t('ruleConfigure.LanguageCannotEmpty'),
            trigger: 'change'
          }
        ]
      },
      ruleSetItem,
      // 分组查询条件
      groupForm,
      severity,
      severityInitReport: {},
      ruleTotal: 0,
      allTotal: 0,
      newRule: [],
      oldRule: [],
      defaultPercent: DEFLAULT_PERCENT_MAX,
      isVisited: false,
      tempSensitiveRule: '',
      sensitiveWord: '',
      isCanAddWord: 'false',
      lightKey: '',
      valid: true,
      errorMessage: '',
      lastRang: '',
      textTitle: ''
    }
  },
  components: {
    RuleMenu,
    splitPane,
    Empty,
    RuleThresholdConfig,
    MyDialog,
    RuleDetailCode
  },

  computed: {
    ...mapGetters(['getUser']),
    loadEnbled () {
      const { pageNum, pageSize } = this.ruleSetItem
      const allPage = Math.ceil(this.ruleTotal / pageSize)
      return pageNum < allPage
    },
    option () {
      return this.$route.params.option
    },
    ruleSet () {
      return this.baseList.find(item => item.id === this.ruleInForm.baseRuleSet)
    },
    enableRuleIds () {
      return this.ruleSet ? this.ruleSet.ruleIds : []
    }
  },
  async mounted () {
    await this.init()
    this.$refs.multipleTable.bodyWrapper.addEventListener('scroll', () => {
      this.scroll(this.$refs.multipleTable.bodyWrapper)
    })
  },
  beforeDestroy () {
    this.$refs.multipleTable.bodyWrapper.removeEventListener('scroll', () => {})
  },
  methods: {
    async init (value = '') {
      if (this.option === 'add') {
        this.getProjectList(true)
        return
      }
      if (this.option === 'config' || this.option === 'copy') {
        this.isConfig = true
        this.ruleInForm.baseRuleSet = this.$route.query.templateId
        this.ruleInForm.projectName = this.$route.query.projectName
        await this.getRuleSet()

        if (this.option === 'config') {
          this.ruleInForm.ruleSetName =
            this.ruleSet && this.ruleSet.templateName
        } else {
          this.ruleInForm.ruleSetName = ''
        }
        this.ruleInForm.language = this.ruleSet && this.ruleSet.language
        this.ruleSetItem.language = this.ruleSet && this.ruleSet.language
        this.groupForm.language = this.baseList[0].language
        value
          ? await this.handleSelectNode(value)
          : await this.handleSelectNode(this.hightlightNodeClass)
      }
      if (this.option === 'copy') {
        this.getProjectList(false)
        this.isSave = false
      } else {
        this.isSave = true
      }
    },
    handleClick () {
      this.isShow = true
    },
    clearBaseRuleSet () {
      this.ruleInForm.baseRuleSet = ''
      this.ruleInForm.language = ''
      this.baseList = []
      this.oldRule = []
      this.newRule = []
      this.ruleList = []
      this.resetRuleSetForm()
      this.ruleNodes = JSON.parse(JSON.stringify(RuleNodes))
    },
    isSelection () {
      if (this.$route.query.isDefaultTemplate === '1') {
        return false
      } else {
        return true
      }
    },
    handleBg (value) {
      const className = value === '0'
        ? 'critical'
        : value === '1'
          ? 'major'
          : value === '2'
            ? 'minor'
            : value === '3'
              ? 'suggestion'
              : ''
      return className
    },
    // 显示规则详情
    async showRuleDetail (item) {
      let keyList = ['rightExample', 'errorExample', 'reviseOpinion']
      let title = ''
      let content = ''
      let ruleDetail = {}
      this.isEmpty = true
      this.drawer = true
      try {
        let ruleDetailed = item
        if (!ruleDetailed) {
          this.isEmpty = false
          return
        }
        for (let k in ruleDetailed) {
          if (keyList.includes(k)) {
            let index = ruleDetailed[k] && ruleDetailed[k].indexOf('</h2>')
            if (index > 0) {
              title = ruleDetailed[k].substring(0, index + 5)
              content = ruleDetailed[k].substring(index + 5)
              ruleDetail[k] = { title, content }
            } else {
              ruleDetail[k] = { title: '', content: ruleDetailed[k] }
            }
          } else {
            ruleDetail[k] = ruleDetailed[k]
          }
        }
        this.ruleDetail = ruleDetail
      } catch (error) {
        throw new Error(error.message)
      }
    },
    beforeClose () {
      this.ruleDetail = {}
    },
    // 选择语言，分组和规则的显示
    async handleSelectLg (lg) {
      this.resetRuleSetForm()
      this.ruleInForm.baseRuleSet = ''
      this.groupForm.language = lg
      this.getRuleSetData()
      await this.handleSelectNode([])
      this.newRule = []
      this.oldRule = []
    },
    // 基于某规则，分组和规则的显示
    async handleRuleSetID (value) {
      this.oldRule = []
      this.newRule = []
      this.ruleList = []
      this.resetRuleSetForm()
      if (value) {
        this.$refs['menutree'].hightlightNodeClass = [
          'userStatusReport-|-enable'
        ]
        await this.handleSelectNode(this.hightlightNodeClass)
      } else {
        this.$refs['menutree'].hightlightNodeClass = []
        await this.handleSelectNode([])
      }
      this.handleIsSave(value)
    },
    // 获取社区
    async getProjectList (isDefalut = false) {
      try {
        this.projectList = []
        let { result } = await communityAndDomain()
        if (!result) {
          // 获取登录用户信息
          let domainList = getRoleCommunity()
          domainList.forEach(item => {
            this.projectList = [...this.projectList, ...item.projectList]
          })
        } else {
          if (this.option === 'copy') {
            let targetDomain = result.find(
              i => i.projectName === this.ruleInForm.projectName
            )
            result = result.filter(i => i.domain === targetDomain.domain)
          }
          result.forEach(item => {
            if (!this.projectList.includes(item.projectName)) {
              this.projectList.push(item.projectName)
            }
          })
        }
        if (isDefalut) {
          this.ruleInForm.projectName = this.projectList[0]
        }
      } catch (error) {
        this.projectList = []
      }
    },
    // 获取各个语言的规则集
    async getRuleSet () {
      try {
        let data = {
          projectName: this.ruleInForm.projectName,
          id: this.ruleInForm.baseRuleSet,
          language: this.ruleInForm.language
        }
        if (this.option === 'add') {
          data.id = ''
        }
        this.baseList = []
        let { result } = await getPoisoningRuleSetList(data)
        result && (this.baseList = result)
      } catch (err) {
        throw new Error(err.message)
      }
    },
    getRuleSetData () {
      if (!this.ruleInForm.language) {
        this.lgEmptyTip = '请选择语言'
      } else {
        this.lgEmptyTip = ''
        this.getRuleSet()
      }
    },
    // 计算启用和未启用
    async handleUpdateTable (enableCount, disenable, type) {
      if (type !== 'disenable') {
        this.ruleNodes[0].children[0].count = enableCount
        this.ruleNodes[0].children[1].count = disenable < 0 ? 0 : disenable
      } else {
        this.ruleNodes[0].children[1].count = enableCount
        this.ruleNodes[0].children[0].count = disenable < 0 ? 0 : disenable
      }
      this.handleRowSelection()
    },
    // 处理分组
    async handleRuleGroup () {
      // 分组问题级别
      let { result } = await getPoisoningRuleGroup(this.groupForm)
    },
    // 标签和规则名搜索
    async handleSearch (searchKey) {
      if (searchKey.label === 'ruleName') {
        this.ruleSetItem.ruleName = searchKey.value
        this.groupForm.ruleName = searchKey.value
        this.ruleList = []
        await this.handleRuleList()
        this.computedTreeMenuData(this.$refs['menutree'].hightlightNodeClass)
      }
    },
    // 点击节点搜索规则
    async handleSelectNode (node) {
      this.resetRuleSetForm()
      if (node.length) {
        node.forEach(async item => {
          let result = item.split('-|-')
          if (result[0] === 'severityReport') {
            this.ruleSetItem.ruleSeverity = this.severity[result[1]]
            this.groupForm.ruleSeverity = ''
          }
          if (result[0] === 'userStatusReport') {
            if (this.ruleSet) {
              this.ruleSetItem.ruleIds = this.ruleSet.ruleIds
              this.ruleSetItem.type = result[1]
              this.groupForm.type = result[1]
              this.groupForm.ruleIds = this.ruleSet.ruleIds
            }
          }
          if (result[0] === 'tagReport') {
            this.ruleSetItem.ruleTag = result[1]
            this.groupForm.ruleTag = result[1]
          }
        })
      } else {
        this.ruleSetItem.ruleName = ''
        this.groupForm.ruleName = ''
      }
      this.ruleList = []
      await this.handleRuleList()
      this.computedTreeMenuData(node)
    },
    // 计算启用和关闭规则数
    handleSelectionChange (selection, row) {
      let isEnableRule =
        this.ruleSet && this.ruleSet.ruleIds.includes(row.ruleId)
      if (isEnableRule) {
        if (row.isEnable) {
          this.oldRule.push(row.ruleId)
        } else {
          this.oldRule = this.oldRule.filter(k => k !== row.ruleId)
        }
      } else {
        if (!row.isEnable) {
          this.newRule.push(row.ruleId)
        } else {
          this.newRule = this.newRule.filter(k => k !== row.ruleId)
        }
      }
      this.ruleList.forEach(item => {
        if (item.ruleId === row.ruleId) {
          item.isEnable = !item.isEnable
        }
      })
      this.handleIsSave(this.ruleSet)
    },
    handleSelectAll (selection) {
      if (
        this.ruleSet &&
        this.ruleSet['ruleIds'] &&
        this.ruleSetItem.type === 'enable'
      ) {
        this.oldRule = this.ruleList.map(item => item.ruleId)
        selection.length && (this.oldRule = [])
        this.ruleList.forEach(item => {
          if (this.oldRule.length) {
            item.isEnable = false
          } else {
            item.isEnable = true
          }
        })
      } else {
        this.newRule = selection.map(item => item.ruleId)
        this.ruleList.forEach(item => {
          if (this.newRule.includes(item.ruleId)) {
            item.isEnable = !item.isEnable
          }
        })
      }
      this.handleIsSave(this.ruleSet)
    },
    handleIsSave (value) {
      if (value && (this.option === 'add' || this.option === 'copy')) {
        this.isSave = false
      } else {
        if (this.newRule.length || this.oldRule.length) {
          this.isSave = false
        } else {
          this.isSave = true
        }
      }
    },
    // 清除用户选中
    clearRowSelection () {
      this.$nextTick(() => {
        this.$refs.multipleTable.clearSelection()
      })
    },
    // 滚动加载更多
    scroll (e) {
      this.$nextTick(() => {
        loadMore(e, this.loadMore)
      })
    },
    async loadMore () {
      if (this.loadEnbled) {
        this.ruleSetItem.pageNum++
        await this.handleRuleList()
        this.handleRowSelection()
      }
    },
    // 表格默认选中
    handleRowSelection () {
      this.$nextTick(() => {
        this.ruleList.forEach(item => {
          if (item.isEnable) {
            this.$refs.multipleTable.toggleRowSelection(item, item.isEnable)
          }
        })
      })
    },
    // 更改规则标识：true-启用，false:未启用
    async handleRuleList () {
      let { ruleList, count, enableCount } = await this.getRuleList()
      if (this.ruleInForm.baseRuleSet) {
        if (this.ruleSetItem.type !== 'disEnable') {
          this.enableRuleIds.forEach(k => {
            ruleList.forEach(item => {
              if (item.ruleId === k) {
                item.isEnable = true
              }
              item.isUsed = item.isUsed ? '1' : '0'
            })
          })
        }
      }
      if (this.oldRule.length) {
        this.oldRule.forEach(k => {
          let isExit = ruleList.findIndex(item => item.ruleId === k)
          if (isExit >= 0) {
            ruleList[isExit].isEnable = false
          }
        })
      }
      if (this.newRule.length) {
        this.newRule.forEach(k => {
          let isExit = ruleList.findIndex(item => item.ruleId === k)
          if (isExit >= 0) {
            ruleList[isExit].isEnable = true
          }
        })
      }
      this.ruleList = [...this.ruleList, ...ruleList]
      this.ruleTotal = count
    },
    // 查询规则
    async getRuleList () {
      let ruleList = []
      const {
        templateId,
        type,
        language,
        ruleIds,
        pageSize,
        pageNum,
        ruleName
      } = this.ruleSetItem
      let { result } = await getPoisoningRuleConfig({
        id: templateId,
        type: type || 'enable',
        language,
        ruleIds: ruleIds || [],
        ruleName,
        pageSize,
        pageNum
      })
      let {
        listTemplateRules,
        count,
        enableCount,
        ruleModels: codeCheckRuleVos
      } = result
      if (!ruleIds || !ruleIds.length) {
        this.allTotal = count
      }
      codeCheckRuleVos.forEach(item => {
        let ruleItem = {
          ...item,
          isEnable: false,
          sensitiveFlag: false
        }
        const isSensitiveRule =
          listTemplateRules &&
          listTemplateRules.info.find(k => k['rule_id'] === item.ruleId)
        if (isSensitiveRule) {
          ruleItem.sensitiveFlag = isSensitiveRule.rule_config_list.length > 0
          ruleItem.ruleConfigList = isSensitiveRule.rule_config_list
        }
        ruleList.push(ruleItem)
      })
      return {
        ruleList,
        count,
        enableCount
      }
    },
    // 重置
    resetRuleSetForm () {
      this.ruleSetItem = {
        ruleIds: null,
        type: '',
        ruleName: this.groupForm.ruleName,
        ruleSeverity: '',
        language: this.ruleInForm.language,
        pageNum: 1,
        pageSize: 20,
        templateId: this.ruleInForm.baseRuleSet
      }
      this.groupForm = {
        language: this.ruleInForm.language,
        ruleSeverity: '',
        ruleTag: '',
        ruleName: this.groupForm.ruleName,
        type: '',
        ruleIds: ''
      }
    },
    // 表单提交前，数据处理
    handleSubmitData () {
      let { ruleSetName, language, baseRuleSet } = this.ruleInForm
      let baseListItem = null
      if (this.baseList.length && this.ruleSet && this.ruleSet.ruleIds) {
        baseListItem = this.baseList.find(
          item => item.ruleIds.join(',') === this.ruleSet.ruleIds.join(',')
        )
      }
      let data = {
        id: baseRuleSet,
        templateName: ruleSetName,
        language: language,
        // isDefault: '0',
        ruleIds: [],
        templateCreateTime: baseListItem ? baseListItem.templateCreateTime : '',
        defaultTemplate: baseListItem ? baseListItem.defaultTemplate : ''
        // uncheckIds: ''
      }
      let filterRuleID = this.enableRuleIds
      data.uncheckIds = this.oldRule.length ? this.oldRule.join(',') : ''
      if (data.uncheckIds) {
        this.oldRule.forEach(item => {
          filterRuleID = filterRuleID.filter(i => i !== item)
        })
      }
      data.ruleIds = this.newRule.concat(filterRuleID)
      return data
    },
    handleSubmit (data, isCopyTo) {
      data.projectName = isCopyTo
      if (this.option === 'add' || this.option === 'copy') {
        delete data.id
      }
      data.remark = this.handleOperateLog()
      this.$refs['ruleForm'].validate(valid => {
        if (valid) {
          data &&
            addPoisoningRuleSet(data)
              .then(async res => {
                if (res.code === 200) {
                  this.$message({
                    type: 'success',
                    message: res.message
                  })
                  // 修改成功，刷新分组数据和规则选中状态
                  if (this.option === 'config') {
                    this.newRule = []
                    this.oldRule = []
                    this.init(this.$refs['menutree'].hightlightNodeClass)
                  }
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
                  message: err.message + ',请检查规则集名称是否已存在'
                })
              })
        } else {
          return false
        }
      })
    },
    // 表单提交
    submitForm () {
      let data = this.handleSubmitData()
      let { projectName } = this.ruleInForm
      let isCopyTo = this.copyProjectName ? this.copyProjectName : projectName
      if (this.copyProjectName) {
        this.$confirm(
          `确认将规则集复制到${this.copyProjectName}社区?`,
          '提示',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        ).then(() => {
          this.handleSubmit(data, isCopyTo)
        })
      } else {
        this.handleSubmit(data, isCopyTo)
      }
    },
    async recordSeverityReport (config = {}) {
      let data = {
        language: this.ruleInForm.language,
        ruleSeverity: '',
        ruleTag: '',
        ruleName: '',
        type: '',
        ruleIds: '',
        templateId: '',
        ...config
      }
    },
    async recordUseStatusReport (type) {
      const { language, pageNum, pageSize, ruleName } = this.ruleSetItem
      let {
        result: { count, enableCount }
      } = await getPoisoningRuleConfig(
        {
          id: this.ruleInForm.baseRuleSet,
          type,
          language,
          ruleIds: this.ruleSet ? this.ruleSet.ruleIds : [],
          pageSize,
          pageNum,
          ruleName
        },
        this.ruleInForm.projectName
      )
      return {
        count: count,
        enableCount: enableCount
      }
    },
    async computedTreeMenuData (node) {
      // 1.保存问题级别数据
      let isTagExit = node.find(item => {
        let result = item.split('-|-')
        return result[0] === 'tagReport'
      })
      if (isTagExit) {
        let result = isTagExit.split('-|-')
        await this.recordSeverityReport({
          ruleTag: result[1],
          ruleName: this.groupForm.ruleName
        })
      } else {
        await this.recordSeverityReport({ ruleName: this.groupForm.ruleName })
      }
      // 2. 获取启用规则数数据
      let type = ''
      if (node.length === 0) {
        if (this.ruleSet) {
          type = this.ruleSetItem.type ? this.ruleSetItem.type : 'enable'
        }
      }
      let { count, enableCount } = await this.recordUseStatusReport(type)
      // 3. 计算启用和未启用的数量
      let disenable = 0
      let isExit = node.find(item => {
        let result = item.split('-|-')
        return result[0] === 'severityReport'
      })
      if (isExit) {
        let result = isExit.split('-|-')
        disenable =
          this.severityInitReport[this.severity[result[1]]] - enableCount
      } else {
        disenable = this.allTotal - enableCount
      }
      this.handleUpdateTable(enableCount, disenable, type)
    },
    handleOperateLog () {
      let remark = ''
      if (this.option === 'add') {
        remark = `【${this.ruleInForm.language}】语言:新增了【${this.ruleInForm.ruleSetName}】规则集`
      }
      if (this.option === 'config') {
        let newRuleId =
          this.newRule.length &&
          this.newRule.reduce((pre, cur) => {
            return pre + ',' + cur
          })
        let closeRuleId =
          this.oldRule.length &&
          this.oldRule.reduce((pre, cur) => {
            return pre + ',' + cur
          })
        remark = `【${this.ruleInForm.language}】语言:修改规则集【${this.ruleInForm.ruleSetName}】,
        新开启:【${newRuleId}】规则,关闭了:【${closeRuleId}】规则`
      }
      if (this.option === 'copy') {
        let newRuleId =
          this.newRule.length &&
          this.newRule.reduce((pre, cur) => pre + ',' + cur)
        let closeRuleId =
          this.oldRule.length &&
          this.oldRule.reduce((pre, cur) => pre + ',' + cur)
        if (this.copyProjectName) {
          remark = `社区【${this.copyProjectName}】
          复制了社区【${this.ruleInForm.projectName}】
          的【${this.ruleInForm.language}】语言的【${this.ruleSet.templateName}】规则集,
          并且新开启了:【${newRuleId}】规则,关闭了:【${closeRuleId}】规则`
        } else {
          remark = `【${this.ruleInForm.language}】语言:【${this.ruleInForm.ruleSetName}】
           规则集复制了【${this.ruleSet.templateName}】规则集,
           并且新开启了:【${newRuleId}】规则,关闭了:【${closeRuleId}】规则`
        }
      }
      return remark
    },
    // 敏感词
    setSensitiveWords (row) {
      this.sensitiveWord = row.ruleConfigList[0].option_value
      this.textTitle = row.ruleConfigList[0].option_name || '阈值配置'
      if (this.sensitiveWord) {
        this.validateSensitiveWord(this.sensitiveWord)
        this.$nextTick(() => {
          this.$refs['editor'].innerHTML = this.xssFilter(this.sensitiveWord);
          this.isCanAddWord = 'plaintext-only'
        })
      } else {
        this.isCanAddWord = false
      }
      this.isVisited = true
      this.tempSensitiveRule = row
    },
    handleCancel () {
      this.$refs['editor'].innerHTML = ''
      this.isCanAddWord = false
      this.sensitiveWord = ''
      this.tempSensitiveRule = ''
      this.lightKey = ''
      this.isVisited = false
    },
    confirmClick () {
      let { templateName, templateId } = this.ruleSet
      let { projectName, language } = this.ruleInForm
      let { ruleId, ruleConfigList } = this.tempSensitiveRule
      let data = {
        templateId,
        templateName,
        language,
        isDefault: '0',
        ruleIds: ruleId,
        uncheckIds: '',
        customAttributes: [],
        ruleAttributes: null
      }
      if (this.valid) {
        let customAttributesItem = {
          attribute: 'severity',
          rules: [{
            'rule_id': ruleId,
            value: '2',
            'rule_config_list': ruleConfigList.map(item => {
              return {
                ...item,
                'option_value': this.sensitiveWord
              }
            })
          }]
        }
        data.customAttributes = [customAttributesItem]
        thresholdConfig(data, projectName)
          .then(res => {
            if (res.code === 200) {
              this.$message({ type: 'success', message: res.message })
              if (this.option === 'add') {
                this.ruleInForm.baseRuleSet &&
                  this.handleRuleSetID(this.ruleInForm.baseRuleSet)
              } else {
                this.init()
              }
              this.handleCancel()
            } else {
              this.$message({ type: 'error', message: res.message })
            }
          })
          .catch(error => {
            this.$message({ type: 'error', message: error.message })
          })
      }
    },
    // 获取文本值
    getEditorValue () {
      this.sensitiveWord = this.$refs['editor'].innerHTML
        .replace(/<[^>]+>/g, '')
        .trim()

      this.sensitiveWord = this.xssFilter(this.sensitiveWord);

      const select = document.getSelection()
      this.lastRang = select.getRangeAt(0).endOffset
      this.validateSensitiveWord(this.sensitiveWord)
      if (this.sensitiveWord.length > 5000) {
        // 限制字符长度
        this.sensitiveWord = this.sensitiveWord.substring(0, 5000)
        this.$refs['editor'].innerHTML = this.xssFilter(this.sensitiveWord);
      }
      let text = select.baseNode
      const parentNode = text && text.parentNode
      parentNode && parentNode.classList.remove('light')
      this.clearFontTag(select)
    },
    handleAddWord () {
      this.isCanAddWord = 'plaintext-only'
      setTimeout(() => {
        this.$refs['editor'].focus()
      }, 0)
    },
    // 搜索关键词高亮设置
    handleLight (key) {
      if (key) {
        let tempString = this.$refs['editor'].textContent.trim()
        let strlist = tempString.split(key)
        let tempInnerHtm = ''
        strlist.forEach((item, index) => {
          if (index === strlist.length - 1) {
            tempInnerHtm += item
          } else {
            tempInnerHtm += item + '<span class="light">' + key + '</span>'
          }
        })
        this.$refs['editor'].innerHTML = this.xssFilter(tempInnerHtm)
      } else {
        this.$refs['editor'].innerHTML = this.xssFilter(this.sensitiveWord.replace(
          /<[^>]+>/g,
          ''
        ));
      }
    },
    // 删除浏览器自动添加的font标签加样式
    clearFontTag (select) {
      const enditorNode = this.$refs['editor']
      const fontTag = enditorNode.querySelector('font')
      if (fontTag) {
        const newNode = document.createTextNode(fontTag.textContent)
        enditorNode.replaceChild(newNode, fontTag)
      }
      select.collapse(select.baseNode, this.lastRang)
    },
    // 验证输入是否合法
    validateSensitiveWord (value) {
      let isIncludeKey = this.textTitle.includes('敏感词')
      let reg = /[\uff0c]/g
      if (reg.test(value)) {
        this.errorMessage = isIncludeKey
          ? '多个敏感词请使用英文逗号隔开'
          : '不能包含中文逗号'
        this.valid = false
      } else {
        let keyList = value.trim().split(',')
        let keyMap = new Map()
        keyList.forEach(k => {
          if (keyMap.has(k)) {
            let keyValue = keyMap.get(k)
            keyValue += 1
            keyMap.set(k, keyValue)
          } else {
            keyMap.set(k, 1)
          }
        })
        let tipStr = ''
        for (let [key, value] of keyMap) {
          value > 1 && (tipStr += key + ',')
        }
        if (tipStr) {
          tipStr = tipStr.substring(0, tipStr.length - 1)
          this.errorMessage = `敏感词 : ${tipStr} 重复`
          this.valid = false
        } else {
          this.valid = true
        }
      }
    }
  }
}
</script>
