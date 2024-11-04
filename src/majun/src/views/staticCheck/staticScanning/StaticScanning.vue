<template>
  <div class="static-scanning-container" v-if="permission">
    <template>
      <DetailHeader
        :isIncrement="isIncrement"
        :getCodeCheckDetail="getCodeCheckDetail"
        :codeCheckTaskIncVo="codeCheckTaskIncVo"
      >
      </DetailHeader>
    </template>
    <div class="problem-detail">
      <split-pane
        :default-percent="18"
        :min-percent="10"
        split="vertical"
        style="width: 100%"
      >
        <template slot="paneL">
          <div class="filter-tree">
            <ScanningTree
              :isIncrement="isIncrement"
              :tag="tagMap[currentTag]"
              ref="tree"
            ></ScanningTree>
          </div>
        </template>
        <template slot="paneR">
          <div class="problem-content">
            <div class="tags">
              <p
                v-for="item in tabTags"
                :key="item.value"
                :class="{ tag: true, 'current-tag': currentTag === item.value }"
                @click="switchTab(item.value)"
              >
                {{ $t(item.label) }}
                <span :key="index" class="tag-count" v-if="item.count">
                  {{ item.count }}
                </span>
              </p>
            </div>
            <div class="tags-line"></div>
            <div class="shild-content">
              <div class="right-button">
                <div class="issue-count">
                  <el-radio-group
                    v-model="filterForm.confirm"
                    @change="searchFile"
                    v-if="currentTag === 'all'"
                  >
                    <el-radio :label="false"
                      >{{ $t('staticCheck.unconfirmed') }}({{ unsolveCount }})</el-radio
                    >
                    <el-radio :label="true"
                      >{{ $t('staticCheck.Confirmed') }}({{ allCount - unsolveCount }})</el-radio
                    >
                  </el-radio-group>
                </div>
                <div class="batch-operation">
                  <el-button
                    :disabled="!selsetList.length"
                    @click="batchOperation('批量屏蔽')"
                    size="small"
                    type="primary"
                    v-if="currentTag === 'all'"
                    >{{ $t('staticCheck.BatchBlocking') }}</el-button
                  >
                  <el-button
                    :disabled="!selsetList.length"
                    @click="batchOperation('批量审核')"
                    size="small"
                    type="success"
                    v-if="currentTag === 'myExamine'"
                    >{{ $t('staticCheck.BatchReview') }}</el-button
                  >
                  <el-button
                    :disabled="!selsetList.length"
                    @click="batchOperation('批量转审')"
                    size="small"
                    type="primary"
                    v-if="currentTag === 'myExamine'"
                    >{{ $t('staticCheck.BatchReview') }}</el-button
                  >
                  <el-button
                    :disabled="!selsetList.length"
                    @click="batchOperation('批量撤销')"
                    size="small"
                    type="primary"
                    v-if="currentTag === 'myAplication'"
                    >{{ $t('staticCheck.BatchRevocation') }}</el-button
                  >
                  <el-button
                    :disabled="!selsetList.length"
                    @click="batchOperation('批量撤销历史')"
                    size="small"
                    type="primary"
                    v-if="currentTag === 'examineHistory'"
                    >{{ $t('staticCheck.BatchRevocation') }}</el-button
                  >
                </div>
              </div>
              <el-table
                class="el-table"
                :key="currentTag"
                ref="fileTablee"
                :data="files"
                :row-key="getRowKeys"
                :expand-row-keys="expands"
                :filter-node-method="filterNode"
                @expand-change="expandChange"
                @filter-change="tableFilterChange"
                @selection-change="handleSelectionChange"
                :header-cell-style="{
                  background: '#eff3f8',
                  height: '48px'
                }"
                :row-style="{
                  height: '48px',
                  borderColor:'#DFE1E6'
                }"
              >
                <template slot="empty">
                  <Empty />
                </template>
                <el-table-column type="selection" :selectable="checkSelectable">
                </el-table-column>
                <el-table-column
                  type=""
                  :label="$t('staticCheck.scanning.fileName')"
                  :show-overflow-tooltip="true"
                >
                  <template slot-scope="scope">
                    {{ scope.row.fileName }}
                    <!-- {{ scope.row.fileName ? fomartFileName(scope.row.fileName): '--' }} -->
                  </template>
                </el-table-column>
                <el-table-column
                  type=""
                  :show-overflow-tooltip="true"
                  :label="$t('staticCheck.scanning.filePath')"
                >
                  <template slot-scope="scope">
                    {{ scope.row.path || '--' }}
                  </template>
                </el-table-column>
                <el-table-column
                  width="100"
                  :show-overflow-tooltip="true"
                  :label="$t('staticCheck.ConfirmStatus')"
                >
                  <template slot-scope="scope">
                    <el-tag :type="fomartType(scope.row)" size="small"
                      >{{ scope.row.confirm ? $t('staticCheck.Confirmed') : $t('staticCheck.unconfirmed') }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column type="canEditor" :label="$t('staticCheck.IsInvalid')" width="80">
                  <template slot-scope="scope">
                    {{ scope.row.reviewerStatus === '5' ? $t('staticCheck.scanning.yes') : $t('staticCheck.scanning.no') }}
                  </template>
                </el-table-column>
                <el-table-column type="canEditor" :label="$t('staticCheck.scanning.confirmType')">
                  <template slot-scope="scope">
                    {{ scope.row.fossType || '--' }}
                  </template>
                </el-table-column>
                <el-table-column type="expand" :label="$t('staticCheck.scanning.openCode')" width="80">
                  <template slot-scope="scope">
                    <el-table
                      v-loading="scope.row.loading"
                      ref="refTable"
                      :data="scope.row.childrenData"
                      :header-cell-style="{
                        background: '#eff3f8'
                      }"
                      :row-style="{
                        height: '50px'
                      }"
                      stripe
                      border
                      style="width: 100%; margin-top: 0px"
                    >
                      <el-table-column
                        :label="$t('staticCheck.scanning.software')"
                      >
                        <template slot-scope="childScope">
                          <div>
                            {{ childScope.row.componentName || '--' }}
                          </div>
                        </template>
                      </el-table-column>
                      <el-table-column
                        :label="$t('staticCheck.scanning.version')"
                      >
                        <template slot-scope="childScope">
                          <div>
                            {{ childScope.row.componentVersion || '--' }}
                          </div>
                        </template>
                      </el-table-column>
                      <el-table-column
                        :label="$t('staticCheck.scanning.localLines')"
                      >
                        <template slot-scope="childScope">
                          <div
                            v-for="(item, index) in childScope.row.hits"
                            :key="index"
                          >
                            {{ item.startLine }},{{ item.endLine }}
                          </div>
                        </template>
                      </el-table-column>
                      <el-table-column
                        :label="$t('staticCheck.scanning.openLines')"
                      >
                        <template slot-scope="childScope">
                          <div
                            v-for="(item, index) in childScope.row.hits"
                            :key="index"
                          >
                            {{ item.hitStartLine }},{{ item.hitEndLine }}
                          </div>
                        </template>
                      </el-table-column>
                      <el-table-column
                        :label="$t('staticCheck.scanning.license')"
                      >
                        <template slot-scope="childScope">
                          <div>
                            {{ childScope.row.license }}
                          </div>
                        </template>
                      </el-table-column>
                      <el-table-column :label="$t('staticCheck.scanning.operation')">
                        <template slot-scope="childScope">
                          <el-button
                            type="text"
                            @click="detail(childScope.row, scope.row)"
                            >{{ $t('staticCheck.scanning.detail') }}</el-button
                          >
                        </template>
                      </el-table-column>
                    </el-table>
                  </template>
                </el-table-column>
                <el-table-column :label="$t('staticCheck.scanning.operation')" width="220px">
                  <template slot-scope="scope">
                    <el-button
                      size="mini"
                      type="primary"
                      :disabled="scope.row.confirm"
                      @click="lineOperation('屏蔽', scope.row)"
                      v-if="currentTag === 'all'"
                      >{{ $t('staticCheck.scanning.shield') }}</el-button
                    >
                    <el-button
                      size="mini"
                      type="success"
                      @click="lineOperation('审核', scope.row)"
                      v-if="currentTag === 'myExamine'"
                      >审核</el-button
                    >
                    <el-button
                      size="mini"
                      type="primary"
                      @click="lineOperation('转审', scope.row)"
                      v-if="currentTag === 'myExamine'"
                      >转审</el-button
                    >
                    <el-button
                      size="mini"
                      type="primary"
                      @click="lineOperation('撤销', scope.row)"
                      v-if="currentTag === 'myAplication'"
                      >撤销</el-button
                    >
                    <el-button
                      size="mini"
                      type="primary"
                      @click="lineOperation('详情', scope.row)"
                      v-if="currentTag !== 'all'"
                      >详情</el-button
                    >
                    <el-button
                      size="mini"
                      type="primary"
                      @click="lineOperation('撤销历史', scope.row)"
                      v-if="currentTag === 'examineHistory'"
                      >撤销</el-button
                    >
                  </template>
                </el-table-column>
              </el-table>
              <el-pagination
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
                :current-page="pageNum"
                :page-sizes="[10, 20, 50, 100]"
                :page-size="pageSize"
                :total="total"
                background
                layout="total ,sizes, prev, pager, next , jumper"
                class="pagination center"
              >
              </el-pagination>
            </div>
          </div>
        </template>
      </split-pane>
      <div class="majun-drawer">
        <el-drawer
          :title="filePath"
          :visible.sync="drawer"
          direction="rtl"
          size="1000px"
          :destroy-on-close="true"
          v-if="drawer"
        >
          <el-tabs v-model="drawerData.type" class="drawer-tab">
            <el-tab-pane name="code" label="疑似开源代码片段">
              <div style="display:flex;">
                <!--调用子组件-->
                <div>
                  <Monaco
                    ref="monaco"
                    :row="row"
                    :getCodeCheckDetail="getCodeCheckDetail"
                    :filePath="filePath"
                    type="local"
                  ></Monaco>
                </div>
                <div>
                  <Monaco
                    ref="monaco"
                    :row="row"
                    :getCodeCheckDetail="getCodeCheckDetail"
                    :filePath="filePath"
                    type="open"
                  ></Monaco>
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </el-drawer>
      </div>
      <div class="majun-drawer detail">
        <el-drawer
          title="详情"
          :visible.sync="detailDrawer"
          direction="rtl"
          size="600px"
          :destroy-on-close="true"
        >
          <div class="drawer">
            <div class="title">
              确认信息
            </div>
            <div class="drawer-info">
              <div>
                <span>{{ $t('staticCheck.scanning.confirmType') }}</span
                >：<span>{{ this.detailDrawerData.detail.fossType }}</span>
              </div>
              <div>
                <span>{{ $t('staticCheck.scanning.openSource') }}</span
                >：<span>{{
                  this.detailDrawerData.detail.open
                    ? $t('staticCheck.scanning.yes')
                    : $t('staticCheck.scanning.no')
                }}</span>
              </div>
              <div>
                <span>{{ $t('staticCheck.scanning.remark') }}</span
                >：<span>{{ this.detailDrawerData.detail.remarks }}</span>
              </div>
              <div>
                <span>软件名</span>：<span>{{
                  this.detailDrawerData.detail.componentName
                }}</span>
              </div>
              <div>
                <span>版本名</span>：<span>{{
                  this.detailDrawerData.detail.componentVersion
                }}</span>
              </div>
            </div>
            <div class="title">
              审批过程
            </div>
            <div style="height:400px;padding:20px">
              <el-timeline>
                <el-timeline-item
                  :timestamp="detailDrawerData.detail.applyDate | formatTime"
                  placement="top"
                >
                  <el-card>
                    <h4>申请屏蔽</h4>
                    <!-- <p>申请理由：{{detailDrawerData.detail.reason}}</p> -->
                    <p>申请人：{{ detailDrawerData.detail.userName }}</p>
                  </el-card>
                </el-timeline-item>
                <el-timeline-item
                  v-for="(item, index) in detailDrawerData.detail.referrals"
                  :key="index"
                  :timestamp="item.dateTime | formatTime"
                  placement="top"
                >
                  <el-card>
                    <h4>申请转审</h4>
                    <p>申请人：{{ item.userName }}</p>
                  </el-card>
                </el-timeline-item>
                <el-timeline-item
                  v-if="currentTag === 'examineHistory'"
                  :timestamp="detailDrawerData.detail.confirmTime | formatTime"
                  placement="top"
                >
                  <el-card>
                    <h4>
                      {{
                        detailDrawerData.detail['auditResult'] === 'pass'
                          ? '审核通过'
                          : '审核不通过'
                      }}
                    </h4>
                    <p>审核意见：{{ detailDrawerData.detail.auditOpinion }}</p>
                    <p>审核人：{{ detailDrawerData.detail.reviewerName }}</p>
                  </el-card>
                </el-timeline-item>
              </el-timeline>
            </div>
          </div>
        </el-drawer>
      </div>
      <div>
        <majun-dialog
          :title="operation"
          :visible.sync="scanningDialogVisible"
          width="600px"
          :destroy-on-close="true"
          @close="cancelSubmit"
        >
          <el-form
            :rules="dialogForm.rules"
            :model="dialogForm"
            label-width="110px"
            ref="dialogForm"
            label-position="left"
          >
            <el-form-item label="选择条数">
              <p>{{ this.dialogForm.data.length }}</p>
            </el-form-item>
            <template v-if="dialogForm.aplicationFormList.includes(operation)">
              <el-form-item label="确认类型" class="el-form-item" prop="type">
                <el-select
                  size="medium"
                  class="el-input"
                  v-model="dialogForm.type"
                  placeholder="请选择确认类型"
                  clearable
                  @change="typeChange"
                >
                  <el-option
                    v-for="type in dialogForm.typeList"
                    :key="type.value"
                    :label="$t(type.name)"
                    :value="type.value"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item
                :label="$t('staticCheck.scanning.software')"
                prop="componentName"
                v-if="dialogForm.softwareShow && dialogForm.versionShow"
              >
                <el-autocomplete
                  style="width: 100%"
                  v-model="dialogForm.componentName"
                  :fetch-suggestions="querySearch"
                  :placeholder="$t('staticCheck.scanning.plzSoftware')"
                  @select="handleSelect"
                  clearable
                  @clear="clearSelect"
                  size="medium"
                ></el-autocomplete>
              </el-form-item>
              <el-form-item
                :label="$t('staticCheck.scanning.version')"
                prop="componentVersion"
                v-if="dialogForm.softwareShow"
              >
                <el-input
                  style="width: 100%"
                  v-model="dialogForm.componentVersion"
                  :placeholder="$t('staticCheck.scanning.plzVersion')"
                  clearable
                  size="medium"
                ></el-input>
              </el-form-item>
              <el-form-item label="是否对外开源" prop="isOpen">
                <el-radio v-model="dialogForm.isOpen" :label="true"
                  >是</el-radio
                >
                <el-radio v-model="dialogForm.isOpen" :label="false"
                  >否</el-radio
                >
              </el-form-item>
              <el-form-item label="审核人" prop="committer">
                <el-select
                  size="medium"
                  class="el-input"
                  v-model="dialogForm.committer"
                  placeholder="请选择审核人"
                >
                  <el-option
                    v-for="item in dialogForm.committerList"
                    :key="item"
                    :label="item"
                    :value="item"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="备注" prop="remark">
                <el-input
                  size="medium"
                  type="textarea"
                  :autosize="{ minRows: 2 }"
                  maxlength="500"
                  placeholder="请输入备注"
                  v-model="dialogForm.remark"
                  :disabled="dialogForm.confirmStatus === '0'"
                />
              </el-form-item>
              <el-form-item label="确认人">
                <el-input
                  size="medium"
                  type="text"
                  :value="getUser.name"
                  disabled
                />
              </el-form-item>
            </template>
            <template v-if="operation === '转审' || operation === '批量转审'">
              <el-form-item label="审核人" prop="committer">
                <el-select size="medium" v-model="dialogForm.committer">
                  <el-option
                    v-for="item in dialogForm.committerList"
                    :key="item"
                    :label="item"
                    :value="item"
                  ></el-option>
                </el-select>
              </el-form-item>
            </template>
            <template v-if="operation === '审核' || operation === '批量审核'">
              <el-form-item label="是否通过" prop="isPass">
                <el-radio v-model="dialogForm.isPass" :label="true"
                  >是</el-radio
                >
                <el-radio v-model="dialogForm.isPass" :label="false"
                  >否</el-radio
                >
              </el-form-item>
              <el-form-item label="审核意见" prop="suggestion">
                <el-input
                  size="medium"
                  placeholder="请输入审核意见"
                  v-model="dialogForm.suggestion"
                ></el-input>
              </el-form-item>
            </template>
          </el-form>
          <div class="dialog-footer">
            <el-button size="medium" plain @click="cancelSubmit()"
              >取消</el-button
            >
            <el-button type="primary" size="small" @click="sureSubmit()"
              >确定</el-button
            >
          </div>
        </majun-dialog>
      </div>
    </div>
  </div>
  <NoPermission v-else></NoPermission>
</template>

<script>
import DetailHeader from '../DetailHeader'
import Empty from '@/majun/src/components/Empty.vue'
import { mapGetters } from 'pinia'
import splitPane from 'vue-splitpane'
import {
  getFossFiles,
  getReport,
  getINCReport,
  getFilesCount,
  exportFiles,
  applyFossShield,
  getReviewer,
  getFossReferralReviewer,
  cancelFossShield,
  revokeFossShield,
  switchFossShield,
  examineFossProblem,
  getFossShieldCount,
  applyShield
} from '@/majun/src/api/home'
import { INCREMENT } from '@/majun/src/utils/ebus'
import { download } from '@/majun/src/utils/common'
import ScanningTree from './ScanningTree.vue'
import Monaco from '@/majun/src/components/MonacoEditor'
import NoPermission from '@/majun/src/components/NoPermission.vue'

const tagMap = {
  all: 'all',
  myAplication: 'apply',
  myExamine: 'audit',
  examineHistory: 'history',
  revokeHistory: 'revoke'
}

const dialogForm = {
  aplicationFormList: ['屏蔽', '批量屏蔽', '修改', '批量修改'],
  type3: ['自研软件', '构建工具', '其他'],
  typeList: [
    {
      label: 'staticCheck.scanning.list.openSourceSoftware',
      value: '开源软件'
    },
    {
      label: 'staticCheck.scanning.list.thirdParty',
      value: '第三方软件（采购）'
    },
    {
      label: 'staticCheck.scanning.list.technicalCooperation',
      value: '技术合作软件'
    },
    {
      label: 'staticCheck.scanning.list.freeSoftware',
      value: '免费软件'
    },
    {
      label: 'staticCheck.scanning.list.customerSpecified',
      value: '客户指定预装软件'
    },
    {
      label: 'staticCheck.scanning.list.platformSoftware',
      value: '平台软件'
    },
    {
      label: 'staticCheck.scanning.list.selfDeveloped',
      value: '自研软件'
    },
    { label: 'staticCheck.scanning.list.buildTool', value: '构建工具' },
    { label: 'staticCheck.scanning.list.others', value: '其他' }
  ],
  type: '开源软件',
  confirmStatusList: [
    { label: 'staticCheck.unconfirmed', value: '0' },
    { label: 'staticCheck.Confirmed', value: '2' }
  ],
  data: [],
  committer: '',
  committerList: [],
  confirmStatus: '2',
  confirmResult: '有风险',
  isOpen: true,
  remark: '',
  userName: '',
  softwareList: [],
  softwareShow: true,
  versionShow: true,
  componentName: '',
  componentVersion: '',
  isPass: true,
  suggestion: '',
  rules: {
    type: [
      { required: true, message: '请选择确认类型', trigger: 'change' }
    ],
    componentName: [
      { required: true, message: '请输入组件名', trigger: 'change' }
    ],
    componentVersion: [
      { required: true, message: '请输入组件版本', trigger: 'change' }
    ],
    isOpen: [
      { required: true, message: '请选择是否开源', trigger: 'change' }
    ],
    committer: [
      { required: true, message: '请选择审核人', trigger: 'change' }
    ],
    confirmResult: [
      { required: true, message: '请选择确认结果', trigger: 'change' }
    ],
    isPass: [
      { required: true, message: '请选择是否通过', trigger: 'change' }
    ],
    suggestion: [
      { required: true, message: '请输入审核意见', trigger: 'blur' }
    ],
    remark: [{ required: true, message: '请输入备注', trigger: 'blur' }],
    userName: [{ required: true, message: '必填项', trigger: 'blur' }]
  }
}

const tabTags = [
  {
    label: 'staticCheck.AllQuestions',
    value: 'all'
  },
  {
    label: 'staticCheck.MyApplication',
    value: 'myAplication',
    count: 0
  },
  {
    label: 'staticCheck.PendingMyApproval',
    value: 'myExamine',
    count: 0
  },
  {
    label: 'staticCheck.ApprovalHistory',
    value: 'examineHistory'
  },
  {
    label: 'staticCheck.undoHistory',
    value: 'revokeHistory'
  }
]

const filterForm = {
  fileName: '',
  confirm: false,
  confirmStatus: '',
  confirmResult: '',
  openFileName: ''
}

const confirmStatusList = [
  { label: 'staticCheck.unconfirmed', value: false },
  { label: 'staticCheck.Confirmed', value: true }
]

const searchTag = {
  fileName: '文件名',
  confirm: '确认状态',
  confirmResult: '确认结果',
  openFileName: '开源软件'
}

const drawerData = {
  fileName: 'util.js',
  type: 'code'
}

export default {
  components: { splitPane, Monaco, NoPermission, DetailHeader, ScanningTree, Empty },
  props: {
    isTemlateMode: {
      type: Boolean,
      default: true
    }
  },
  data () {
    return {
      tagMap,
      permission: true,
      currentTag: 'all',
      currentNode: {},
      operation: '',
      row: {},
      filePath: '',
      tabTags,
      dialogForm,
      filterForm,
      confirmStatusList,
      searchTag,
      expands: [],
      hasEditor: false,
      pageSize: 10,
      pageNum: 1,
      total: 0,
      drawer: false,
      filterText: '',
      drawerData,
      detailDrawer: false,
      detailDrawerData: {
        type: 'detail',
        detail: {}
      },
      filesTree: [],
      files: [],
      allCount: '',
      unsolveCount: '',
      selsetList: [],
      selset: '',
      mode: 'line',
      expand: false,
      searchOpen: false,
      isEditor: true,
      tags: [],
      getCodeCheckDetail: {},
      codeCheckTaskIncVo: {},
      scanningDialogVisible: false,
      exporting: false,
      isCommitter: false,
      defectStatus: ''
    }
  },
  computed: {
    ...mapGetters(['getUser', 'getCommitter']),
    isIncrement () {
      return this.$route.meta.pathType === INCREMENT
    }
  },
  watch: {
    files: {
      handler () {
        this.hasEditor = this.files.some(item => {
          return item.isEditor === true
        })
      },
      deep: true
    }
  },
  created () {
    this.init()
  },
  mounted () {
    this.$ebus.$on('GET_SCANNING', node => {
      this.expands = []
      node && this.getFileDetail(node.value)
      node && (this.currentNode = node)
    })
    window.removeEventListener('mousemove', () => {})
  },
  beforeDestroy () {
    this.$ebus.$off('GET_SCANNING')
  },
  methods: {
    // 获取审核数量
    async getShieldCount () {
      let data = {}
      if (this.isIncrement) {
        data.id = this.$route.params.uuid
        data.type = 'inc'
      } else {
        data.id = this.$route.params.id
        data.type = 'full'
      }
      const { result } = await getFossShieldCount(data)
      this.tabTags[1]['count'] = result.applyNumber
      this.tabTags[2]['count'] = result.auditNumber
    },
    // 获取审核人
    async getReviewer () {
      const { result } = await getReviewer(
        `${this.getCodeCheckDetail.projectName}/${this.getCodeCheckDetail.repoNameEn}`
      )
      this.dialogForm.committerList = result
    },
    async getFossReferralReviewer () {
      const { result } = await getFossReferralReviewer({
        repoFullName: `${this.getCodeCheckDetail.projectName}/${this.getCodeCheckDetail.repoNameEn}`,
        detailsId: this.dialogForm.data.map(item => item.id)
      })
      this.dialogForm.committerList = result
    },

    // 禁选
    checkSelectable (row, index) {
      if (this.currentTag === 'examineHistory') {
        return row.confirm
      }
      return !row.confirm
    },
    batchOperation (operation) {
      this.mode = 'batch'
      this.operation = operation
      this.dialogForm.data = this.selsetList
      switch (operation) {
        case '批量修改':
        case '批量审核':
        case '批量屏蔽': {
          this.getReviewer()
          this.handleDialogShow()
          break
        }
        case '批量转审': {
          this.getFossReferralReviewer()
          this.handleDialogShow()
          break
        }
        case '批量撤销': {
          this.confirmReturn()
          break
        }
        case '批量撤销历史': {
          this.confirmRevoke()
          break
        }
      }
    },
    lineOperation (type, data) {
      this.dialogForm.data = [data]
      this.operation = type
      switch (type) {
        case '修改':
        case '审核':
        case '屏蔽': {
          this.dialogForm.softwareList = this.fomartSoftwareList(
            data.scanResults
          )
          this.getReviewer()
          this.scanningDialogVisible = true
          break
        }
        case '转审': {
          this.dialogForm.softwareList = this.fomartSoftwareList(
            data.scanResults
          )
          this.getFossReferralReviewer()
          this.scanningDialogVisible = true
          break
        }
        case '撤销': {
          this.confirmReturn(data.id)
          break
        }
        case '撤销历史': {
          this.confirmRevoke(data.id)
          break
        }
        case '详情': {
          this.detailDrawerData.detail = data
          this.detailDrawer = true
        }
      }
    },
    confirmReturn (id) {
      this.$confirm('撤销后再次屏蔽需要重新申请,是否继续', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          let detailsId = id ? [id] : this.selsetList.map(item => item.id)
          await cancelFossShield({ detailsId })
          await this.refresh()
          this.$message({
            type: 'success',
            message: '撤销成功!'
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: this.$t('ruleConfigure.Canceled')
          })
        })
    },
    confirmRevoke (id) {
      this.$confirm('撤销后再次屏蔽需要重新申请,是否继续', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          let detailsId = id ? [id] : this.selsetList.map(item => item.id)
          let projectName = this.getCodeCheckDetail.projectName
          await revokeFossShield({ detailsId, projectName })
          await this.refresh()
          this.$message({
            type: 'success',
            message: '撤销成功!'
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: this.$t('ruleConfigure.Canceled')
          })
        })
    },
    readDetail (row) {
      this.detailDrawerData.detail = row
    },
    switchTab (type) {
      this.files = []
      this.currentTag = type
      if (type === 'all') {
        this.filterForm.confirm = false
      } else {
        this.filterForm.confirm = ''
      }
      this.pageNum = 1
      this.$refs.tree.init(tagMap[type])
      this.getShieldCount()
      this.selsetList = []
      this.expands = []
    },
    async init () {
      let state = await this.getReport()
      if (state) return
      this.getShieldCount()
      this.updateCount()
    },
    querySearch (queryString, cb) {
      let filterList = this.dialogForm.softwareList.filter(item => {
        return (
          item.name &&
          item.name
            .toLowerCase()
            .trim()
            .indexOf(queryString.toLowerCase().trim()) !== -1
        )
      })
      let results = queryString ? filterList : this.dialogForm.softwareList
      // 调用 callback 返回建议列表的数据
      cb(results)
    },
    clearSelect () {
      document.activeElement.blur()
    },
    handleSelect (item) {
      this.dialogForm.componentName = item.name
      this.dialogForm.componentVersion = item.version
    },
    typeChange (value) {
      this.dialogForm.softwareShow = !this.dialogForm.type3.includes(value)
      this.dialogForm.versionShow = value !== '平台软件'
      this.dialogForm.componentName = ' '
      this.dialogForm.componentVersion = ' '
    },
    // 清除搜索项
    handleClose (label) {
      this.tags = this.tags.filter(item => item.label !== label)
      this.filterForm[label] = ''
      if (!this.tags.length) {
        this.searchOpen = false
        this.isEditor = true
      }
      this.getFileDetail(this.currentNode.value)
    },
    filterHandler (value, row, column) {
      return row // 返回所有数据  注销前端筛选
    },
    tableFilterChange (filters) {
      // 表格筛选条件更改
      this.$refs.fileTable.bodyWrapper.scrollTop = 0
      const values = Object.values(filters)
      if (values.length && values[0].length === 1) {
        this.filterForm.confirm = values[0][0]
      } else {
        this.filterForm.confirm = ''
      }
      this.searchFile()
    },
    // 导出文件
    async exportFiles () {
      this.exporting = true
      let fileName = new Date().getTime() + '-fossscan'
      let result
      try {
        if (this.isIncrement) {
          result = await exportFiles(this.$route.params.uuid, fileName, 'inc')
        } else {
          result = await exportFiles(this.$route.params.id, fileName, 'full')
        }
        let blob = new Blob([result])
        let url = URL.createObjectURL(blob)
        url && download(url, `${fileName}.xlsx`)
        URL.revokeObjectURL(url)
        this.exporting = false
      } catch (error) {
        this.$message({
          message: '导出失败',
          type: 'error'
        })
        this.exporting = false
      }
    },
    fomartFileName (row) {
      let pos1 = row.lastIndexOf('/')
      let pos2 = row.lastIndexOf('\\')
      let pos = Math.max(pos1, pos2)
      if (pos < 0) {
        return row
      } else {
        return row.substring(pos + 1)
      }
    },
    fomartFilePath (row) {
      let pos1 = row.lastIndexOf('/')
      let pos2 = row.lastIndexOf('\\')
      let pos = Math.max(pos1, pos2)
      if (pos < 0) {
        return ''
      } else {
        return row.substring(0, pos)
      }
    },
    fomartType (row) {
      return row.confirm ? 'success' : 'danger'
    },
    // 清除筛选
    clearFilter () {
      if (this.filterForm.confirm === '') {
        this.$refs.fileTable.clearFilter()
      } else {
        this.$refs.fileTable.columns[3].filteredValue = [
          this.filterForm.confirm
        ]
      }
    },
    test () {
      this.$refs.tree.setCurrentKey(this.filesTree[0].key)
      this.defaultSelect()
    },
    filterFiles (status) {},
    getRowKeys: function (row) {
      return row.id
    },
    // 分页
    handleSizeChange (val) {
      this.pageNum = 1
      this.pageSize = val
      this.getFileDetail(this.currentNode.value)
    },
    handleCurrentChange (val) {
      this.pageNum = val
      this.getFileDetail(this.currentNode.value)
    },
    // 多选
    handleSelectionChange (val) {
      this.selsetList = val
    },
    // 禁选
    selectEnable (row) {
      if (row.confirm === true) {
        return true
      }
    },
    // 展开行
    expandChange (row, expandedRows) {
      if (expandedRows.length) {
        this.expands = []
        this.expands.push(row.id)
      } else {
        this.expands = []
      }
    },
    // 编辑行
    lineEditor (row) {
      this.dialogForm.remark = row.remarks || ''
      this.dialogForm.type = row.fossType || '开源软件'
      this.dialogForm.isOpen = row.isOpen || true
      this.typeChange(this.dialogForm.type)
      this.dialogForm.componentName = row.componentName || ''
      this.dialogForm.componentVersion = row.componentVersion || ''
      this.dialogForm.softwareList = this.fomartSoftwareList(row.scanResults)
      this.scanningDialogVisible = true
      this.mode = 'line'
      this.selset = row.id
    },
    fomartSoftwareList (data) {
      return data
        .map(item => {
          let label = `${item.componentName} ${item.componentVersion}`
          let name = item.componentName
          let version = item.componentVersion
          return { label, name, value: label, version }
        })
        .filter(item => item.name)
    },
    // 获取表格数据
    async getFileDetail (filePath) {
      const data = {
        pageSize: this.pageSize,
        pageNum: this.pageNum,
        filePath,
        isConfirm: this.filterForm.confirm,
        componentName: this.filterForm.openFileName,
        queryType: tagMap[this.currentTag]
      }
      let result = {}
      if (this.isIncrement) {
        data.type = 'inc'
        data.uuid = this.$route.params.uuid
      } else {
        data.type = 'full'
        data.summaryId = this.$route.params.id
      }
      result = await getFossFiles(data)
      if (result && result.result) {
        this.total = result.result.count
        this.files = result.result.fossScan.map(item => {
          return {
            ...item,
            childrenData: item.scanResults
          }
        })
      }

      this.expands = []
    },
    async searchFile () {
      this.tags = []
      this.pageNum = 1
      await this.getFileDetail(this.currentNode.value)
    },
    // 重置
    reset () {
      this.filterForm = {
        fileName: '',
        confirm: '',
        openFileName: ''
      }
    },
    async refresh () {
      this.selsetList = []
      this.expands = []
      this.getShieldCount()
      await this.getFileDetail(this.currentNode.value)
      await this.updateCount()
    },
    updateFilterForm () {
      this.isEditor = true
    },
    clearFilterForm () {
      this.reset()
      this.pageNum = 1
      this.tags = []
      this.isEditor = true
      this.searchOpen = false
      this.clearFilter()
      this.getFileDetail(this.currentNode.value)
    },
    async getReport () {
      let detail = {}
      if (this.isIncrement) {
        detail = await getINCReport(
          this.$route.params.uuid,
          this.$route.params.taskid,
          {pageSize: 1, pageNum: 10}
        )
      } else {
        detail = await getReport(this.$route.params.id, {pageSize: 1, pageNum: 10})
      }
      if (detail.code === 400) {
        this.permission = false
        return true
      }
      this.getCodeCheckDetail = detail.result.reportVo
      this.codeCheckTaskIncVo = detail.result.reportVo
    },
    // 格式化文件树数据
    fomartData (data) {
      let arr = []
      for (let item of data) {
        if (Array.isArray(item.content) && item.content.length) {
          arr.push({
            label: item.name,
            value: item.url,
            key: item.url,
            children: this.fomartData(item.content)
          })
        } else {
          arr.push({
            label: item.name,
            value: item.url,
            key: item.url
          })
        }
      }
      return arr
    },
    // 查看详情
    detail (row, data) {
      this.filePath = data.path
      this.row = row
      this.drawer = true
    },
    // 文件树搜索
    filterNode (value, data) {
      if (!value) return true
      return data.label.indexOf(value) !== -1
    },
    // 批量确认
    handleDialogShow () {
      let softArr = []
      this.selsetList.forEach(item => {
        softArr.push(...item.scanResults)
      })
      let obj = {}
      this.dialogForm.softwareList = this.fomartSoftwareList(softArr).reduce(
        (item, next) => {
          obj[next.name] || (obj[next.name] = true && item.push(next))
          return item
        },
        []
      )
      this.mode = 'multiple'
      this.scanningDialogVisible = true
    },
    // 修改文件数量
    async updateCount () {
      let data = {}
      if (this.isIncrement) {
        data = await getFilesCount(this.$route.params.uuid, 'inc')
      } else {
        data = await getFilesCount(this.$route.params.id, 'full')
      }
      this.allCount = data.result.allCount
      this.unsolveCount = data.result.noSolveCount
    },
    // 修改
    async sureSubmit () {
      this.$refs['dialogForm'].validate(async valid => {
        if (valid) {
          switch (this.operation) {
            case '批量屏蔽':
            case '屏蔽': {
              await this.handleApplyFossShield()
              break
            }
            case '批量修改':
            case '修改': {
              await this.handleApplyShield()

              break
            }
            case '批量审核':
            case '审核': {
              let data = {
                auditOpinion: this.dialogForm.suggestion,
                auditResult: this.dialogForm.isPass ? 'pass' : 'fail',
                projectName: this.getCodeCheckDetail.projectName,
                detailsId: this.dialogForm.data.map(item => item.id)
              }
              await examineFossProblem(data)
              break
            }
            case '批量转审':
            case '转审': {
              let data = {
                commiter: this.dialogForm.committer,
                detailsId: this.dialogForm.data.map(item => item.id)
              }
              await switchFossShield(data)
              break
            }
          }
          this.refresh()
          this.scanningDialogVisible = false
        } else {
          return false
        }
      })
    },
    async handleApplyFossShield () {
      const {
        componentName,
        componentVersion,
        remark,
        isOpen,
        type
      } = this.dialogForm
      const data = {
        uuid: this.$route.params.uuid,
        summaryId: this.$route.params.id,
        committer: this.dialogForm.committer,
        fossType: type,
        defectIds: this.dialogForm.data.map(item => item.defectId),
        componentName,
        componentVersion,
        remarks: remark,
        isOpen
      }
      await applyFossShield(
        data
      )
    },
    async handleApplyShield () {
      const data = {
        user: this.dialogForm.committer,
        shieldType: this.dialogForm.type,
        reason: this.dialogForm.reason,
        type: this.isIncrement ? 'inc' : 'full',
        defectIds: this.dialogForm.data.map(item => item.id)
      }
      await applyShield(
        data
      )
    },
    cancelSubmit () {
      this.clearForm()
      this.$refs['dialogForm'] && this.$refs['dialogForm'].resetFields()
      this.scanningDialogVisible = false
    },
    clearForm () {
      let obj = {
        isOpen: true,
        remark: '',
        isPass: true,
        committer: '',
        softwareShow: true,
        versionShow: true,
        componentName: '',
        componentVersion: '',
        type: '开源软件'
      }
      Object.assign(this.dialogForm, obj)
    }
  }
}
</script>

<style scoped lang="less">
.static-scanning-container {
  height: 100%;
  background: #f3f6f8;
  font-size: 14px;
  .problem-detail {
    margin-top: 15px;
    display: flex;
    height: calc(100% - 123px);
    .filter-tree {
      background: white;
      border-radius: 12px;
      // width: 250px;
      margin-right: 6px;
      height: calc(100vh - 223px);
      .el-tree {
        height: calc(100vh - 295px);
        overflow: auto;
      }
      // overflow-y: auto;
    }
    .problem-content {
      margin-left: 6px;
      flex: 1;
      background: white;
      border-radius: 12px;
      height: calc(100vh - 223px);
      // overflow-y: auto;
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
      .shild-content {
        height: calc(100vh - 335px);
        padding: 0 20px;
        overflow-y: auto;
      }
      .right-button {
        display: flex;
        justify-content: space-between;
        // align-items: center;
        margin: 10px 0;
        // height: 50px;
        .batch-operation {
          display: flex;
          justify-content: space-between;
          // align-items: center;
          .check-all {
            margin: 0 34px;
            display: flex;
            align-items: center;
            > span {
              display: inline-block;
              padding-left: 15px;
              font-weight: bold;
            }
          }
          .operation-buttons {
            margin-right: 18px;
          }
        }
      }
      .el-table {
        // margin: 20px;
      }
      .pagination {
        position: absolute;
        width: 100%;
        text-align: center;
        bottom: 5px;
      }
    }
  }
}
</style>
<style lang="less">
.static-scanning-container {
  height: 100%;
  .el-tree {
    .el-tree-node__content {
      height: 30px;
    }
  }
  .el-form-item {
    margin-bottom: 16px;
  }
  .majun-drawer {
    .el-drawer__body {
      overflow: auto;
      margin: 0 10px;
    }
    .el-drawer__header {
      padding: 16px 16px 0 !important;
    }
    .el-drawer__wrapper {
      z-index: 4000 !important;
    }
    .el-tabs__nav-scroll {
      padding: 0 20px;
    }
  }
  .splitter-pane-resizer {
    background: transparent !important;
    //   border-color: transparent;
    &:hover {
      // width: 1px !important;
      // background: #ccc;
    }
  }
}
</style>
