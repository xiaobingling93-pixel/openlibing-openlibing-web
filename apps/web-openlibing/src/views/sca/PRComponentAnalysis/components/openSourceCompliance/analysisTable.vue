<template>
  <div class="analysis-table-list">
    <div class="scand-detail-des" v-show="chooseScand.id">
      <div
        class="scand-detail-title"
        v-show="type === 'person'"
        @click="jumpToSourceUrl(chooseScand.mergeUrl)"
      >
        <span :class="['txt-btn', PRCountFile.combinedFlag]">
          {{ PRCountFile.combinedFlag === 'combined' ? '已合入' : '未合入' }}
        </span>
        <span class="link">
          {{ chooseScand.mergeName }}
        </span>
      </div>
      <div v-show="type === 'person'" class="scand-detail-infor">
        <div class="item">
          <span class="label">源社区：</span>
          <span class="value">
            {{ chooseScand.sourceCommunity }}
          </span>
        </div>
        <div class="line"></div>
        <div class="item">
          <span class="label">源仓库：</span>
          <span class="value isClick" @click="openReposUrl('sourceBranch')">
            {{ chooseScand.sourceRepository }}
          </span>
        </div>
        <div class="line"></div>
        <div class="item">
          <span class="label">源分支：</span>
          <span class="value isClick" @click="openReposUrl('sourceBranch')">
            {{ chooseScand.sourceBranch }}
          </span>
        </div>
        <div class="line"></div>
        <div class="item">
          <span class="label">目标社区：</span>
          <span class="value">
            {{ chooseScand.community }}
          </span>
        </div>
        <div class="line"></div>
        <div class="item">
          <span class="label">目标仓库：</span>
          <span class="value isClick" @click="openReposUrl('targetBranch')">
            {{ chooseScand.repository }}
          </span>
        </div>
        <div class="line"></div>
        <div class="item">
          <span class="label">目标分支：</span>
          <span class="value isClick" @click="openReposUrl('targetBranch')">
            {{ chooseScand.targetBranch }}
          </span>
        </div>
        <div class="line"></div>
        <div class="item">
          <span class="label">创建人：</span>
          <span class="value">{{ chooseScand.creator }}</span>
        </div>
        <div class="line"></div>
        <div class="item">
          <span class="label">创建时间：</span>
          <span class="value">
            <span class="value">{{ chooseScand.created }}</span>
          </span>
        </div>
      </div>
    </div>
    <div class="dispatch-confirm">
      <div class="file-infors">
        <span
          class="infors-item"
          :class="{ active: formatReviewStatus('All') }"
          @click="queryConditionList('All')"
        >
          <span class="item-label">全部风险:</span>
          <span>
            {{ PRCountFile.riskFileNum }}
          </span>
        </span>
        <span
          class="infors-item"
          :class="{ active: formatReviewStatus('riskBeHandle') }"
          @click="queryConditionList('riskBeHandle')"
        >
          <span class="item-label">待处理:</span>
          <span>
            {{ PRCountFile.unConfirmedFileNum }}
          </span>
        </span>
        <span
          class="infors-item"
          :class="{ active: formatReviewStatus('riskHandle') }"
          @click="queryConditionList('riskHandle')"
        >
          <span class="item-label">已处理:</span>
          <span>
            {{
              PRCountFile.riskFileNum
                ? PRCountFile.riskFileNum - PRCountFile.unConfirmedFileNum
                : 0
            }}
          </span>
        </span>
      </div>
      <div v-if="showTips" class="tips">
        <img src="@/assets/sca/tip.png" alt="" />
        {{
          type && type === 'version'
            ? '合规版本正在分析中，请稍后~'
            : '当前PR正在合规分析中，请稍后~'
        }}
      </div>
      <div class="right-btn">
        <div class="filter-btn">
          <el-button
            v-if="canHandle('batch_analysis')"
            type=""
            :disabled="!batchUpdateStatus"
            @click="openBox"
            >批量分析</el-button
          >
          <sca-combination-condition
            class="combination-condition"
            :condition="condition"
            :combination-condition="combinationCondition"
            @updateCondition="updateCondition"
          />
        </div>
        <!-- 暂时下线 -->
        <el-button
          v-if="
            chooseScand.fileName &&
            chooseScand.fileName !== 'scan_result_empty' &&
            canHandle('down_origin_report') &&
            false
          "
          :loading="downLoading"
          @click="downloadFile"
          >下载原始报告</el-button
        >
        <el-dropdown
          type="primary"
          class="export-dropdown-btn"
          @command="expandCommand"
        >
          <el-button
            v-if="canHandle('pr_export')"
            text
            class="has-icon"
            :loading="exportLoading"
          >
            <span class="iconfont icon-daochu"></span>
            导出
            <el-icon style="margin-left: 5px"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="excel">
                <div
                  class="dropdown-item"
                  style="display: flex; align-items: center"
                >
                  <img
                    style="padding-right: 10px"
                    src="@/assets/scan/table.png"
                    alt
                  />
                  导出Excel
                </div>
              </el-dropdown-item>
              <el-dropdown-item command="pdf">
                <div
                  class="dropdown-item"
                  style="display: flex; align-items: center"
                >
                  <img
                    style="padding-right: 10px"
                    src="@/assets/scan/report.png"
                    alt
                  />
                  导出报告
                </div>
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <div class="select-field-icon">
          <el-popover
            v-model:visible="tebelHeaderSelectVisible"
            placement="bottom-end"
            width="450"
            popper-class="reporsMultiSelect"
            trigger="click"
            @show="updateSelectList"
          >
            <div class="repo-multiselect-title">
              <span>请选择表格标题内容</span>
              <el-icon @click="cancelUpdateTabelHeader"><Close /></el-icon>
            </div>
            <el-checkbox-group
              v-model="checkedList"
              @change="handleCheckedTabelChange"
            >
              <el-row>
                <el-col v-for="_list in selectList" :key="_list.id" :span="8">
                  <el-checkbox
                    class="repo-checkbox"
                    :label="_list.id"
                    :value="_list.id"
                    :disabled="_list.disabled"
                  >
                    {{ _list.label }}
                  </el-checkbox>
                </el-col>
              </el-row>
            </el-checkbox-group>
            <div class="check-all">
              <div class="check-all-box">
                <el-checkbox
                  v-model="checkAll"
                  class="check-all-box-button"
                  :indeterminate="isIndeterminate"
                  @change="handleCheckAllChange"
                  >全选</el-checkbox
                >
              </div>
              <div>
                <el-button type="primary" @click="updateShowCulomList"
                  >确认</el-button
                >
                <el-button @click="cancelUpdateTabelHeader">取消</el-button>
              </div>
            </div>
            <template #reference>
              <el-button text class="has-icon">
                <el-icon :size="16"><Tools /></el-icon>
                列配置
              </el-button>
            </template>
          </el-popover>
        </div>
      </div>
    </div>
    <div v-if="reLoading" v-loading="reLoading" class="loading-content" />
    <div v-else class="sca-table">
      <el-table
        ref="multipleTable"
        :data="table.list"
        max-height="calc(100vh - 480px)"
        class="table-common"
        border
        @selection-change="handleSelectionChange"
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column type="selection" width="45" />
        <el-table-column
          v-for="column in table.column.filter((it) => it.show)"
          :key="column.id"
          :label="column.label"
          :min-width="column.width"
          :column-key="column.id"
          show-overflow-tooltip
        >
          <template #header>
            <span v-if="column.id === 'clarifyType'">
              {{ column.label }}
              <el-tooltip
                class="item"
                effect="dark"
                content="每条数据的初始状态都是未确认，可根据实际情况选择对应结果，并且说明。"
                placement="top"
              >
                <el-icon class="el-icon-question" style="color: #9199ab">
                  <question-filled />
                </el-icon>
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
                <el-icon class="el-icon-question" style="color: #9199ab">
                  <question-filled />
                </el-icon>
              </el-tooltip>
            </span>
            <span v-else>{{ column.label }}</span>
          </template>
          <template #default="scope">
            <!--文件名-->
            <span
              v-if="column.id === 'fileName'"
              :class="[
                'file-table-item',
                {
                  link: !(
                    scope.row.copyrightStatus === '0' ||
                    scope.row.licenseStatus === '0'
                  ),
                },
              ]"
              @click="checkObjRecord(scope.row)"
            >
              <img
                v-if="
                  !(
                    scope.row.copyrightStatus === '0' ||
                    scope.row.licenseStatus === '0'
                  )
                "
                src="@/assets/scan/file.png"
                alt
              />
              <img v-else src="@/assets/scan/fileNameGray.png" alt />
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
                  >{{ showVulnerLabel(it) }}</span
                >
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
                  column.id,
                )
              "
              class="db-click-span"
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
      :title="'文件名称：' + selectRowData.fileName"
      v-model="operateDetailSts"
      class="detail-show-content"
      size="80%"
    >
      <div class="detail-tabs-content">
        <el-tabs
          v-model="activeDetailName"
          class="PRAnalysisDetail"
          @tab-click="handleClick"
        >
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
            <template #label>
              <div>
                <i
                  v-if="checkShowObjInfor.licenseStatus"
                  :class="[
                    'dot',
                    { green: checkShowObjInfor.licenseStatus === '1' },
                  ]"
                />
                License
              </div>
            </template>
            <div class="records-content">
              <div v-if="checkShowObjInfor.licenseStatus" class="records-part">
                <div class="title">
                  <div class="icons">
                    <span class="black" /><span class="blue" />
                  </div>
                  License分析结果：
                </div>
                <div class="subTitle">
                  本地与开源License是否匹配：
                  <img
                    :src="
                      checkShowObjInfor.licenseStatus === '1'
                        ? passImg
                        : failedImg
                    "
                    class="icon-img"
                  />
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
            <template #label>
              <div>
                <i
                  v-if="checkShowObjInfor.copyrightStatus"
                  :class="[
                    'dot',
                    { green: checkShowObjInfor.copyrightStatus === '1' },
                  ]"
                />
                Copyright
              </div>
            </template>
            <div class="records-content">
              <div
                v-if="checkShowObjInfor.copyrightStatus"
                class="records-part"
              >
                <div class="title">
                  <div class="icons">
                    <span class="black" /><span class="blue" />
                  </div>
                  Copyright分析结果：
                </div>
                <div class="subTitle">
                  本地与开源Copyright是否相同：
                  <img
                    :src="
                      checkShowObjInfor.copyrightStatus === '1'
                        ? passImg
                        : failedImg
                    "
                    class="icon-img"
                  />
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
              <div
                v-if="checkShowObjInfor.copyrightStatus"
                class="records-part"
              >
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
import { goToNotice } from '@/utils/until.js';
import softWareCompent from '@/api/scaApi/softWareCompent';
import confirmBox from '@/views/sca/softInformation/confirmBox';
import util from '@/utils/UtilCompent';
import textTooltip from '@/views/sca/component/TextTooltip';
import labelInforCom from '@/views/sca/component/exportTipComponent';
import monacoComponent from '@/views/sca/component/monacoComponent';
import vulnerList from '@/views/sca/softInformation/vulnerList';
import examineRecord from '@/views/sca/softInformation/examineRecords.vue';
import Empty from '@/components/Empty.vue';
import { column, reviewStatusMap, combinationCondition } from '@/views/sca/analysisTable.config.js';
import { GITEE_BASE_URL, GITCODE_BASE_URL } from '@/assets/js/config.json';
import { drawerTableColumns } from '@/views/sca/softInformation/columns.js';
import passImg from '@/assets/scan/pass.png';
import failedImg from '@/assets/scan/noPass.png';
import { exportFile } from '@/utils/until.js';
import ScaCombinationCondition from '@/views/sca/component/combinationCondition/index.vue';
import { ElMessage, ElMessageBox } from 'element-plus';

const data = {
  checkedList: [], // 选择的表头内容
  checkAll: false, // 全选表头
  isIndeterminate: true,
  tebelHeaderSelectVisible: false, // 表头选择弹框
  table: {
    list: [],
    column: column,
  },
  reviewStatusMap,
  combinationCondition,
  multipleSelection: [], // 选择的表格数据
  dialogVisible: false, // 批量分析弹框
  reLoading: false,
  pagesConfig: {
    pageNo: 1,
    pageSize: 10,
    pageSizes: [10, 20, 30, 50, 100, 200, 500, 1000],
    total: 0,
  },
  chooseObj: {
    clarifyType: '',
    clarifyRemark: '',
    clarifyAuthor: '',
  },
  operateDetailSts: false, // 是否展示详情
  checkShowObjInfor: {}, // 查看需要展示文件的信息记录
  exportLoading: false, // 导出状态
  downLoading: false, // 下载状态
  drawerLoading: true,
  exportActiveParams: {
    // 查询导出的有效参数
    status: false, // 是否展示提示信息状态
    type: 'queryExportRecord', // 路由地址
  },
  diffValueObj: {
    // 不同文件的对比
    oldValue: '', // 本地代码仓的片段获取
    value: '', // 开源代码仓的片段获取
  },
  selectRowData: {},
  vulnerLists: [], // 详情中显示漏洞信息集合
  copyrights: [], // 详情中显示copyrights集合
  licenses: [], // 详情中显示licenses集合
  localCopyrights: [],
  localLicenses: [],
  activeDetailName: 'comparison', // 默认显示的文件对比片段
  isPersonal: true, // 是否是PR扫描
  PRCountFile: {
    // PR文件数据的统计
    riskFileNum: 0,
    unConfirmedFileNum: 0,
    combinedFlag: '',
  },
  isBatchStatus: true, // 默认支持批量更改确认
  condition: {},
};
export default {
  name: 'AnalysisListComponent',
  components: {
    confirmBox,
    textTooltip,
    labelInforCom,
    monacoComponent,
    vulnerList,
    examineRecord,
    Empty,
    ScaCombinationCondition,
  },
  props: {
    chooseScand: {
      type: Object,
      default: () => {
        return {};
      },
      require: true,
    },
    type: {
      type: String,
      default: 'person',
    },
    choosePlatformValue: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      ...data,
      drawerTableColumns,
      showTips: false,
      passImg,
      failedImg,
    };
  },
  computed: {
    batchUpdateStatus: function () {
      return !util.isEmptyValue(this.multipleSelection);
    },

    minHeight() {
      const height = window.innerHeight;
      return height - 220;
    },
    selectList() {
      const _newListArray = [];
      this.table.column.forEach((col) => {
        _newListArray.push(col);
      });
      return _newListArray;
    },
  },
  watch: {
    'chooseScand.id': function (nVal, oVal) {
      this.pagesConfig.pageNo = 1;
      if (nVal) {
        this.initData();
      }
    },
  },
  created() {
    this.updateSelectList();
  },
  mounted() {
    this.initData();
  },
  methods: {
    // 表头设置
    handleCheckedTabelChange(val) {
      const checkedCount = val.length;
      this.checkAll = checkedCount === this.selectList.length;
      this.isIndeterminate =
        checkedCount > 0 && checkedCount < this.selectList.length;
    },
    // 表头全选按钮
    handleCheckAllChange(val) {
      this.checkAll = val;
      this.checkedList = val
        ? this.selectList.map((item) => item.id)
        : this.selectList
            .filter((item) => item.disabled)
            .map((item) => item.id);
      this.isIndeterminate = !val;
    },
    updateSelectList() {
      this.checkedList = [];

      // 判断sessionStorage是否有缓存数据
      const lts =
        (sessionStorage.getItem('PRclunmLists') &&
          sessionStorage.getItem('PRclunmLists').split(',')) ||
        [];
      this.table.column.forEach((_list) => {
        if (util.isEmptyValue(lts)) {
          if (_list.show) {
            this.checkedList.push(_list.id);
          }
        } else {
          _list.show = false;
          const checked = lts.find((it) => {
            return it === _list.id;
          });
          if (!util.isEmptyValue(checked)) {
            _list.show = true;
            this.checkedList.push(_list.id);
          }
        }
      });
    },
    updateShowCulomList() {
      const columnList = [];
      this.table.column.forEach((item) => {
        const checkItem = this.checkedList.find((_val) => {
          return _val === item.id;
        });
        if (!util.isEmptyValue(checkItem)) {
          item.show = true;
        } else {
          item.show = false;
        }
        if (item.show) {
          columnList.push(item.id);
        }
      });
      sessionStorage.setItem('PRclunmLists', columnList);
      this.tebelHeaderSelectVisible = false;
    },
    cancelUpdateTabelHeader() {
      this.tebelHeaderSelectVisible = false;
    },

    /** **********************************初始化查询************************************************ */
    /**
     * 初始化风险数据详情
     */
    initData() {
      this.queryRiskData();
      this.refreshCount();
      this.showTips = false;
    },

    // 初始化版本问题文件个数
    queryVersionFileCount() {
      // 查询版本的代码仓信息
      softWareCompent
        .queryVersionBranch({ params: { scanId: this.chooseScand.id || '' } })
        .then((res) => {
          this.PRCountFile.unConfirmedFileNum =
            res.data.unConfirmedFileNum || 0;
          this.PRCountFile.riskFileNum = res.data.fileNum || 0;
        });
    },

    // 初始化个人问题文件个数
    queryPersonFileCount() {
      const params = {
        scanId: this.chooseScand.id || '',
      };
      softWareCompent.queryPersonFileCount({ params }).then((res) => {
        this.PRCountFile.unConfirmedFileNum = res.data.unConfirmedFileNum || 0;
        this.PRCountFile.riskFileNum = res.data.riskFileNum || 0;
        this.PRCountFile.combinedFlag = res.data.combinedFlag || 'uncombined';
      });
    },

    updateCondition(val) {
      this.condition = { ...val }
      this.pagesConfig.pageNo = 1
      this.queryRiskData();
    },

    /** 列表信息* */
    // 获取风险数据信息
    queryRiskData() {
      const params = {
        scanId: this.chooseScand.id || '',
        pageNo: this.pagesConfig.pageNo,
        pageSize: this.pagesConfig.pageSize,
      };
      this.adjustUpdateParams(params);

      this.reLoading = true;
      softWareCompent.getScanIssue({ data: params }).then((res) => {
        if (res.code === 200) {
          this.table.list = (res && res.data && res.data.list) || [];
          this.pagesConfig.total = (res && res.data && res.data.total) || 0;
          this.showTips =
            this.table.list.length &&
            (this.table.list[0].copyrightStatus === '0' ||
              this.table.list[0].licenseStatus === '0');
          this.formatTableData();
        } else {
          res.message && this.$message.error(res.message);
        }
        this.reLoading = false;
      });
    },

    /**
     * 筛选参数适配选择
     */
    adjustUpdateParams(params) {
      const condition = {
        ...this.condition,
      }

      Object.keys(condition || {}).forEach((key) => {
        switch (key) {
          case 'reviewTime': // 审核时间段
            if (!util.isEmptyValue(condition[key])) {
              params.reviewStartTime = condition[key][0]
              params.reviewEndTime = condition[key][1]
            }
            break
          case 'applyTime': // 申请时间
            if (!util.isEmptyValue(condition[key])) {
              params.applyStartTime = condition[key][0]
              params.applyTimeEnd = condition[key][1]
            }
            break
          case 'reviewStatus': // 分析状态
            this.processReviewStatusCondition(params, key, condition)
            break
          case 'type': // 类型
            if (!util.isEmptyValue(condition[key])) {
              const reskType = condition[key]
              if (reskType.length === 1 && reskType[0] === 'license') {
                params.licenseStatus = '2'
              } else if (reskType.length === 1 && reskType[0] === 'copyright') {
                params.copyrightStatus = '2'
              }
            }
            break
          default:
            params[key] = condition[key]
            break
        }
      })
    },
    processReviewStatusCondition(params, key, condition) {
      let val = []
      const status = condition[key]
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
    formatTableData() {
      this.table.list.forEach((item) => {
        const arr = [];
        if (item.licenseStatus && item.licenseStatus === '2') {
          arr.push('license');
        }
        if (item.copyrightStatus && item.copyrightStatus === '2') {
          arr.push('copyright');
        }
        item.type = arr.join('&');
      });
    },
    // 表格数据选择
    handleSelectionChange(val) {
      this.multipleSelection = val;
    },
    fetchData(state) {
      this.queryRiskData();
    },
    goUrl(url) {
      goToNotice(url);
    },
    // 打开批量分析弹框
    openBox() {
      this.isPersonal = this.type === 'person';
      this.isBatchStatus = true;
      this.dialogVisible = true;
    },
    // 关闭批量分析弹框回调
    closeBox(type) {
      if (!type) {
        this.completaUpdateInit(type);
        return;
      }
      const params = {
        scanId: this.chooseScand.id || '',
      };
      if (this.isBatchStatus) {
        this.$refs.multipleTable && this.$refs.multipleTable.clearSelection();
      }

      // 需要刷新一下页面的统计信息
      softWareCompent
        .refreshConfirmNum({ params })
        .then((res) => {
          this.completaUpdateInit(type);
        })
        .catch((e) => {
          this.completaUpdateInit(type);
        });
    },

    // 完成更新后刷新和初始化信息
    completaUpdateInit(type) {
      this.dialogVisible = false;
      if (type) {
        this.refreshCount();
        this.$emit('updateQeuryScandList');
      }
      this.$refs.multipleTable && this.$refs.multipleTable.clearSelection();
    },
    refreshCount() {
      if (this.type === 'person') {
        this.queryPersonFileCount();
      } else {
        this.queryVersionFileCount();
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
        UNKNOWN: '未知',
      };
      let str = '--';
      if (item && item.includes(':')) {
        const st = item.split(':');
        st[0] = VulnerLevelList[st[0]];
        str = st.join(':');
      }
      return str;
    },
    // 快捷筛选
    queryConditionList(value) {
      let params = {}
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
      this.condition = newParams
      this.pagesConfig.pageNo = 1
      this.queryRiskData(true)
      this.queryPersonFileCount()
    },
    /**
     * 支持双击编辑单条信息
     */
    updateListfiled(row) {
      this.chooseObj.clarifyType = this.chooseObj.clarifyType
        ? this.chooseObj.clarifyType
        : row.clarifyType && row.clarifyType !== '未确认'
          ? row.clarifyType
          : '';
      this.chooseObj.clarifyRemark = this.chooseObj.clarifyRemark
        ? this.chooseObj.clarifyRemark
        : row.clarifyRemark || '';
      this.chooseObj.clarifyAuthor = '';
      this.chooseObj.id = row._id;
      this.isBatchStatus = false;
      this.isPersonal = this.type === 'person';
      this.dialogVisible = true;
    },
    // 查看文件的操作记录
    checkObjRecord(row) {
      const { fileName, copyrightStatus, licenseStatus } = row;
      if (!fileName || copyrightStatus === '0' || licenseStatus === '0') {
        return;
      }
      this.activeDetailName = 'comparison';
      this.checkShowObjInfor = { ...row };
      this.operateDetailSts = true;
      this.showContent(row);
      this.vulnerLists = row.vulnerabilities || [];
      const newArr = [];
      row.copyrights.forEach((item) => {
        newArr.push(JSON.parse(item));
      });
      this.copyrights = newArr;
      this.licenses = row.licenses || [];
      this.localCopyrights = row.localCopyrights || [];
      this.localLicenses =
        row.localLicenses.map((item) => {
          return {
            ...item,
            approveStatus: item.approveStatus
              ? item.approveStatus === 'true'
                ? '是'
                : item.approveStatus === 'false'
                  ? '否'
                  : ''
              : '',
          };
        }) || [];
    },
    showContent(row) {
      this.selectRowData = row;
      if (!row.fileHash) {
        this.getLoaclCode(row);
        return;
      }
      const params = {
        fileHash: row.fileHash,
      };
      this.diffValueObj.row = row;
      this.drawerLoading = true;

      // 开源软件的代码片段获取
      softWareCompent
        .showFileHash({ params })
        .then((res) => {
          if (res.code === 200) {
            this.diffValueObj.value = (res && res.data) || '';
            this.getLoaclCode(row);
          }
        })
        .catch((e) => {
          this.drawerLoading = false;
        });
    },
    getLoaclCode(row) {
      // 本地代码仓的片段获取
      const params = {
        scanId: row.scanId,
        file: row.fileName,
        ref: this.chooseScand.sourceBranch,
      };
      softWareCompent.queryReposContent({ params }).then((_res) => {
        this.diffValueObj.oldValue = (_res && _res.data) || '';
        this.drawerLoading = false;
      });
    },

    /** ************************************************导出****************************************************** */
    // 下拉的按钮事件响应导出类型
    expandCommand(type) {
      switch (type) {
        case 'excel':
          type = 'xls';
          break;
        case 'pdf':
          type = 'pdf';
          break;
        default:
          break;
      }
      this.exportFileList(type);
    },
    // 手动导出列表
    exportFileList(type) {
      this.exportLoading = true;
      const params = {
        scanId: this.chooseScand.id || '',
        type: type,
        typeLevel: 'person',
      };
      softWareCompent
        .exportDataStatus({ params })
        .then((res) => {
          this.rollbackFunc();
        })
        .catch((err) => {
          this.exportLoading = false;
          this.$message.error(err.message);
        });
    },
    // json报告下载
    downloadFile() {
      ElMessageBox.confirm('是否确定导出？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(() => {
          if (!this.chooseScand.fileName) {
            this.$message({
              type: 'error',
              message: '该文件暂不支持下载',
            });
            return;
          }
          this.downLoading = true;
          const url = '/gateway/openlibing-sca/open/download/file';
          util.export(
            url,
            'get',
            { fileName: this.chooseScand.fileName },
            this.chooseScand.fileName,
            this.downloadFileFunc,
          );
          // todo
          softWareCompent
            .downloadFile({ params: { fileName: this.chooseScand.fileName } })
            .then((res) => {
              exportFile(res, this.chooseScand.fileName);
              this.downLoading = false;
            });
        })
        .catch(() => {
          ElMessage({
            type: 'info',
            message: '已取消',
          });
        });
    },
    downloadFileFunc() {
      this.downLoading = false;
    },
    handleClick() {},
    rollbackFunc() {
      this.exportLoading = false;
      this.exportActiveParams.status = true;
    },
    jumpToSourceUrl(url) {
      if (url && url.indexOf('http') > -1) {
        goToNotice(url);
      }
    },

    // 代码仓地址跳转
    openReposUrl(type) {
      let url = '';
      if (!util.isEmptyValue(this.chooseScand)) {
        // 源文件地址
        if (type === 'sourceBranch') {
          url = `${this.chooseScand?.platform === 'gitee' ? GITEE_BASE_URL : GITCODE_BASE_URL}${this.chooseScand.sourceCommunity}/${this.chooseScand.sourceRepository}/tree/${this.chooseScand.sourceBranch}`;
        } else {
          url = `${this.chooseScand?.platform === 'gitee' ? GITEE_BASE_URL : GITCODE_BASE_URL}${this.chooseScand.community}/${this.chooseScand.repository}/tree/${this.chooseScand.targetBranch}`;
        }
        goToNotice(url);
      }
    },
    
    formatReviewStatus(type) {
      const currentStatus = this.condition.reviewStatus || [];
      const paramConfig = {
        All: ['未分析', '待审核', '审核拒绝', '审核通过'],
        riskHandle: ['审核通过'],
        riskBeHandle: ['未分析', '待审核', '审核拒绝'],
      };
      const status = paramConfig[type];
      if(!currentStatus || !currentStatus.length) {
        return type === 'All';
      }
      let flag = true;
      status.forEach(item => {
        const index = currentStatus.findIndex(currentItem => item === currentItem);
        flag = flag && index > -1;
      })
      return flag;
    },
  },
};
</script>

<style lang="less">
.detail-show-content {
 .el-drawer__header {
    padding: 20px;
    font-size: 16px;
    font-weight: bold;
    color: #020817;
    border: 1px solid #dededf;
    margin-bottom: 0px;
    .el-dialog__close {
      font-size: 18px;
    }
  }

  .detail-tabs-content {
    // padding: 0px 20px 20px 20px;
    .el-tabs {
      .el-tabs__header.is-top {
        .el-tabs__nav-wrap {
          .el-tabs__item.is-top {
            font-size: 14px;
            font-weight: bold;
            color: #000000;
            padding: 0 30px;
            &.is-active {
              color: #409eff;
            }
            &:nth-child(2) {
              padding-left: 0;
            }
            .dot {
              width: 8px;
              height: 8px;
              background-color: #f06077;
              border-radius: 50%;
              margin-right: 2px;
              display: inline-block;
              &.green {
                background-color: #41cf79;
              }
            }
          }
          &::after {
            background-color: transparent;
          }
        }
      }
    }
  }
}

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
<style lang="less" scoped>
.repo-multiselect-title {
  font-size: 18px;
  font-family: PingFang SC;
  font-weight: bold;
  color: #191919;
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
    max-height: calc(100% - 100px);
  }

  .detail-title-infor {
    font-size: 16px;
    font-weight: bold;
  }

  .scand-detail-des {
    background: #f4f7ff;
    border-radius: 4px;
    padding: 10px 15px;
    .scand-detail-title {
      padding-bottom: 14px;
      display: flex;
      align-items: center;
      .txt-btn {
        display: inline-block;
        padding: 5px 8px;
        border-radius: 4px;
        color: #ffffff;
        font-weight: normal;
        font-size: 14px;
        margin-right: 12px;
        &.combined {
          background-color: #67c23a;
        }

        &.uncombined {
          background-color: #409eff;
        }
      }
      .link{
        font-size: 20px;
        font-weight: bold;
        cursor: pointer;
      }
    }

    .scand-detail-infor {
      display: flex;
      align-items: center;
      font-size: 14px;
      width: 100%;
      .item{
        display: flex;
        align-items: center;
        .label{
          color: #909399;
        }
        .value{
          color: #020817;
          &.isClick {
            color: #409eff;
            cursor: pointer;
          }
        }
        .text-tooltip {
          height: 14px !important;
        }
      }
      .line{
        width: 1px;
        height: 16px;
        background-color: #d8dbdc;
        margin: 0 12px;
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
    display: flex;
    justify-content: space-between;
    margin-bottom: 12px;
    margin-top: 20px;
    .file-infors {
      display: flex;
      align-items: center;
      font-size: 14px;
      background-color: #f4f4f5ff;
      padding: 0 4px;
      border-radius: 4px;
      .infors-item{
        color: #909399;
        padding: 5px 12px;
        border-radius: 4px;
        cursor: pointer;
        .item-label {
          margin-right: 6px;
        }
        &.active{
          background-color: #ffffff;
          color: #020817;
        }
      }
    }
    .right-btn {
      display: flex;
      align-items: center;
      .filter-btn {
        display: flex;
        align-items: center;
        .el-button{
          margin-right: 12px;
        }
      }
      .export-dropdown-btn {
        margin-left: 10px;

        .dropdown-item {
          display: flex;
          align-items: center;
        }
      }
    }
    .tips {
      display: flex;
      align-items: center;
      line-height: 32px;
      background-color: #fef8e9;
      border-radius: 4px;
      padding-left: 10px;
      padding-right: 10px;
      font-size: 12px;
      font-weight: 400;
      color: #ffa800;
      margin-left: 12px;
      img {
        margin-right: 5px;
      }
    }
  }

  .combination-condition {
    display: inline-block;
    width: 100%;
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
    color: #409eff;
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
    color: #c0c0c0;
    &.link {
      color: #409eff;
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
    height: auto;
    .records-part {
      padding-bottom: 20px;
      padding-top: 20px;
      border-bottom: 2px dashed #acb7c3;
      &:first-child {
        padding-top: 0px;
      }
      &:last-child {
        border-bottom: none;
      }
      .title {
        font-size: 14px;
        font-weight: bold;
        color: #191a35;
        margin-bottom: 16px;
        .icons {
          display: inline-block;
          span {
            display: inline-block;
            height: 10px;
            width: 10px;
            border-radius: 50%;
            &.blue {
              background-color: #bbcaff;
              margin-left: -4px;
            }
            &.black {
              background-color: #4971ff;
            }
          }
        }
      }
      .subTitle {
        font-size: 14px;
        color: #000000;
        display: flex;
        align-items: center;
        .icon-img {
          width: 16px;
          height: 16px;
        }
      }
      .part-box {
        margin-top: 10px;
        background-color: #f5f6f8;
        border: 1px solid #eeeeee;
        border-radius: 8px;
        color: #979fa7;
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
