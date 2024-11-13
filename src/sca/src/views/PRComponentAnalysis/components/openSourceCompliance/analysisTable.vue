<template>
  <div class="analysis-table-list" :class="{ 'only-show-detail': onlyDetail }">
    <div class="scand-detail-des">
      <div class="scand-detail-title">
        <span v-show="onlyDetail" class="base-infor">
          <span
            style="padding-right: 10px"
          >社区：{{ chooseScand.community }}</span>
          <span
            style="padding-right: 10px"
          >代码仓：{{ chooseScand.repository }}</span>
          <span v-show="type === 'person'">PR扫描名称：</span>
        </span>
        <span
          v-show="type === 'person'"
          @click="jumpToSourceUrl(chooseScand.mergeUrl)"
        >
          <span :class="['txt-btn', PRCountFile.combinedFlag]">
            {{
              PRCountFile.unConfirmedFileNum === 'combined'
                ? '已合入'
                : '未合入'
            }}
          </span>
          {{ PRCountFile.combinedFlag }}
          <span style="text-decoration: underline">
            {{ chooseScand.mergeName }}
          </span>
        </span>
      </div>
      <div v-show="type === 'person'" class="scand-detail-infor">
        <span class="branch-infor">
          <span class="branch-label" @click="openReposUrl('sourceBranch')">
            <span>{{ chooseScand.sourceCommunity }}：</span>
            <span class="can-click">{{ chooseScand.sourceBranch }}</span>
            <span class="can-click branch-commid">
              <textTooltip
                :content="chooseScand.commitId"
                width="100px"
                ref-name="branchCommitId"
              />
            </span>
          </span>
          <!-- <i class="el-icon-right" /> -->
        </span>
        <svg-icon class-name="to-right" icon-class="to-right" />
        <span class="create-data">
          <span class="create-infor">{{ chooseScand.creator }}:</span>
          <span class="create-time-infor">{{ chooseScand.created }}</span>
          <span class="create-repo" @click="openReposUrl('targetBranch')">
            <span>{{ chooseScand.community }}：</span>
            <span>{{ chooseScand.targetBranch }}</span>
          </span>
        </span>
      </div>
    </div>
    <div class="dispatch-confirm">
      <div class="data-list-title">数据列表</div>
      <div class="file-infors">
        <span>
          <img src="@/sca/src/assets/scan/风险总数.png" alt>
          <span class="item-label">风险总数:</span>
          <span class="isClick" @click="queryConditionList('All')">
            {{ PRCountFile.riskFileNum }}
          </span>
        </span>
        <span class="last-file">
          <img src="@/sca/src/assets/scan/待处理.png" alt>
          <span class="item-label">待处理风险数:</span>
          <span class="isClick" @click="queryConditionList('riskBeHandle')">
            {{ PRCountFile.unConfirmedFileNum }}
          </span>
        </span>
        <span class="last-file">
          <img src="@/sca/src/assets/scan/已处理.png" alt>
          <span class="item-label">已处理风险数:</span>
          <span class="isClick" @click="queryConditionList('riskHandle')">
            {{
              PRCountFile.riskFileNum
                ? PRCountFile.riskFileNum - PRCountFile.unConfirmedFileNum
                : 0
            }}
          </span>
        </span>
      </div>
    </div>
    <div style="position: relative; min-height: 36px">
      <sca-combination-condition
        v-if="refreshCondit"
        class="combination-condition"
        :condition="condition"
        :combination-condition="combinationCondition"
        :condition-str="conditionStr"
        @updateCondition="updateCondition"
      />

      <div v-if="showTips" class="tips">
        <img src="@/sca/src/assets/tip.png" alt="">
        {{ (type && type === 'version') ? '合规版本正在分析中，请稍后~': '当前PR正在合规分析中，请稍后~' }}
      </div>

<!--      <div class="export-list-content">-->
<!--        <el-button-->
<!--          v-permissionRemoved="'batch_analysis'"-->
<!--          size="small"-->
<!--          :disabled="!batchUpdateStatus"-->
<!--          @click="openBox"-->
<!--        >批量分析</el-button>-->
<!--        <el-button-->
<!--          v-if="-->
<!--            chooseScand.fileName &&-->
<!--              chooseScand.fileName !== 'scan_result_empty'-->
<!--          "-->
<!--          v-show="!onlyDetail"-->
<!--          size="small"-->
<!--          :loading="downLoading"-->
<!--          @click="downloadFile"-->
<!--        >下载原始报告</el-button>-->
<!--        <el-dropdown-->
<!--          v-show="!onlyDetail"-->
<!--          type="primary"-->
<!--          class="export-dropdown-btn"-->
<!--          @command="expandCommand"-->
<!--        >-->
<!--          <el-button-->
<!--            v-permissionRemoved="'pr_export'"-->
<!--            type="primary"-->
<!--            size="small"-->
<!--            :loading="exportLoading"-->
<!--          >-->
<!--            导出-->
<!--            <i class="el-icon-arrow-down el-icon&#45;&#45;right" />-->
<!--          </el-button>-->
<!--          <template v-slot:dropdown>-->
<!--<el-dropdown-menu >-->
<!--            <el-dropdown-item command="excel">-->
<!--              <div-->
<!--                class="dropdown-item"-->
<!--                style="display: flex; align-items: center"-->
<!--              >-->
<!--                <img-->
<!--                  style="padding-right: 10px"-->
<!--                  src="@/sca/src/assets/scan/表格.png"-->
<!--                  alt-->
<!--                >-->
<!--                导出Excel-->
<!--              </div>-->
<!--            </el-dropdown-item>-->
<!--            <el-dropdown-item command="pdf">-->
<!--              <div-->
<!--                class="dropdown-item"-->
<!--                style="display: flex; align-items: center"-->
<!--              >-->
<!--                <img-->
<!--                  style="padding-right: 10px"-->
<!--                  src="@/sca/src/assets/scan/报告.png"-->
<!--                  alt-->
<!--                >-->
<!--                导出报告-->
<!--              </div>-->
<!--            </el-dropdown-item>-->
<!--          </el-dropdown-menu>-->
<!--</template>-->
<!--        </el-dropdown>-->
<!--        <div class="select-field-icon">-->
<!--          <el-popover-->
<!--            v-model="tebelHeaderSelectVisible"-->
<!--            placement="bottom-end"-->
<!--            width="450"-->
<!--            popper-class="reporsMultiSelect"-->
<!--            trigger="click"-->
<!--            @show="updateSelectList"-->
<!--          >-->
<!--            <div class="repo-multiselect-title">-->
<!--              <span>请选择表格标题内容</span>-->
<!--              <i class="el-icon-close" @click="cancelUpdateTabelHeader" />-->
<!--            </div>-->
<!--            <el-row>-->
<!--              <el-checkbox-group-->
<!--                v-model="checkedList"-->
<!--                @change="handleCheckedTabelChange"-->
<!--              >-->
<!--                <el-col v-for="_list in selectList" :key="_list.id" :span="8">-->
<!--                  <el-checkbox-->
<!--                    class="repo-checkbox"-->
<!--                    :label="_list.id"-->
<!--                    :value="_list.id"-->
<!--                    :disabled="_list.disabled"-->
<!--                  >-->
<!--                    {{ _list.label }}-->
<!--                  </el-checkbox>-->
<!--                </el-col>-->
<!--              </el-checkbox-group>-->
<!--            </el-row>-->
<!--            <div class="check-all">-->
<!--              <div class="check-all-box">-->
<!--                <el-checkbox-->
<!--                  v-model="checkAll"-->
<!--                  class="check-all-box-button"-->
<!--                  :indeterminate="isIndeterminate"-->
<!--                  @change="handleCheckAllChange"-->
<!--                >全选</el-checkbox>-->
<!--              </div>-->
<!--              <div>-->
<!--                <el-button-->
<!--                  type="primary"-->
<!--                  size="small"-->
<!--                  @click="updateShowCulomList"-->
<!--                >确认</el-button>-->
<!--                <el-button-->
<!--                  size="small"-->
<!--                  @click="cancelUpdateTabelHeader"-->
<!--                >取消</el-button>-->
<!--              </div>-->
<!--            </div>-->
<!--            <template v-slot:reference>-->
<!--<i-->
<!--              -->
<!--              style="-->
<!--                display: inline-block;-->
<!--                line-height: 30px;-->
<!--                width: 32px;-->
<!--                text-align: center;-->
<!--                cursor: pointer;-->
<!--                border: 1px solid #e8ecef;-->
<!--                border-radius: 4px;-->
<!--                margin-left: 10px;-->
<!--              "-->
<!--              class="el-icon-s-tools"-->
<!--            />-->
<!--</template>-->
<!--          </el-popover>-->
<!--        </div>-->
<!--      </div>-->
    </div>
    <div v-if="reLoading" v-loading="reLoading" class="loading-content" />
    <div v-else class="sca-table">
      <el-table
        ref="multipleTable"
        :data="table.list"
        height="auto"
        stripe
        :header-cell-style="{
          background: '#eff3f8',
          height: '48px',
        }"
        :row-style="{
          height: '48px',
          borderColor: '#DFE1E6',
        }"
        @filter-change="filterTag"
        @selection-change="handleSelectionChange"
      >
        <template v-slot:empty>
          <Empty />
        </template>
        <el-table-column type="selection" width="65" />
        <el-table-column
          v-for="column in table.column.filter((it) => it.show)"
          :key="column.id"
          :label="column.label"
          :width="column.width"
          :column-key="column.id"
          :filters="
            ['type', 'clarifyType', 'reviewStatus'].includes(column.id)
              ? headerDefaultFilter[column.id].filters
              : null
          "
          :filter-multiple="
            ['type', 'clarifyType', 'reviewStatus'].includes(column.id)
              ? headerDefaultFilter[column.id].multiple
              : null
          "
          :filtered-value="
            ['type', 'clarifyType', 'reviewStatus'].includes(column.id)
              ? headerDefaultFilter[column.id].filteredValue
              : null
          "
          show-overflow-tooltip
        >
          <template v-slot:header>
            <span v-if="column.id === 'clarifyType'">
              {{ column.label }}
              <el-tooltip
                class="item"
                effect="dark"
                content="每条数据的初始状态都是未确认，可根据实际情况选择对应结果，并且说明。"
                placement="top"
              >
                <i class="el-icon-question" style="color: #9199ab" />
              </el-tooltip>
            </span>
            <span v-else-if="column.id === 'reviewStatus'">
              {{ column.label }}
              <el-tooltip
                class="item"
                effect="dark"
                content="此条数据创建的审核任务的状态"
                placement="top"
              >
                <i class="el-icon-question" style="color: #9199ab" />
              </el-tooltip>
            </span>
            <span v-else>{{ column.label }}</span>
          </template>
          <template v-slot="scope">
            <!--文件名-->
            <span
              v-if="column.id === 'fileName'"
              :class="[
                'file-table-item',
                { link: !(scope.row.copyrightStatus === '0' || scope.row.licenseStatus === '0') }
              ]"
              @click="checkObjRecord(scope.row)"
            >
              <img
                v-if="!(scope.row.copyrightStatus === '0' || scope.row.licenseStatus === '0')"
                src="@/sca/src/assets/scan/文件图标.png"
                alt
              >
              <img v-else src="@/sca/src/assets/scan/fileNameGray.png" alt>
              <span class="ellipsis">{{ scope.row[column.id] || '--' }}</span>
            </span>
            <!--许可证-->
            <span v-else-if="column.id === 'licenses'">
              {{
                scope.row[column.id].length
                  ? scope.row[column.id].map((item) => item.name).join(',')
                  : '--'
              }}
            </span>
            <!--漏洞-->
            <span v-else-if="column.id === 'vulnerLeveList'">
              <!--漏洞单独处理显示-->
              <span
                v-if="
                  scope.row.vulnerLeveList && scope.row.vulnerLeveList !== '-'
                "
              >
                <span
                  v-for="(it, index) in (scope.row.vulnerLeveList &&
                    scope.row.vulnerLeveList.split(',')) ||
                    []"
                  :key="index"
                  class="vulner"
                  :class="{
                    'vulner-CRITICAL': it.includes('CRITICAL'),
                    'vulner-HIGH': it.includes('HIGH'),
                    'vulner-MEDIUM':
                      it.includes('MEDIUM') || it.includes('MODERATE'),
                    'vulner-LOW': it.includes('LOW'),
                    'vulner-UNKNOWN': it.includes('UNKNOWN'),
                  }"
                >{{ showVulnerLabel(it) }}</span>
              </span>
              <span v-else>--</span>
            </span>
            <!--组件名称-->
            <template v-else-if="column.id === 'component'">
              <span
                v-if="scope.row.url"
                class="link"
                @click="goUrl(scope.row.url)"
              >
                {{ scope.row[column.id] || '--' }}
              </span>
              <span v-else>{{ scope.row[column.id] || '--' }}</span>
            </template>
            <!--支持单个编辑更新字段 分析结果/分析说明-->
            <span
              v-else-if="
                ['clarifyType', 'clarifyRemark', 'clarifyAuthor'].includes(
                  column.id
                )
              "
              :class="{ 'db-click-span': chooseUpdateId !== scope.row.issueId }"
              @dblclick="updateListfiled(scope.row)"
            >
              <span>
                {{
                  column.id === 'clarifyType'
                    ? scope.row[column.id] || '未确认'
                    : scope.row[column.id] || '--'
                }}
              </span>
            </span>
            <span v-else-if="column.id === 'reviewStatus'">
              {{
                (scope.row[column.id] &&
                  reviewStatusMap[scope.row[column.id]]) ||
                  '未分析'
              }}
            </span>
            <span v-else-if="column.id === 'riskLevel'">{{
              scope.row['type'] === 'file' ? '低风险' : '高风险'
            }}</span>
            <span v-else-if="column.id === 'committerType'">
              {{
                scope.row['committerType']
                  ? scope.row['committerType'] === 'manual'
                    ? '人工确认'
                    : scope.row['committerType'] === 'auto'
                      ? '自动确认'
                      : scope.row['committerType']
                  : '--'
              }}
            </span>
            <span v-else>{{ scope.row[column.id] || '--' }}</span>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <sca-pagination
      :hidden="reLoading || pagesConfig.total < 10"
      v-model:page="pagesConfig.pageNo"
      v-model:limit="pagesConfig.pageSize"
      :total="pagesConfig.total"
      :page-sizes="pagesConfig.pageSizes"
      @pagination="fetchData"
    />
    <confirm-box
      v-if="dialogVisible"
      :is-batch-status="isBatchStatus"
      :is-personal="isPersonal"
      @closeBox="closeBox"
    />
    <el-drawer
      v-if="operateDetailSts"
      :title="'文件名称：'+ selectRowData.fileName"
      v-model:visible="operateDetailSts"
      class="detail-show-content"
      size="60%"
    >
      <div class="detail-tabs-content">
        <el-tabs v-model="activeDetailName" class="PRAnalysisDetail" @tab-click="handleClick">
          <el-tab-pane label="疑似开源代码片段" name="comparison">
            <div class="comparison-content">
              <monacoComponent
                v-if="!drawerLoading"
                :row="diffValueObj.row"
                :height="minHeight"
                :old-value="diffValueObj.oldValue"
                :value="diffValueObj.value"
              />
              <div v-else v-loading="true" class="loading-content" />
            </div>
          </el-tab-pane>
          <el-tab-pane name="licenses">
            <template v-slot:label>
<div >
              <i
                v-if="checkShowObjInfor.licenseStatus"
                :class="['dot', { green: checkShowObjInfor.licenseStatus === '1' }]"
              />
              License
            </div>
</template>
            <div class="records-content">
              <div v-if="checkShowObjInfor.licenseStatus" class="records-part">
                <div class="title">
                  <div class="icons"><span class="black" /><span class="blue" /></div>
                  License分析结果：
                </div>
                <div class="subTitle">
                  本地与开源License是否匹配：
                  <img
                    :src="checkShowObjInfor.licenseStatus === '1' ? passImg : failedImg"
                    class="icon-img"
                  >
                </div>
                <div v-if="checkShowObjInfor.licenseRemark" class="part-box">
                  {{ checkShowObjInfor.licenseRemark }}
                </div>
              </div>
              <div class="records-part">
                <vulnerList
                  :vulner-lists="licenses"
                  :columns="drawerTableColumns.opensourceLicenses"
                  :max-size="5"
                  label="开源软件的License"
                />
              </div>
              <div v-if="checkShowObjInfor.licenseStatus" class="records-part">
                <vulnerList
                  :vulner-lists="localLicenses"
                  :columns="drawerTableColumns.localLicenses"
                  :max-size="5"
                  label="本地文件的License"
                />
              </div>
            </div>
          </el-tab-pane>
          <el-tab-pane name="copyrights">
            <template v-slot:label>
<div >
              <i
                v-if="checkShowObjInfor.copyrightStatus"
                :class="['dot', { green: checkShowObjInfor.copyrightStatus === '1' }]"
              />
              Copyright
            </div>
</template>
            <div class="records-content">
              <div v-if="checkShowObjInfor.copyrightStatus" class="records-part">
                <div class="title">
                  <div class="icons"><span class="black" /><span class="blue" /></div>
                  Copyright分析结果：
                </div>
                <div class="subTitle">
                  本地与开源Copyright是否相同：
                  <img
                    :src="checkShowObjInfor.copyrightStatus === '1' ? passImg : failedImg"
                    class="icon-img"
                  >
                </div>
                <div v-if="checkShowObjInfor.copyrightRemark" class="part-box">
                  {{ checkShowObjInfor.copyrightRemark }}
                </div>
              </div>
              <div class="records-part">
                <vulnerList
                  :vulner-lists="copyrights"
                  :columns="drawerTableColumns.copyrights"
                  :max-size="5"
                  label="开源软件的Copyright"
                />
              </div>
              <div v-if="checkShowObjInfor.copyrightStatus" class="records-part">
                <vulnerList
                  :vulner-lists="localCopyrights"
                  :columns="drawerTableColumns.copyrights"
                  :max-size="5"
                  label="本地文件的Copyright"
                />
              </div>
            </div>
          </el-tab-pane>
          <el-tab-pane label="组件漏洞" name="vulnerList">
            <div class="records-content">
              <vulnerList
                :vulner-lists="vulnerLists"
                :columns="drawerTableColumns.vulnerLists"
                label="组件漏洞"
              />
            </div>
          </el-tab-pane>
          <el-tab-pane label="审核记录" name="examine">
            <div class="records-content">
              <examineRecord
                v-if="operateDetailSts"
                :parent="this"
                :check-obj-infor="checkShowObjInfor"
              />
            </div>
          </el-tab-pane>
          <el-tab-pane label="操作记录" name="records">
            <div class="records-content">
              <dataRecords
                v-if="operateDetailSts"
                :check-obj-infor="checkShowObjInfor"
              />
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-drawer>
    <labelInforCom
      v-if="exportActiveParams.status"
      v-model:status="exportActiveParams.status"
      :active-params="exportActiveParams"
    />
  </div>
</template>
<script>
import { windowOpenNewTab } from '@/sca/src/utils/open.js'
import { mapGetters } from 'pinia'
import softWareCompent from '@/sca/src/api/softWareCompent'
import confirmBox from '@/sca/src/views/softInformation/compents/confirmBox'
import mixinReqs from '@/sca/src/minixs/mixinReqs'
import util from '@/sca/src/utils/UtilCompent'
import dataRecords from '@/sca/src/views/softInformation/compents/dataRecords'
import textTooltip from '@/sca/src/components/TextTooltip'
import labelInforCom from '@/sca/src/views/component/exportTipComponent'
import monacoComponent from '@/sca/src/views/component/monacoComponent'
import vulnerList from '@/sca/src/views/softInformation/compents/vulnerList'
import examineRecord from '@/sca/src/views/softInformation/compents/examineRecords.vue'
import Empty from '@/sca/src/components/Empty.vue'
import {
  column,
  reviewStatusMap,
  combinationCondition,
  headerDefaultFilter,
  clarifyTypeOpts
} from '../analysisTable.config'
import { GITEE_BASE_URL } from '@/sca/src/assets/js/config.json'
import { drawerTableColumns } from '@/sca/src/views/softInformation/compents/columns.js'

const data = {
  checkedList: [],
  checkAll: false,
  isIndeterminate: true,
  tebelHeaderSelectVisible: false,
  refreshType: true,
  table: {
    list: [],
    column: column
  },
  reviewStatusMap,
  committers: [],
  multipleSelection: [],
  dialogVisible: false,
  reLoading: false,
  conditionStr: 'PersonalTableList',
  condition: {},
  pagesConfig: {
    pageNo: 1,
    pageSize: 10,
    pageSizes: [10, 20, 30, 50, 100, 200, 500, 1000],
    total: 0
  },
  combinationCondition,
  headerDefaultFilter,
  chooseUpdateId: '', // 支持单个编辑的数据标识
  clarifyTypeOpts,
  chooseObj: {
    clarifyType: '',
    clarifyRemark: '',
    clarifyAuthor: ''
  },
  operateDetailSts: false, // 是否展示详情
  checkShowObjInfor: {}, // 查看需要展示文件的信息记录
  chooseActiveTreeNode: {},
  lastActiveName: '', // 上次选择的有效路径Name
  rootSwitch: false, // 是否整个树的root全局搜索
  switchWidth: 35, // 全局搜索宽度设置为35
  exportLoading: false, // 导出状态
  downLoading: false, // 下载状态
  showCon: [],
  drawerLoading: true,
  exportActiveParams: {
    // 查询导出的有效参数
    status: false, // 是否展示提示信息状态
    type: 'queryExportRecord' // 路由地址
  },
  diffValueObj: {
    // 不同文件的对比
    oldValue: '', // 本地代码仓的片段获取
    value: '' // 开源代码仓的片段获取
  },
  selectRowData: {},
  vulnerLists: [], // 详情中显示漏洞信息集合
  copyrights: [], // 详情中显示copyrights集合
  licenses: [], // 详情中显示licenses集合
  activeDetailName: 'comparison', // 默认显示的文件对比片段
  isPersonal: true, // 是否是PR扫描
  PRCountFile: {
    // PR文件数据的统计
    riskFileNum: 0,
    unConfirmedFileNum: 0,
    combinedFlag: 'uncombined'
  },
  chooseGitObject: {},
  onlySpcialCond: false, // 定制特殊的筛选条件 筛选待处理风险数据
  isBatchStatus: true, // 默认支持批量更改确认
  refreshCondit: true, // 需求重新加载筛条件
  localCopyrights: [],
  localLicenses: []
}
export default {
  name: 'AnalysisListComponent',
  components: {
    confirmBox,
    dataRecords,
    textTooltip,
    labelInforCom,
    monacoComponent,
    vulnerList,
    examineRecord,
    Empty
  },
  mixins: [mixinReqs],
  props: {
    chooseScand: {
      type: Object,
      default: () => {
        return {}
      },
      require: true
    },
    onlyDetail: {
      // 是否只显示详情信息
      type: Boolean,
      default: false
    },
    type: {
      type: String,
      default: 'person'
    }
  },
  data() {
    return {
      ...data,
      drawerTableColumns,
      showTips: false,
      // passImg: require('@/sca/src/assets/scan/通过.png'),
      // failedImg: require('@/sca/src/assets/scan/不通过.png'),
        passImg: '',
        failedImg: '',
        userInfo: {}
    }
  },
    updated() {
      console.log(this);
    },
    computed: {
    batchUpdateStatus: function() {
      return !util.isEmptyValue(this.multipleSelection)
    },
    computedMergeName() {
      let arrs =
        (this.chooseScand.mergeUrl && this.chooseScand.mergeUrl.split('/')) ||
        []
      let name = this.chooseScand.mergeName
      if (arrs.length) {
        arrs = arrs.reverse()
        name = '!' + arrs[0] + ' ' + name
      }
      return name
    },
    minHeight() {
      const height = window.innerHeight
      return height > 800 ? 700 : 600
    },
    selectList() {
      const _newListArray = []
      this.table.column.forEach((col) => {
        _newListArray.push(col)
      })
      return _newListArray
    }
  },

  watch: {
    'chooseScand.id': function(nVal, oVal) {
      this.pagesConfig.pageNo = 1
      if (nVal) {
        this.initData()
      }
    },
    type(nVal, oVal) {
      if (nVal !== 'person') {
        this.conditionStr = 'VersonTableList'
      }
      if (nVal !== oVal) {
        this.initCondition()
        this.refreshCondit = false
        setTimeout(() => {
          this.refreshCondit = true
        }, 200)
      }
    },
    chooseUpdateId() {
      this.chooseObj.clarifyType = ''
      this.chooseObj.clarifyRemark = ''
    }
  },
  created() {
    // this.initCondition()
    // this.updateSelectList()
  },
  mounted() {
    this.initData()
  },
  methods: {
    handleCheckedTabelChange(val) {
      const checkedCount = val.length
      this.checkAll = checkedCount === this.selectList.length
      this.isIndeterminate =
        checkedCount > 0 && checkedCount < this.selectList.length
    },
    handleCheckAllChange(val) {
      this.checkAll = val
      this.checkedList = val
        ? this.selectList.map((item) => item.id)
        : this.selectList
          .filter((item) => item.disabled)
          .map((item) => item.id)
      this.isIndeterminate = !val
    },

    /** **********************************初始化查询************************************************ */
    /**
     * 初始化风险数据详情
     */
    initData() {
      // this.queryBranchCommiter()
      this.queryRiskData()
      // this.refreshCount()
      this.showTips = false
    },

    // 初始化版本问题文件个数
    queryVersionFileCount() {
      // 查询版本的代码仓信息
      softWareCompent
        .queryVersionBranch({ scanId: this.chooseScand.id })
        .then((res) => {
          this.PRCountFile.unConfirmedFileNum =
            res.data.unConfirmedFileNum || 0
          this.PRCountFile.riskFileNum = res.data.fileNum || 0
        })
    },

    // 初始化个人问题文件个数
    queryPersonFileCount() {
      if (!this.chooseScand.id) {
        return
      }
      const params = {
        scanId: this.chooseScand.id
      }
      softWareCompent.queryPersonFileCount(params).then((res) => {
        this.PRCountFile.unConfirmedFileNum = res.data.unConfirmedFileNum || 0
        this.PRCountFile.riskFileNum = res.data.riskFileNum || 0
        this.PRCountFile.combinedFlag = res.data.combinedFlag || 'uncombined'
      })
    },

    /**
     * 初始化筛选参数
     */
    initCondition() {
      if (this.type !== 'person') {
        this.conditionStr = 'VersonTableList'
      }
      const req = this.parseReq()
      if (req) {
        if (!util.isEmptyValue(req[this.conditionStr])) {
          this.condition = req[this.conditionStr]
          if (this.condition && this.condition.riskBeHandle) {
            this.onlySpcialCond = true
            this.condition = {}
          }
        } else {
          this.onlySpcialCond = true
          this.condition = {}
          this.updateReqParams(this.condition)
        }
      }
      this.initHeaderCondition()
    },
    initHeaderCondition(params) {
      const condition = params || this.condition || {}

      // 梳理数据的配制参数
      this.combinationCondition.forEach((list) => {
        if (['type', 'clarifyType', 'reviewStatus'].includes(list.key)) {
          this.headerDefaultFilter[list.key].filteredValue = util.isEmptyValue(
            condition[list.key]
          )
            ? []
            : condition[list.key]
          this.headerDefaultFilter[list.key].multiple = true
          list.valueList.forEach((lab) => {
            lab.text = lab.label
          })
          this.headerDefaultFilter[list.key].filters = list.valueList
        }
      })
    },

    // 判断获取当前社区下代码仓对应的commiter列表
    queryBranchCommiter() {
      // 获取代码仓名称
      const obj = util.isEmptyValue(this.chooseScand)
        ? this.chooseGitObject
        : this.chooseScand
      if (!util.isEmptyValue(obj)) {
        const params = {
          community: obj.community,
          repository: obj.repository,
          type: 'all'
        }
        softWareCompent.queryCommiterList(params).then((res) => {
          const datas = (res && res.data) || []
          this.committers = datas
          this.combinationCondition.forEach((list) => {
            // 参数赋值
            if (list.key === 'reviewUserLogin') {
              list.valueList = []
              if (!util.isEmptyValue(this.committers)) {
                this.committers.forEach((it) => {
                  const tem = {
                    label: it.userName,
                    value: it.login
                  }
                  list.valueList.push(tem)
                })
              }
            }
          })
        })
      }
    },
    updateSelectList() {
      this.checkedList = []

      // 判断sessionStorage是否有缓存数据
      const lts =
        (sessionStorage.getItem('PRclunmLists') &&
          sessionStorage.getItem('PRclunmLists').split(',')) ||
        []
      this.table.column.forEach((_list) => {
        if (util.isEmptyValue(lts)) {
          if (_list.show) {
            this.checkedList.push(_list.id)
          }
        } else {
          _list.show = false
          const checked = lts.find((it) => {
            return it === _list.id
          })
          if (!util.isEmptyValue(checked)) {
            _list.show = true
            this.checkedList.push(_list.id)
          }
        }
      })
    },
    updateShowCulomList() {
      const columnList = []
      this.table.column.forEach((item) => {
        const checkItem = this.checkedList.find((_val) => {
          return _val === item.id
        })
        if (!util.isEmptyValue(checkItem)) {
          item.show = true
        } else {
          item.show = false
        }
        if (item.show) {
          columnList.push(item.id)
        }
      })
      sessionStorage.setItem('PRclunmLists', columnList)
      this.tebelHeaderSelectVisible = false
    },
    cancelUpdateTabelHeader() {
      this.tebelHeaderSelectVisible = false
    },

    /** 列表信息* */
    // 获取风险数据信息
    queryRiskData(conditStatus) {
      // const params = {
      //   scanId: this.chooseScand.id,
      //   pageNo: this.pagesConfig.pageNo,
      //   pageSize: this.pagesConfig.pageSize
      // }
      //
      // // 右侧列表更新筛选条件、左侧树全局开关为true则不需要传路径和重新赋值
      // if (
      //   !conditStatus &&
      //   !this.rootSwitch &&
      //   !util.isEmptyValue(this.chooseActiveTreeNode)
      // ) {
      //   params.path = this.chooseActiveTreeNode.pName
      //     ? this.chooseActiveTreeNode.pName
      //     : this.chooseActiveTreeNode.name
      //   if (this.lastActiveName !== this.chooseActiveTreeNode.pName) {
      //     this.req.pathName = this.chooseActiveTreeNode.pName
      //     this.updateReq('pathName')
      //   }
      // }
      //
      // // 筛选参数适配选择
      // this.adjustUpdateParams(params)
      // if (this.onlySpcialCond) {
      //   // 筛选条件为待处理风险数据筛选
      //   // params.clarifyType = ['未确认']
      //   params.findType = 'all'
      // }
      //
      // if (util.isEmptyValue(this.chooseScand) || !this.chooseScand.id) {
      //   return
      // } else {
      //   params.scanId = this.chooseScand.id
      // }
      // this.reLoading = true
      softWareCompent.getScanIssue().then((res) => {
          res.data = `{${res.data}}`
          res.data = JSON.parse(res.data)
        if (res.code === 200) {
          this.table.list = (res && res.data && res.data.list) || []
          this.pagesConfig.total = (res && res.data && res.data.total) || 0
          this.showTips = this.table.list.length &&
          (this.table.list[0].copyrightStatus === '0' || this.table.list[0].licenseStatus === '0')
          this.formatTableData()
        } else {
          res.message && this.$message.error(res.message)
        }
        this.reLoading = false
      })
    },
    formatTableData() {
      this.table.list.forEach(item => {
        const arr = []
        if (item.licenseStatus && item.licenseStatus === '2') {
          arr.push('license')
        }
        if (item.copyrightStatus && item.copyrightStatus === '2') {
          arr.push('copyright')
        }
        item.type = arr.join('&')
      })
    },
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    fetchData(state) {
      this.queryRiskData()
    },
    goUrl(url) {
      windowOpenNewTab(url)
    },
    // 打开批量分析弹框
    openBox() {
      this.isPersonal = this.type === 'person'
      this.isBatchStatus = true
      this.dialogVisible = true
    },
    // 关闭批量分析弹框回调
    closeBox(type) {
      if (!type) {
        this.completaUpdateInit(type)
        return
      }
      const params = {
        scanId: this.chooseScand.id
      }
      if (this.isBatchStatus) {
        this.$refs.multipleTable && this.$refs.multipleTable.clearSelection()
      }

      // 需要刷新一下页面的统计信息
      softWareCompent
        .refreshConfirmNum(params)
        .then((res) => {
          this.completaUpdateInit(type)
        })
        .catch((e) => {
          this.completaUpdateInit(type)
        })
    },

    // 完成更新后刷新和初始化信息
    completaUpdateInit(type) {
      this.dialogVisible = false
      if (type) {
        this.refreshCount()
        this.$emit('updateQeuryScandList')
      }
      this.$refs.multipleTable && this.$refs.multipleTable.clearSelection()
    },
    refreshCount() {
      if (this.type === 'person') {
        this.queryPersonFileCount()
      } else {
        this.queryVersionFileCount()
      }
    },

    // 显示可识别的漏洞信息
    showVulnerLabel(item) {
      const VulnerLevelList = {
        CRITICAL: '致命',
        HIGH: '高',
        MODERATE: '中',
        MEDIUM: '中',
        LOW: '低',
        UNKNOWN: '未知'
      }
      let str = '--'
      if (item && item.includes(':')) {
        const st = item.split(':')
        st[0] = VulnerLevelList[st[0]]
        str = st.join(':')
      }
      return str
    },

    /**
     * 表头筛选的响应
     */
    filterTag(filters) {
      this.onlySpcialCond = false
      const req = this.parseReq()
      const params = (req && req[this.conditionStr]) || {}
      for (const key in filters) {
        if (['clarifyType', 'type', 'reviewStatus'].includes(key)) {
          params[key] = filters[key]
        } else {
          params[key] = filters[key][0]
        }
      }
      this.req[this.conditionStr] = params
      this.updateReq(this.conditionStr)
      this.updateCondition(params, true)
      this.initHeaderCondition(params)
    },

    // 快捷筛选
    queryConditionList(value) {
      const req = this.parseReq()
      const params = (req && req[this.conditionStr]) || {}

      let newParams = {}
      let reviewStatus = null

      switch (value) {
        case 'riskHandle':
          reviewStatus = ['审核通过']
          break
        case 'riskBeHandle':
          reviewStatus = ['未分析', '待审核', '审核拒绝']
          break
        default:
          if (value === 'All') {
            Object.keys(params).forEach((key) => {
              newParams[key] = []
              if (['reviewStatus', 'clarifyType'].includes(key)) {
                this.onlySpcialCond = true
              }
            })
          } else {
            newParams = { ...params }
          }
          break
      }

      if (reviewStatus !== null) {
        newParams.reviewStatus = reviewStatus
      }

      this.req[this.conditionStr] = newParams
      this.updateReq(this.conditionStr)
      this.initHeaderCondition(newParams)
      this.condition = newParams
      this.pagesConfig.pageNo = 1
      this.queryRiskData(true)
      this.queryPersonFileCount()
    },
    updateReqParams(condition) {
      this.req[this.conditionStr] = condition
      this.updateReq(this.conditionStr)
    },

    /**
     * 筛选参数适配选择
     */
    adjustUpdateParams(params) {
      if (util.isEmptyValue(this.condition)) {
        return
      }

      Object.keys(this.condition || {}).forEach((key) => {
        switch (key) {
          case 'reviewTime': // 审核时间段
            if (!util.isEmptyValue(this.condition[key])) {
              params.reviewStartTime = this.condition[key][0]
              params.reviewEndTime = this.condition[key][1]
            }
            break
          case 'applyTime': // 申请时间
            if (!util.isEmptyValue(this.condition[key])) {
              params.applyStartTime = this.condition[key][0]
              params.applyTimeEnd = this.condition[key][1]
            }
            break
          case 'reviewStatus': // 分析状态
            this.processReviewStatusCondition(params, key)
            break
          case 'type': // 类型
            if (!util.isEmptyValue(this.condition[key])) {
              const reskType = this.condition[key]
              if (reskType.length === 1 && reskType[0] === 'license') {
                params.licenseStatus = '2'
              } else if (reskType.length === 1 && reskType[0] === 'copyright') {
                params.copyrightStatus = '2'
              }
            }
            break
          default:
            params[key] = this.condition[key]
            break
        }
      })
    },

    processReviewStatusCondition(params, key) {
      let val = []
      const status = this.condition[key]
      if (status.includes('未分析')) {
        val = val.concat(['-10', '00'])
      }
      if (status.includes('待审核')) {
        val = val.concat(['10'])
      }
      if (status.includes('审核拒绝')) {
        val = val.concat(['30'])
      }
      if (status.includes('审核通过')) {
        val = val.concat(['40'])
      }
      params[key] = val
    },

    /**
     * 响应数据的筛选条件的事件
     */
    updateCondition(condition, refreshHeader) {
      if (JSON.stringify(condition) !== JSON.stringify(this.condition)) {
        this.condition = condition
        this.updateReqParams(condition)
        this.pagesConfig.pageNo = 1
        if (!util.isEmptyValue(condition)) {
          this.onlySpcialCond = false
        }
        if (!refreshHeader) {
          this.initHeaderCondition()
        }
        this.queryRiskData(true)
      }
    },

    /**
     * 支持双击编辑单条信息
     */
    updateListfiled(row) {
      this.chooseObj.clarifyType = this.chooseObj.clarifyType
        ? this.chooseObj.clarifyType
        : row.clarifyType && row.clarifyType !== '未确认'
          ? row.clarifyType
          : ''
      this.chooseObj.clarifyRemark = this.chooseObj.clarifyRemark
        ? this.chooseObj.clarifyRemark
        : row.clarifyRemark || ''
      this.chooseObj.clarifyAuthor =
        (this.userInfo && this.userInfo.userName) || ''
      this.chooseObj.id = row._id
      this.isBatchStatus = false
      this.isPersonal = this.type === 'person'
      this.dialogVisible = true
    },

    // 修改组件类型中的分析结果，分析说明信息联动
    changeClarifyType() {
      this.chooseObj.clarifyRemark =
        this.globalConstant.analyseResult[this.chooseObj.clarifyType] || ''
    },

    // 确认修改列表信息
    confirmUpdateInfor() {
      // 分析结果中确认人、分析结果是必填项
      if (!this.chooseObj.clarifyType || !this.chooseObj.clarifyAuthor) {
        this.$message({
          message: '请检查下修改信息，分析结果和确认人信息是必填项。',
          type: 'warning'
        })
        return
      }
      const params = {
        ids: [this.chooseObj.id],
        clarifyType: this.chooseObj.clarifyType,
        clarifyRemark: this.chooseObj.clarifyRemark,
        clarifyAuthor: this.chooseObj.clarifyAuthor,
        type: this.type,
        community: this.chooseScand.community,
        repository: this.chooseScand.repository
      }
      this.chooseUpdateId = ''
      this.reLoading = true
      softWareCompent
        .confirm(params)
        .then((res) => {
          this.reLoading = false
          this.$message({
            message: '确认成功',
            type: 'success'
          })

          // 单个更新需要校验信息
          this.refreshConfirmNumFunc()
        })
        .catch((e) => {
          this.reLoading = false
          this.$message({
            type: 'error',
            message: (e && e.message) || '操作失败'
          })
        })
    },

    // 更新后需要重新刷新页面的统计信息
    refreshConfirmNumFunc() {
      const params = {
        scanId: this.chooseScand.id
      }

      // 需要刷新一下页面的统计信息
      softWareCompent
        .refreshConfirmNum(params)
        .then((res) => {
          this.queryRiskData()
          this.refreshCount()
          this.$emit('updateQeuryScandList')
        })
        .catch((e) => {
          this.queryRiskData()
          this.refreshCount()
          this.$emit('updateQeuryScandList')
        })
    },

    // 取消修改
    cancelUpdateInfor() {
      this.chooseUpdateId = ''
    },

    // 查看文件的操作记录
    checkObjRecord(row) {
      const { fileName, copyrightStatus, licenseStatus } = row
      if (!fileName || copyrightStatus === '0' || licenseStatus === '0') {
        return
      }
      this.activeDetailName = 'comparison'
      this.checkShowObjInfor = { ...row }
      this.operateDetailSts = true
      this.showContent(row)
      this.vulnerLists = row.vulnerabilities || []
      const newArr = []
      row.copyrights.forEach((item) => {
        newArr.push(JSON.parse(item))
      })
      this.copyrights = newArr
      this.licenses = row.licenses || []
      this.localCopyrights = row.localCopyrights || []
      this.localLicenses = row.localLicenses.map((item) => {
        return {
          ...item,
          approveStatus: item.approveStatus
            ? (item.approveStatus === 'true' ? '是' : item.approveStatus === 'false' ? '否' : '')
            : ''
        }
      }) || []
    },
    showContent(row) {
      this.selectRowData = row
      if (!row.fileHash) {
        this.getLoaclCode(row)
        return
      }
      const params = {
        fileHash: row.fileHash
      }
      this.diffValueObj.row = row
      this.drawerLoading = true

      // 开源软件的代码片段获取
      softWareCompent
        .showFileHash(params)
        .then((res) => {
          if (res.code === 200) {
            this.diffValueObj.value = (res && res.data) || ''
            this.getLoaclCode(row)
          }
        })
        .catch((e) => {
          this.drawerLoading = false
        })
    },
    getLoaclCode(row) {
      // 本地代码仓的片段获取
      const params = {
        scanId: row.scanId,
        file: row.fileName,
        ref: this.chooseScand.sourceBranch
      }
      softWareCompent.queryReposContent(params).then((_res) => {
        this.diffValueObj.oldValue = (_res && _res.data) || ''
        this.drawerLoading = false
      })
    },

    /** ************************************************导出****************************************************** */
    // 下拉的按钮事件响应导出类型
    expandCommand(type) {
      switch (type) {
        case 'excel':
          type = 'xls'
          break
        case 'pdf':
          type = 'pdf'
          break
        default:
          break
      }
      this.exportFileList(type)
    },

    // json报告下载
    downloadFile() {
      if (!this.chooseScand.fileName) {
        this.$message({
          type: 'error',
          message: '该文件暂不支持下载'
        })
        return
      }
      this.downLoading = true
      const url = 'gateway/analysis-service/open/download/file'
      util.export(
        url,
        'get',
        { fileName: this.chooseScand.fileName },
        this.chooseScand.fileName,
        this.downloadFileFunc
      )
    },
    downloadFileFunc() {
      this.downLoading = false
    },

    // 手动导出列表
    exportFileList(type) {
      this.exportLoading = true
      const params = {
        scanId: this.chooseScand.id,
        type: type,
        typeLevel: 'person'
      }
      softWareCompent.exportDataStatus(params).then((res) => {
        this.rollbackFunc()
      }).catch(err=>{
        this.exportLoading = false
        this.$message.error(err.message)
      })
    },
    handleClick() {},
    rollbackFunc() {
      this.exportLoading = false
      this.exportActiveParams.status = true
    },
    jumpToSourceUrl(url) {
      if (url && url.indexOf('http') > -1) {
        windowOpenNewTab(url)
      }
    },

    // 代码仓地址跳转
    openReposUrl(type) {
      let url = ''
      if (!util.isEmptyValue(this.chooseScand)) {
        // 源文件地址
        if (type === 'sourceBranch') {
          url = `${GITEE_BASE_URL}${this.chooseScand.sourceCommunity}/${this.chooseScand.sourceRepository}/tree/${this.chooseScand.sourceBranch}`
        } else {
          url = `${GITEE_BASE_URL}${this.chooseScand.community}/${this.chooseScand.repository}/tree/${this.chooseScand.targetBranch}`
        }
        windowOpenNewTab(url)
      }
    }
  }
}
</script>
<style lang="scss">
.data-detail-content {
  .el-main {
    padding-top: 6px;
  }

  .el-table__column-filter-trigger i {
    color: #5170ff !important;
    font-size: 16px;
    font-weight: bold;
    margin-left: 5px;
  }
}

.select-field-icon {
  display: inline-block;
  line-height: 32px;
  text-align: center;
}

.tableList {
  .el-input__inner {
    height: 32px;
  }

  .el-icon-folder-opened,
  .el-icon-folder {
    line-height: 30px;
    margin-right: 5px;
  }

  .el-tree-node__expand-icon {
    font-size: 17px;
  }

  .root-switch-content {
    .el-icon-folder-opened,
    .tableList .el-icon-folder {
      line-height: 20px;
      margin-right: 5px;
    }

    .el-switch__core {
      height: 15px;
    }

    .el-switch__core:after {
      height: 12px;
      width: 12px;
    }
  }
}

.drawer {
  .el-drawer__body {
    overflow: auto;
  }

  .content-line {
    padding: 1px 20px;
    display: table-caption;
    width: 100%;
    word-wrap: break-word;
    word-break: break-all;
  }

  .highLight {
    // color: #409eff;
    background-color: yellow;
  }

  pre {
    word-wrap: break-word;
    word-break: break-all;

    ::before {
      content: attr(data-lang);
      display: block;
    }
  }
}
</style>
<style lang="scss" scoped>
.repo-multiselect-title {
  font-size: 18px;
  font-family: PingFang SC;
  font-weight: bold;
  color: #191a36;
  line-height: 24px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;

  > i {
    cursor: pointer;
  }
}

.repo-checkbox {
  margin-top: 0 !important;
}

.check-all {
  display: flex;
  justify-content: space-between;
  padding-top: 10px;
  border-top: 1px solid #eef0f1;

  .check-all-box {
    display: flex;

    .check-all-box-button {
      margin: 0 10px !important;
    }
  }
}

.only-show-detail {
  padding: 20px;
}

.analysis-table-list {
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: auto;
  padding-right: 10px;

  .sca-table {
    // flex: 1;
    // flex-grow: 0.95;
    max-height: calc(100% - 100px);
    // overflow: auto;
  }

  .detail-title-infor {
    font-size: 16px;
    font-weight: bold;
  }

  .export-list-content {
    position: absolute;
    top: 0;
    right: 0;
    display: flex;
    align-items: center;

    .export-dropdown-btn {
      margin-left: 10px;

      .dropdown-item {
        display: flex;
        align-items: center;
      }
    }
  }
  .tips{
    position: absolute;
    top: 0;
    left: calc(50% - 200px);
    display: flex;
    align-items: center;
    line-height: 32px;
    background-color: #FEF8E9;
    border-radius: 4px;
    padding-left: 10px;
    padding-right: 10px;
    font-size: 12px;
    font-weight: 400;
    color: #FFA800;
    img{
      margin-right: 5px;
    }
  }

  .scand-detail-des {
    background: #f4f7ff;
    border-radius: 8px;
    margin: 10px 0 15px;
    padding: 15px;

    .scand-detail-title {
      color: #4971ff;
      font-size: 22px;
      font-weight: bold;
      padding-bottom: 14px;
      cursor: pointer;

      .base-infor {
        color: #333;
        cursor: default;
      }

      .txt-btn {
        display: inline-block;
        padding: 5px 8px;
        border-radius: 5px;
        color: #ffffff;
        font-weight: normal;
        font-size: 14px;

        &.combined {
          background-color: #909399;
        }

        &.uncombined {
          background-color: #67c23a;
        }
      }
    }

    .scand-detail-infor {
      display: flex;
      align-items: center;
      line-height: 24px;

      .branch-infor {
        // color: #efefef;
        // color: #666;
        font-size: 14px;

        .branch-label {
          display: inline-block;
          display: flex;
          align-items: center;
          // width: 100%;
          padding: 2px 10px;
          background-color: #fff;
          border-radius: 2px;
          cursor: pointer;

          .can-click {
            color: #4971ff;
          }
        }

        .branch-commid {
          position: relative;
          top: 4px;

          .text-tooltip {
            height: 14px !important;
          }
        }
      }

      .to-right {
        margin: 0 20px;
      }

      .create-data {
        height: 35px;
        display: flex;
        align-items: center;
        background: #ffffff;
        border-radius: 4px;
        padding: 2px 10px;
      }

      .create-infor {
        // color: #1989fa;
        font-size: 14px;
      }

      .create-time-infor {
        font-size: 14px;
        // color: #4971ff;
      }

      .create-repo {
        // width: 178px;
        // height: 27px;
        padding-left: 10px;
        color: #4971ff;
        cursor: pointer;
        font-size: 14px;
      }
    }
  }

  .loading-content {
    height: 150px;
    width: 100%;
    line-height: 150px;
  }

  .vulner {
    color: #fff;
    padding: 5px;
  }

  .vulner-CRITICAL {
    background-color: #f45c5e;
  }

  .vulner-HIGH {
    background-color: #fa8e5e;
  }

  .vulner-MEDIUM {
    background-color: #fdca5a;
  }

  .vulner-LOW {
    background-color: #fd1;
  }

  .vulner-UNKNOWN {
    background-color: #ccc;
  }

  .card {
    margin-top: 10px;
    padding: 0 10px;
  }

  .tableList {
    padding: 10px 20px 20px 20px;
    background: #fff;
  }

  .title {
    font-size: 18px;
    font-weight: 700;
    margin-bottom: 20px;
    display: inline-block;
  }

  .update-time {
    float: right;
    margin-right: 10px;
    font-size: 14px;
  }

  .dispatch-confirm {
    .data-list-title {
      font-size: 16px;
      font-family: PingFang SC;
      font-weight: bold;
      color: #191a35;
    }

    display: flex;
    justify-content: space-between;
    padding-bottom: 15px;
    margin-bottom: 15px;
    border-bottom: 1px solid #eef0f1;

    .table-title {
      color: #bbbfc8;
    }

    .file-infors {
      // padding-right: 15px;
      color: #333;
      display: flex;
      text-align: right;
      justify-content: right;
      font-size: 14px;

      > span {
        display: flex;
        align-items: center;
        color: #4971ff;
        padding-left: 30px;

        img {
          padding-right: 6px;
        }

        .item-label {
          color: #bbbfc8;
        }
      }
    }
  }

  .combination-condition {
    display: inline-block;
    width: 100%;
    margin-bottom: 15px;
  }

  .db-click-span {
    display: inline-block;
    cursor: pointer;
    width: 100%;
  }

  .icon-confrim {
    margin: 0 10px;
    color: #5ccbb1;
    font-weight: bold;
    font-size: 20px;
    cursor: pointer;
  }

  .icon-close {
    font-weight: bold;
    font-size: 20px;
    cursor: pointer;
  }

  .isClick,
  .link {
    cursor: pointer;
    color: #00f;
    // &:hover{

    //     color: #00f;
    // }
  }

  .file-table-item {
    display: flex;
    align-items: center;

    img {
      padding-right: 5px;
    }

    text-overflow: ellipsis;
    overflow: hidden;
    white-space: nowrap;
    color: #C0C0C0;
    &.link{
      color: #4971FF;
      cursor: pointer;
    }
  }

  .text-ellipsis {
    display: inline-block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .comparison-content {
    height: 100%;
    width: 100%;
    min-height: 700px;
  }

  .records-content {
    // height: 840px;
    height: auto;
    .records-part{
      padding-bottom: 20px;
      padding-top: 20px;
      border-bottom: 2px dashed #ACB7C3;
      &:first-child{
        padding-top: 0px;
      }
      &:last-child{
        border-bottom: none;
      }
      .title{
        font-size: 14px;
        font-weight: bold;
        color: #191A35;
        margin-bottom: 16px;
        .icons{
          display: inline-block;
          span{
            display: inline-block;
            height: 10px;
            width: 10px;
            border-radius: 50%;
            &.blue{
              background-color: #BBCAFF;
              margin-left: -4px;
            }
            &.black{
              background-color: #4971FF;
            }
          }
        }
      }
      .subTitle{
        font-size: 14px;
        color: #000000;
        display: flex;
        align-items: center;
        .icon-img{
          width: 16px;
          height: 16px;
        }
      }
      .part-box{
        margin-top: 10px;
        background-color: #F5F6F8;
        border: 1px solid #EEEEEE;
        border-radius: 8px;
        color: #979FA7;
        font-size: 14px;
        padding: 12px 10px;
        min-height: 68px;
        line-height: 27px;
      }
    }
  }

  .loading-content {
    height: 400px;
  }
}
</style>
