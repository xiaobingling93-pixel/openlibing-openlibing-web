<template>
  <div :style="{ height: outerHeight }">
    <div
      v-if="permission"
      ref="mainContent"
      class="severity-container template"
    >
      <DetailHeader
        :is-increment="isIncrement"
        :get-code-check-detail="getCodeCheckDetail.reportVo || {}"
        :code-check-task-inc-vo="getCodeCheckDetail.reportVo || {}"
        path-name="detail"
      />
      <div class="problem-detail">
        <Splitpanes style="width: 100%">
          <Pane :size="defaultPercent" :min-size="defaultPercent">
            <div class="filter-tree">
              <div class="filter-tree-header">
                <div class="center">
                  <div class="title">{{ $t('staticCheck.filter') }}</div>
                  <el-tooltip
                    :content="$t('staticCheck.multipleSelection')"
                    class="item"
                    effect="dark"
                    placement="top"
                  >
                    <i class="el-icon-question" style="color: #b4b4b4" />
                  </el-tooltip>
                </div>
                <div class="clear" @click.stop="clear">
                  <i class="el-icon-delete" />
                  <span>{{ $t('staticCheck.clear') }}</span>
                </div>
              </div>
              <div class="filter-line" />
              <el-tree
                ref="tree"
                :data="treeData"
                :props="defaultProps"
                :expand-on-click-node="true"
                :default-expanded-keys="defaultExpandKeys"
                class="el-tree"
                default-expand-all
                highlight-current
                node-key="StaticType"
              >
                <template #default="{ node, data }">
                  <div
                    :class="[
                      'tree-line',
                      {
                        active: isNodeActive(node, data),
                        isLeaf: node.isLeaf && !data.mode,
                        disabled: node.isLeaf && !data.mode && !data.count,
                      },
                      ...(data.lineClassName || []),
                    ]"
                    @click.stop="handleNodeClick(node, data, $event)"
                  >
                    <template v-if="data.mode === 1">
                      <div class="search">
                        <el-input
                          v-model="data.search"
                          :placeholder="$t(data.label)"
                          :ref="data.type"
                          :clearable="true"
                          class="input-with-select"
                          style="height: 26px; margin-bottom: 5px"
                          size="small"
                          @keyup.enter="handleSearch(data)"
                          @input="handleSearch(data)"
                        />
                      </div>
                    </template>
                    <template v-if="data.mode === 2">
                      <p
                        style="width: 100%; text-align: right; color: #1387ff"
                        @click="showMoreHandle(node)"
                      >
                        {{ $t('common.showMore') }}
                      </p>
                    </template>
                    <template v-if="!data.mode">
                      <div
                        v-if="data.iconClassName"
                        :class="['icon', ...data.iconClassName]"
                      />
                      <div
                        :class="[...data.textClassName]"
                        :title="isI18n(node) ? $t(node.label) : node.label"
                      >
                        {{ isI18n(node) ? $t(node.label) : node.label }}
                      </div>
                      <div v-if="node.level !== 1" class="count">
                        <span
                          style="display: inline-block; padding: 0 10px 0 2px"
                        >
                          {{ data.count || 0 }}
                        </span>
                      </div>
                    </template>
                  </div>
                </template>
              </el-tree>
            </div>
          </Pane>

          <Pane>
            <div class="problem-content">
              <div class="tags">
                <p
                  v-for="item in tags"
                  :key="item.value"
                  :class="{
                    tag: true,
                    'current-tag': currentTag === item.value,
                  }"
                  @click="switchTab(item.value)"
                >
                  {{ $t(item.label) }}
                  <span v-if="item.count" class="tag-count">{{
                    item.count
                  }}</span>
                </p>
              </div>
              <div class="tags-line" />

              <code-list-component
                ref="codeListComponent"
                :formInline="formInline"
                :currentTag="currentTag"
                :defectStatus="filterLine.defectStatus"
                :isIncrement="isIncrement"
                :getCodeCheckDetail="getCodeCheckDetail"
                :flag="flag"
                @getShieldCount="getShieldCount"
                @refresh="refresh"
              />
              <el-pagination
                v-show="formInline.total > 0"
                :current-page="this.filterLine.pageNum"
                :page-sizes="[20, 50, 100]"
                :page-size="filterLine.pageSize"
                :total="formInline.total"
                class="pagination designed-pagination"
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
              />
            </div>
          </Pane>
        </Splitpanes>
      </div>
    </div>
    <noPermission v-else />
  </div>
</template>
<script>
import { useAppStore } from '@/stores/app.ts';
import { Splitpanes, Pane } from 'splitpanes';
import { useCodecheckStore, useVersionCheckStore } from '@/stores/codecheck.ts';
import { filterNodes } from './staticCheck.echarts.config';
import codeListComponent from './codeListComponent.vue';
import { useUrlProjectWatcher } from './useUrlProjectWatcher.ts';

import {
  getCodeDetails,
  getEventDetails,
  getReport,
  getINCReport,
  getShieldCount,
  getUnresolvedNum,
} from './staticCheck.js';
import DetailHeader from './DetailHeader.vue';
import NoPermission from '@/views/Apps/NoPermission.vue';
import { useVhRemoveBroadcast } from '#/hooks/useVhRemoveBroadcast.ts';

const DEFLAULT_PERCENT_MAX = 18;
const DEFLAULT_PERCENT_MIN = 0;
const tags = [
  { label: 'staticCheck.AllQuestions', value: 'all' },
  { label: 'staticCheck.MyApplication', value: 'myAplication', count: 0 },
  { label: 'staticCheck.PendingMyApproval', value: 'myExamine', count: 0 },
  { label: 'staticCheck.ApprovalHistory', value: 'examineHistory', count: 0 },
  { label: 'staticCheck.undoHistory', value: 'revokeHistory' },
];
const childTags = [
  { label: '通用规则', value: 'GeneralRules' },
  { label: '代码度量', value: 'CodeMetrics' },
];

const pickerOptions = {
  disabledDate: (time) => {
    return time.getTime() < Date.now();
  },
};

const formInline = {
  pagesSize: 20,
  pageNum: 1,
  total: 0,
  codeList: [],
};

const filterLine = {
  pageNum: 1,
  pageSize: 20,
  date: null,
  defectLevel: '',
  ruleType: '',
  filePath: '',
  fileName: '',
  defectStatus: '1',
  checkType: '',
  trigger: '',
  defectCheckerName: '', // 规则
  isDelay: '',
};

const statusReport = {
  0: 0,
  1: 0,
  2: 0,
  3: 0,
  4: 0,
};

const showMore = {
  defectNameReport: true,
  fileNameReport: true,
  filePathReport: true,
};

const baseConfig = {
  pickerOptions,
  isShowMetrics: false,
  activeName: 'GeneralRules',
  contentLoading: true,
  showMore,
  status: false,
  permission: true,
  lock: false,
  fileNameChildren: [],
  filePathChildren: [],
  ruleChildren: [],
  filterFileNameChildren: [],
  filterFilePathChildren: [],
  filterRuleChildren: [],
  singleSelect: {},
};

export default {
  name: 'StaticSeverity',
  components: {
    Splitpanes,
    Pane,
    NoPermission,
    DetailHeader,
    // CodeMetrics,
    codeListComponent,
  },
  setup() {
    const { storeProjectId } = useUrlProjectWatcher();
    const { vhNoBc: outerHeight } = useVhRemoveBroadcast('-88px');
    return {
      codeCheckStore: useCodecheckStore(),
      versionStore: useVersionCheckStore(),
      storeProjectId,
      appStore: useAppStore(),
      outerHeight,
    };
  },
  data() {
    return {
      ...baseConfig,
      radio: '',
      quesStatus: '',
      loading: false,
      prUrl: '',
      prId: '',
      currentTag: 'all', // 当前操作模块类型
      currentChildTag: 'GeneralRules',
      mode: '', // 是否批量操作
      operation: '', // 当前操作类型
      tags,
      childTags,
      formInline,
      filterLine,
      currentClickType: 'defectStatus',
      isChooseClick: true,
      hightlightNodeClass: ['statusReport-|-0'],
      ruleList: [],
      defaultExpandKeys: [
        'statusReport',
        'levelReport',
        'ruleTypeReport',
        'shieldType',
      ],
      shrink: false,
      collapsed: true,
      filterNodes: JSON.parse(JSON.stringify(filterNodes)),
      defaultProps: { children: 'children', label: 'label' },
      defaultPercent: DEFLAULT_PERCENT_MAX,
      getCodeCheckDetail: {},
      state: false,
      statusReport,
      exporting: false,
      metricType: '', // 度量类型
      flag: '',
    };
  },
  computed: {
    isIncrement() {
      return this.$route.meta.pathType === 'increment';
    },
    ckStore() {
      return this.isIncrement ? this.codeCheckStore : this.versionStore;
    },
    treeData() {
      let data = [];
      if (this.currentTag === 'all') {
        if (this.currentChildTag === 'CodeMetrics') {
          data = this.filterNodes.filter(
            (item) =>
              item.type === 'statusReport' ||
              item.type === 'fileNameReport' ||
              item.type === 'filePathReport',
          );
        } else {
          if (this.isIncrement) {
            data = this.filterNodes.filter(
              (item) =>
                item.type !== 'shieldType' && item.type !== 'ruleTypeReport',
            );
          } else {
            data = this.filterNodes.filter(
              (item) => item.type !== 'shieldType',
            );
          }
        }
      } else if (
        this.currentTag === 'myAplication' ||
        this.currentTag === 'myExamine' ||
        this.currentTag === 'examineHistory' ||
        this.currentTag === 'revokeHistory'
      ) {
        data = this.filterNodes.filter((item) => item.type !== 'statusReport');
      } else if (this.currentTag === 'delay') {
        data = this.filterNodes.filter(
          (item) => item.type !== 'statusReport' && item.type !== 'shieldType',
        );
      } else {
        data = this.filterNodes;
      }
      return data;
    },

    // 工作台跳转，隐藏左侧树
    isShowTree() {
      const { tagName, id } = this.$route.query;
      return tagName && id;
    },
  },
  methods: {
    async switchMetric(type) {
      this.metricType = type;
      await this.getReport();
    },
    async switchTab(type, id, isInit) {
      const types = ['defectNameReport', 'filePathReport', 'fileNameReport'];
      this.filterNodes.forEach((node) => {
        if (types.includes(node.type)) {
          node.children[0].search = '';
        }
      });
      this.metricType = '';
      this.clearSelect();
      this.contentLoading = true;
      this.currentTag = type;
      this.formInline.codeList = [];
      this.currentChildTag = 'GeneralRules';

      if (!isInit) {
        this.filterLine = {
          pageNum: 1,
          pageSize: 20,
          date: null,
          defectLevel: '',
          ruleType: '',
          filePath: '',
          fileName: '',
          checkType: '',
          trigger: '',
          defectCheckerName: this.ckStore.lineParams?.ruleName || '', // 规则
          applicant: '',
          reviewerStatus: '',
          isDelay: '',
          applyId: id,
        };
        this.formatSwitchValue(type);
      }

      await this.getReport();

      if (!(isInit && this.appStore.simpleAuth)) {
        await this.getShieldCount();
      }
    },
    formatSwitchValue(type) {
      switch (type) {
        case 'myAplication': {
          this.filterLine.applicant = true;
          this.hightlightNodeClass = [];
          this.filterLine.defectStatus = '3';
          this.filterLine.reviewerStatus = '1';
          break;
        }
        case 'myExamine': {
          this.hightlightNodeClass = [];
          this.filterLine.defectStatus = '3';
          this.filterLine.reviewerStatus = '1';
          break;
        }
        case 'all': {
          this.hightlightNodeClass = ['statusReport-|-0'];
          this.filterLine.defectStatus = '0';
          break;
        }
        case 'examineHistory': {
          this.hightlightNodeClass = [];
          this.filterLine.defectStatus = '';
          this.filterLine.reviewerStatus = '2';
          break;
        }
        case 'revokeHistory': {
          this.hightlightNodeClass = [];
          this.filterLine.reviewerStatus = '4';
          break;
        }
        case 'delay': {
          this.hightlightNodeClass = [];
          this.filterLine.isDelay = 'delay';
        }
      }
    },
    handleChangeTab() {
      this.isShowMetrics = !this.isShowMetrics;
    },
    showMoreHandle(node) {
      this.showMore[node.label] = false;
      const index = this.filterNodes.findIndex(
        (item) => item.type === node.label,
      );
      if (node.label === 'defectNameReport') {
        this.filterNodes[index].children.pop(
          this.filterNodes[index].length - 1,
        );
        this.filterNodes[index].children.push(
          ...this.filterRuleChildren.slice(11),
        );
        this.lock = true;
      }
      if (node.label === 'filePathReport') {
        this.filterNodes[index].children.pop(
          this.filterNodes[index].length - 1,
        );
        this.filterNodes[index].children.push(
          ...this.filterFilePathChildren.slice(11),
        );
        this.lock = true;
      }
      if (node.label === 'fileNameReport') {
        this.filterNodes[index].children.pop(
          this.filterNodes[index].length - 1,
        );
        this.filterNodes[index].children.push(
          ...this.filterFileNameChildren.slice(11),
        );
        this.lock = true;
      }
    },
    async handleSizeChange(pageSize) {
      this.clearSelect();
      this.filterLine.pageSize = pageSize;
      this.filterLine.pageNum = 1;
      this.formInline.codeList = [];
      await this.getCodeDetails(); // 后台加载数据
    },
    async handleCurrentChange(pageNum) {
      this.clearSelect();
      this.filterLine.pageNum = pageNum;
      await this.getCodeDetails(); // 后台加载数据
    },
    isI18n(node) {
      if (node.level === 1 || (node.data.pType && !node.data.noI18n)) {
        return true;
      }
      return false;
    },

    async getShieldCount() {
      this.tags[1]['count'] = 0;
      this.tags[2]['count'] = 0;
      this.tags[3]['count'] = 0;
      if (this.isShowTree) {
        // 是不是工作台跳转
        const { tagName, count } = this.$route.query;
        tagName === this.tags[1]['value'] && (this.tags[1]['count'] = count);
        tagName === this.tags[2]['value'] && (this.tags[2]['count'] = count);
        tagName === this.tags[3]['value'] && (this.tags[3]['count'] = count);
        return;
      }
      const data = {};
      if (this.isIncrement) {
        data.id = this.$route.params.uuid;
        data.type = 'inc';
      } else {
        data.id = this.$route.params.id;
        data.type = 'full';
      }
      data.flag = this.flag;

      const { result } = await getShieldCount(data);
      this.tags[1]['count'] = result.applyNumber;
      this.tags[2]['count'] = result.auditNumber;
    },
    async getReport(status = '', defectCheckName = '') {
      const { projectName, repoNameEn, git_branch } =
        this.getCodeCheckDetail.reportVo || {};
      const datas = {
        ...this.filterLine,
        date: '',
        checkType: '',
        trigger: '',
        shieldType: '',
        defectCheckName,
        flag: this.flag,
        projectName: projectName || '',
        projectId: this.storeProjectId || '',
        repoName: repoNameEn || '',
        branchName: git_branch || '',
      };
      let result, code;
      if (this.currentClickType && this.isChooseClick) {
        const requestMap = {
          defectLevel: 'levelReport',
          defectStatus: 'statusReport',
          ruleType: 'ruleTypeReport',
        };
        const mixData = await this.getReportMixData(datas);
        code = mixData[0].code;
        result = {
          ...mixData[1].result,
          [requestMap[this.currentClickType] || this.currentClickType]:
            mixData[0].result[
              requestMap[this.currentClickType] || [this.currentClickType]
            ],
        };
      } else {
        const res = this.isIncrement
          ? await getINCReport(
              this.$route.params.uuid,
              this.$route.params.taskid,
              datas,
              true,
            )
          : await getReport(this.$route.params.id, datas, true);
        result = res.result;
        code = res.code;
        // if (code === 403) {
        //   this.permission = false
        // }
      }
      this.setFilterNodesCount(this.filterNodes);
      this.getCodeCheckDetail = result;
      this.setFilterNodes(result, status);
      this.getCodeDetails();
    },
    async getReportMixData(datas) {
      const paramsMap = {
        levelReport: 'defectLevel',
        statusReport: 'defectStatus',
        fileNameReport: 'fileName',
        filePathReport: 'filePath',
        defectNameReport: 'defectCheckerName',
        ruleTypeReport: 'ruleType',
      };
      const mixData = await Promise.all([
        this.isIncrement
          ? await getINCReport(
              this.$route.params.uuid,
              this.$route.params.taskid,
              {
                ...datas,
                [paramsMap[this.currentClickType] || this.currentClickType]: '',
              },
              true,
            )
          : await getReport(
              this.$route.params.id,
              {
                ...datas,
                [paramsMap[this.currentClickType] || this.currentClickType]: '',
              },
              true,
            ),
        this.isIncrement
          ? await getINCReport(
              this.$route.params.uuid,
              this.$route.params.taskid,
              datas,
              true,
            )
          : await getReport(this.$route.params.id, datas, true),
      ]);

      return mixData;
    },

    async refresh() {
      this.formInline.pageNum = 1;
      this.filterLine.pageNum = 1;
      this.clearSelect();
      this.getCodeDetails();
      this.getShieldCount().catch(() => {});
      getUnresolvedNum(this.isIncrement ? 'inc' : 'full', this.$route.params);
      await this.getReport('');
    },
    handleSearch(data) {
      const { type, search } = data;
      this.setSearchInput(type, search);
    },
    clear() {
      this.ckStore.setLineParams(null);
      this.switchTab(this.currentTag);
    },
    clearSelect() {
      if (this.$refs.codeListComponent) {
        this.$refs.codeListComponent.clearSelect();
      }
    },
    handleNodeClick(node, data) {
      this.currentClickType = data.pType;
      if (data.mode === 1) return;
      this.clearSelect();
      if (this.lock) {
        this.lock = false;
        return;
      }
      this.clickType = data.type;
      this.ckStore.setLineParams(null);
      if (!node.isLeaf) node.expanded = !node.expanded;
      this.formatNode(node, data);
      if (data.pType) {
        this.contentLoading = true;
        Object.assign(this.filterLine, {
          pageNum: 1,
          pageSize: 20,
          date: this.$route.params.date ? this.$route.params.date : '',
          defectLevel: '',
          shieldType: '',
          filePath: '',
          fileName: '',
          defectStatus: '',
          checkType: '',
          trigger: '',
          ruleType: '',
          defectCheckerName: '', // 规则
        });
        if (
          this.hightlightNodeClass.length &&
          this.hightlightNodeClass.length !== 1
        ) {
          this.formatHightlightNodes();
        } else if (this.hightlightNodeClass.length === 1) {
          this.formatHightlightNode();
        } else {
          this.formatHightlightNodeNone();
        }
        this.filterLine.pageNum = 1;
        this.formInline.pageNum = 1;
        this.formInline.codeList = [];
        if (this.currentChildTag === 'CodeMetrics') {
          this.$refs.metrics.refresh();
        } else {
          this.getCodeDetails();
        }
        this.getReport();
      }
    },
    formatNode(node, data) {
      if (node.isLeaf) {
        const nodeClass = this.computedNodeClass(node, data);
        const index = this.hightlightNodeClass.findIndex(
          (x) => x === nodeClass,
        );
        if (index === -1) {
          this.multiSelectNode(nodeClass);
          this.isChooseClick = true;
        } else {
          this.isChooseClick = false;
          this.hightlightNodeClass.splice(index, 1);
        }
      } else {
        setTimeout(() => {
          if (this.$refs[data.type] && this.$refs[data.type].$el) {
            const parent = this.$refs[data.type].$el;
            const inputDOM = parent && parent.children[0];
            inputDOM && inputDOM.focus();
          }
        }, 0);
      }
    },
    formatHightlightNodes() {
      this.hightlightNodeClass.forEach((k) => {
        if (k.split('-|-')[0] === 'levelReport') {
          this.filterLine.defectLevel = k.split('-|-')[1];
        }
        if (k.split('-|-')[0] === 'statusReport') {
          this.filterLine.defectStatus = k.split('-|-')[1];
        }
        if (k.split('-|-')[0] === 'ruleTypeReport') {
          this.filterLine.ruleType = k.split('-|-')[1];
        }
        if (k.split('-|-')[0] === 'shieldType') {
          this.filterLine.shieldType = k.split('-|-')[1];
        }
        if (k.split('-|-')[0] === 'defectNameReport') {
          this.filterLine.defectCheckerName = k.split('-|-')[1];
        }
        if (k.split('-|-')[0] === 'fileNameReport') {
          this.filterLine.fileName = k.split('-|-')[1];
        }
        if (k.split('-|-')[0] === 'filePathReport') {
          this.filterLine.filePath = k.split('-|-')[1];
        }
      });
    },
    formatHightlightNode() {
      this.filterLine.defectLevel =
        this.hightlightNodeClass[0].split('-|-')[0] === 'levelReport'
          ? this.hightlightNodeClass[0].split('-|-')[1]
          : '';
      this.filterLine.defectStatus =
        this.hightlightNodeClass[0].split('-|-')[0] === 'statusReport'
          ? this.hightlightNodeClass[0].split('-|-')[1]
          : '';
      this.filterLine.ruleType =
        this.hightlightNodeClass[0].split('-|-')[0] === 'ruleTypeReport'
          ? this.hightlightNodeClass[0].split('-|-')[1]
          : '';
      this.filterLine.shieldType =
        this.hightlightNodeClass[0].split('-|-')[0] === 'shieldType'
          ? this.hightlightNodeClass[0].split('-|-')[1]
          : '';
      this.filterLine.defectCheckerName =
        this.hightlightNodeClass[0].split('-|-')[0] === 'defectNameReport'
          ? this.hightlightNodeClass[0].split('-|-')[1]
          : '';
      this.filterLine.fileName =
        this.hightlightNodeClass[0].split('-|-')[0] === 'fileNameReport'
          ? this.hightlightNodeClass[0].split('-|-')[1]
          : '';
      this.filterLine.filePath =
        this.hightlightNodeClass[0].split('-|-')[0] === 'filePathReport'
          ? this.hightlightNodeClass[0].split('-|-')[1]
          : '';
    },
    formatHightlightNodeNone() {
      this.filterLine.defectStatus = '';
      this.filterLine.defectLevel = '';
      this.filterLine.shieldType = '';
      this.filterLine.defectCheckerName = '';
      this.filterLine.filePath = '';
      this.filterLine.fileName = '';
    },
    computedHightNode(nodeType) {
      const nodeTypeList = nodeType.split('-|-');

      const isLevel = this.hightlightNodeClass.some((item) => {
        return item.split('-|-')[0] === nodeTypeList[0];
      });
      if (isLevel && nodeTypeList[0] === 'statusReport') {
        this.hightlightNodeClass = [nodeType];
      } else {
        const statusNodeClass = this.hightlightNodeClass.filter((item) => {
          return item.includes('statusReport');
        });
        this.hightlightNodeClass = [...statusNodeClass, nodeType];
      }
    },
    multiSelectNode(nodeType) {
      let tempHightClass = null;
      const nodeTypeList = nodeType.split('-|-');
      tempHightClass = this.hightlightNodeClass.filter((item) => {
        return !item.includes(nodeTypeList[0]);
      });
      this.hightlightNodeClass = [...tempHightClass, nodeType];
    },
    computedNodeClass(node, data) {
      const { parent } = node;
      return `${parent.data.type}-|-${data.value}`;
    },
    isNodeActive(node, data) {
      const nodeClass = this.computedNodeClass(node, data);
      return this.hightlightNodeClass.includes(nodeClass);
    },
    setFilterNodesCount(data) {
      data.forEach((item) => {
        if (item.count) item.count = 0;
        if (item.children) {
          this.setFilterNodesCount(item.children);
        }
      });
    },

    getCodeDetails() {
      if (this.$route.params.id) {
        this.getCodeDetailsById();
      } else if (this.$route.params.uuid) {
        this.getCodeDetailsByUuid();
      }
    },
    getCodeDetailsById() {
      this.loading = true;
      const { projectName, repoNameEn, git_branch, repoUrl } =
        this.getCodeCheckDetail.reportVo || {};
      const data = {
        ...this.filterLine,
        flag: this.flag,
        projectName,
        projectId: this.storeProjectId || '',
        repoUrl,
        repoName: repoNameEn,
        branchName: git_branch,
      };
      this.formInline.codeList = [];
      getCodeDetails(this.$route.params.id, data)
        .then((res) => {
          this.contentLoading = false;
          this.$nextTick(() => {
            this.formInline.total = res.result.count;
            res &&
              res.result &&
              res.result.defects.forEach((item) => {
                let active = '';
                if (item.defectStatus === '0') {
                  active = false;
                }
                if (item.defectStatus === '2') {
                  active = true;
                }
                this.formInline.codeList.push({
                  ...item,
                  id: item.id,
                  gitUrl: item.fileName,
                  taskid: item.taskid,
                  isSelect: false,
                  ruleId: 'ruleId',
                  defectCheckerName: item.defectCheckerName,
                  defectContent: item.defectContent,
                  defectStatus: item.defectStatus,
                  defectLevel: item.defectLevel,
                  shieldType: item.shieldType,
                  revision: item.revision,
                  createTime: item.createdAt,
                  lineNumber: item.lineNumber,
                  fragment: item.fragment || [],
                  active,
                });
              });
            this.loading = false;
          });
        })
        .catch(() => {
          this.contentLoading = false;
          this.loading = false;
        });
    },
    getCodeDetailsByUuid() {
      const { projectName, repoNameEn, git_branch, task_id, repoUrl } =
        this.getCodeCheckDetail.reportVo || {};
      getEventDetails(this.$route.params.uuid, this.$route.params.taskid, {
        ...this.filterLine,
        flag: this.flag,
        projectName,
        projectId: this.storeProjectId || '',
        repoUrl,
        repoName: repoNameEn,
        branchName: git_branch,
      })
        .then((res) => {
          this.contentLoading = false;
          this.$nextTick(() => {
            this.formInline.codeList = [];
            this.formInline.total = res.result.count;
            res &&
              res.result &&
              res.result.defects.forEach((item) => {
                let active = '';
                if (item.defectStatus === '0') {
                  active = false;
                }
                if (item.defectStatus === '2') {
                  active = true;
                }
                this.formInline.codeList.push({
                  ...item,
                  taskId: task_id,
                  gitUrl: item.fileName,
                  isSelect: false,
                  ruleId: 'ruleId',
                  createTime: item.createdAt,
                  fragment: item.fragment || [],
                  active,
                });
              });
            this.loading = false;
          });
        })
        .catch(() => {
          this.contentLoading = false;
          this.loading = false;
        });
    },
    async init() {
      if (this.$route.query.examineStatus) {
        this.currentTag = this.$route.query.examineStatus;
      }
      const defectStatusQuery = this.$route.query?.issueStatus;
      Object.assign(this.filterLine, {
        pageNum: 1,
        pageSize: 20,
        date: this.$route.params.date ? this.$route.params.date : '',
        defectLevel: this.$route.params.defectLevel
          ? this.$route.params.defectLevel
          : '',
        filePath: '',
        fileName: '',
        defectStatus: defectStatusQuery || '0',
        checkType: '',
        trigger: '',
        ruleType: '',
        defectCheckerName: '', // 规则
      });
      if (this.ckStore.lineParams?.ruleName) {
        this.hightlightNodeClass.push(
          'defectNameReport-|-' + this.ckStore.lineParams.ruleName,
        );
        this.defaultExpandKeys.push('defectNameReport');
        this.filterLine.defectCheckerName = this.ckStore.lineParams.ruleName;
      }
      if (this.$route.query.serverity) {
        this.filterLine.defectLevel = this.$route.query.serverity;
        this.hightlightNodeClass.push(
          'levelReport-|-' + this.$route.query.serverity,
        );
      }
      this.formInline.codeList = [];
      this.setFilterNodesCount(this.filterNodes);
      if (this.isShowTree) {
        this.currentTag = this.$route.query.tagName;
        this.defaultPercent = DEFLAULT_PERCENT_MIN;
      } else {
        this.isIncrement || (this.filterLine.date = this.$route.params.date);
        if (this.$route.params.defectStatus) {
          this.hightlightNodeClass.push(this.$route.params.defectStatus);
        }
      }
      if (defectStatusQuery) {
        this.hightlightNodeClass = [`statusReport-|-${defectStatusQuery}`];
      }
      await this.switchTab(this.currentTag, this.$route.query.id, true);
    },

    setFilterNodes(result) {
      const defaultResult = {
        defectNameReport: {},
        fileNameReport: {},
        filePathReport: {},
        levelReport: {},
        shieldTypeReport: {},
        statusReport: {},
        ruleTypeReport: {},
      };
      const finalResult = { ...defaultResult, ...result };

      this.$nextTick(() => {
        this.filterNodes.forEach((item) => {
          if (!finalResult[item.type]) return;

          item.children.forEach((element) => {
            const value =
              item.type === 'ruleTypeReport'
                ? element.value
                : Number(element.value);
            const count = finalResult[item.type][value] || 0;
            Object.assign(element, { count });
          });

          const { type } = item;
          if (
            ['fileNameReport', 'filePathReport', 'defectNameReport'].includes(
              type,
            )
          ) {
            item = this.formatReport(finalResult, item, type);
          }
        });

        const searchFields = [
          'defectNameReport',
          'filePathReport',
          'fileNameReport',
        ];
        searchFields.forEach((type, index) => {
          const searchInput = this.filterNodes[index + 3].children[0].search
            ? this.filterNodes[index + 3].children[0].search.trim()
            : '';
          this.setSearchInput(type, searchInput);
        });
      });
    },
    formatReport(result, item, i) {
      item.children = [item.children[0]];
      const subKeys = Object.keys(result[i]);
      subKeys.forEach((j) => {
        item.children.push({
          label: j,
          count: result[i][j],
          value: j,
          pType: i,
          noI18n: true,
          textClassName: ['file-text'],
          lineClassName: ['border'],
        });
      });
      if (i === 'defectNameReport') {
        this.getDefectNameReport(item);
      }
      if (i === 'fileNameReport') {
        this.getFileNameReport(item);
      }
      if (i === 'filePathReport') {
        this.getFilePathReport(item);
      }
      if (item.children.length > 11 && this.showMore[i] === true) {
        item.children = item.children.slice(0, 11);
        item.children.push({ label: i, mode: 2 });
      }
      return item;
    },
    getDefectNameReport(item) {
      this.ruleChildren = JSON.parse(JSON.stringify(item));
      if (
        !this.ruleChildren.children.some(
          (item) => item.label === this.filterLine.defectCheckerName,
        )
      ) {
        const index = this.hightlightNodeClass.findIndex((x) =>
          x.includes('defectNameReport'),
        );
        if (index !== -1) {
          this.filterLine.defectCheckerName = '';
          this.hightlightNodeClass.splice(index, 1);
        }
      }
      this.filterRuleChildren = this.ruleChildren.children;
    },
    getFileNameReport(item) {
      this.fileNameChildren = JSON.parse(JSON.stringify(item));
      if (
        !this.fileNameChildren.children.some(
          (item) => item.label === this.filterLine.fileName,
        )
      ) {
        const index = this.hightlightNodeClass.findIndex((x) =>
          x.includes('fileNameReport'),
        );
        if (index !== -1) {
          this.filterLine.fileName = '';
          this.hightlightNodeClass.splice(index, 1);
        }
      }
      this.filterFileNameChildren = this.fileNameChildren.children;
    },
    getFilePathReport(item) {
      this.filePathChildren = JSON.parse(JSON.stringify(item));
      if (
        !this.filePathChildren.children.some(
          (item) => item.label === this.filterLine.filePath,
        )
      ) {
        const index = this.hightlightNodeClass.findIndex((x) =>
          x.includes('filePathReport'),
        );
        if (index !== -1) {
          this.filterLine.filePath = '';
          this.hightlightNodeClass.splice(index, 1);
        }
      }
      this.filterFilePathChildren = this.filePathChildren.children;
    },

    // 重置输入框搜索数据
    setSearchInput(type, search) {
      search = search.trim();
      const index = this.filterNodes.findIndex((node) => node.type === type);
      if (type === 'defectNameReport') {
        this.filterNodes[index].children = this.filterNodes[
          index
        ].children.splice(0, 1);
        const ruleLists = this.ruleChildren.children.slice(1);
        this.filterRuleChildren = ruleLists.filter((k) => {
          return k.label.indexOf(search) !== -1;
        });
        this.filterNodes[index].children.push(...this.filterRuleChildren);
        if (this.filterRuleChildren.length > 10 && this.showMore[type]) {
          this.filterNodes[index].children.splice(11);
          this.filterNodes[index].children.push({ mode: 2, label: type });
        }
      }

      if (type === 'filePathReport') {
        this.filterNodes[index].children = this.filterNodes[
          index
        ].children.splice(0, 1);
        const filterFilePath = this.filePathChildren.children.slice(1);
        this.filterFilePathChildren = filterFilePath.filter((k) => {
          return k.label.indexOf(search) !== -1;
        });
        this.filterNodes[index].children.push(...this.filterFilePathChildren);
        if (this.filterFilePathChildren.length > 10 && this.showMore[type]) {
          this.filterNodes[index].children.splice(11);
          this.filterNodes[index].children.push({ mode: 2, label: type });
        }
      }
      if (type === 'fileNameReport') {
        this.filterNodes[index].children = this.filterNodes[
          index
        ].children.splice(0, 1);
        const filterFileName = this.fileNameChildren.children.slice(1);
        this.filterFileNameChildren = filterFileName.filter((k) => {
          return k.label.indexOf(search) !== -1;
        });
        this.filterNodes[index].children.push(...this.filterFileNameChildren);
        if (this.filterFileNameChildren.length > 10 && this.showMore[type]) {
          this.filterNodes[index].children.splice(11);
          this.filterNodes[index].children.push({ mode: 2, label: type });
        }
      }
    },
  },
  async mounted() {
    this.flag = this.$route.name?.endsWith?.('Sens') ? '2' : '1';
    await this.init();

    const { ruleName } = this.$route.query;
    if (!ruleName) {
      this.ckStore.setLineParams(null);
    } else {
      const data = {
        ...(this.ckStore.lineParams || {}),
        ruleName,
      };
      this.ckStore.setLineParams(data);
    }
  },
};
</script>
<style scoped lang="less">
@import 'splitpanes/dist/splitpanes.css';
@import '#/assets/css/shared/splitpanes_scoped_fix.less';
@import '#/assets/css/shared/designed/designed_pagination.less';

:deep(.splitpanes .splitpanes__splitter) {
  min-width: 12px;
}

.severity-container {
  padding: 20px;
  height: 100%;
  background: #f3f6f8;
  font-size: 14px;
  .problem-detail {
    margin-top: 15px;
    display: flex;
    height: calc(100% - 145px);
    .filter-tree {
      background: white;
      border-radius: 12px;
      height: 100%;
      .el-tree {
        height: calc(100% - 88px);
        padding-top: 5px;
        overflow: auto;
      }
    }
    .problem-content {
      flex: 1;
      background: white;
      border-radius: 12px;
      height: 100%;
      overflow: hidden;
      position: relative;
      .tags {
        display: flex;
        margin: 16px;
        line-height: 1;
        .tag {
          padding: 9px 19px;
          background: #f2f4fc;
          border-radius: 4px;
          margin-right: 12px;
          cursor: pointer;
          font-weight: bold;
          .tag-count {
            display: inline-block;
            text-align: center;
            line-height: 16px;
            font-size: 12px;
            min-width: 16px;
            height: 16px;
            background: red;
            color: white;
            border-radius: 8px;
            padding: 0 2px;
            &:hover {
              color: white;
            }
          }
        }
        .current-tag {
          color: #4971ff;
        }
      }
      .tags-line {
        height: 1px;
        background: #eef0f1;
      }
      .pagination {
        width: 100%;
        padding: 0 20px;
      }
      .no-data {
        font-size: 16px;
        color: #ccc;
        width: 100%;
        height: 100%;
        cursor: default;
        user-select: none;
        display: flex;
        flex-direction: row;
        justify-content: center;
        padding-top: 5%;
        .img {
          text-align: center;
          > img {
            height: 150px;
            padding-bottom: 10px;
          }
        }
      }
    }
  }
  .filter-tree {
    .tree-line {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 100%;
      margin-right: 14px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      border-radius: 4px;
      &:hover:not(.isLeaf) {
        color: #526ecc;
      }
      &.isLeaf {
        &.active {
          background-color: #f2f4fc;
        }
        &:hover {
          border: 1px solid #526ecc;
        }
      }
      &.border {
        border: 1px solid #e3e4e7;
        border-radius: 4px;
      }
      .icon {
        display: inline-block;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        vertical-align: middle;
        margin: 0 8px;
        &.terminal {
          background: #f92d26 !important;
        }
        &.serious {
          background: #ff9000;
        }
        &.normal {
          background: #7361e1;
        }
        &.hint {
          background: #e4bb7d;
        }
      }
      .defectLevel {
        flex: 1;
      }
    }
    .first-level {
      font-weight: bold;
    }
    .defectStatus {
      // background: #fefbee;
      border-radius: 11px;
      padding: 0 5px;
      margin-left: 10px;
    }
    .not-solve {
      color: #ff0000;
    }
    .already-solve {
      color: #6ecc81;
    }
    .already-neglect {
      color: #7781f0;
    }
    .ignored {
      color: #7781f0;
    }
    .audit {
      color: #f97c39;
    }
    .invalid {
      color: #9395bb;
    }
    .shield-type {
      margin-left: 10px;
    }
    .count {
      font-size: 12px;
      color: #999999;
    }
    .file-text {
      padding-left: 10px;
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}
</style>
<style lang="less">
.severity-container {
  background: #f5f5f5;
  .filter-tree {
    .filter-tree-header {
      display: flex;
      height: 66px;
      justify-content: space-between;
      align-items: center;
      padding: 18px;
      .el-icon-warning {
        color: #4971ff;
      }
      .clear {
        display: flex;
        align-items: center;
        > span {
          color: #4971ff;
          padding-left: 2px;
        }
        &:hover {
          cursor: pointer;
        }
      }
      .title {
        margin-right: 5px;
        font-size: 14px;
        font-weight: bold;
        &:hover {
          cursor: text;
        }
      }
    }
    .filter-line {
      height: 1px;
      background: #eef0f1;
    }
    .search {
      margin-top: 5px;
      font-size: 12px;
      width: 100%;
      input {
        height: 26px;
        border-radius: 4px;
        // font-size: 12px;
      }
      button {
        border-radius: 0px;
      }
      .el-input__suffix {
        height: 26px;
        display: flex;
        justify-content: center;
        align-items: center;
        .el-icon-search {
          color: #000;
          font-weight: bold;
          cursor: pointer;
        }
      }
    }
    .el-tree-node__content {
      height: 28px;
    }
    .el-tree-node.is-current > .el-tree-node__content {
      background: transparent;
    }
    .el-tree-node:focus > .el-tree-node__content {
      background: transparent;
    }
    .el-tree-node__content {
      &:hover {
        .el-tree-node__expand-icon {
          color: #526ecc;
        }
        color: #526ecc;
        background: transparent;
      }
      margin-bottom: 5px;
    }
    .el-tree-node__expand-icon.is-leaf {
      display: none;
    }
  }
}
</style>
