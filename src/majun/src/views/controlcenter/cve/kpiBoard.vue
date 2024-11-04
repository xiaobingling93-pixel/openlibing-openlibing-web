<template>
  <div class="kpi-view">
    <div class="kpi-header">
      <el-form ref="kpiForm" :model="kpiForm" label-position="left" label-width="auto">
        <el-form-item label="部门" style="margin-left: 0">
          <el-select v-model="kpiForm.department" @change="handleDepartmentChange">
            <el-option
              v-for="(item, index) in departmentList"
              :key="index"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="日期">
          <el-date-picker
            v-model="kpiForm.dateTime"
            type="daterange"
            :clearable="true"
            unlink-panels
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"
            prefix-icon="el-icon-time"
            @change="handleDatetimeChange"
            :picker-options="pickerOptions"
          ></el-date-picker>
        </el-form-item>
      </el-form>
    </div>
    <div class="kpi-main">
      <div class="topTitle">
        <div class="txt">{{ $t('controlCenter.vulnKpiBoard') }}</div>
      </div>
      <div class="kpi-content">
        <div class="content-left">
          <div
            class="item-box response-box"
            :class="{ active: currentTab === 'response' }"
            @click="changeTab('response')"
          >
            <div class="triangle"></div>
            <div class="img-box">
              <img src="@/majun/src/assets/images/kpiBoard/响应时长.png" />
            </div>
            <div class="title">{{ averageTime ? `${averageTime}day` : '-' }}</div>
            <div class="sub-title">
              漏洞平均响应时长
              <el-tooltip
                class="item"
                effect="dark"
                content="响应时长=第一次非机器人评论时间-issue创建时间"
                placement="top"
              >
                <img src="@/majun/src/assets/images/kpiBoard/解释说明.png" />
              </el-tooltip>
            </div>
          </div>
          <div
            class="item-box perception-box"
            :class="{ active: currentTab === 'perception' }"
            @click="changeTab('perception')"
          >
            <div class="triangle"></div>
            <div class="img-box">
              <img src="@/majun/src/assets/images/kpiBoard/软件感知率.png" />
            </div>
            <div class="title">{{ perceptionRate || '-' }}</div>
            <div class="sub-title">
              软件感知率
              <el-tooltip
                class="item"
                effect="dark"
                content="软件感知率=已创建issue的软件包个数/社区漏洞软件包总数"
                placement="top"
              >
                <img src="@/majun/src/assets/images/kpiBoard/解释说明.png" />
              </el-tooltip>
            </div>
          </div>
        </div>
        <div class="content-right">
          <div v-if="currentTab === 'response'" class="kpi-table">
            <el-table :data="averageTimeTableData" border ref="responseTable" max-height="600">
              <template slot="empty">
                <Empty />
              </template>
              <el-table-column
                v-for="(item, index) in responseTableColumns"
                :key="index"
                :label="item.label"
                :width="item.width"
              >
                <template slot-scope="scope">
                  <a
                    v-if="item.prop === 'issueId'"
                    :href="scope.row.issueUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    >{{ scope.row[item.prop] }}</a
                  >
                  <span v-else>
                    {{ scope.row[item.prop] }}
                  </span>
                </template>
              </el-table-column>
            </el-table>
            <div class="kpi-pagination">
              <el-pagination
                @size-change="handleAverageTimeSizeChange"
                @current-change="handleAverageTimeCurrentChange"
                :current-page.sync="averageTimePagination.pageNum"
                :page-sizes="[10, 20, 50, 100]"
                :page-size.sync="averageTimePagination.pageSize"
                :total="averageTimePagination.totalNum"
                background
                layout="total,sizes,prev,pager,next,jumper"
              >
              </el-pagination>
            </div>
          </div>
          <div v-else-if="currentTab === 'perception'" class="kpi-table">
            <el-table :data="softwareRateTableData" border ref="perceptionTable" max-height="600">
              <template slot="empty">
                <Empty />
              </template>
              <el-table-column
                v-for="(item, index) in perceptionTableColumns"
                :key="index"
                :label="item.label"
                :width="item.width"
              >
                <template slot-scope="scope">
                  <div>
                    {{ scope.row[item.prop] || '--' }}
                  </div>
                </template>
              </el-table-column>
            </el-table>
            <div class="kpi-pagination">
              <el-pagination
                @size-change="handlePerceptionSizeChange"
                @current-change="handlePerceptionCurrentChange"
                :current-page.sync="perceptionPagination.pageNum"
                :page-sizes="[10, 20, 50, 100]"
                :page-size.sync="perceptionPagination.pageSize"
                :total="perceptionPagination.totalNum"
                background
                layout="total,sizes,prev,pager,next,jumper"
              >
              </el-pagination>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import dayjs from 'dayjs'
import Empty from '@/majun/src/components/Empty.vue'
import { getCVERepo, getSoftwareRateKpi, getCveKpiAverageTime } from '@/majun/src/api/home'

export default {
  data() {
    return {
      kpiForm: {
        department: '',
        dateTime: []
      },
      departmentList: [],
      pickerOptions: {
        shortcuts: [
          {
            text: '最近一个月',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
              picker.$emit('pick', [start, end])
            }
          },
          {
            text: '最近三个月',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
              picker.$emit('pick', [start, end])
            }
          },
          {
            text: '最近半年',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 180)
              picker.$emit('pick', [start, end])
            }
          },
          {
            text: '最近一年',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 365)
              picker.$emit('pick', [start, end])
            }
          }
        ],
        disabledDate: value => {
          return dayjs(value).diff(dayjs().format('YYYY-MM-DD'), 'day') > 0
        }
      },
      currentTab: 'response',
      responseTableColumns: [
        {
          prop: 'cveNum',
          label: 'CVE编号'
        },
        {
          prop: 'issueId',
          label: 'issueId'
        },
        {
          prop: 'issueCreatedTime',
          label: '创建时间'
        },
        {
          prop: 'firstCommentaryTime',
          label: '第一次评论时间'
        },
        {
          prop: 'commentDuration',
          label: '响应时长（天）'
        }
      ],
      averageTimeTableData: [],
      perceptionTableColumns: [
        {
          prop: 'software',
          label: '软件包名称'
        },
        {
          prop: 'issueCount',
          label: '创建的漏洞'
        }
      ],
      softwareRateTableData: [],
      averageTimePagination: {
        pageNum: 1,
        pageSize: 10,
        totalNum: 0
      },
      perceptionPagination: {
        pageNum: 1,
        pageSize: 10,
        totalNum: 0
      },
      perceptionRate: 0, // 软件感知率
      averageTime: 0 // 漏洞平均响应时长
    }
  },
  components: {
    Empty
  },
  computed: {},
  mounted() {
    this.init()
  },
  beforeDestroy() {},
  methods: {
    init() {
      this.departmentList = []
      getCVERepo().then(res => {
        res.result.repos.forEach(domainItem => {
          let projectArray = domainItem.domainProjects.map(projectItem => {
            return {
              label: projectItem.projectName,
              value: projectItem.projectName
            }
          })

          this.departmentList = [...this.departmentList, ...projectArray]
        })

        // 默认选择第一个部门
        if (this.departmentList.length) {
          this.kpiForm.department = this.departmentList[0].value
          this.handleDepartmentChange()
        }
      })
    },
    changeTab(tab) {
      this.currentTab = tab
    },
    // 漏洞平均响应时长
    getAverageTimeTableData(param) {
      getCveKpiAverageTime(param)
        .then(res => {
          this.averageTime = res.result.average
          this.averageTimePagination.totalNum = res.result.totalCount
          this.averageTimeTableData = res.result.list.map(item => {
            item.issueCreatedTime = dayjs(item.issueCreatedTime).format('YYYY-MM-DD HH:mm:ss')
            return item
          })
        })
        .catch(() => {
          this.averageTime = 0
          this.averageTimePagination.totalNum = 0
          this.averageTimeTableData = []
        })
    },
    handleAverageTimeSizeChange() {
      this.averageTimePagination.pageNum = 1
      this.getAverageTimeTableData({
        pageNum: 1,
        pageSize: this.averageTimePagination.pageSize,
        organization: this.kpiForm.department,
        issueCreatedTime: [
          {
            startTime: this.kpiForm.dateTime ? this.kpiForm.dateTime[0] : '',
            endTime: this.kpiForm.dateTime ? this.addDate(this.kpiForm.dateTime[1]) : ''
          }
        ]
      })
    },
    handleAverageTimeCurrentChange(page) {
      this.getAverageTimeTableData({
        pageNum: page,
        pageSize: this.averageTimePagination.pageSize,
        organization: this.kpiForm.department,
        issueCreatedTime: [
          {
            startTime: this.kpiForm.dateTime ? this.kpiForm.dateTime[0] : '',
            endTime: this.kpiForm.dateTime ? this.addDate(this.kpiForm.dateTime[1]) : ''
          }
        ]
      })
    },
    // 软件感知率
    getSoftwareRateTableData(param) {
      getSoftwareRateKpi(this.kpiForm.department, param)
        .then(res => {
          this.perceptionRate = res.result.avg
          this.perceptionPagination.totalNum = res.result.count
          this.softwareRateTableData = res.result.list
        })
        .catch(() => {
          this.perceptionRate = 0
          this.perceptionPagination.totalNum = 0
          this.softwareRateTableData = []
        })
    },
    handlePerceptionSizeChange() {
      this.perceptionPagination.pageNum = 1
      this.getSoftwareRateTableData({
        pageNum: 1,
        pageSize: this.perceptionPagination.pageSize
      })
    },
    handlePerceptionCurrentChange(page) {
      this.getSoftwareRateTableData({
        pageNum: page,
        pageSize: this.perceptionPagination.pageSize
      })
    },
    handleDepartmentChange() {
      this.averageTimePagination.pageNum = 1
      this.getAverageTimeTableData({
        pageNum: 1,
        pageSize: this.averageTimePagination.pageSize,
        organization: this.kpiForm.department,
        issueCreatedTime: [
          {
            startTime: this.kpiForm.dateTime ? this.kpiForm.dateTime[0] : '',
            endTime: this.kpiForm.dateTime ? this.addDate(this.kpiForm.dateTime[1]) : ''
          }
        ]
      })

      this.perceptionPagination.pageNum = 1
      this.getSoftwareRateTableData({
        pageNum: 1,
        pageSize: this.perceptionPagination.pageSize
      })
    },
    handleDatetimeChange() {
      this.averageTimePagination.pageNum = 1
      this.getAverageTimeTableData({
        pageNum: 1,
        pageSize: this.averageTimePagination.pageSize,
        organization: this.kpiForm.department,
        issueCreatedTime: [
          {
            startTime: this.kpiForm.dateTime ? this.kpiForm.dateTime[0] : '',
            endTime: this.kpiForm.dateTime ? this.addDate(this.kpiForm.dateTime[1]) : ''
          }
        ]
      })
    },
    addDate(date) {
      return dayjs(date)
        .add(1, 'day')
        .format('YYYY-MM-DD')
    }
  }
}
</script>
<style lang="less" scoped>
.kpi-view {
  width: 100%;
  position: relative;

  .kpi-header {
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
      }
    }
  }

  .kpi-main {
    width: 100%;
    height: 758px;
    background: #ffffff;
    border-radius: 4px;

    .topTitle {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 20px;
      height: 50px;
      border-bottom: 1px solid #eef0f1;
      margin-bottom: 20px;

      .txt {
        font-size: 18px;
        font-weight: bold;
        color: #191a35;
      }
    }

    .kpi-content {
      display: flex;
      height: calc(758px - 50px - 20px);

      .content-left {
        width: 420px;
        padding: 0 20px;

        .item-box {
          width: 380px;
          height: 322px;
          border-radius: 12px;
          margin-bottom: 22px;
          cursor: pointer;
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;

          .triangle {
            position: absolute;
            right: -9px;
            top: 149px;
            width: 0;
            height: 0;
            border-top: 12px solid transparent; /* 上边框 */
            border-bottom: 12px solid transparent; /* 下边框 */
          }

          .img-box {
            width: 110px;
            height: 110px;
            background: #ffffff;
            border-radius: 50%;
            margin-top: 38px;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .title {
            height: 28px;
            font-family: PingFang SC;
            font-weight: 800;
            font-size: 36px;
            color: #191a35;
            line-height: 24px;
            margin-top: 40px;
          }

          .sub-title {
            height: 16px;
            font-family: PingFang SC;
            font-weight: bold;
            font-size: 16px;
            color: #666666;
            line-height: 24px;
            margin-top: 27px;
          }

          &.active {
            .title {
              color: #ffffff;
            }

            .sub-title {
              color: rgba(255, 255, 255, 0.7);
            }
          }
        }

        .response-box {
          background: linear-gradient(-270deg, #edfcff 0%, #d6f5ff 99%);
          &.active {
            background: linear-gradient(-270deg, #a7f0ff 0%, #36cdff 99%);

            .triangle {
              border-left: 9px solid #36cdff; /* 左边框 */
            }
          }
        }

        .perception-box {
          background: linear-gradient(-270deg, #edf3ff 0%, #dcebff 100%);
          &.active {
            background: linear-gradient(-270deg, #9fc8ff 0%, #2984ff 100%);

            .triangle {
              border-left: 9px solid #2a84ff; /* 左边框 */
            }
          }
        }
      }

      .content-right {
        width: calc(100% - 440px);
        height: 100%;

        .kpi-table {
          height: 100%;
        }

        .kpi-pagination {
          display: flex;
          justify-content: flex-end;
          margin-top: 20px;
        }
      }
    }
  }
}
</style>
