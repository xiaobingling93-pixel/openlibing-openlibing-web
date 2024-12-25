<template>
  <div class="container-pipeline cve-container">
    <el-tabs v-model="activeName" class="tabs-children">
      <el-tab-pane :label="$t('common.codeGateWay')" name="codeGateWay">
        <div class="header">
          <el-form
            class="header-form"
            style="display:flex"
            label-position="left"
            label-width="auto"
            :model="MrFormInline"
          >
            <el-form-item class="select-item" :label="$t('common.project')">
              <el-cascader
                @change="handleSelectPro"
                :options="domainList"
                v-model="domainProjectMr"
                :show-all-levels="false"
                :props="{ expandTrigger: 'hover' }"
              ></el-cascader>
            </el-form-item>
            <el-form-item :label="$t('common.repo')" class="select-item">
              <el-select
                filterable
                v-model="MrFormInline.repoName"
                @change="handleRepoChanged"
                style="width: 250px"
                :placeholder="$t('home.hint.plzSelectRepo')"
                clearable
              >
                <el-option
                  @click.native="handleSelectRepo"
                  v-for="(item, index) of repoList"
                  :key="`${item}/${index}`"
                  :label="item"
                  :value="item"
                >
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item class="select-item" :label="$t('common.branch')">
              <el-select
                filterable
                style="width: 250px"
                @change="handleBranchChanged"
                v-model="MrFormInline.branch"
                :placeholder="$t('home.hint.plzSelectBranch')"
                clearable
              >
                <el-option
                  @click.native="handleSelectBranch(item)"
                  v-for="(item, index) in branchOptions"
                  :key="`${item}/${index}`"
                  :label="item"
                  :value="item"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-form>
          <div
            :class="[
              windowWidth > 1300 ? 'datePicker' : 'datePickerFlex',
              'date'
            ]"
          >
            <el-date-picker
              v-model="MrFormInline.time"
              type="daterange"
              ref="picker"
              :range-separator="$t('daily.to')"
              :start-placeholder="$t('daily.start')"
              :end-placeholder="$t('daily.end')"
              value-format="yyyy-MM-dd HH:mm:ss"
              @change="handleTimeChange"
            >
            </el-date-picker>
            <div class="dateChoice">
              <div
                :class="{ active: dateClick == date.value }"
                @click="handleDateSet(date, 'mr')"
                v-for="date of dateSet"
                :key="date.value"
                >
                  {{ $t(date.label) }}
                </div
              >
            </div>
          </div>
        </div>
        <div class="code-gateway-container cve-table">
          <el-table
            :data="codecheckList"
            stripe
            border
            class="list"
            ref="buildsRef"
            @sort-change="sortMethod"
          >
            <template slot="empty">
              <Empty />
            </template>
            <el-table-column :label="$t('common.project')">
              <template slot-scope="scope">
                <div class="center">
                  {{ renameProjectName(scope.row.projectName) || '--' }}
                </div>
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.repo')">
              <template slot-scope="scope">
                <div class="center">
                  {{ scope.row.repoNameEn || '--' }}
                </div>
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.branch')" width="120px">
              <template slot-scope="scope">
                <div class="center">
                  {{ scope.row.gitBranch || '--' }}
                </div>
              </template>
            </el-table-column>
            <el-table-column :label="$t('home.trigger')">
              <template slot-scope="scope">
                <div class="center">
                  {{ scope.row.owner || '--' }}
                </div>
              </template>
            </el-table-column>
            <el-table-column :label="$t('statistic.prCount')" sortable="custom">
              <template slot-scope="scope">
                <div class="center">
                  {{ scope.row.prCommitNum || '--' }}
                </div>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('statistic.eventTriggerNum')"
              sortable="custom"
            >
              <template slot-scope="scope">
                <div class="center">
                  {{ scope.row.eventTriggerNum || '--' }}
                </div>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('statistic.eventFailNum')"
              sortable="custom"
            >
              <template slot-scope="scope">
                <div class="center">
                  {{ scope.row.eventFailNum || '--' }}
                </div>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('statistic.prCommitAvg')"
              sortable="custom"
              width="180"
            >
              <template slot-scope="scope">
                <div class="center">
                  {{
                    (scope.row.prCommitAvg && scope.row.prCommitAvg.toString().includes('.')
                      ? scope.row.prCommitAvg.toFixed(2)
                      : scope.row.prCommitAvg) || '--'
                  }}
                </div>
              </template>
            </el-table-column>
            <el-table-column
              width="200"
              :label="$t('statistic.prFailAvg')"
              sortable="custom"
            >
              <template slot-scope="scope">
                <div class="center">
                  {{
                    (scope.row.prFailAvg && scope.row.prFailAvg.toString().includes('.')
                      ? scope.row.prFailAvg.toFixed(2)
                      : scope.row.prFailAvg) || '--'
                  }}
                </div>
              </template>
            </el-table-column>
            <el-table-column
              sortable="custom"
              :label="$t('statistic.successRate')"
            >
              <template slot-scope="scope">
                <div class="center">
                  {{
                    scope.row.successRate
                      ? isInteger(scope.row.successRate) + '%'
                      : '0'
                  }}
                </div>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
            @size-change="handleEventSizeChange"
            @current-change="handleEventCurrentChange"
            :current-page="MrFormInline.codecheckPageNum"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="MrFormInline.codecheckPageSize"
            :total="MrFormInline.codecheckTotal"
            background
            layout="total, sizes, prev, pager, next , jumper"
            class="pagination center"
          >
          </el-pagination>
        </div>
      </el-tab-pane>
      <el-tab-pane :label="$t('common.dailyBuild')" name="dailyBuild">
        <div class="header">
          <el-form
            class="header-form"
            style="display:flex"
            label-position="left"
            label-width="auto"
            :model="dailyMrFormInline"
          >
            <el-form-item class="select-item" :label="$t('common.project')">
              <el-cascader
                @change="dailyHandleSelectPro"
                :options="domainList"
                v-model="domainProjectDailyMr"
                :show-all-levels="false"
                :props="{ expandTrigger: 'hover' }"
              ></el-cascader>
            </el-form-item>
            <el-form-item :label="$t('common.repo')" class="select-item">
              <el-select
                filterable
                v-model="dailyMrFormInline.repoName"
                @change="dailyHandleRepoChanged"
                style="width: 250px"
                :placeholder="$t('home.hint.plzSelectRepo')"
                clearable
              >
                <el-option
                  @click.native="dailyHandleSelectRepo(item)"
                  v-for="(item, index) of dailyRepoOptions"
                  :key="`${item}/${index}`"
                  :label="item"
                  :value="item"
                >
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item class="select-item" :label="$t('common.branch')">
              <el-select
                filterable
                style="width: 250px"
                @change="dailyHandleBranchChanged"
                v-model="dailyMrFormInline.branch"
                :placeholder="$t('home.hint.plzSelectBranch')"
                clearable
              >
                <el-option
                  @click.native="dailyHandleSelectBranch(item)"
                  v-for="(item, index) in daiLyBranchOptions"
                  :key="`${item}/${index}`"
                  :label="item"
                  :value="item"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-form>
          <div
            :class="[
              windowWidth > 1300 ? 'datePicker' : 'datePickerFlex',
              'date'
            ]"
          >
            <el-date-picker
              v-model="dailyMrFormInline.time"
              type="daterange"
              ref="picker"
              :range-separator="$t('daily.to')"
              :start-placeholder="$t('daily.start')"
              :end-placeholder="$t('daily.end')"
              value-format="yyyy-MM-dd HH:mm:ss"
              @change="dailyHandleTimeChange"
            >
            </el-date-picker>
            <div class="dateChoice">
              <div
                :class="{ active: dateClick == date.value }"
                @click="handleDateSet(date, 'daily')"
                v-for="date of dateSet"
                :key="date.value"
                >
                  {{ $t(date.label) }}
                </div
              >
            </div>
          </div>
        </div>
        <div class="dayli-build">
          <div class="left cve-table">
            <el-table
              :data="buildList"
              stripe
              border
              class="list"
              style="width: 100%"
              ref="buildsRef"
              @sort-change="sortBuildMethod"
            >
              <template slot="empty">
                <Empty />
              </template>
              <el-table-column :label="$t('common.project')">
                <template slot-scope="scope">
                  <div class="center">
                    {{ renameProjectName(scope.row.projectName) }}
                  </div>
                </template>
              </el-table-column>
              <el-table-column :label="$t('common.repo')">
                <template slot-scope="scope">
                  <div class="center">
                    {{ scope.row.repoName }}
                  </div>
                </template>
              </el-table-column>
              <el-table-column :label="$t('common.branch')">
                <template slot-scope="scope">
                  <div class="center">
                    {{ scope.row.branch || '--' }}
                  </div>
                </template>
              </el-table-column>

              <el-table-column :label="$t('statistic.failProblem')">
                <el-table-column
                  :label="$t('statistic.service')"
                  sortable="custom"
                >
                  <template slot-scope="scope">
                    <div class="center">
                      {{ scope.row.businessFailCount || '0' }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column
                  :label="$t('statistic.tool')"
                  sortable="custom"
                >
                  <template slot-scope="scope">
                    <div class="center">
                      {{ scope.row.toolFailCount || '0' }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column
                  :label="$t('statistic.environment')"
                  sortable="custom"
                >
                  <template slot-scope="scope">
                    <div class="center">
                      {{ scope.row.environmentFailCount || '0' }}
                    </div>
                  </template>
                </el-table-column>
              </el-table-column>
            </el-table>
            <el-pagination
              @size-change="handleBuildSizeChange"
              @current-change="handleBuildCurrentChange"
              :current-page="dailyMrFormInline.buildPageNum"
              :page-sizes="[10, 20, 50, 100]"
              :page-size="dailyMrFormInline.buildPageSize"
              :total="dailyMrFormInline.buildTotal"
              background
              layout="total, sizes, prev, pager, next , jumper"
              class="pagination center"
            >
            </el-pagination>
          </div>
          <div class="right">
            <section class="dayli-build-panel" v-if="echartDivShow">
              <div :class="['left']">
                <div class="title">
                  <div class="icons">
                    <span class="blue"></span>
                    <span class="black"></span>
                  </div>
                  {{ $t('statistic.summarizationChart') }}
                </div>
                <div v-if="echartsShow" class="que" ref="que"></div>
                <div class="no-data" v-else>
                  <div>
                    <i class="circle success"></i>
                    <span style="font-size:14px;"
                      >{{ $t('statistic.success') }}&nbsp;&nbsp;&nbsp;&nbsp;<b
                        >0</b
                      ></span
                    >
                  </div>
                  <div>
                    <i class="circle failed"></i>
                    <span style="font-size:14px;"
                      >{{ $t('statistic.failed') }}&nbsp;&nbsp;&nbsp;&nbsp;<b
                        >0</b
                      ></span
                    >
                  </div>
                  <div>
                    <i class="circle service"></i>
                    <span
                      >{{ $t('statistic.service') }}&nbsp;&nbsp;&nbsp;&nbsp;<b
                        >0</b
                      ></span
                    >
                  </div>
                  <div>
                    <i class="circle environment"></i>
                    <span
                      >{{
                        $t('statistic.environment')
                      }}&nbsp;&nbsp;&nbsp;&nbsp;<b>0</b></span
                    >
                  </div>
                  <div>
                    <i class="circle tool"></i>
                    <span
                      >{{ $t('statistic.tool') }}&nbsp;&nbsp;&nbsp;&nbsp;<b
                        >0</b
                      ></span
                    >
                  </div>
                </div>
              </div>
              <div class="right">
                <div class="title">
                  <div class="icons">
                    <span class="blue"></span>
                    <span class="black"></span>
                  </div>{{ $t('statistic.trendChart') }}
                </div>
                <div class="trend"></div>
              </div>
            </section>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script>
import { init } from 'echarts'
import dayjs from 'dayjs'
import {
  getBuildResults,
  getEventBuildResults,
  getStatisticSelect
} from '../../api/home'
import { mapGetters } from 'pinia'
import {
  severityOptConstructor,
  getEventCol,
  DaylibuildTrendOptions,
  getDays,
  dateSet,
  getBuildCol
} from '../staticCheck/staticCheck.echarts.config'
import Empty from '@/majun/src/components/Empty.vue'
const formaProperty = {
  projectName: '',
  branch: '',
  committer: '',
  time: '',
  repoName: '',
  codecheckPageNum: 1,
  codecheckPageSize: 10,
  codecheckTotal: 0,
  buildPageNum: 1,
  buildPageSize: 10,
  buildTotal: 1,
  sortType: '',
  sortField: ''
}
export default {
  name: 'Statictis',
  data () {
    return {
      dateSet,
      dashboardShow: false,
      dateClick: null,
      activeName: 'codeGateWay',
      echartDivShow: false,
      severityInstance: null,
      trendInstance: null,
      severityOptions: null,
      trendOptions: null,
      echartsShow: false,
      MrFormInline: { ...formaProperty },
      dailyMrFormInline: { ...formaProperty },
      dailyDeviceLevelOptions: [],
      daiLyBranchOptions: [],
      dailyRepoOptions: [],
      codecheckList: [],
      buildList: [],
      projectOptions: [],
      branchOptions: [],
      repoList: [],
      windowWidth: document.body.clientWidth,
      isDisabled: false,
      selectAllList: [],
      targetDomain: {},
      domainList: [],
      domainProjectMr: [],
      domainProjectDailyMr: []
    }
  },
  components: { Empty },
  computed: {
    ...mapGetters(['getLanguage', 'getUser', 'getCommunity']),
    isInteger () {
      // 精度处理
      return vlaue => {
        let comResult = (vlaue * 100).toFixed(2)
        let splitKey = comResult.split('.')
        let keyOne = splitKey[1]
        if (keyOne && keyOne[0] === '0' && keyOne[1] === '0') {
          return parseInt(comResult)
        } else if (keyOne && keyOne[0] !== '0' && keyOne[1] === '0') {
          return splitKey[0] + '.' + keyOne[0]
        }
        return comResult
      }
    }
  },
  watch: {
    '$i18n.locale': {
      handler () {
        this.getBuildResults()
        this.getEventBuildResults()
      },
      deep: true
    },
    activeName (val) {
      if (val === 'dailyBuild') {
        this.echartDivShow = true
        this.dateClick = null
        this.$nextTick(() => {
          this.initEcharts()
          this.drawEcharts()
        })
        this.init('build')
      } else {
        this.echartDivShow = false
        this.init('inc')
      }
    },
    resizeHandle () {
      this.windowWidth = document.body.clientWidth
      this.initSevertyEcharts()
      this.initTrendEcharts()
      this.renderSeverityEcharts()
      this.renderTrendEcharts()
    }
  },
  async mounted () {
    this.dashboardShow = true
    if (this.dashboardShow) {
      this.getStatisticCommunity(this.getCommunity)
      await this.init('inc')
      window.addEventListener('resize', this.resizeHandle)
    }
  },
  beforeDestroy () {
    this.severityInstance && this.severityInstance.dispose()
    this.trendInstance && this.trendInstance.dispose()
    window.removeEventListener('resize', this.resizeHandle)
  },
  methods: {
    getStatisticCommunity (community) {
      if (community) {
        this.isDisabled = true
        if (this.activeName === 'codeGateWay') {
          this.handleInitMrTime()
          this.MrFormInline.projectName = community[1]
          this.handleSelectPro({
            domainName: community[0],
            communityName: community[1]
          })
        } else {
          this.dailyMrFormInline.projectName = community[1]
          this.dailyHandleSelectPro({
            domainName: community[0],
            communityName: community[1]
          })
        }
      }
    },
    handleInitMrTime () {
      this.dateClick = 30
      const endTime = `${dayjs().format('YYYY-MM-DD')} 00:00:00`
      const startTime =
        dayjs()
          .subtract(this.dateClick, 'day')
          .format('YYYY-MM-DD') +
        ' ' +
        '00:00:00'
      this.MrFormInline.time = [startTime, endTime]
    },
    dailyHandleSelectBranch () {
      this.getBuildResults()
    },
    dailyHandleSelectRepo (repo) {
      this.dailyMrFormInline.branch = ''
      let { resultMap } = this.targetDomain
      let { projectName, repoName } = this.dailyMrFormInline
      this.daiLyBranchOptions =
        resultMap &&
        resultMap[projectName] &&
        this.sortGlobal(resultMap[projectName][repoName])

      this.getBuildResults()
    },

    dailyHandleSelectPro (project) {
      const domainName = project[0]
      const communityName = project[1]
      this.dailyMrFormInline.projectName = communityName

      this.dailyRepoOptions = []
      this.dailyMrFormInline.repoName = ''
      this.targetDomain = this.selectAllList.find(k => k.domain === domainName)
      let { resultMap } = this.targetDomain
      Object.keys(resultMap).forEach(i => {
        if (i === communityName) {
          this.dailyRepoOptions = this.sortGlobal(Object.keys(resultMap[i]))
        }
      })
      this.daiLyBranchOptions = []
      this.dailyMrFormInline.branch = ''
      this.dailyMrFormInline.repoName = ''

      this.getBuildResults()
    },

    sortMethod (val) {
      for (const item of getEventCol) {
        if (item.colName.indexOf(val.column.label) !== -1) {
          this.MrFormInline.sortField = item.value
          if (val.order) {
            this.MrFormInline.sortType = 'ASC'
            if (val.order === 'descending') {
              this.MrFormInline.sortType = 'DESC'
            }
          } else {
            this.MrFormInline.sortType = ''
          }
        }
      }
      this.getEventBuildResults(true)
    },
    sortBuildMethod (val) {
      for (const item of getBuildCol) {
        if (item.colName.indexOf(val.column.label) !== -1) {
          this.MrFormInline.sortField = item.value
          if (val.order) {
            this.MrFormInline.sortType = 'ASC'
          } else if (val.order === 'descending') {
            this.MrFormInline.sortType = 'DESC'
          } else {
            this.MrFormInline.sortType = ''
          }
        }
      }
      this.getBuildResults()
    },
    setEchartsName () {
      this.severityOptions = severityOptConstructor(this.isTemlateMode, true)
      this.trendOptions = { ...DaylibuildTrendOptions }
      this.trendOptions.xAxis.data = [...getDays()]
      this.severityOptions.legend.data.forEach(i => {
        i.name = this.$t(i.name)
      })
      this.severityOptions.series[0].data.forEach(k => {
        k.name = this.$t(k.name)
      })
      this.severityOptions.series[1] &&
        this.severityOptions.series[1].data.forEach(k => {
          k.name = this.$t(k.name)
        })
      this.trendOptions.legend.data = this.trendOptions.legend.data.map(i => {
        return this.$t(i)
      })
      this.trendOptions.series.forEach(k => {
        k.name = this.$t(k.name)
      })
    },
    handleDateSet (date, type) {
      this.dateClick = date.value
      const end = `${dayjs().format('YYYY-MM-DD')} 00:00:00`
      let start =
        dayjs()
          .subtract(date.value, 'day')
          .format('YYYY-MM-DD') +
        ' ' +
        '00:00:00'
      if (type === 'mr') {
        this.MrFormInline.time = [start, end]
        this.mrReset()
      } else {
        this.dailyMrFormInline.time = [start, end]
        this.dailyReset()
      }
    },
    // 门禁检查表格数据
    async getEventBuildResults (isDrawEcharts) {
      try {
        const {
          codecheckPageSize,
          codecheckPageNum,
          projectName,
          branch,
          time,
          committer,
          sortField,
          sortType,
          repoName
        } = this.MrFormInline
        const startTime = (time && time[0]) || ''
        const endTime = (time && time[1]) || ''
        const { result } = await getEventBuildResults({
          pageSize: codecheckPageSize,
          pageNum: codecheckPageNum,
          projectName,
          branch,
          committer,
          startTime,
          endTime,
          sortField,
          sortType,
          repoName
        })
        this.$close()
        if (result) {
          const { total, resultList } = result
          this.codecheckList = resultList
          this.MrFormInline.codecheckTotal = total
        }
      } catch (err) {
        this.$close()
      }
    },
    // 每日构建 图表信息数据
    async getBuildResults () {
      try {
        this.setEchartsName()
        const {
          buildPageSize,
          buildPageNum,
          projectName,
          branch,
          sortField,
          sortType,
          time,
          repoName
        } = this.dailyMrFormInline
        const startTime = (time && `${new Date(time[0]).getTime()}`) || ''
        const endTime = (time && `${new Date(time[1]).getTime()}`) || ''
        this.$close()
        const { result } = await getBuildResults({
          pageSize: buildPageSize,
          pageNum: buildPageNum,
          projectName,
          branch,
          sortField,
          startTime,
          endTime,
          sortType,
          repoName
        })
        if (result) {
          this.echartsDataMarge(result)
        }
      } catch (err) {
        this.$close()
      }
    },
    echartsDataMarge (result) {
      const {
        total,
        resultList,
        buildSuccessTotal,
        businessTotal,
        environmentTotal,
        toolTotal,
        businessOneWeekData,
        environmentOneWeekData,
        toolOneWeekData
      } = result
      this.buildList = [...resultList]
      if (
        buildSuccessTotal + businessTotal + environmentTotal + toolTotal ===
        0
      ) {
        this.echartsShow = false
        this.buildList = []
        this.severityInstance.dispose()
        this.trendInstance.dispose()
        return
      }
      this.echartsShow = true
      this.trendOptions.series[0].data = businessOneWeekData
      this.trendOptions.series[1].data = environmentOneWeekData
      this.trendOptions.series[2].data = toolOneWeekData
      this.handleSeverityOptions(result)
      this.trendOptions.xAxis.data = [...getDays()]
      this.dailyMrFormInline.buildTotal = total
      this.initEcharts()
      this.drawEcharts()
    },

    handleSeverityOptions (result) {
      const {
        buildSuccessTotal,
        businessTotal,
        environmentTotal,
        toolTotal
      } = result
      this.severityOptions.series[0].data[0].value = buildSuccessTotal
      this.severityOptions.series[0].data[1].value =
        businessTotal + environmentTotal + toolTotal
      if (businessTotal + environmentTotal + toolTotal === 0) {
        this.severityOptions.series[0].data.pop()
        this.severityOptions.series[0].label.position = 'center'
      }
      this.severityOptions.legend.formatter = name => {
        let str = ''
        const curTotal = buildSuccessTotal + businessTotal + environmentTotal + toolTotal
        if (name === this.$t('statistic.success')) {
          str += `${name}   ${Math.round(
            (buildSuccessTotal / curTotal) * 10000
          ) / 100.0}%  |  ${buildSuccessTotal}`
        }
        if (name === this.$t('statistic.failed')) {
          str += `${name}   ${Math.round(
            ((businessTotal + environmentTotal + toolTotal) / curTotal) * 10000
          ) / 100.0}%  |  ${businessTotal + environmentTotal + toolTotal}`
        }
        if (name === this.$t('statistic.service')) {
          str += `${name}    ${Math.round((businessTotal / curTotal) * 10000) /
            100.0}%  |  ${businessTotal}`
        }
        if (name === this.$t('statistic.environment')) {
          str += `${name}    ${Math.round(
            (environmentTotal / curTotal) * 10000
          ) / 100.0}%  |  ${environmentTotal}`
        }
        if (name === this.$t('statistic.tool')) {
          str += `${name}    ${Math.round((toolTotal / curTotal) * 10000) /
            100.0}%  |  ${toolTotal}`
        }
        return str
      }
      this.severityOptions.series[1].data.forEach(element => {
        Object.keys(result).forEach(i => {
          if (element.key === i) {
            element.value = result[i]
          }
        })
      })
    },

    handleBuildSizeChange (val) {
      this.dailyMrFormInline.buildPageNum = 1
      this.dailyMrFormInline.buildPageSize = val
      this.getBuildResults()
    },
    handleEventSizeChange (val) {
      this.MrFormInline.codecheckPageNum = 1
      this.MrFormInline.codecheckPageSize = val
      this.getEventBuildResults()
    },
    handleEventCurrentChange (val) {
      this.MrFormInline.codecheckPageNum = val
      this.getEventBuildResults()
    },
    handleBuildCurrentChange (val) {
      this.dailyMrFormInline.buildPageSize = val
      this.getBuildResults()
    },
    async init (type) {
      try {
        let data = { type }
        let { result } = await getStatisticSelect(data)
        if (result && Array.isArray(result) && result.length) {
          this.selectAllList = result
          // 领域、社区信息
          this.domainList = result.map(k => {
            let domain = {
              value: k.domain,
              label: this.renameProjectName(k.domain)
            }
            domain.children = []
            if (k.resultMap) {
              Object.keys(k.resultMap).forEach(i => {
                domain.children.push({ value: i, label: this.renameProjectName(i) })
              })
            }
            return domain
          })
        }
      } catch (err) {
        this.lock = false
      }
    },

    handleProChanged () {
      if (!this.MrFormInline.projectName) {
        this.MrFormInline.repoName = ''
        this.repoList = []
        this.branchOptions = []
        this.MrFormInline.branch = ''
        this.mrReset()
      }
    },
    dailyHandleProChanged () {
      if (!this.dailyMrFormInline.projectName) {
        this.dailyMrFormInline.repoName = ''
        this.dailyRepoOptions = []
        this.daiLyBranchOptions = []
        this.dailyMrFormInline.branch = ''
        this.dailyReset()
      }
    },
    dailyHandleRepoChanged () {
      if (!this.dailyMrFormInline.repoName) {
        this.daiLyBranchOptions = []
        this.dailyMrFormInline.branch = ''
        this.dailyReset()
      }
    },
    dailyHandleBranchChanged () {
      if (!this.dailyMrFormInline.branch) {
        this.dailyReset()
      }
    },
    handleRepoChanged () {
      if (!this.MrFormInline.repoName) {
        this.MrFormInline.branch = ''
        this.branchOptions = []
        this.mrReset()
      }
    },
    handleBranchChanged () {
      if (!this.MrFormInline.branch) {
        this.mrReset()
      }
    },
    mrReset () {
      this.codecheckList = []
      this.MrFormInline.pageNum = 1
      this.MrFormInline.sortType = ''
      this.MrFormInline.sortField = ''

      this.getEventBuildResults()
    },
    dailyReset () {
      this.buildList = []
      this.dailyMrFormInline.pageNum = 1
      this.dailyMrFormInline.sortType = ''
      this.dailyMrFormInline.sortField = ''
      this.getBuildResults()
    },
    async handleSelectPro (project) {
      const domainName = project[0]
      const communityName = project[1]
      this.MrFormInline.projectName = communityName
      const { result } = await getStatisticSelect({
        type: 'code_detail',
        isTrue: false,
        projectName: communityName
      })
      this.selectAllList = result
      this.repoList = []
      this.targetDomain = this.selectAllList.find(k => k.domain === domainName)
      let { resultMap } = this.targetDomain
      Object.keys(resultMap).forEach(i => {
        if (i === communityName) {
          this.repoList = this.sortLetterGlobal(Object.keys(resultMap[i]))
        }
      })
      this.branchOptions = []
      this.MrFormInline.branch = ''
      this.MrFormInline.repoName = ''
      this.mrReset()
    },
    handleSelectRepo () {
      this.sigList = this.branchOptions = []
      this.MrFormInline.sigName = ''
      this.MrFormInline.branch = ''
      let { resultMap } = this.targetDomain
      let { projectName, repoName } = this.MrFormInline
      this.branchOptions =
        resultMap &&
        resultMap[projectName] &&
        this.sortGlobal(resultMap[projectName][repoName])
      this.mrReset()
    },
    handleSelectBranch () {
      this.mrReset()
    },

    dailyHandleTimeChange (val) {
      if (!val) this.dateClick = null
      this.dailyReset()
    },
    handleTimeChange (val) {
      if (!val) {
        this.dateClick = null
      } else {
        this.dateClick = dayjs(val[1]).diff(dayjs(val[0], 'day'))
      }
      this.mrReset()
    },
    initEcharts () {
      if (!this.echartDivShow) {
        return false
      }
      this.$nextTick(() => {
        this.echartsShow && this.initSevertyEcharts()
        this.initTrendEcharts()
      })

      return true
    },
    drawEcharts () {
      if (!this.echartDivShow) {
        return false
      }
      this.$nextTick(() => {
        this.echartsShow && this.renderSeverityEcharts()
        this.renderTrendEcharts()
      })
      return true
    },
    // 饼图初始化
    initSevertyEcharts () {
      if (this.severityInstance) {
        this.severityInstance.dispose()
        this.severityInstance = null
      }
      const severityDom = document.querySelector(
        '.dayli-build-panel .left>.que'
      )
      if (severityDom) {
        this.severityInstance = init(severityDom)
      }
    },
    initTrendEcharts () {
      if (this.trendInstance) {
        this.trendInstance.dispose()
        this.trendInstance = null
      }
      const trendDom = document.querySelector(
        '.dayli-build-panel .right > .trend'
      )
      if (trendDom) {
        this.trendInstance = init(trendDom)
      }
    },
    renderSeverityEcharts () {
      if (this.severityInstance && this.severityOptions) {
        this.severityInstance.setOption(this.severityOptions)
      }
    },
    renderTrendEcharts () {
      if (this.trendInstance && this.trendOptions) {
        this.trendInstance.setOption(this.trendOptions)
      }
    }
  }
}
</script>
<style lang="less" scoped>
.cl-auth {
  width: 100%;
  height: 100%;
  background-color: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 25px;
}
.dayli-build {
  table {
    overflow-y: auto;
  }
}
.container-pipeline {
  .datePicker,
  .datePickerFlex {
    .el-date-editor .el-range-separator {
      width: 7%;
    }
  }
}
</style>
<style scoped lang="less">
.container-pipeline {
  width: 100%;
  min-height: 100%;
  height: auto;
  background-color: #ffffff;
  // padding: 0 20px 20px 20px;
  border-radius: 12px;
  .header{
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    justify-content: flex-start;
    padding: 0 20px;
    .date{
      .dateChoice {
        display: flex;
        align-items: center;
        margin-left: 24px;
        div {
          background-color: #FFFFFF;
          border: 1px solid #CFD5E3;
          border-radius: 4px;
          margin-right: 12px;
          cursor: pointer;
          color: #000;
          padding: 6px 12px;
          font-size: 14px;
          &.active{
            background-color: #4971FF;
            color: #ffffff;
          }
          &:last-child{
            margin-right: 0;
          }
        }
      }
    }
    .datePicker {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      margin-bottom: 20px;
    }
  }
  .datePickerFlex {
    justify-content: flex-end;
    display: flex;
    align-items: center;
    padding: 0 30px;
  }
  .header-form {
    justify-content: flex-start;
    margin-bottom: 20px;
    margin-right: 24px;
    > div {
      &.right {
        .login {
          margin-left: 15px;
        }
      }
    }
  }
  .code-gateway-container{
    padding: 0 20px;
  }
  .dayli-build-title {
    font-weight: bold;
    font-size: 16px;
    color: #000;
    margin-left: 35px;
    margin-top: 40px;
  }
  .dayli-build {
    .no-data {
      height: 355px;
      margin-top: 5%;
      margin-left: 5%;
      div {
        font-weight: 700;
        font-size: 10px;
        margin-bottom: 8px;
        .circle {
          display: inline-block;
          font-size: 14px;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          margin-right: 4px;
        }
        .success {
          background: #61d484;
        }
        .failed {
          background: #f2637b;
        }
        .service {
          background: #f89071;
        }
        .environment {
          background: #fcdc5c;
        }
        .tool {
          background: #e97cd5;
        }
      }
    }
    > .left {
      height: 100%;
      padding: 0 20px;
    }
    > .right {
      flex: 1 auto;
      height: 100%;
      padding-bottom: 20px;
      padding-top: 20px;
      background-color: #F3F5FA;
      // background-color: #8ba4e4;
      section {
        &.dayli-build-panel {
          display: flex;
          justify-content: space-between;
          width: 100%;
          height: 376px;
          .left {
            width: calc(50% - 10px);
            background: #fff;
            display: block;
            overflow: hidden;
            border-radius: 12px;
            &.template {
              width: 33%;
            }
            > div {
              &.que {
                margin: 0 auto;
                width: 90%;
                height: 90%;
              }
            }
          }
          .right {
            width: calc(50% - 10px);
            height: 100%;
            background: #fff;
            border-radius: 12px;
            > div {
              &.trend {
                margin: 0 auto;
                height: 90%;
              }
            }
          }
          .title{
            color: #191A35;
            font-weight: bold;
            font-size: 16px;
            display: flex;
            align-items: center;
            padding-left: 20px;
            padding-top: 16px;
            .icons{
              display: flex;
              align-items: center;
              padding-right: 5px;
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
          }
        }
      }
    }
  }
  .list {
    .ci-number {
      color: rgb(19, 135, 255);
      text-decoration: underline;
      &:hover {
        cursor: pointer;
      }
    }
  }
  .pagination {
    margin-top: 35px;
    justify-content: flex-end;
    margin-bottom: 20px;
  }
}
</style>
<style lang="less">
.header .el-form-item__label {
  color: #9d9d9d;
  font-size: 14px;
  padding-bottom: 3px !important;
}
.container-pipeline{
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
    // dateRange
    .date .el-date-editor.el-input__inner{
      width:272px;
      font-size: 14px;
      .el-range-input{
        color:#000000
      }
      .el-range__icon{
        color:#191a35;
        height: 36px;
        line-height: 36px;
      }
      .el-range-separator{
        color:#000000;
        height: 36px;
        line-height: 36px;
      }
    }
  }
  .cve-table .el-table__body-wrapper{
    max-height: calc(100vh - 380px);
  }
}
</style>
