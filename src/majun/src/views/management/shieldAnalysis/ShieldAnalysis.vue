<template>
  <div class="shield-analysis">
    <!-- <el-menu @select="menuClick" :default-active="activeIndex" class="el-menu-header" mode="horizontal">
  <el-submenu index="pr">
    <template slot="title">代码门禁</template>
    <el-menu-item index="pr-codeCheck">CodeCheck</el-menu-item>
    <el-menu-item index="pr-poisoning">AntiPoison</el-menu-item>
  </el-submenu>
  <el-submenu index="daily">
    <template slot="title">每日检查</template>
    <el-menu-item index="daily-codeCheck">CodeCheck</el-menu-item>
    <el-menu-item index="daily-poisoning">AntiPoison</el-menu-item>
  </el-submenu>
</el-menu> -->
  <div class="topPart">
    <el-tabs v-model="formInline.source" @tab-click="menuClick('source')">
      <el-tab-pane :label="$t('common.codeGateWay')" name="inc"></el-tab-pane>
      <el-tab-pane :label="$t('common.enableDailyCheck')" name="full"></el-tab-pane>
    </el-tabs>
    <div class="search">
      <el-form class="form" label-width="auto">
        <el-form-item size="small" :label="$t('cve.type') + '：'">
          <el-radio-group v-model="formInline.sourceType" @input ="menuClick('sourceType')">
            <el-radio-button label="CodeCheck" name="codeCheck"></el-radio-button>
            <el-radio-button label="AntiPoison" name="poisoning"></el-radio-button>
            </el-radio-group>
        </el-form-item>
        <el-form-item size="small" :label="$t('common.project') + '：'">
          <el-select v-model="formInline.projectName" size="small" @change="projectChange" clearable>
            <el-option v-for="item in formInline.projectList" :key="item" :label="renameProjectName(item)"
              :value="item">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item size="small" :label="$t('common.repo') + '：'">
          <el-select size="small" v-model="formInline.repoName" @change="repoChange" clearable>
            <el-option v-for="item in formInline.repoList" :key="item" :label="item" :value="item">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item size="small" :label="$t('daily.date') + '：'">
          <el-date-picker size="small" style="width: 380px" v-model="formInline.time" type="daterange"
            :range-separator="$t('daily.to')" :start-placeholder="$t('daily.start')" :end-placeholder="$t('daily.end')"
            value-format="yyyy-MM-dd" :picker-options="pickerOptions" @change="handleTimeChange">
          </el-date-picker>
        </el-form-item>
      </el-form>
      <el-button size="small" type="primary" @click="resetForm" style="margin-bottom:20px">{{ $t('common.reset') }}</el-button>
    </div>
  </div>
  <div class="echarts">
    <div class="column">
      <div class="title">
        <div class="subTitle">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          <span>{{ $t('board.RuleBlockRank') }}</span>
          <img src="@/majun/src/assets/images/TOP15.png" alt="" />
        </div>
        <el-select clearable size="small" v-model="columnInline.type" @change="columenChange">
          <el-option v-for="item in typeMap" :key="item.value" :label="$t(item.label)" :value="item.value"></el-option>
        </el-select>
      </div>
      <div id="column"></div>
    </div>
    <div class="pin">
      <div class="left-pin">
        <div class="title">
          <div class="subTitle">
            <div class="icons">
              <span class="blue"></span>
              <span class="black"></span>
            </div>
            {{ $t('board.ShieldingTypesDistribution') }}
          </div>
        </div>
        <div id="left-pin"></div>
      </div>
      <!-- <div class="left-pin"></div> -->
    </div>
  </div>
  <div class="bottomPart">
    <div v-if="formInline.rule" class="rule">
      <span>{{ $t('ruleConfigure.rule') }}：</span>
      <el-tag closable @close="columnClick({})">{{
        formInline.rule
      }}</el-tag>
    </div>
    <div class="all-search">
      <el-form class="form" label-width="auto">
        <el-form-item size="small" :label="$t('staticCheck.shieldingType') +'：'">
          <!-- <el-input v-model="formInline.type"></el-input> -->
          <el-select v-model="formInline.type" clearable @change="searchData">
            <el-option v-for="item in typeMap" :key="item.value" :label="$t(item.label)" :value="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item size="small" :label="$t('staticCheck.applicant') +'：'">
          <el-input v-model="formInline.applicant" :placeholder="$t('feedBack.enter')"></el-input>
        </el-form-item>
        <el-form-item size="small" :label="$t('staticCheck.reviewer') +'：'">
          <el-input v-model="formInline.reviewer" :placeholder="$t('feedBack.enter')"></el-input>
        </el-form-item>
        <el-form-item size="small" :label="$t('staticCheck.applicationReason') +'：'">
          <el-input v-model="formInline.reason" :placeholder="$t('feedBack.enter')"></el-input>
        </el-form-item>
      </el-form>
      <div>
        <el-button class="search-button" type="primary" size="small" @click="searchData">{{ $t('staticCheck.scanning.search') }}</el-button>
      </div>
    </div>
    <div>
      <majun-table :tableData="detailList"
      >
        <template v-if="isCodeCheck">
          <el-table-column :label="$t('common.project')" width="150" show-overflow-tooltip>
          <template slot-scope="{ row }">
            {{ renameProjectName(row.link.projectName) }}
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.repo')" width="200" show-overflow-tooltip>
          <template slot-scope="{ row }">
            <a :href="getRepoUrl(row.gitUrl)" target="_blank" rel="noopener noreferrer"
              style="color:#4971FF">{{ row.link.repoNameEn || '--' }}</a>
          </template>
        </el-table-column>
        <el-table-column show-overflow-tooltip :label="$t('common.branch')" width="150">
          <template slot-scope="{ row }">
            {{ row.link.git_branch || '--' }}
          </template>
        </el-table-column>
        </template>
        <template v-else>
          <el-table-column :label="$t('common.project')" width="150" show-overflow-tooltip>
          <template slot-scope="{ row }">
            {{ renameProjectName(row.project_name) }}
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.repo')" width="200" show-overflow-tooltip>
          <template slot-scope="{ row }">
            <a :href="getRepoUrl(row.gitUrl)" target="_blank" rel="noopener noreferrer"
              style="color:#4971FF">{{ row.repo_name || '--' }}</a>
          </template>
        </el-table-column>
        <el-table-column show-overflow-tooltip :label="$t('common.branch')" width="150">
          <template slot-scope="{ row }">
            {{ row.branch || '--' }}
          </template>
        </el-table-column>
        </template>
        <el-table-column show-overflow-tooltip :label="$t('daily.rule')" min-width="250">
          <template slot-scope="{ row }">
            {{ row.defectCheckerName ||row.rule_name|| '--' }}
          </template>
        </el-table-column>
        <el-table-column show-overflow-tooltip :label="$t('staticCheck.shieldingType')" width="150">
          <template slot-scope="{ row }">
            {{ formatType(row) }}
          </template>
        </el-table-column>
        <el-table-column show-overflow-tooltip :label="$t('staticCheck.file')" min-width="250">
          <template slot-scope="{ row }">
            <div style="display:flex">
              <img style="height:16px;margin:4px 2px 0 0" src="@/majun/src/assets/images/documentation/恢复文件夹.svg" alt="" />
              <p style="text-overflow: ellipsis;
                  white-space: nowrap;
                  overflow: hidden; ">
                {{ row.fileName||row.file_name||'--' }}
              </p>
            </div>
          </template>
        </el-table-column>
        <el-table-column show-overflow-tooltip :label="$t('staticCheck.applicant')" min-width="150">
          <template slot-scope="{ row }">
            {{ row.userName }}
          </template>
        </el-table-column>
        <el-table-column show-overflow-tooltip :label="$t('staticCheck.applicationReason')" min-width="150">
          <template slot-scope="{ row }">
            {{ row.reason||'--' }}
          </template>
        </el-table-column>
        <el-table-column show-overflow-tooltip :label="$t('staticCheck.time')" width="200">
          <template slot-scope="{ row }">
            {{ row.applyDate | formatTime() }}
          </template>
        </el-table-column>
        <el-table-column show-overflow-tooltip :label="$t('staticCheck.reviewer')" min-width="150">
          <template slot-scope="{ row }">
            {{ row.reviewerName }}
          </template>
        </el-table-column>
        <el-table-column show-overflow-tooltip :label="$t('staticCheck.auditTime')" width="200">
          <template slot-scope="{ row }">
            {{ row.auditDate | formatTime() }}
          </template>
        </el-table-column>
        <el-table-column show-overflow-tooltip :label="$t('platformRelease.operation')" v-if="isCodeCheck">
          <template slot-scope="{ row }">
            <el-button size="mini" type="text" @click="openDetail(row)">{{ $t('staticCheck.scanning.details') }}</el-button>
          </template>
        </el-table-column>
      </majun-table>
    </div>
    <div class="pagination">
      <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange"
        :current-page="formInline.pageNum" :page-sizes="[10, 20, 50, 100]" :page-size="formInline.pageSize"
        layout="total, sizes, prev, pager, next, jumper" :total="total" background>
      </el-pagination>
    </div>
  </div>
    <div class="majun-dialog">
      <el-dialog
        :title="$t('board.CodeDetails')"
        :visible.sync="dialogStatusVisible"
        width="1000px"
        :destroy-on-close="true"
        custom-class="backendDialog"
      >
        <el-form label-width="auto" label-position="left">
          <el-form-item :label="$t('board.PromptInformation') + '：'">
            {{ dialogForm.defectContent }}
          </el-form-item>
          <!-- <el-form-item label="代码行">
          {{dialogForm.fragment[0].lineNum}}
        </el-form-item> -->
          <el-form-item :label="$t('staticCheck.applicationReason') + '：'">
            {{ dialogForm.reason }}
          </el-form-item>
          <el-form-item :label="$t('daily.codeSegment') + '：'">
            <div class="code" v-if="
                Array.isArray(dialogForm.fragment) && dialogForm.fragment.length
              ">
              <div v-for="(item, index) in dialogForm.fragment" :key="index" class="line">
                <p class="num">{{ item.lineNum }}</p>
                <p class="line-code">
                  <span :class="[
                      item.lineNum === dialogForm.lineNumber
                        ? 'current-line'
                        : ''
                    ]" :style="computedIndent(item)">
                    {{ item.lineContent }}
                  </span>
                </p>
              </div>
            </div>
            <div v-else>
              {{ $t('CVETable.None') }}
            </div>
          </el-form-item>
        </el-form>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import { init } from 'echarts'
import { typeMap } from '../../staticCheck/staticCheck.echarts.config'
import { pinOption, columnOption } from './echartConfig'
import dayjs from 'dayjs'
import {
  getRuleCount,
  getShieldTypeCount,
  getShieldDetail,
  getSelect,
  getPoisonRuleCount,
  getPoisonShieldTypeCount,
  getPoisonShieldDetail,
  getPoisonSelect
} from '@/majun/src/api/shieldAnalysis'
import { formatTime } from '@/majun/src/filters/filters'
const pickerOptions = {
  shortcuts: [
    {
      text: '最近一个月',
      onClick (picker) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
        picker.$emit('pick', [start, end])
      }
    },
    {
      text: '最近三个月',
      onClick (picker) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
        picker.$emit('pick', [start, end])
      }
    },
    {
      text: '最近一年',
      onClick (picker) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 365)
        picker.$emit('pick', [start, end])
      }
    }
  ]
}
export default {
  data () {
    return {
      activeIndex: 'pr-codeCheck',
      typeMap,
      leftPinOption: JSON.parse(JSON.stringify(pinOption)),
      rightPinOption: JSON.parse(JSON.stringify(pinOption)),
      columnOption: JSON.parse(JSON.stringify(columnOption)),
      leftPinExample: null,
      rightPinExample: null,
      columnExample: null,
      columnData: [],
      leftPinData: [],
      ruleList: [],
      allRepo: {},
      columnInline: {
        type: ''
      },
      formInline: {
        projectList: [],
        repoList: [],
        source: 'inc',
        time: [],
        pr: '',
        type: '',
        applicant: '',
        reviewer: '',
        reason: '',
        rule: '',
        projectName: '',
        repoName: '',
        pageSize: 10,
        pageNum: 1,
        sourceType: 'CodeCheck'
      },
      total: 0,
      detailList: [],
      dialogStatusVisible: false,
      dialogForm: {},
      pickerOptions
    }
  },
  computed: {
    isCodeCheck () {
      return (this.activeIndex === 'pr-codeCheck' || this.activeIndex === 'daily-codeCheck')
    }
  },
  watch: {
    '$i18n.locale': function () {
      this.init()
    }
  },
  methods: {
    addOneTime (time) {
      return dayjs(time)
        .add(1, 'day')
        .format('YYYY-MM-DD')
    },
    menuClick (state) {
      state === 'source' && (this.formInline.sourceType = 'CodeCheck')
      const source = this.formInline.source === 'inc' ? 'pr' : 'daily'
      const sourceType = this.formInline.sourceType === 'CodeCheck' ? 'codeCheck' : 'poisoning'
      let index = source + '-' + sourceType
      this.activeIndex = index
      this.sourceSwitch()
    },
    getRepoUrl (git) {
      return git && `${git}`.replace('.git', '')
    },
    computedIndent (code) {
      const blanks = code.lineContent.match(/^\s+/g)
      if (blanks) {
        return {
          marginLeft: `${blanks.join(/\s/).length * 5}px`
        }
      }
      return false
    },
    formatType (row) {
      let data = typeMap.find(item => ~~item.value === ~~row.shieldType)
      return data ? data.label : row.shieldType
    },
    repoFullName () {
      let data = []

      return data.filter(item => item !== null)
    },
    openDetail (row) {
      this.dialogForm = row
      this.dialogStatusVisible = true
      this.addLogGlobal({
        tableName: 'shieldAnalysis_log',
        operationModule: '屏蔽分析',
        projectName: this.formInline.projectName,
        repoName: this.formInline.repoName,
        branchName: this.formInline.branchName,
        operation: '查询',
        remark: `查看文件${row.fileName}屏蔽详情`
      })
    },
    handleSizeChange (val) {
      this.formInline.pageNum = 1
      this.formInline.pageSize = val
      this.getDetail()
    },
    handleCurrentChange (val) {
      this.formInline.pageNum = val
      this.getDetail()
    },
    // 全量切换
    sourceSwitch () {
      Object.assign(this.formInline, {
        projectName: '',
        repoName: '',
        projectList: [],
        repoList: [],
        pageSize: 10,
        pageNum: 1,
        time: [],
        pr: '',
        type: '',
        applicant: '',
        reviewer: '',
        reason: '',
        rule: ''
      })
      this.columnInline.type = ''
      this.allRepo = {}
      this.init()
    },
    // 日期筛选
    handleTimeChange () {
      this.refrech()
    },
    // 获取柱状图数据
    async getColumnData () {
      const data = {
        type: this.formInline.source,
        projectName: this.formInline.projectName,
        repoName: this.formInline.repoName,
        startTime: this.formInline.time && this.formInline.time[0],
        endTime: this.formInline.time && this.addOneTime(this.formInline.time[1]),
        shieldType: this.columnInline.type
      }
      if (this.isCodeCheck) {
        this.columnData = (await getRuleCount(data)).result
      } else {
        this.columnData = (await getPoisonRuleCount(data)).result
      }
      this.columnOption.xAxis.data = []
      this.columnOption.series[0].data = []
      this.filterColumn()
    },
    // 获取饼图数据
    async getleftPinData () {
      const data = {
        type: this.formInline.source,
        projectName: this.formInline.projectName,
        repoName: this.formInline.repoName,
        startTime: this.formInline.time && this.formInline.time[0],
        endTime: this.formInline.time && this.addOneTime(this.formInline.time[1]),
        defectCheckerName: this.formInline.rule,
        shieldType: this.columnInline.type
      }
      let result = {}
      if (this.isCodeCheck) {
        result = (await getShieldTypeCount(data)).result
      } else {
        result = (await getPoisonShieldTypeCount(data)).result
      }
      this.leftPinOption.series[0].data = []
      const keys = Object.keys(result)
      keys.forEach(item => {
        let x = this.typeMap.find(element => ~~element.value === ~~item)
        x &&
          this.leftPinOption.series[0].data.push({
            name: this.$t(x.label),
            value: result[item],
            itemStyle: { color: x.color }
          })
      })
    },
    // 获取表格数据
    async getDetail () {
      let data = {
        projectName: this.formInline && this.formInline.projectName,
        repoName: this.formInline.repoName,
        type: this.formInline.source,
        defectCheckerName: this.formInline.rule,
        shieldType: this.formInline.type,
        applyUser: this.formInline.applicant,
        auditUser: this.formInline.reviewer,
        reason: this.formInline.reason,
        pageNum: this.formInline.pageNum,
        pageSize: this.formInline.pageSize,
        startTime: this.formInline.time && this.formInline.time[0],
        endTime: this.formInline.time && this.addOneTime(this.formInline.time[1])
      }
      let result = {}
      if (this.isCodeCheck) {
        result = (await getShieldDetail(data)).result
      } else {
        result = (await getPoisonShieldDetail(data)).result
      }
      this.detailList = result.shieldDetail
      this.total = result.count
    },
    // 搜索数据
    searchData () {
      this.formInline.pageNum = 1
      this.getDetail()
    },
    drawEcharts () {
      this.$nextTick(() => {
        this.initEcharts()
        this.leftPinExample && this.leftPinExample.setOption(this.leftPinOption)
        this.rightPinExample &&
          this.rightPinExample.setOption(this.rightPinOption)
        this.columnExample && this.columnExample.setOption(this.columnOption)
        this.columnExample.on('click', params => this.columnClick(params))
        this.leftPinExample.on('click', params => this.leftPinClick(params))
      })
    },
    leftPinClick (params) {
      this.formInline.type = this.typeMap.find(
        item => item.label === params.name
      ).value
      this.formInline.pageNum = 1
      this.getDetail()
    },
    async columenChange () {
      await this.getColumnData()
      await this.getleftPinData()
      this.drawEcharts()
    },
    filterColumn () {
      this.columnData.forEach(item => {
        this.columnOption.xAxis.data.push(item._id)
        this.columnOption.series[0].data.push({
          value: item.count,
          itemStyle: {
            color: '#A9BAF0'
          },
          emphasis: {
            itemStyle: {
              color: '#4971ff'
            }
          }
        })
      })
    },
    setColumnOption () {
      const dataIndex = this.columnOption.xAxis.data.findIndex(
        item => item === this.formInline.rule
      )
      this.columnOption.series[0].data.forEach(
        (item, index) =>
          (item.itemStyle.color = index === dataIndex ? '#5476E2' : '#A9BAF0')
      )
      this.columnExample.setOption(this.columnOption)
    },
    async columnClick (params) {
      this.formInline.rule = params.name
      this.setColumnOption()
      await this.getleftPinData()
      this.leftPinExample.setOption(this.leftPinOption)
      this.formInline.pageNum = 1
      this.getDetail()
    },
    initEcharts () {
      if (this.leftPinExample) {
        this.leftPinExample.dispose()
        this.leftPinExample = null
      }
      if (this.rightPinExample) {
        this.rightPinExample.dispose()
        this.rightPinExample = null
      }
      if (this.columnExample) {
        this.columnExample.dispose()
        this.columnExample = null
      }
      const leftPinElement = document.getElementById('left-pin')
      this.leftPinExample = leftPinElement ? init(leftPinElement) : null
      const rightPinElement = document.getElementById('right-pin')
      this.rightPinExample = rightPinElement ? init(rightPinElement) : null
      const columnElement = document.getElementById('column')
      this.columnExample = columnElement ? init(columnElement) : null
    },
    async getRepo () {
      const typeMap = {
        'pr-codeCheck': 'inc',
        'pr-poisoning': 'poisoning-pr',
        'daily-codeCheck': 'full',
        'daily-poisoning': 'poisoning'
      }

      if (this.activeIndex === 'pr-codeCheck' || this.activeIndex === 'daily-codeCheck') {
        const { result } = await getSelect({
          type: typeMap[this.activeIndex]
        })
        result.forEach(item => {
          this.formInline.projectList.push(...Object.keys(item.resultMap))
        })
      } else {
        const { result } = await getPoisonSelect({
          type: typeMap[this.activeIndex]
        })
        result.forEach(item => {
          this.formInline.projectList.push(...Object.keys(item.resultMap))
          Object.assign(this.allRepo, item.resultMap)
        })
      }
    },
    async projectChange () {
      this.formInline.repoList = []
      this.formInline.repoName = ''
      if (this.activeIndex === 'pr-codeCheck' || this.activeIndex === 'daily-codeCheck') {
        const {result} = await getSelect({
          type: 'code_detail',
          isTrue: this.formInline.source === 'full',
          projectName: this.formInline.projectName
        })
        this.allRepo = (result[0] || {}).resultMap
        this.formInline.repoList = Object.keys(
          this.formInline.projectName ? this.allRepo[this.formInline.projectName] : {}
        )
      } else {
        this.allRepo[this.formInline.projectName] &&
        (this.formInline.repoList = Object.keys(
          this.allRepo[this.formInline.projectName]
        ))
      }
      this.refrech()
    },
    repoChange () {
      this.refrech()
    },
    async refrech () {
      this.formInline.rule = ''
      this.formInline.pageNum = 1
      this.getDetail()
      await this.getColumnData()
      await this.getleftPinData()
      this.drawEcharts()
    },
    resetForm () {
      Object.assign(this.formInline, {
        projectName: '',
        repoName: '',
        repoList: [],
        pageSize: 10,
        pageNum: 1,
        pr: '',
        type: '',
        applicant: '',
        reviewer: '',
        reason: '',
        rule: ''
      })
      let date = new Date()
      let preDate = date.getTime() - 1000 * 60 * 60 * 24 * 90
      this.formInline.time = [
        formatTime(preDate, 'YYYY-MM-DD'),
        formatTime(date, 'YYYY-MM-DD')
      ]
      this.refrech()
    },
    async init () {
      let date = new Date()
      let preDate = date.getTime() - 1000 * 60 * 60 * 24 * 90
      this.formInline.time = [
        formatTime(preDate, 'YYYY-MM-DD'),
        formatTime(date, 'YYYY-MM-DD')
      ]
      this.getRepo()
      this.getDetail()
      this.addLogGlobal({
        tableName: 'shieldAnalysis_log',
        operationModule: '屏蔽分析',
        projectName: this.formInline.projectName,
        repoName: this.formInline.repoName,
        branchName: this.formInline.branchName,
        operation: '查询',
        remark: '查看屏蔽分析页面'
      })
      await this.getColumnData()
      await this.getleftPinData()
      this.drawEcharts()
      this.columnOption.xAxis.axisLabel.formatter = value =>
        value.length > 10 ? `${value.slice(0, 10)}...` : value
      this.columnOption.yAxis.name = this.$t('board.shieldNum')
    },
    resizeEcharts () {
      this.drawEcharts()
    }
  },
  beforeDestroy () {
    this.leftPinExample && this.leftPinExample.dispose()
    this.columnExample && this.columnExample.dispose()
    window.removeEventListener('resize', this.resizeEcharts)
  },
  mounted () {
    window.addEventListener('resize', this.resizeEcharts)
    this.init()
  }
}
</script>

<style lang="less" scoped>
.shield-analysis {
  .topPart{
    background-color: #ffffff;
    border-radius: 12px;
    margin-bottom: 16px;
  }
  .bottomPart{
    background-color: #ffffff;
    padding: 16px 20px;
    border-radius: 12px;
    margin-top: 16px;
  }
  .el-menu-header{
    margin: -10px 0 10px;
  }
  .majun-dialog {
    .code {
      padding: 4px 0;
      margin-top: 4px;
      border: 1px solid #ccc;
      overflow-x: auto;
      text-overflow: ellipsis;
      white-space: nowrap;
      .line {
        display: flex;
        .num {
          flex-shrink: 0;
          width: 40px;
          height: 24px;
          border-right: 1px solid #dcdfe6;
          font-size: 12px;
          color: #8a8e99;
          text-align: center;
          line-height: 24px;
        }
        .line-code {
          height: 24px;
          line-height: 24px;
          flex: 1;
          padding: 0px;
          padding-left: 20px;
        }
      }
      .current-line {
        background: #ec8c45;
      }
    }
  }
  height: 100%;
  overflow-y: auto;
  .search {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 20px 0 10px;
    // margin: 2px 0 2px -16px;
    .form {
      display: flex;
    }
  }
  .echarts {
    display: flex;
    justify-content: space-between;
    background-color: #ffffff;
    padding: 16px 20px;
    border-radius: 12px;
    .title {
      height: 56px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 12px 0 16px;
      border-bottom: 1px solid #EBEBEB;
      .subTitle{
        display: flex;
        align-items: center;
        color: #191A35;
        font-weight: bold;
        font-size: 16px;
        .icons{
          display: flex;
          align-items: center;
          padding-right: 8px;
          span{
            display: inline-block;
            height: 14px;
            width: 14px;
            border-radius: 50%;
            &.blue{
              background-color: #4971FF;
            }
            &.black{
              background-color: #021457;
              margin-left: -7px;
            }
          }
        }
        img {
          width: 74px;
          height: 18px;
          margin-left: 10px;
        }
      }
    }
    .column {
      width: calc(50% - 10px);
      border-radius: 12px;
      border: 1px solid #CFD5E3;
      #column {
        height: 350px;
      }
    }
    .pin {
      border-radius: 12px;
      border: 1px solid #CFD5E3;
      width: calc(50% - 10px);
      #left-pin {
        height: 350px;
      }
    }
  }
  .rule {
    color: #000000;
    font-size: 16px;
    font-weight: bold;
    display: flex;
    align-items: center;
    margin-bottom: 20px;
    .el-tag{
      height: 34px;
      line-height: 34px;
      background-color: #EEF1FE;
      border: 1px solid #DBE4FF;
      border-radius: 4px;
      font-size: 14px;
      color: #5476E2;
      font-weight: normal;
      max-width: calc(100% - 60px);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
  .all-search {
    display: flex;
    margin-bottom: 15px;
    .form {
      display: flex;
      margin: 0px 0 0 -17px;
    }
    .search-button {
      display: inline-block;
      margin-left: 10px;
    }
  }
  .pagination {
    text-align: right;
    margin-top: 15px;
  }
}
</style>
<style lang="less">
.shield-analysis {
  .el-menu-item {
    font-size: 16px;
    // padding: 0;
    // margin: 0 20px;
    &.is-active {
      color: #4971ff !important;
    }
    &:hover {
      color: #4971ff;
    }
  }
  .el-tabs{
    .el-tabs__header{
      margin-bottom: 20px;
      .el-tabs__item{
        font-size: 16px;
        color: #191A35;
        font-weight: 500;
        padding: 10px 20px !important;
        height: auto;
        &.is-active{
          color: #4971FF;
          font-weight: bold;
        }
      }
      .el-tabs__nav-wrap::after{
        background-color: #EEF0F1;
        height: 1px;
      }
    }
  }
  .el-form{
    .el-form-item{
      margin-right: 20px;
      .el-form-item__label{
        padding: 0;
        color: #666666;
        line-height: 34px;
      }
    }
  }
  .el-radio-group{
    .el-radio-button{
      .el-radio-button__inner{
        font-size: 14px;
        color: #000000;
      }
      &.is-active{
        .el-radio-button__inner{
          font-size: 14px;
          color: #ffffff;
        }
      }
    }

  }
  .el-table {
    // tr > th:first-of-type,
    // tr > td:first-of-type {
    //   border-top-left-radius: 12px;
    //   border-bottom-left-radius: 12px;
    // }
    // tr > th:last-of-type,
    // tr > td:last-of-type {
    //   border-top-right-radius: 12px;
    //   border-bottom-right-radius: 12px;
    // }
    .el-table__row > td {
      // border: none;
      border-color: #eef0f1;
    }
    // .el-table::before {
    //   //去掉最下面的那一条线
    //   height: 0px;
    // }
  }
  // .form{
  //   .el-form-item{
  //     width: 200px;
  //   }
  // }
}
</style>
