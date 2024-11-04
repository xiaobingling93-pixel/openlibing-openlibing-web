<template>
  <div class="ops-view">
    <div class="ops-header">
      <el-form :model="formInOps" label-position="left" label-width="auto">
        <el-form-item label="领域" style="margin-left: 0">
          <el-select
            v-model="formInOps.domain"
            @change="handleDomain"
            clearable
          >
            <el-option
              v-for="item in domainList"
              :key="item"
              :label="item"
              :value="item"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="社区">
          <el-select
            v-model="formInOps.projectName"
            @change="handleProject"
            clearable
          >
            <el-option
              v-for="item in projectList"
              :key="item"
              :label="renameProjectName(item)"
              :value="item"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="仓库">
          <el-select
            v-model="formInOps.repoName"
            @change="handleRepo"
            clearable
          >
            <el-option
              v-for="item in repo"
              :key="item"
              :label="item"
              :value="item"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="时间">
          <el-date-picker
            v-model="filterTime"
            type="daterange"
            align="right"
            :clearable="false"
            unlink-panels
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"
            prefix-icon="el-icon-time"
            @change="handleTimeChange"
            :picker-options="pickerOptions"
          ></el-date-picker>
        </el-form-item>
      </el-form>
    </div>
    <div class="ops-banner">
      <div style="margin-bottom: 22px">
        <img src="@/majun/src/assets/images/banner.png" alt />
      </div>
      <ul>
        <li>
          <div class="item-dsc">
            <div class="center item-ct">
              <span>总用户数</span>
              <span style="margin: 0 8px">/</span>
              <span style="margin-right: 8px">UV</span>
              <span style="margin-right: 8px">(人)</span>
              <el-tooltip class="item" effect="dark" placement="top" v-clearTip>
                <div slot="content">
                  UV(unique visitor):
                  <br />
                  <span>指所选时间周期内访问用户数</span>
                </div>
                <img
                  style="width: 19px"
                  src="@/majun/src/assets/images/operation/问号.png"
                  alt
                />
              </el-tooltip>
            </div>
            <div class="number">{{ uvCount }}</div>
            <div class="sequential">
              <img
                v-if="computedSequential(uvCount, lastCount) >= 0"
                src="@/majun/src/assets/images/operation/上升.png"
              />
              <img v-else src="@/majun/src/assets/images/operation/下降.png" />
              <el-tooltip effect="dark" placement="bottom-start" v-clearTip>
                <div slot="content">
                  对比{{ sequentialTime }}
                  <span>
                    {{
                      computedSequential(uvCount, lastCount) < 0
                        ? "下降"
                        : "上升"
                    }}
                  </span>
                  <span>{{ computedSequential(uvCount, lastCount) }}%</span>
                </div>
                <div>
                  <span style="font-size: 14px; margin-right: 2px">环比</span>
                  <span
                    :style="
                      computedSequential(uvCount, lastCount) < 0
                        ? { color: '#fa2223' }
                        : { color: '#7bd69d' }
                    "
                    >{{ computedSequential(uvCount, lastCount) }}%</span
                  >
                </div>
              </el-tooltip>
            </div>
          </div>
          <div class="item-icon">
            <img src="@/majun/src/assets/images/operation/总用户数图标.png" />
          </div>
        </li>
        <li>
          <div class="item-dsc">
            <div class="center item-ct">
              <span>浏览量</span>
              <span style="margin: 0 8px">/</span>
              <span style="margin-right: 8px">PV</span>
              <span style="margin-right: 8px">(人)</span>
              <el-tooltip class="item" effect="dark" placement="top" v-clearTip>
                <div slot="content">
                  PV(page view):
                  <br />
                  <span>指所选时间周期内用户访问网站每个页面的累计次数</span>
                </div>
                <img
                  style="width: 19px"
                  src="@/majun/src/assets/images/operation/问号.png"
                  alt
                />
              </el-tooltip>
            </div>
            <div class="number">{{ pvCount }}</div>
            <div class="sequential center" @click="openDrawer">
              <img
                v-if="computedSequential(pvCount, pvPreCount) >= 0"
                src="@/majun/src/assets/images/operation/上升.png"
              />
              <img v-else src="@/majun/src/assets/images/operation/下降.png" />

              <el-tooltip effect="dark" placement="bottom-start" v-clearTip>
                <div slot="content">
                  对比{{ sequentialTime }}
                  <span>
                    {{
                      computedSequential(pvCount, pvPreCount) < 0
                        ? "下降"
                        : "上升"
                    }}
                  </span>
                  <span>{{ computedSequential(pvCount, pvPreCount) }}%</span>
                </div>
                <div>
                  <span style="font-size: 14px; margin-right: 2px">环比</span>
                  <span
                    :style="
                      computedSequential(pvCount, pvPreCount) < 0
                        ? { color: '#fa2223' }
                        : { color: '#7bd69d' }
                    "
                    >{{ computedSequential(pvCount, pvPreCount) }}%</span
                  >
                </div>
              </el-tooltip>
            </div>
          </div>
          <div class="item-icon">
            <img src="@/majun/src/assets/images/operation/浏览量图标.png" />
          </div>
        </li>
        <li>
          <div class="item-dsc">
            <div class="center item-ct">
              <span>日活跃用户</span>
              <span style="margin: 0 8px">(人)</span>
              <el-tooltip class="item" effect="dark" placement="top">
                <div slot="content">
                  日活跃用户:
                  <br />
                  <span>指所选时间周期内平均访问的登录用户</span>
                </div>
                <img
                  style="width: 19px"
                  src="@/majun/src/assets/images/operation/问号.png"
                  alt
                />
              </el-tooltip>
            </div>
            <div class="number">{{ activeUserCount }}</div>
            <div style="height: 24px"></div>
          </div>
          <div class="item-icon">
            <img src="@/majun/src/assets/images/operation/day-active.png" />
          </div>
        </li>
        <li>
          <div class="item-dsc">
            <div class="center item-ct">
              <span>新增用户</span>
              <span style="margin: 0 8px">(人)</span>
              <el-tooltip class="item" effect="dark" placement="top">
                <div slot="content">
                  新增用户:
                  <br />
                  <span>指所选时间周期内访问的登录用户</span>
                </div>
                <img
                  style="width: 19px"
                  src="@/majun/src/assets/images/operation/问号.png"
                  alt
                />
              </el-tooltip>
            </div>
            <div class="number">
              {{ uvCount - retainCount < 0 ? 0 : uvCount - retainCount }}
            </div>
            <div style="height: 24px"></div>
          </div>
          <div class="item-icon">
            <img src="@/majun/src/assets/images/operation/新增用户图标.png" />
          </div>
        </li>
        <li>
          <div class="item-dsc">
            <div class="center item-ct">
              <span>留存用户</span>
              <span style="margin: 0 8px">(人)</span>
              <el-tooltip
                class="item"
                effect="dark"
                content="Top Center 提示文字"
                placement="top"
              >
                <div slot="content">
                  留存用户:
                  <br />
                  <span>指上个周期有访问，且当前周期再次访问的登录用户</span>
                </div>
                <img
                  style="width: 19px"
                  src="@/majun/src/assets/images/operation/问号.png"
                  alt
                />
              </el-tooltip>
            </div>
            <div class="number">{{ retainCount }}</div>
            <div style="height: 24px"></div>
          </div>
          <div class="item-icon">
            <img src="@/majun/src/assets/images/operation/留存用户图标.png" />
          </div>
        </li>
      </ul>
    </div>
    <div class="ops-main">
      <div style="margin-bottom: 20px">
        <div class="title">
          <span>
            <span>· 用户访问趋势</span>
          </span>
        </div>
        <div>
          <div class="full-scanning" style="height: 300px"></div>
        </div>
      </div>
      <div>
        <div class="title">
          <span>
            <span>· 工程能力全景</span>
          </span>
        </div>
        <project-over-view ref="overview" />
      </div>
      <div class="echart" style="margin-bottom: 20px">
        <div class="title">
          <span>
            <span>· 代码检查效率看板</span>
          </span>
          <div class="title-btn">
            <el-radio-group
              v-model="radioType"
              size="small"
              @change="handleRadio"
            >
              <el-radio-button label="inc">门禁检查</el-radio-button>
              <el-radio-button label="full">每日检查</el-radio-button>
            </el-radio-group>
          </div>
        </div>
        <div class="echart-item">
          <div
            class="tc-pie"
            style="border: 1px solid #ebebeb; border-radius: 12px"
          >
            <div
              style="border: none; width: 50%; border-right: 1px dashed #ebebeb"
            >
              <div>
                <span class="ititle"
                  >代码检查时长分布 ({{ "平均:" + timeAvg }})</span
                >
              </div>
              <div class="time-pin" style="height: 330px"></div>
            </div>
            <div style="border: none; width: 50%">
              <div>
                <span class="ititle"
                  >代码规模分布({{ "平均:" + codeAvg }})</span
                >
                <span
                  :class="[disExport ? 'btn' : 'dis-btn']"
                  v-debounce.click="exportCountCodeScale"
                >
                  <i
                    class="el-icon-loading"
                    v-show="exporting"
                    style="margin-right:5px"
                  ></i
                  >导出
                </span>
              </div>
              <div class="code-pin" style="height: 330px"></div>
            </div>
          </div>
          <div class="code-line">
            <div style="margin-bottom: 20px">
              <span class="ititle">
                <span style="color:#4971FF;">
                  {{
                    formInOps.repoName
                      ? formInOps.repoName + "仓库"
                      : renameProjectName(formInOps.projectName)
                      ? renameProjectName(formInOps.projectName) + "社区下仓库"
                      : formInOps.domain
                      ? formInOps.domain + "领域下社区"
                      : "领域"
                  }}
                </span>
                <span>平均代码检查时间趋势</span>
              </span>
            </div>
            <div class="line" style="height: 300px" v-show="timeIsEmpty"></div>
            <div v-show="!timeIsEmpty" style="height: 300px">
              <Empty />
            </div>
          </div>
          <div class="tc-pie" style="margin-top: 20px">
            <div>
              <div>
                <span class="ititle">
                  <span style="color:#4971FF;">
                    {{
                      formInOps.repoName
                        ? formInOps.repoName + "仓库"
                        : renameProjectName(formInOps.projectName)
                        ? renameProjectName(formInOps.projectName) +
                          "社区下各仓库"
                        : formInOps.domain
                        ? formInOps.domain + "领域下各社区"
                        : "领域"
                    }}
                  </span>
                  <span>平均检查时间</span>
                </span>
              </div>
              <div
                class="repo-bar"
                style="height: 300px"
                v-show="repoIsEmpty"
              ></div>
              <div v-show="!repoIsEmpty" style="height: 300px">
                <Empty />
              </div>
            </div>
            <div>
              <div class="code-bar-header">
                <span class="ititle">检查通过率</span>
                <div class="title-btn">
                  <el-radio-group
                    v-model="passStatus"
                    size="small"
                    @change="handleRepoCover"
                  >
                    <el-radio-button label="pass">通过率</el-radio-button>
                    <el-radio-button label="status">状态</el-radio-button>
                  </el-radio-group>
                </div>
              </div>
              <div class="code-bar" style="height: 300px"></div>
            </div>
          </div>
        </div>
      </div>

      <div class="echart" style="margin-bottom: 20px">
        <div class="title">
          <span>
            <span>· 社区合规检查效率看板</span>
          </span>
          <div class="title-btn">
            <el-radio-group
              v-model="scaRadioType"
              size="small"
              @change="handleScaRadio"
            >
              <el-radio-button label="inc">门禁检查</el-radio-button>
              <el-radio-button label="full">版本检查</el-radio-button>
            </el-radio-group>
          </div>
        </div>
        <div class="echart-item">
          <div
            class="tc-pie"
            style="border: 1px solid #ebebeb; border-radius: 12px"
          >
            <div
              style="border: none; width: 50%; border-right: 1px dashed #ebebeb"
            >
              <div>
                <span class="ititle"
                  >代码检查时长分布 ({{ "平均:" + scaTimeAvg }})</span
                >
              </div>
              <div class="sca-time-pin" style="height: 330px"></div>
            </div>
            <div style="border: none; width: 50%">
              <div>
                <span class="ititle">检查通过率</span>
              </div>
              <div class="sca-code-bar" style="height: 330px"></div>
            </div>
          </div>
          <div class="code-line">
            <div style="margin-bottom: 20px">
              <span class="ititle">
                <span style="color:#4971FF;">
                  {{
                    formInOps.repoName
                      ? formInOps.repoName + "仓库"
                      : renameProjectName(formInOps.projectName)
                      ? renameProjectName(formInOps.projectName) + "社区下仓库"
                      : formInOps.domain
                      ? formInOps.domain + "领域下社区"
                      : "领域"
                  }}
                </span>
                <span>平均代码检查时间趋势</span>
              </span>
            </div>
            <div
              class="sca-line"
              style="height: 300px"
            ></div>
            <!-- <div v-show="!timeIsEmpty" style="height: 300px">
              <Empty />
            </div> -->
          </div>
          <div class="code-line" style="margin-top: 20px">
            <div>
              <span class="ititle">
                <span style="color:#4971FF;">
                  {{
                    formInOps.repoName
                      ? formInOps.repoName + "仓库"
                      : renameProjectName(formInOps.projectName)
                      ? renameProjectName(formInOps.projectName) +
                        "社区下各仓库"
                      : formInOps.domain
                      ? formInOps.domain + "领域下各社区"
                      : "领域"
                  }}
                </span>
                <span>平均检查时间</span>
              </span>
            </div>
            <div class="sca-repo-bar" style="height: 300px"></div>
            <!-- <div v-show="!repoIsEmpty" style="height: 300px">
                <Empty />
              </div> -->
          </div>
        </div>
      </div>

      <div class="echart" style="margin-bottom: 20px">
        <div class="title">
          <span>
            <span>· 代码检查运营看板</span>
          </span>
        </div>
        <div class="checkConcurrency-item">
          <div class="top-title">
            <span class="ititle">代码检查运营并发统计</span>
            <div>
              <span>统计维度:</span>
              <el-select
                v-model="dimension"
                @change="getCodeCheckConcurrency"
                style="width:150px;margin-right:20px;margin-left:10px;"
              >
                <el-option label="时间" value="timestamp"></el-option>
                <el-option label="Ip" value="ip"></el-option>
                <el-option label="社区" value="projectName"></el-option>
                <el-option label="任务状态" value="code"></el-option>
                <el-option label="失败原因" value="message"></el-option>
                <el-option label="Pr" value="pr"></el-option>
                <el-option label="仓库" value="repo"></el-option>
              </el-select>
              <el-button type="primary" :disabled="!codeCheckConcurrency.length" class="btn" @click="exportExcel">导出</el-button>
            </div>
          </div>
          <div class="code-timeLine"></div>
        </div>
      </div>
      <!-- <div>
        <div class="title">
          <span>
            <span>· 门禁监控</span>
          </span>
        </div>
        <div>
          <inc-monitor ref="incmonitor" />
        </div>
      </div> -->
    </div>
    <div>
      <el-drawer
        :visible.sync="drawer"
        :with-header="false"
        direction="rtl"
        size="60%"
        :destroy-on-close="true"
      >
        <div class="operation-log">
        <operation-log :time-data="dataTime" :show-close="false" />
        </div>
      </el-drawer>
    </div>
  </div>
</template>

<script>
import OperationLog from '@/majun/src/views/management/log/OperationLog'
import MyTable from '../../../components/myTable.vue'
import ProjectOverView from './children/projectOverView.vue'
import IncMonitor from './children/IncMonitor.vue'
import Empty from '@/majun/src/components/Empty'
import dayjs from 'dayjs'
import { init } from 'echarts'
import axios from '@/majun/src/api/interceptor.ts'
import { downloadFile } from '@/majun/src/views/controlcenter/cve/exportMethods'
import {
  pieChart,
  trendLine,
  barChart,
  codeCheckStatusPie,
  timeLineChart
} from '@/majun/src/utils/echartConfig'
import { computedTime } from '../operation-utils'
import { exportData } from '@/majun/src/utils/common'
import { timeOptions, pickerOptions } from './opsConfig'
import {
  getcodeCheckTime,
  getRepoInspection,
  getMonthinspection,
  getRepoCover,
  getUserAccess,
  exportCountCodeScale,
  getCodeCheckConcurrency,
  getScaStatistics,
  getCommunityInfor
} from '@/majun/src/api/monthlyReport'
// import { getCommunityInfor } from '@/majun/src/api/home'
const timePinMap = {
  zeroToEightMinute: { rename: '0~8min', sortId: 1 },
  eightToTenMinute: { rename: '8~10min', sortId: 2 },
  tenToFifteenMinute: { rename: '10~15min', sortId: 3 },
  fifteenToThirtyMinute: { rename: '15~30min', sortId: 4 },
  thirtyToTopMinute: { rename: '30min以上', sortId: 5 }
}
const codePinMap = {
  zeroToFiveHundred: { rename: '0~500行', sortId: 1 },
  FiveHundredToOneThousand: { rename: '500~1000行', sortId: 2 },
  OneThousandToThreeThousand: { rename: '1000~3000行', sortId: 3 },
  ThreeThousandToFiveThousand: { rename: '3000~5000行', sortId: 4 },
  fiveThousandToTop: { rename: '5000行以上', sortId: 5 }
}
const formInOps = {
  startTime: '',
  endTime: '',
  domain: '',
  projectName: '',
  repoName: '',
  type: ''
}

const chartEntity = {
  timePin: null,
  codePin: null,
  timeTrendLine: null,
  repoBar: null,
  userTrend: null,
  codeConcurrencyLine: null
}
export default {
  data () {
    return {
      filterTime: '',
      pickerOptions,
      timeOptions,
      chartEntity: chartEntity,
      codeBar: null,
      scaCodeBar: null,
      drawer: false,
      formInOps: formInOps,
      radioType: 'inc',
      passStatus: 'pass',
      repoInspection: '',
      dataTime: {},
      uvCount: 0,
      pvCount: 0,
      pvPreCount: 0,
      activeUserCount: 0,
      retainCount: 0,
      lastCount: 0,
      community: '',
      domainList: [],
      projectList: [],
      repo: [],
      throughRate: {},
      timeIsEmpty: 0,
      repoIsEmpty: 0,
      disExport: true,
      exporting: false,
      sequentialTime: '',
      codeAvg: 0,
      timeAvg: 0,
      dimension: 'timestamp',
      scaRadioType: 'inc',
      scaCodeAvg: 0,
      scaTimeAvg: 0,
      codeCheckConcurrency: []
    }
  },
  components: { OperationLog, Empty, MyTable, ProjectOverView, IncMonitor },

  computed: {},

  beforeDestroy () {
    window.removeEventListener('resize', this.eChartAdaptive)
  },
  mounted () {
    this.handleQueryTime()
    this.handleTimeChange(this.filterTime)
    this.getCommunity()
    window.addEventListener('resize', this.eChartAdaptive)
  },
  methods: {
    init () {
      this.formInOps.startTime = this.dataTime.startTime
      this.formInOps.endTime = this.dataTime.endTime
      this.formInOps.type = this.radioType
      this.getcodeCheckTime()
      this.getMonthinspection()
      this.getRepoCover()
      this.getCodeCheckConcurrency()
      this.addLogGlobal({
        operationModule: '运营运维',
        tableName: 'operationOverViews_log',
        operation: '查询',
        remark: '',
        projectName: this.formInOps.projectName,
        repoName: this.formInOps.repoName,
        branchName: ''
      })
    },
    eChartAdaptive () {
      const keys = Object.keys(this.chartEntity)
      keys.forEach(item => {
        this.chartEntity[item] && this.chartEntity[item].resize()
      })
    },
    handleQueryTime () {
      if (!this.filterTime) {
        let date = dayjs().subtract(30, 'day')
        let startTime = date.format('YYYY-MM-DD')
        let endTime = dayjs().format('YYYY-MM-DD')
        this.filterTime = [startTime, endTime]
      }
    },
    handleTimeChange (value) {
      this.filterTime = value
      let dataTime = computedTime(this.filterTime[0], this.filterTime[1])
      this.dataTime = dataTime
      this.sequentialTime = `${dataTime.comparisonStart}~${dayjs(
        dataTime.comparisonEnd
      )
        .subtract(1, 'day')
        .format('YYYY-MM-DD')}`
      this.getRepoInspection()
      this.getUserAccess()
      this.init()
      this.getScaStatistics()
    },
    openDrawer () {
      this.drawer = !this.drawer
    },
    handleDomain (value) {
      this.formInOps.domain = value
      this.repo = []
      this.formInOps.repoName = ''
      this.formInOps.projectName = ''
      this.projectList = []
      if (value) {
        let findDomain = this.community.find(item => item.domain === value)
        if (findDomain) {
          this.projectList =
            findDomain.resultMap &&
            Object.keys(findDomain.resultMap).filter(k => k !== 'openMajun')
        }
      }
      this.init()
      this.getScaStatistics()
      this.handleRepoInspection()
    },
    handleProject (value) {
      this.formInOps.projectName = value
      this.repo = []
      this.formInOps.repoName = ''
      if (value) {
        let findDomain = this.community.find(
          item => item.domain === this.formInOps.domain
        )
        if (findDomain && findDomain.resultMap) {
          const keys = Object.keys(findDomain.resultMap)
          keys.forEach(i => {
            i === value && (this.repo = Object.keys(findDomain.resultMap[i]))
          })
        }
      }
      this.init()
      this.getScaStatistics()
      this.handleRepoInspection()
    },
    handleRepo () {
      this.init()
      this.getScaStatistics()
      this.handleRepoInspection()
    },
    handleRadio () {
      this.formInOps.type = this.radioType
      this.init()
      this.getRepoInspection()
    },
    handleScaRadio () {
      this.getScaStatistics()
    },
    timeFormat (second, n) {
      return ((~~second / 60).toFixed(n) + 'min')
    },
    async getScaStatistics () {
      const {
        result: { averageTime, passNum = {}, timeByDate = {}, timeByLevel = {}, timeByRepo = {} }
      } = await getScaStatistics({...this.formInOps, type: this.scaRadioType})
      this.scaTimeAvg = (~~averageTime / 60).toFixed(1) + 'min'
      // 检查任务分布
      this.timeByLevelChart(timeByLevel)
      // 检查通过率
      this.passNumChart(passNum)
      // 时间趋势
      this.timeByDateChart(timeByDate)
      // 平均时间
      this.avgTimeChart(timeByRepo)
    },
    timeByLevelChart (timeByLevel) {
      let arr = []
      const keys = Object.keys(timePinMap)
      arr = keys.map(item => {
        return {
          name: timePinMap[item].rename,
          sortId: timePinMap[item].sortId,
          value: timeByLevel[item] || 0
        }
      })
      this.initPinChart({
        optionConfig: arr,
        entity: 'scaTimePin',
        entityClass: '.sca-time-pin',
        type: 'pie',
        text: '单位:分钟'
      })
    },
    passNumChart (passNum) {
      let passYAxis = [
        {
          name: '通过',
          value: passNum.pass || 0
        },
        {
          name: '未通过',
          value: passNum.nopass || 0
        }
      ]
      let color = ['#41cf79', '#ff6a84']
      if (this.scaCodeBar) {
        this.scaCodeBar.dispose()
        this.scaCodeBar = null
      }
      let entityDom = document.querySelector('.sca-code-bar')
      this.scaCodeBar = init(entityDom)
      let option = codeCheckStatusPie(passYAxis, color)
      this.scaCodeBar.setOption(option)
    },
    timeByDateChart (timeByDate) {
      this.initPinChart({
        optionConfig: {
          seriesData: [
            {
              name: '时间',
              data: this.conputedXAsix().map(item => {
                return (timeByDate[item] || 0)
              })
            }
          ],
          yData: ['时间(分钟)'],
          color: ['#41cf79'],
          xAxis: this.conputedXAsix(),
          isTime: false
        },
        entity: 'scaCodeCheckTimeTrendLine',
        entityClass: '.sca-line',
        type: 'line'
      })
    },
    avgTimeChart (timeByRepo) {
      let avgTimeList = []
      let avgXAxis = []
      const TRkeys = Object.keys(timeByRepo)
      TRkeys.forEach(item => {
        avgTimeList.push((~~timeByRepo[item] / 60).toFixed(2))
        avgXAxis.push(this.renameProjectName(item))
      })
      this.initPinChart({
        optionConfig: {
          seriesData: [
            {
              name: '时间',
              data: avgTimeList
            }
          ],
          xAxis: avgXAxis,
          yData: ['时间(分钟)']
        },
        type: 'bar',
        entity: 'scaRepoBar',
        entityClass: '.sca-repo-bar'
      })
    },

    // 初始化图
    initPinChart (config) {
      let { optionConfig, entity, entityClass, type, text } = config
      let { seriesData, xAxis, color, yData, isTime } = optionConfig
      let option = ''
      let entityDom = document.querySelector(entityClass)
      if (this.chartEntity[entity]) {
        this.chartEntity[entity].dispose()
        this.chartEntity[entity] = null
      }
      this.chartEntity[entity] = init(entityDom)
      if (type === 'pie') {
        option = pieChart(optionConfig, text, true)
      }
      if (type === 'line') {
        let config = { xData: xAxis, yData, ySeries: seriesData }
        option = trendLine(config, true, color, 10, isTime)
      }
      if (type === 'bar') {
        let xData = xAxis
        let ySeries = seriesData
        option = barChart(xData, yData, ySeries, null, true)
      }
      if (type === 'timeLine') {
        option = timeLineChart(
          seriesData,
          xAxis,
          color,
          optionConfig.chartType
        )
      }
      this.chartEntity[entity].setOption(option)
    },

    // 计算x轴
    conputedXAsix () {
      try {
        const { startTime, endTime } = this.formInOps
        let len = dayjs(endTime).diff(dayjs(startTime), 'days')
        let xAxis = []
        for (let i = 0; i < len; i++) {
          let timerStr = dayjs(startTime)
            .add(i, 'day')
            .format('YYYY-MM-DD')
          xAxis.push(timerStr)
        }
        return xAxis
      } catch (error) {
        new Error(error.message)()
      }
    },
    // 仓库维度柱状图
    handleRepoInspection () {
      this.repoIsEmpty = this.repoInspection.length
      let { domain, projectName, repoName } = this.formInOps
      try {
        if (this.repoInspection.length) {
          const { xAxis, yAxis } = this.getAxisData(domain, projectName, repoName)
          if (!xAxis.length && !yAxis.length) {
            this.repoIsEmpty = 0
            this.chartEntity['repoBar'] &&
              this.chartEntity['repoBar'].dispose()
            this.chartEntity['repoBar'] = null
            return
          }
          this.$nextTick(() => {
            this.initPinChart({
              optionConfig: {
                seriesData: [
                  {
                    name: '时间',
                    data: yAxis.map(item => {
                      return (item / 60).toFixed(2)
                    })
                  }
                ],
                xAxis,
                yData: ['时间(分钟)']
              },
              type: 'bar',
              entity: 'repoBar',
              entityClass: '.repo-bar'
            })
          })
        } else {
          this.chartEntity['repoBar'] && this.chartEntity['repoBar'].dispose()
          this.chartEntity['repoBar'] = null
        }
      } catch (error) {
        throw new Error(error.message)
      }
    },
    getAxisData (domain, projectName, repoName) {
      let xAxis = []
      let yAxis = []
      let list = {}
      let findDoman = domain && this.repoInspection.find(
        item => item.domainName === domain
      )
      let findProject = domain && projectName &&
              findDoman &&
              findDoman.inspectionVos.find(k => k.projectName === projectName)
      let findRepo = domain && projectName && repoName &&
              findProject &&
              findProject.inspectionVos.find(k => k.repoNameEn === repoName)
      list = (findProject.inspectionVos || findDoman.inspectionVos || this.repoInspection)
        .sort((pre, cur) => cur.dateTime - pre.dateTime)
      if (findRepo) {
        xAxis.push(findRepo.repoNameEn)
        yAxis.push(findRepo.dateTime)
      } else {
        list.forEach(item => {
          const xData = projectName
            ? item.repoNameEn
            : domain
              ? this.renameProjectName(item.projectName)
              : item.domainName
          xAxis.push(xData)
          yAxis.push(item.dateTime)
        })
      }
      return {
        xAxis,
        yAxis
      }
    },
    // 状态饼图
    handleRepoCover () {
      let yAxis = []
      let color = []
      if (this.passStatus === 'pass') {
        yAxis = [
          {
            name: '通过',
            value: this.throughRate.passCount
          },
          {
            name: '未通过',
            value: this.throughRate.noPassCount
          }
        ]
        color = ['#41cf79', '#ff6a84']
      } else {
        yAxis = [
          {
            name: '失败',
            value: this.throughRate.failedCount
          },
          {
            name: '成功',
            value: this.throughRate.successCount
          }
        ]
        color = ['#fcd132', '#45df82']
      }
      this.$nextTick(() => {
        if (this.codeBar) {
          this.codeBar.dispose()
          this.codeBar = null
        }
        let entityDom = document.querySelector('.code-bar')
        this.codeBar = init(entityDom)
        let option = codeCheckStatusPie(yAxis, color)

        this.codeBar.setOption(option)
      })
    },
    // 用户趋势图
    handleUserTrend (result) {
      try {
        let newUsersData = []
        let currentData = []
        let pvCountList = []
        let retainedList = []
        const { retained, current, pageList } = result
        const xAxis = this.conputedXAsix()
        if (retained || current || pageList) {
          xAxis.forEach(item => {
            let newUsersCount = 0
            current[item]
              ? currentData.push(current[item])
              : currentData.push(0)
            pageList[item]
              ? pvCountList.push(pageList[item])
              : pvCountList.push(0)
            retained[item]
              ? retainedList.push(retained[item])
              : retainedList.push(0)
            if (current[item] && retained[item]) {
              newUsersCount =
                current[item] - retained[item] < 0
                  ? 0
                  : current[item] - retained[item]
            } else {
              current[item]
                ? (newUsersCount = current[item])
                : (newUsersCount = 0)
            }
            newUsersData.push(newUsersCount)
          })
        }
        this.getUserChart(xAxis, currentData, pvCountList, newUsersData, retainedList)
      } catch (error) {
        throw new Error(error.message)
      }
    },
    getUserChart (xAxis, currentData, pvCountList, newUsersData, retainedList) {
      let ySeries = [
        {
          name: 'UV',
          type: 'line',
          data: currentData
        },
        {
          name: 'PV',
          type: 'line',
          data: pvCountList
        },
        {
          name: '新增用户数',
          type: 'line',
          data: newUsersData
        },
        {
          name: '留存用户数',
          type: 'line',
          data: retainedList
        }
      ]
      this.$nextTick(() => {
        this.initPinChart({
          optionConfig: {
            seriesData: ySeries,
            xAxis,
            yData: [''],
            color: ['#87efc3', '#47b3fe', '#c2f685', '#fa7c38'],
            isTime: true
          },
          entity: 'userTrend',
          entityClass: '.full-scanning',
          type: 'line'
        })
      })
    },
    computedSequential (numberO, numberT) {
      let result = 0
      if (numberT !== 0) {
        result = (numberO - numberT) / numberT
      }
      return (result * 100).toFixed(2)
    },
    // 获取社区、仓库、分支
    async getCommunity () {
      try {
        let { code, result } = await getCommunityInfor()
        this.community = []
        this.projectName = []
        if (code === 200 && result) {
          result.forEach(item => {
            this.domainList.push(item.domain)
          })
          this.community = result
        }
      } catch (error) {
        throw new Error(error)
      }
    },
    // 代码规模与检查时间分布
    async getcodeCheckTime () {
      try {
        let { code, result } = await getcodeCheckTime(this.formInOps)
        let codeResult = [] // 代码分布
        let timeResult = [] // 检查时长
        this.codeAvg = ~~result.codeAvg + '行'
        this.timeAvg = (~~result.dateAvg / 60).toFixed(1) + 'min'
        if (code === 200 && result) {
          codeResult = this.formatCodeCheckResult(result, 'codeResult')
          timeResult = this.formatCodeCheckResult(result, 'timeResult')
          let isEmptyCode = codeResult.reduce((pre, cur) => pre + cur.value, 0)
          let isEmptyTime = timeResult.reduce((pre, cur) => pre + cur.value, 0)
          isEmptyCode && isEmptyTime
            ? (this.disExport = true)
            : (this.disExport = false)
          this.$nextTick(() => {
            if (timeResult.length) {
              this.initPinChart({
                optionConfig: timeResult.sort((a, b) => {
                  return a.sortId - b.sortId
                }),
                entity: 'timePin',
                entityClass: '.time-pin',
                type: 'pie',
                text: '单位:分钟'
              })
            }
            this.initPinChart({
              optionConfig: codeResult.sort((a, b) => {
                return a.sortId - b.sortId
              }),
              entity: 'codePin',
              entityClass: '.code-pin',
              type: 'pie',
              text: '单位:行'
            })
          })
        }
      } catch (error) {
        throw new Error(error.message)
      }
    },
    formatCodeCheckResult (data, type) {
      let mapList = type === 'codeResult' ? codePinMap : timePinMap
      let result = data[type]
      let res = []
      const keys = Object.keys(result)
      keys.forEach(k => {
        if (mapList[k]) {
          let item = {
            name: mapList[k].rename,
            sortId: mapList[k].sortId,
            value: result[k]
          }
          res.push(item)
        }
      })
      return res
    },
    // 平均检查时间---仓库维度方面
    async getRepoInspection () {
      try {
        let data = {
          startTime: this.dataTime.startTime,
          endTime: this.dataTime.endTime,
          type: this.radioType
        }
        let { result } = await getRepoInspection(data)
        this.repoInspection = result
        this.handleRepoInspection()
      } catch (error) {
        throw new Error(error.message)
      }
    },
    // 平均检查时间----时间维度方面
    async getMonthinspection () {
      let { code, result } = await getMonthinspection(this.formInOps)
      let xAxis = this.conputedXAsix()
      let series = []
      this.timeIsEmpty = !!result.length
      if (code === 200 && result.length) {
        xAxis.forEach(item => {
          let findTarget = result.find(k => k._id === item)
          findTarget
            ? series.push(Number(findTarget.dateTime).toFixed(2))
            : series.push(0)
        })

        this.$nextTick(() => {
          this.initPinChart({
            optionConfig: {
              seriesData: [
                {
                  name: '时间',
                  data: series
                }
              ],
              yData: ['时间(分钟)'],
              color: ['#41cf79'],
              xAxis,
              isTime: false
            },
            entity: 'codeCheckTimeTrendLine',
            entityClass: '.line',
            type: 'line'
          })
        })
      } else {
        this.chartEntity['codeCheckTimeTrendLine'] &&
          this.chartEntity['codeCheckTimeTrendLine'].dispose()
        this.chartEntity['codeCheckTimeTrendLine'] = null
      }
    },
    // 代码检查覆盖率
    async getRepoCover () {
      try {
        let { result } = await getRepoCover(this.formInOps)
        this.throughRate = result
        this.handleRepoCover()
      } catch (error) {
        throw new Error(error.message)
      }
    },
    // 用户
    async getUserAccess () {
      try {
        let { code, result = {} } = await getUserAccess(this.dataTime)
        this.uvCount = 0
        this.pvCount = 0
        this.pvPreCount = 0
        this.lastCount = 0
        this.retainCount = 0
        if (code === 200 && result) {
          this.handleUserTrend(result)
          this.uvCount = result.currentAllCount || 0
          this.pvCount =
            (result.pageList &&
              Object.keys(result.pageList).reduce((pre, item) => {
                return pre + result.pageList[item]
              }, 0)) || 0
          this.pvPreCount =
            (result.pageBeforeList &&
              Object.keys(result.pageBeforeList).reduce((pre, item) => {
                return pre + result.pageBeforeList[item]
              }, 0)) || 0
          this.retainCount = result.retainedAllCount || 0
          this.lastCount = result.lastCount || 0
          if (Object.keys(result.current || {}).every(item =>
            new Date(item).getDay() === 0 || new Date(item).getDay() === 6
          )
          ) {
            let validData = Object.keys(result.current || {})
            this.activeUserCount =
              Math.ceil(
                validData.reduce((pre, cur) => pre + result.current[cur] || 0, 0) / validData.length
              ) || 0
          } else {
            let validData = Object.keys(result.current || {}).filter(
              item => new Date(item).getDay() > 0 && new Date(item).getDay() < 6
            )
            this.activeUserCount =
              Math.ceil(
                validData.reduce((pre, cur) => pre + result.current[cur] || 0, 0) / validData.length
              ) || 0
          }
        }
      } catch (error) {
        throw new Error(error.message)
      }
    },
    // 代码规模与检查导出
    async exportCountCodeScale () {
      try {
        if (!this.disExport) return
        this.exporting = true
        let res = await exportCountCodeScale(this.formInOps)
        this.addLogGlobal({
          operationModule: '运营运维',
          tableName: 'operationOverViews_log',
          operation: '代码规模与检查导出',
          remark: '',
          projectName: this.formInOps.projectName,
          repoName: this.formInOps.repoName,
          branchName: ''
        })
        const { startTime, endTime } = this.formInOps
        exportData(
          res,
          `${
            this.radioType === 'inc' ? '门禁检查' : '每日检查'
          }-代码规模与检查时长-${startTime}至${endTime}.xlsx`
        )
        this.exporting = false
      } catch (error) {
        this.exporting = false
        this.$message({ type: 'error', message: '导出失败' })
        throw new Error(error.message)
      }
    },
    // codeCheck运营并发统计
    async getCodeCheckConcurrency () {
      const { domain, projectName, repoName } = this.formInOps
      const data = {
        domain,
        projectName,
        repoName,
        startTime: this.filterTime[0],
        endTime: dayjs(this.filterTime[1])
          .add(1, 'day')
          .format('YYYY-MM-DD'),
        type: this.dimension
      }
      let { code, result } = await getCodeCheckConcurrency(data)
      let xAxis = []
      let series = []
      let chartType = ''
      result = result.sort((a, b) => a._id - b._id)
      if (code === 200 && result.length) {
        this.codeCheckConcurrency = result
        result.forEach(item => {
          if (this.dimension === 'timestamp') {
            xAxis.push(dayjs(item._id).format('YYYY-MM-DD HH:mm:ss'))
            series.push(item.count)
            chartType = 'line'
          } else {
            if (this.dimension === 'code') {
              item._id =
                item._id === '200'
                  ? '成功'
                  : item._id === '500'
                    ? '失败'
                    : item._id
            }
            xAxis.push(item._id)
            series.push(item.count)
            chartType = 'bar'
          }
        })
        this.getConcurrencyChart(series, xAxis, chartType)
      } else {
        this.chartEntity['codeConcurrencyLine'] &&
          this.chartEntity['codeConcurrencyLine'].dispose()
        this.chartEntity['codeConcurrencyLine'] = null
      }
    },
    getConcurrencyChart (series, xAxis, chartType) {
      this.$nextTick(() => {
        this.initPinChart({
          optionConfig: {
            seriesData: series,
            yData: ['时间(分钟)'],
            color: ['#4971FF'],
            xAxis,
            isTime: false,
            chartType
          },
          entity: 'timeTrendLine',
          entityClass: '.code-timeLine',
          type: 'timeLine',
          text: '单位:个'
        })
      })
    },
    exportExcel () {
      const { domain, projectName, repoName } = this.formInOps
      const data = {
        domain,
        projectName,
        repoName,
        startTime: this.filterTime[0],
        endTime: dayjs(this.filterTime[1])
          .add(1, 'day')
          .format('YYYY-MM-DD')
      }
      axios({
        url: '/http/majun-dashboard/excel/v1/download/api/log',
        method: 'post',
        responseType: 'blob',
        data
        // headers: { hide: true }
      }).then(res => {
        if (res) {
          downloadFile(res, 'codeCheck运营并发统计报表' + Date.now())
          this.addLogGlobal({
            operationModule: '运营运维',
            tableName: 'operationOverViews_log',
            operation: 'codeCheck运营并发统计报表导出',
            remark: '',
            projectName: this.formInOps.projectName,
            repoName: this.formInOps.repoName,
            branchName: ''
          })
        }
      })
    }
  }
}
</script>
<style lang="less" scoped>
.ops-view {
  width: 100%;
  position: relative;
  .ops-header {
    width: 100%;
    padding: 0 0 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    z-index: 99;
    .el-form {
      display: flex;
      align-items: center;
      .el-form-item {
        margin-left: 20px;
        margin-bottom: 0;
        .time-select {
          /deep/.el-popper {
            min-width: 350px !important;
            ul {
              display: grid;
              grid-template-columns: repeat(3, 33%);
            }
          }
        }
      }
    }
  }
  .ops-banner {
    width: 100%;
    margin-bottom: 20px;
    ul {
      width: 100%;
      display: flex;
      list-style: none;
      li {
        background: #fff;
        flex: 1;
        display: flex;
        box-shadow: 0 0 2px #ccc;
        padding: 20px;
        box-sizing: border-box;
        border-radius: 12px;
        .item-dsc {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          .sequential {
            cursor: pointer;
            display: flex;
            justify-content: flex-start;
            align-items: center;
            img {
              width: 20px;
              height: 20px;
              margin-right: 8px;
            }
            > div {
              font-size: 14px;
              font-weight: bold;
              color: #000000;
              line-height: 24px;
            }
          }
          .item-ct {
            font-size: 16px;
            font-weight: bold;
            color: #666666;
            line-height: 24px;
            justify-content: flex-start;
          }
          .number {
            font-size: 36px;
            font-family: Lato;
            font-weight: 600;
            color: #22244e;
            line-height: 60px;
            margin-bottom: 15px;
          }
        }
        .item-icon {
          width: 87px;
          text-align: right;
          img {
            width: 65px;
            height: 65px;
          }
        }
      }
      li:not(li:last-child) {
        margin-right: 20px;
      }
    }
    img {
      width: 100%;
    }
  }
  .ops-main {
    > div {
      padding: 20px 0;
      background: #fff;
      border-radius: 12px;
      > div:not(div.title) {
        padding: 20px;
        box-sizing: border-box;
      }
      .title {
        margin-bottom: 10px;
        position: relative;
        display: flex;
        justify-content: space-between;
        align-items: center;
        span {
          padding: 6px 10px 6px 0;
          border-radius: 0 20px 20px 0;
          background: #4971ff;
          span {
            background: #2300ce;
            padding: 8px 15px;
            border-radius: 0 20px 20px 0;
            color: #fff;
            font-weight: 600;
            font-size: 15px;
          }
        }
        > div.btn {
          width: 60px;
          height: 36px;
          border-radius: 4px;
          background: #4971ff;
          margin-right: 20px;
          color: #fff;
          text-align: center;
          line-height: 36px;
          cursor: pointer;
        }

        .radio-minx();
      }
      .sub-title {
        margin-bottom: 20px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        > span {
          font-size: 18px;
          font-weight: bold;
          line-height: 24px;
        }
        .el-button {
          border-radius: 4px;
          background: #333662;
          border-color: #333662;
        }
      }
      .rule-chart {
        margin-bottom: 20px;
        border: 1px solid #ebebeb;
        border-radius: 12px;
        padding: 20px 0;
      }
    }
    .echart {
      margin-top: 20px;
      .echart-item {
        padding: 20px 20px 0;
        box-sizing: border-box;
        .tc-pie {
          display: flex;
          justify-content: space-between;
          > div {
            width: 49%;
            padding: 16px;
            box-sizing: border-box;
            border: 1px solid #ebebeb;
            border-radius: 12px;
            .minx();
            .radio-minx();
            .code-bar-header {
              flex: 1;
              display: flex;
              justify-content: space-between;
              > div {
                text-align: center;
              }
            }
          }
        }
        .code-line {
          margin-top: 18px;
          padding: 16px;
          box-sizing: border-box;
          border: 1px solid #ebebeb;
          border-radius: 12px;
          .minx();
        }

        .minx() {
          > div:first-child {
            display: flex;
            justify-content: space-between;
            align-items: center;
            height: 37px;
            .ititle {
              font-size: 16px;
              font-weight: bold;
              line-height: 24px;
              color: #000000;
            }
            .btn {
              display: inline-block;
              width: 60px;
              height: 36px;
              line-height: 36px;
              text-align: center;
              border-radius: 4px;
              background: #4971ff;
              color: #fff;
              cursor: pointer;
            }
            .dis-btn {
              width: 60px;
              height: 36px;
              border-radius: 4px;
              margin-right: 20px;
              color: #fff;
              text-align: center;
              line-height: 36px;
              cursor: not-allowed;
              background: rgba(122, 149, 247, 0.5);
            }
          }
        }
      }
    }
    .radio-minx() {
      .title-btn {
        margin-right: 20px;
        .el-radio-group {
          /deep/
            .el-radio-button__orig-radio:checked
            + .el-radio-button__inner {
            background-color: #333662;
            border-color: #333662;
          }
          /deep/.el-radio-button:first-child .el-radio-button__inner {
            border-radius: 8px 0 0 8px;
          }
          /deep/.el-radio-button:last-child .el-radio-button__inner {
            border-radius: 0 8px 8px 0;
          }
        }
      }
    }
    .table-cell {
      font-size: 14px;

      margin-left: 10px;
      .el-icon-bottom {
        color: #f06077;
        font-weight: 700;
      }
      .el-icon-top {
        color: #41cf79;
        font-weight: 700;
      }
    }
  }
  .center {
    display: flex;
    align-items: center;
  }
  .checkConcurrency-item {
    height: auto;
    border: 1px solid #ebebeb;
    border-radius: 12px;
    .top-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      .ititle {
        font-size: 16px;
        font-weight: bold;
        color: #000000;
      }
    }
    .code-timeLine {
      width: 100%;
      height: 500px;
    }
    .btn{
      padding: 10px 15px;
      font-size: 14px;
    }
  }
}
</style>
