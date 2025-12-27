<template>
  <div class="poisoning-result">
    <el-header class="header" style="height: 35px">
      <div v-if="!app.simpleAuth" class="goback" @click="goback">
        <el-icon><ArrowLeft /></el-icon>
      </div>
      <div class="repo-info">
        <span>{{ $t('common.project') }}：</span>
        {{ repoDetail.projectName }}
        <el-divider direction="vertical" />
        <span>{{ $t('common.repo') }}：</span>
        {{ repoDetail.repoName }}
        <el-divider direction="vertical" />
        <span>{{ $t('common.branch') }}：</span>
        {{ repoDetail.branch }}
        <template v-if="isInc">
          <el-divider direction="vertical" />
          <span>{{ $t('detail.request') }}：</span>
          <span class="jump" @click="linkPr">{{ repoDetail.prNumber }}</span>
        </template>
        <el-divider direction="vertical" />
        <span>{{ $t('statistic.tool') }}：</span>
        AntiPoison
      </div>
      <div class="date">
        {{ $t('staticCheck.list.executeTime') }}：{{
          repoDetail.executeStartTime
        }}
      </div>
    </el-header>
    <div class="problem-detail">
      <Splitpanes
        :default-percent="18"
        :min-percent="11"
        split="vertical"
        style="width: 100%"
      >
        <Pane size="20">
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
              :expand-on-click-node="true"
              default-expand-all
              highlight-current
              node-key="type"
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
                    ...(data.lineClassName || ''),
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
                        style="height: 26px,margin-bottom: 5px"
                        @keydown.enter="handleSearch(data)"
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
                      :class="[...data.textClassName]"
                      :title="$t(node.label)"
                    >
                      {{ $t(node.label) }}
                    </div>
                    <div v-if="node.level !== 1" class="count">
                      <span
                        style="display: inline-block; padding: 0 10px 0 2px"
                        >{{ data.count || 0 }}</span
                      >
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
                :class="{ tag: true, 'current-tag': currentTag === item.value }"
                @click="switchTab(item.value)"
              >
                {{ $t(item.label) }}
                <span v-if="item.count" :key="index" class="tag-count">{{
                  item.count
                }}</span>
              </p>
            </div>
            <div class="tags-line" />

            <div class="code-line">
              <div class="batch-operation">
                <div
                  v-if="currentTag !== 'all' || filterLine.defectStatus == 0"
                  class="check-all"
                >
                  <el-checkbox
                    v-if="currentTag !== 'delay'"
                    v-model="isSelectAll"
                    :indeterminate="
                      selects.length && scanResultList.length !== selects.length
                    "
                    style="zoom: 120%"
                    @change="handleChangeSelect"
                  />
                  <span>{{ $t('cve.selectAll') }}</span>
                </div>
                <div class="operation-buttons">
                  <el-button
                    v-if="
                      currentTag === 'all' && filterLine.defectStatus === '0'
                    "
                    :disabled="!selects.length"
                    type="primary"
                    @click="batchOperation('批量屏蔽')"
                    >{{ $t('staticCheck.BatchBlocking') }}</el-button
                  >
                  <!-- <el-button
                    v-if="
                      currentTag === 'all' && filterLine.defectStatus === '0'
                    "
                    class="testing"
                    @click="goPath"
                  >
                    <img
                      src="@/assets/images/staticCheck/ruleDocument.png"
                      alt
                    >
                    {{ $t("ruleConfigure.RuleGuide") }}
                  </el-button> -->
                  <el-button
                    v-if="currentTag === 'myExamine'"
                    :disabled="!selects.length"
                    type="success"
                    size="small"
                    @click="batchOperation('批量审核')"
                    >{{ $t('staticCheck.BatchReview') }}</el-button
                  >
                  <el-button
                    v-if="currentTag === 'myExamine'"
                    :disabled="!selects.length"
                    type="primary"
                    size="small"
                    @click="batchOperation('批量转审')"
                    >{{ $t('staticCheck.BatchTransferReview') }}</el-button
                  >
                  <el-button
                    v-if="currentTag === 'myAplication'"
                    :disabled="!selects.length"
                    type="primary"
                    size="small"
                    @click="batchOperation('批量撤销')"
                    >{{ $t('staticCheck.BatchRevocation') }}</el-button
                  >
                  <el-button
                    v-if="currentTag === 'examineHistory'"
                    :disabled="!selects.length"
                    type="primary"
                    size="small"
                    @click="batchOperation('批量撤销历史')"
                    >{{ $t('staticCheck.BatchRevocation') }}</el-button
                  >
                </div>
              </div>
              <div v-if="scanResultList.length" class="code-content">
                <code-line
                  v-for="(item, index) in scanResultList"
                  :key="item"
                  :data="item"
                  :index="index + 1"
                  :is-select="item.isSelect"
                  :current-tag="currentTag"
                  @selectChange="selectChange"
                  @operation="singleOperation"
                  @changeAdvice="changeAdviceShow"
                />
              </div>
              <div v-else-if="!contentLoading" class="no-data">
                <div class="img">
                  <img src="@/assets/images/common/no-data.png" alt />
                  <p>{{ $t('common.empty') }}</p>
                </div>
              </div>
            </div>
            <el-pagination
              :current-page="filterLine.pageNum"
              :page-sizes="[20, 50, 100, 120]"
              :page-size="filterLine.pageSize"
              :total="total"
              class="pagination"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </Pane>
      </Splitpanes>
    </div>
    <div>
      <el-dialog
        :title="$t('staticCheck.' + operationList[operation])"
        v-model="dialogStatusVisible"
        :destroy-on-close="true"
        width="700px"
        @close="cancelSubmit"
      >
        <el-form
          ref="el-form"
          :model="dialogForm"
          :rules="rules"
          label-width="100px"
          label-position="left"
          size="medium"
        >
          <el-form-item :label="$t('staticCheck.NumberOfSelections')">
            <div>{{ dialogForm.data.length }}</div>
          </el-form-item>
          <template v-if="operation === '批量审核' || operation === '审核'">
            <el-form-item
              :label="$t('staticCheck.reviewComments')"
              prop="suggestion"
            >
              <el-input
                v-model="dialogForm.suggestion"
                :autosize="{ minRows: 2 }"
                :placeholder="$t('feedBack.enter')"
                size="medium"
                type="textarea"
              />
            </el-form-item>
            <el-form-item :label="$t('common.isPass')" prop="isPath">
              <el-radio v-model="dialogForm.isPath" :label="true">{{
                $t('CVETable.yes')
              }}</el-radio>
              <el-radio v-model="dialogForm.isPath" :label="false">{{
                $t('CVETable.no')
              }}</el-radio>
            </el-form-item>
          </template>
          <template
            v-else-if="operation === '批量转审' || operation === '转审'"
          >
            <el-form-item :label="$t('staticCheck.reviewer')" prop="committer">
              <el-select v-model="dialogForm.committer" filterable>
                <el-option
                  v-for="item in dialogForm.committerList"
                  :key="item"
                  :label="item"
                  :value="item"
                />
              </el-select>
            </el-form-item>
          </template>
          <template v-else>
            <el-form-item :label="$t('staticCheck.reviewer')" prop="committer">
              <el-select v-model="dialogForm.committer" filterable>
                <template :key="item" v-for="item in dialogForm.committerList">
                  <el-tooltip
                    content="非openlibing注册用户无法选择"
                    placement="top"
                    :disabled="item.userId"
                  >
                    <el-option
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                      :disabled="!item.userId"
                    />
                  </el-tooltip>
                </template>
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('staticCheck.shieldingType')" prop="type">
              <el-select
                v-model="dialogForm.type"
                filterable
                @change="typeChange"
              >
                <el-option
                  v-for="item in dialogForm.typeList"
                  :key="item.label"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('staticCheck.applicationReason')">
              <el-input
                :disabled="dialogForm.type === 2"
                :autosize="{ minRows: 2 }"
                v-model="dialogForm.reason"
                :placeholder="$t('feedBack.enter')"
                type="textarea"
                maxlength="500"
              />
            </el-form-item>
          </template>
        </el-form>
        <div class="dialog-footer">
          <el-button plain @click="cancelSubmit()">{{
            $t('platformRelease.cancel')
          }}</el-button>
          <el-button type="primary" @click="sureSubmit()">{{
            $t('platformRelease.confirm')
          }}</el-button>
        </div>
      </el-dialog>
    </div>
    <div class="majun-drawer">
      <el-drawer
        v-model="drawer"
        :destroy-on-close="true"
        direction="rtl"
        size="600px"
      >
        <div class="drawer">
          <div class="title">{{ $t('staticCheck.ApprovalProcess') }}</div>
          <div>
            <el-timeline>
              <el-timeline-item
                :timestamp="formatTimeStr(drawerData.applyDate)"
                placement="top"
              >
                <el-card>
                  <h4>{{ $t('staticCheck.ApplyForBlocking') }}</h4>
                  <p>
                    {{ $t('staticCheck.applicationReason') }}：{{
                      drawerData.reason
                    }}
                  </p>
                  <p>
                    {{ $t('staticCheck.applicant') }}：{{ drawerData.userName }}
                  </p>
                </el-card>
              </el-timeline-item>
              <el-timeline-item
                v-for="(item, index) in drawerData.referrals"
                :key="index"
                :timestamp="formatTimeStr(item.dateTime)"
                placement="top"
              >
                <el-card>
                  <h4>{{ $t('staticCheck.ApplicationReview') }}</h4>
                  <p>{{ $t('staticCheck.applicant') }}：{{ item.userName }}</p>
                </el-card>
              </el-timeline-item>

              <el-timeline-item
                :timestamp="formatTimeStr(drawerData.auditDate)"
                placement="top"
              >
                <el-card>
                  <h4>
                    {{
                      drawerData['auditResult'] === 'pass'
                        ? $t('staticCheck.Approved')
                        : $t('staticCheck.ReviewFailed')
                    }}
                  </h4>
                  <!-- <h4>{{drawerData['auditResult']|formatStatus({pass: '审核通过',fail: '审核不通过'})}}</h4> -->
                  <p>
                    {{ $t('staticCheck.reviewComments') }}：{{
                      drawerData.auditOpinion
                    }}
                  </p>
                  <p>
                    {{ $t('staticCheck.reviewer') }}：{{
                      drawerData.reviewerName
                    }}
                  </p>
                </el-card>
              </el-timeline-item>
            </el-timeline>
          </div>
        </div>
      </el-drawer>
    </div>
    <div class="changeAdviceDrawer">
      <el-drawer
        :title="adviceDialog.data.rule_desc"
        v-model="adviceShow"
        :destroy-on-close="true"
        direction="rtl"
        size="50%"
      >
        <div class="adviceContent">
          <div class="rightExample">
            <div class="title">
              <img src="@/assets/images/staticCheck/pass.png" alt />
              {{ $t('staticCheck.changeAdvice.rightExample') }}
            </div>
            <div
              v-if="adviceDialog.data.right_example"
              class="bg"
              v-html="getContent(adviceDialog.data.right_example)"
            />
            <div v-else class="bgNone">{{ $t('CVETable.None') }}</div>
          </div>
          <div class="errorExample">
            <div class="title">
              <img src="@/assets/images/staticCheck/fail.png" alt />
              {{ $t('staticCheck.changeAdvice.errorExample') }}
            </div>
            <div
              v-if="adviceDialog.data.error_example"
              class="bg"
              v-html="getContent(adviceDialog.data.error_example)"
            />
            <div v-else class="bgNone">{{ $t('CVETable.None') }}</div>
          </div>
          <div class="changeAdvice">
            <div class="title">
              <img
                src="@/assets/images/staticCheck/modifySuggestions.png"
                alt
              />
              {{ $t('staticCheck.changeAdvice.changeAdvice') }}
            </div>
            <div
              v-if="adviceDialog.data.revise_opinion"
              class="bg advice"
              v-html="getContent(adviceDialog.data.revise_opinion)"
            />
            <div v-else class="bgNone">{{ $t('CVETable.None') }}</div>
          </div>
        </div>
      </el-drawer>
    </div>
  </div>
</template>

<script>
import {
  getPoisoningResult,
  applyShield,
  cancelShield,
  switchShield,
  examineProblem,
  getSelect,
  revokeShield,
  getShieldCount,
  getIncPoisoningResult,
  applyIncShield,
  cancelIncShield,
  switchIncShield,
  examineIncProblem,
  getIncSelect,
  revokeIncShield,
  getIncShieldCount,
  getPoisoningResultById,
  getPrPoisoningResultById,
  getReviewer,
  getReferralReviewer,
  getIncReferralReviewer,
} from '@/api/Poisoning/api';
import CodeLine from './components/CodeLine.vue';
import { treeConfig, typeMap } from './tree-config';
import { Splitpanes, Pane } from 'splitpanes';
import 'splitpanes/dist/splitpanes.css';
import { formatTime, goToNotice, xssFilter } from '@/utils/until.js';
import { ArrowLeft } from '@element-plus/icons-vue';
import { selectGetCommitter } from '@/api/api';
import { useAppStore } from '@/stores/app';

const app = useAppStore();

const tags = [
  { label: 'staticCheck.AllQuestions', value: 'all' },
  { label: 'staticCheck.MyApplication', value: 'myAplication', count: 0 },
  { label: 'staticCheck.PendingMyApproval', value: 'myExamine', count: 0 },
  { label: 'staticCheck.ApprovalHistory', value: 'examineHistory', count: 0 },
  { label: 'staticCheck.undoHistory', value: 'revokeHistory' },
];

const operationList = {
  撤销历史: 'undoHistory',
  批量撤销历史: 'BatchRevocationHistory',
  批量屏蔽: 'BatchBlocking',
  批量撤销: 'BatchRevocation',
  批量审核: 'BatchReview',
  批量转审: 'BatchTransferReview',
  消息推送: 'MessagePush',
  批量修改: 'BatchModify',
  申请屏蔽: 'ApplyForBlocking',
  修改: 'Modify',
  延期: 'Extension',
  审核: 'Examine',
  转审: 'Transfer',
  屏蔽: 'Shield',
  撤销: 'Revoke',
  详情: 'Detail',
};

export default {
  components: {
    CodeLine,
    Splitpanes,
    Pane,
  },
  data() {
    return {
      app,
      rules: {
        type: [
          {
            required: true,
            message: this.$t('common.pleaseSlect'),
            trigger: 'change',
          },
        ],
        committer: [
          {
            required: true,
            message: this.$t('common.pleaseSlect'),
            trigger: 'change',
          },
        ],
        isPath: [
          {
            required: true,
            message: this.$t('common.pleaseSlect'),
            trigger: 'change',
          },
        ],
        reason: [
          {
            required: true,
            message: this.$t('feedBack.enter'),
            trigger: 'blur',
          },
        ],
        suggestion: [
          {
            required: true,
            message: this.$t('feedBack.enter'),
            trigger: 'blur',
          },
        ],
        time: [
          {
            required: true,
            message: this.$t('common.pleaseSlect'),
            trigger: 'change',
          },
        ],
      },
      drawer: false,
      drawerData: {},
      singleSelect: {},
      treeConfig: JSON.parse(JSON.stringify(treeConfig)),
      scanResultList: [],
      total: 0,
      currentData: null,
      dialogStatusVisible: false,
      dialogForm: {
        data: [],
        committer: '',
        type: '',
        reason: '',
        suggestion: '',
        isPath: true,
        committerList: [],
        typeList: typeMap,
      },
      tags,
      ruleChildren: [],
      fileNameChildren: [],
      currentTag: 'all',
      filterLine: {
        // ruleSystemTags: "fossscan",
        pageNum: 1,
        pageSize: 20,
        date: null,
        defectLevel: '',
        filePath: '',
        fileName: '',
        defectStatus: '0',
        checkType: '',
        trigger: '',
        ruleNameReport: '', // 规则
        isDelay: '',
      },
      isSelectAll: false,
      selects: [],

      // 树
      hightlightNodeClass: ['statusReport-|-0'],
      adviceShow: false,
      adviceDialog: {
        data: {},
      },
      contentLoading: true,
      repoDetail: {},
      operationList,
      operation: '',
    };
  },
  computed: {
    treeData() {
      let data = [];
      if (
        this.currentTag === 'all'

        // &&
        // (this.filterLine.defectStatus === '0' ||
        //   this.filterLine.defectStatus === '1')
      ) {
        data = this.treeConfig.filter((item) => item.type !== 'shieldType');
      } else if (
        this.currentTag === 'myAplication' ||
        this.currentTag === 'myExamine' ||
        this.currentTag === 'examineHistory' ||
        this.currentTag === 'revokeHistory'
      ) {
        data = this.treeConfig.filter((item) => item.type !== 'statusReport');
      } else if (this.currentTag === 'delay') {
        data = this.treeConfig.filter(
          (item) => item.type !== 'statusReport' && item.type !== 'shieldType',
        );
      } else {
        data = this.treeConfig;
      }
      return data;
    },
    community() {
      return this.$route.params.community;
    },
    repoName() {
      return this.$route.params.repoName;
    },
    isInc() {
      return this.$route.path.includes('entryCheckNew');
    },
  },
  mounted() {
    this.getSelect();
    this.getPoisoningResult();
    this.getShieldCount(true);
    this.getRepoDetail();
  },
  methods: {
    linkPr() {
      goToNotice(this.repoDetail.prUrl);
    },
    goback() {
      if (this.isInc) {
        this.$router.push({
          name: 'entryCheckNew',
          query: {
            activeName: 'antiPoison',
          },
        });
      } else {
        this.$router.push({
          name: 'versionCheckNew',
          query: {
            activeName: 'antiPoison',
          },
        });
      }
    },
    formatTimeStr(time) {
      return formatTime(time);
    },
    getContent(str) {
      return xssFilter('<pre>' + str + '</pre>');
    },
    async getRepoDetail() {
      const { result } = this.isInc
        ? await getPrPoisoningResultById({
            params: { scanId: this.$route.params.id },
          })
        : await getPoisoningResultById({
            params: { scanId: this.$route.params.id },
          });
      this.repoDetail = result || {};
    },
    changeAdviceShow(data) {
      this.adviceShow = true;
      this.adviceDialog.data = data.link || {};
    },
    async switchTab(type, id) {
      this.treeConfig[1].children[0].search = '';
      this.treeConfig[2].children[0].search = '';
      this.clearSelect();
      this.contentLoading = true;
      this.currentTag = type;
      this.scanResultList = [];
      this.currentChildTag = 'GeneralRules';
      this.filterLine = {
        pageNum: 1,
        pageSize: 20,
        date: null,
        defectLevel: '',
        filePath: '',
        fileName: '',
        checkType: '',
        trigger: '',
        ruleNameReport: '', // 规则
        reviewerStatus: '',
        isDelay: '',
        applyId: id,
      };
      this.formatSwitchValue(type);
      this.refresh();
    },
    formatSwitchValue(type) {
      switch (type) {
        case 'myAplication': {
          this.hightlightNodeClass = [];
          this.filterLine.defectStatus = '1';
          this.filterLine.applicant = true;
          this.filterLine.reviewerStatus = '1';
          break;
        }
        case 'myExamine': {
          this.hightlightNodeClass = [];
          this.filterLine.defectStatus = '1';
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
    clearSelect() {
      this.selects = [];
      this.isSelectAll = false;
    },
    handleChangeSelect(val) {
      if (val) {
        this.selects = [...this.scanResultList].filter(
          (item) =>
            (item.defectStatus !== '0' ||
              this.currentTag !== 'examineHistory') &&
            item.defectStatus !== '4',
        );
        this.scanResultList.forEach((k) => {
          (k.defectStatus === '0' && this.currentTag === 'examineHistory') ||
            k.defectStatus === '4' ||
            (k.isSelect = true);
        });
      } else {
        this.selects = [];
        this.scanResultList.forEach((k) => {
          k.isSelect = false;
        });
      }
    },

    handleNodeClick(node, data) {
      this.clearSelect();
      if (this.lock) {
        this.lock = false;
        return;
      }
      this.clickType = data.type;
      if (node.isLeaf) {
        const nodeClass = this.computedNodeClass(node, data);
        const index = this.hightlightNodeClass.findIndex(
          (x) => x === nodeClass,
        );
        if (index === -1) {
          window.event.ctrlKey
            ? this.multiSelectNode(nodeClass)
            : this.computedHightNode(nodeClass);
        } else {
          if (nodeClass.includes('statusReport')) {
            this.hightlightNodeClass = [nodeClass];
          } else {
            this.hightlightNodeClass.splice(index, 1);
          }
        }
      } else {
        node.expanded = !node.expanded;
        setTimeout(() => {
          if (this.$refs[data.type] && this.$refs[data.type].$el) {
            const parent = this.$refs[data.type].$el;
            const inputDOM = parent && parent.children[0];
            inputDOM && inputDOM.focus();
          }
        }, 0);
      }
      if (data.pType) {
        this.contentLoading = true;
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
        this.scanResultList = [];
        this.getPoisoningResult();
        this.getSelect();
      }
    },
    formatHightlightNodes() {
      this.hightlightNodeClass.forEach((k) => {
        if (k.split('-|-')[0] === 'statusReport' && this.currentTag === 'all') {
          this.filterLine.defectStatus = k.split('-|-')[1];
        }
        if (k.split('-|-')[0] === 'shieldType') {
          this.filterLine.shieldType = k.split('-|-')[1];
        }
        if (k.split('-|-')[0] === 'ruleNameReport') {
          this.filterLine.ruleNameReport = k.split('-|-')[1];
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
      if (this.currentTag === 'all') {
        this.filterLine.defectStatus =
          this.hightlightNodeClass[0].split('-|-')[0] === 'statusReport'
            ? this.hightlightNodeClass[0].split('-|-')[1]
            : '';
      }
      this.filterLine.shieldType =
        this.hightlightNodeClass[0].split('-|-')[0] === 'shieldType'
          ? this.hightlightNodeClass[0].split('-|-')[1]
          : '';
      this.filterLine.ruleNameReport =
        this.hightlightNodeClass[0].split('-|-')[0] === 'ruleNameReport'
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
      this.filterLine.ruleNameReport = '';
      this.filterLine.filePath = '';
      this.filterLine.fileName = '';
    },
    handleSearch(data) {
      const { type, search } = data;
      this.setSearchInput(type, search);
    },
    setSearchInput(type, search) {
      search = search.trim();
      if (type === 'ruleNameReport') {
        this.treeConfig[1].children = this.treeConfig[1].children.splice(0, 1);

        const ruleLists = this.ruleChildren.children.slice(1);
        const filterRuleChildren = ruleLists.filter((k) => {
          return k.label.indexOf(search) !== -1;
        });
        this.treeConfig[1].children.push(...filterRuleChildren);
      }

      if (type === 'fileNameReport') {
        this.treeConfig[2].children = this.treeConfig[2].children.splice(0, 1);
        const filterFilePath = this.fileNameChildren.children.slice(1);
        const filterFilePathChildren = filterFilePath.filter((k) => {
          return k.label.indexOf(search) !== -1;
        });
        this.treeConfig[2].children.push(...filterFilePathChildren);
      }
    },
    computedNodeClass(node, data) {
      const { parent } = node;
      return `${parent.data.type}-|-${data.value}`;
    },
    isNodeActive(node, data) {
      const nodeClass = this.computedNodeClass(node, data);
      return this.hightlightNodeClass.includes(nodeClass);
    },
    multiSelectNode(nodeType) {
      let tempHightClass = null;
      const nodeTypeList = nodeType.split('-|-');
      tempHightClass = this.hightlightNodeClass.filter((item) => {
        return !item.includes(nodeTypeList[0]);
      });
      this.hightlightNodeClass = [...tempHightClass, nodeType];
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

    typeChange() {
      this.dialogForm.reason = this.dialogForm.typeList.find(
        (item) => item.value === this.dialogForm.type,
      ).dsc;
    },
    checkDetail(row) {
      this.$router.push(`antipoisoning/poisoningresult/${row.scanId}`);
    },
    handleSizeChange(size) {
      this.pageSize = size;
      this.filterLine.pageNum = 1;
      this.getPoisoningResult();
    },
    handleCurrentChange(curNumber) {
      this.filterLine.pageNum = curNumber;
      this.getPoisoningResult();
    },
    async getPoisoningResult() {
      this.contentLoading = true;
      const scanId = this.$route.params.id;
      const data = {
        applicant: this.filterLine.applicant,
        status: this.filterLine.defectStatus,
        reviewerStatus: this.filterLine.reviewerStatus,

        // status: '',
        // reviewerStatus: '',
        fileName: this.filterLine.fileName,
        ruleName: this.filterLine.ruleNameReport,
        pageSize: this.filterLine.pageSize,
        pageNum: this.filterLine.pageNum,
      };
      if (this.isInc) {
        const { result } = await getIncPoisoningResult({
          params: { scanId },
          data,
        });
        this.total = result.count;
        this.scanResultList = result.data;
      } else {
        const { result } = await getPoisoningResult({
          params: { scanId },
          data,
        });
        this.total = result.count;
        this.scanResultList = result.data;
      }
      this.contentLoading = false;
    },
    async getShieldCount(init) {
      const data = {
        scanId: this.$route.params.id,
      };
      if (this.isInc) {
        if (!(init && app.simpleAuth)) {
          const { result } = await getIncShieldCount({
            params: data,
          });
          this.tags[1]['count'] = result.apply;
          this.tags[2]['count'] = result.audit;
        }
      } else {
        const { result } = await getShieldCount({
          params: data,
        });
        this.tags[1]['count'] = result.apply;
        this.tags[2]['count'] = result.audit;
      }
    },
    async getSelect() {
      const data = {
        scanId: this.$route.params.id,
        status: '',
        reviewerStatus:
          this.currentTag === 'all' ? '' : this.filterLine.reviewerStatus,

        // applicant: this.currentTag === 'myAplication' ? this.getUser.userId : ''
        applicant: '',
      };

      const { result } = await (this.isInc
        ? getIncSelect({ data })
        : getSelect({ data }));

      if (!result) return;

      result.statusReport = {
        0: result.statusReport['0'] || 0,
        1: result.statusReport['1'] || 0,
        2: result.statusReport['2'] || 0,
      };

      this.updateTreeConfig(result);
      data.status = this.filterLine.defectStatus;
      this.updateFileNameAndRuleChildren(result);
    },

    updateTreeConfig(result) {
      this.treeConfig.forEach((item) => {
        Object.keys(result).forEach((i) => {
          if (item.type === i) {
            item.children.forEach((element) => {
              Object.entries(result[i]).forEach(([j, count]) => {
                if (Number(element.value) === Number(j)) {
                  element.count = count;
                }
              });
            });
          }
        });
      });
    },

    updateFileNameAndRuleChildren(result) {
      this.treeConfig.forEach((item) => {
        Object.keys(result).forEach((i) => {
          if (
            item.type === i &&
            ['fileNameReport', 'ruleNameReport'].includes(i)
          ) {
            item.children = [item.children[0]];
            Object.entries(result[i]).forEach(([j, count]) => {
              item.children.push({
                label: j,
                count,
                value: j,
                pType: 1,
                textClassName: ['file-text'],
                lineClassName: ['border'],
              });
            });

            if (i === 'ruleNameReport') {
              this.ruleChildren = { ...item };
            }

            if (i === 'fileNameReport') {
              this.fileNameChildren = { ...item };
            }
          }
        });
      });
    },
    selectChange(res) {
      this.scanResultList.forEach((item) => {
        if (item.id === res.data.id) {
          item.isSelect = res.isSelect;
          res.isSelect
            ? this.selects.push(res.data)
            : this.selects.splice(
                this.selects.findIndex((x) => {
                  return x.id === res.id;
                }),
                1,
              );
        }
      });
      this.isSelectAll = this.scanResultList.length === this.selects.length;
    },

    // 批量操作
    async batchOperation(operation) {
      this.mode = 'batch';
      this.operation = operation;
      this.dialogForm.data = this.selects;
      switch (operation) {
        case '批量修改':
        case '批量审核':
        case '批量屏蔽': {
          this.getReviewer();
          this.dialogStatusVisible = true;
          break;
        }
        case '批量转审': {
          this.getReferralReviewer();
          this.dialogStatusVisible = true;
          break;
        }
        case '批量撤销': {
          this.confirmReturn();
          break;
        }

        case '批量撤销历史': {
          this.confirmRevoce();
          break;
        }
      }
    },
    async singleOperation({ operation, data }) {
      this.operation = operation;
      this.mode = 'single';
      this.singleSelect = data;
      this.dialogForm.data = [this.singleSelect];
      switch (operation) {
        case '修改':
        case '审核': {
          this.dialogForm.type = this.dialogForm.data[0].revision.shieldType;
        }
        // eslint-disable-next-line no-fallthrough
        case '转审': {
          this.getReferralReviewer();
          this.dialogStatusVisible = true;
          break;
        }
        case '屏蔽': {
          this.getReviewer();
          this.dialogStatusVisible = true;
          break;
        }
        case '撤销': {
          this.confirmReturn(data.id);
          break;
        }
        case '撤销历史': {
          this.confirmRevoce(data.id);
          break;
        }
        case '详情': {
          this.drawerData = this.singleSelect.revision || {};
          this.drawer = true;
        }
      }
    },

    // 撤销申请
    confirmReturn(id) {
      this.$confirm('撤销后再次屏蔽需要重新申请,是否继续', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(async () => {
          const detailsId = id ? [id] : this.selects.map((item) => item.id);
          if (this.isInc) {
            await cancelIncShield({
              data: { detailsId },
            });
          } else {
            await cancelShield({
              data: { detailsId },
            });
          }
          await this.refresh();
          this.$message({
            type: 'success',
            message: '撤销成功!',
          });
        })
        .catch(() => {
          throw new Error();
        });
    },
    confirmRevoce(id) {
      this.$confirm('撤销后再次屏蔽需要重新申请,是否继续', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(async () => {
          const detailsId = id ? [id] : this.selects.map((item) => item.id);
          if (this.isInc) {
            await revokeIncShield({
              data: { detailsId },
            });
          } else {
            await revokeShield({
              data: { detailsId },
            });
          }
          await this.refresh();
          this.$message({
            type: 'success',
            message: '撤销成功!',
          });
        })
        .catch(() => {});
    },

    // 获取committer
    async getReviewer() {
      const { data } = await selectGetCommitter({
        params: {
          projectId: app.projectInfo.projectId,
          repoId: this.repoDetail.repoId,
          productId: app.projectInfo.productId,
        },
      });
      this.dialogForm.committerList = (data || []).map((v) => {
        let label = v.userName ? v.userName : v.giteeName;
        label = label ? label : v.gitcodeName;
        let result = v.userName ? `${v.userName} ${v.userId}` : v.giteeName;
        result = result ? result : v.gitcodeName;
        return {
          label: label,
          value: result,
          ...v,
        };
      });
    },
    async getReferralReviewer() {
      let res = null;
      if (this.isInc) {
        res = await getIncReferralReviewer({
          data: {
            repoFullName: `${this.$route.params.community}/${this.$route.params.repoName}`,
            detailsId: this.dialogForm.data.map((item) => item.id),
          },
        });
      } else {
        res = await getReferralReviewer({
          data: {
            repoFullName: `${this.$route.params.community}/${this.$route.params.repoName}`,
            detailsId: this.dialogForm.data.map((item) => item.id),
          },
        });
      }
      this.dialogForm.committerList = res.result;
    },

    // 点击确认，批量推送
    async shieldData(params, data) {
      if (this.isInc) {
        await applyIncShield({
          params,
          data,
        });
      } else {
        await applyShield({
          params,
          data,
        });
      }
      this.$message({ message: '屏蔽成功', type: 'success' });
    },

    async auditData(params, data) {
      let result;
      if (this.isInc) {
        result = await examineIncProblem({
          data,
        });
      } else {
        result = await examineProblem({
          data,
        });
      }
      const { code } = result;
      if (code === 400) {
        this.$message({
          type: 'error',
          message: '审核失败',
        });
      }
    },

    async switchData(params, data) {
      if (this.isInc) {
        await switchIncShield({
          data,
        });
      } else {
        await switchShield({
          data,
        });
      }
    },

    async sureSubmit() {
      const params = {};
      this.$refs['el-form'].validate(async (valid) => {
        if (valid) {
          switch (this.operation) {
            case '批量屏蔽':
            case '屏蔽': {
              const data = {
                user: this.dialogForm.committer,
                shieldType: this.dialogForm.type,
                reason: this.dialogForm.reason,
                detailsId: this.dialogForm.data.map((item) => item.id),
              };
              await this.shieldData(params, data);
              break;
            }
            case '审核':
            case '批量审核': {
              const data = {
                auditResult: this.dialogForm.isPath ? 'pass' : 'fail',
                detailsId: this.dialogForm.data.map((item) => item.id),
                auditOpinion: this.dialogForm.suggestion,
              };
              await this.auditData(params, data);
              break;
            }
            case '批量转审':
            case '转审': {
              const data = {
                user: this.dialogForm.committer,
                detailsId: this.dialogForm.data.map((item) => item.id),
              };
              await this.switchData(params, data);
              break;
            }
          }

          this.filterLine.pageNum = 1;
          await this.refresh();
          this.dialogStatusVisible = false;
        }
      });
    },
    cancelSubmit() {
      this.clearForm();
      this.dialogStatusVisible = false;
    },
    async refresh() {
      this.clearSelect();
      this.getPoisoningResult();
      this.getSelect();
      this.getShieldCount();
    },
    clear(length) {
      this.switchTab(this.currentTag);
    },
    clearForm() {
      this.dialogForm.type = '';
      this.dialogForm.reason = '';
      this.dialogForm.isPath = true;
      this.dialogForm.committer = '';
      this.dialogForm.suggestion = '';
      this.dialogForm.data = [];
      this.dialogForm.time = '';
      this.$refs['el-form'] && this.$refs['el-form'].resetFields();
    },
    goPath() {
      // 跳转到帮助中心，并定位到AntiPoison规则指南位置
      // this.goToHelpCenterPoisoning(null, '_self')
    },
  },
};
</script>

<style lang="less" scoped>
.poisoning-result {
  height: 100%;
  font-size: 14px;
  padding: 16px;
  .header {
    display: flex;
    align-items: center;
    margin-top: -5px;
    color: #000000;
    .goback {
      font-size: 12px;
      font-weight: bold;
      border: 1px solid #ccc;
      width: 26px;
      line-height: 24px;
      text-align: center;
      border-radius: 50%;
      margin-right: 10px;
      > i {
        font-weight: bolder;
      }
      &:hover {
        cursor: pointer;
        font-weight: bold;
        color: #4971ff;
        border-color: #4971ff;
      }
    }
    .repo-info {
      flex: 1;
      > span {
        color: #666;
      }
      .jump {
        color: #4971ff;
        text-decoration: underline;
        &:hover {
          cursor: pointer;
        }
      }
    }
    .date {
      color: #666;
      font-size: 12px;
      margin-left: auto;
    }
  }
  .majun-drawer {
    .drawer {
      padding: 0 20px;
      .title {
        padding-top: 20px;
        font-size: 20px;
        font-weight: 600;
        padding-bottom: 20px;
      }
    }
  }
  .changeAdviceDrawer {
    position: relative;
    z-index: 4000;
    .adviceContent {
      padding: 10px 20px 0;
      width: 100%;
      height: 100%;
      overflow: auto;
      box-sizing: border-box;
      padding-bottom: 100px;
      > div {
        margin-bottom: 30px;
      }
      .title {
        position: relative;
        // padding-left: 10px;
        margin-bottom: 10px;
        font-size: 14px;
        font-weight: bold;
        color: #000000;
        display: flex;
        align-items: center;
        img {
          height: 18px;
          margin-right: 6px;
        }
      }
      .title::before {
        content: '';
        position: absolute;
        left: 0;
        top: 2px;
        height: 16px;
        width: 4px;
        border-radius: 4px;
      }
    }
    .bg {
      background: #f4f4f4;
      border: 1px solid #e7eaf3;
      border-radius: 8px;
      padding: 20px;
      overflow: auto;
      pre {
        font-size: 14px;
        color: #000000;
        letter-spacing: 0;
        font-weight: 400;
      }
      &.advice {
        color: #000000;
      }
    }
    .bgNone {
      background: #f4f4f4;
      border: 1px solid #e7eaf3;
      border-radius: 8px;
      padding: 20px;
      font-size: 12px;
      color: #000000;
      &.advice {
        background: white;
        color: #000000;
      }
    }
  }
  .problem-detail {
    display: flex;
    height: calc(100vh - 150px);
    .filter-tree {
      background: white;
      border-radius: 12px;
      margin-right: 5px;
      height: calc(100vh - 150px);
      .el-tree {
        height: calc(100vh - 230px);
        padding-top: 10px;
        overflow: auto;
      }
    }
    .problem-content {
      margin-left: 5px;
      flex: 1;
      background: white;
      border-radius: 12px;
      height: calc(100vh - 150px);
      overflow: hidden;
      position: relative;
      .tags {
        display: flex;
        margin: 17px;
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
      .batch-operation {
        margin-top: 20px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        .check-all {
          margin: 0 33px;
          display: flex;
          align-items: center;
          > span {
            display: inline-block;
            padding-left: 15px;
            font-weight: bold;
          }
        }
        .operation-buttons {
          margin-right: 34px;
          display: flex;
          align-items: center;
          .el-button {
            font-size: 14px;
            padding: 9px 12px;
            &.testing {
              background: rgba(207, 213, 227, 0.1);
              border: 1px solid #cfd5e3;
              color: #4971ff;
              padding: 2px 8px;
              /deep/span {
                display: flex;
                align-items: center;
                img {
                  margin-right: 8px;
                }
              }
            }
          }
        }
      }
      .code-line {
        height: calc(100% - 100px);
        overflow-y: auto;
        .code-content {
          height: calc(100% - 60px);
          overflow-y: auto;
        }
      }
      .no-data {
        font-size: 16px;
        color: #ccc;
        width: 100%;
        height: calc(100% - 100px);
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
      .pagination {
        position: absolute;
        width: 100%;
        bottom: 0;
        display: flex;
        justify-content: flex-end;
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
          border: 2px solid #526ecc;
          border: 1px solid #4971ff;
        }
      }
      &.border {
        border: 1px solid #e3e4e7;
        border-radius: 4px;
      }
    }
    .first-level {
      font-weight: bold;
    }
    .defectStatus {
      border-radius: 11px;
      padding: 1px 6px;
      margin-left: 10px;
    }
    .not-solve {
      color: #ff0000;
      // background: #ffebeb;
    }

    .already-solve {
      color: #6ecc81;
      //background: #f1f9f2;
    }
    .already-neglect {
      color: #7781f0;
      //background: #f1f9f2;
    }

    .audit {
      color: #f97c39;
      //background: #fcf2eb;
    }
    .invalid {
      //background: #f4f4f7;
      color: #9395bb;
    }
    .shield-type {
      margin-left: 10px;
    }
    .search {
      // padding-left: 18px;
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
  .pagination {
    position: absolute;
    text-align: center;
  }
}
</style>
<style lang="less">
.poisoning-result {
  .splitter-pane-resizer {
    background: transparent !important;
    &::after {
      background-color: #d1d4db;
      width: 33px;
    }
  }
  .el-header {
    padding: 0;
    margin-bottom: 10px;
  }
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
        color: #4971ff;
        display: flex;
        align-items: center;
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
      font-size: 12px;
      width: 100%;
      input {
        height: 28px;
        border-radius: 4px;
        // font-size: 12px;
      }
      button {
        border-radius: 0px;
      }
      .el-input__suffix {
        height: 28px;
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
      height: 30px;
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
  .changeAdviceDrawer {
    .el-drawer__header {
      font-size: 16px;
      font-weight: bold;
      margin-bottom: 15px;
      color: #000000;
    }
  }
}
</style>
