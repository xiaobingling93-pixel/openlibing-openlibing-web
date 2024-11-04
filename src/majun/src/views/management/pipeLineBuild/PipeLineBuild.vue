<template>
  <div class="build-config">
    <div class="goback">
      <div class="goback-button" @click="goBack">
        <i class="el-icon-arrow-left"></i>
      </div>
      <div>每日构建配置</div>
    </div>
    <div class="buid-content">
      <el-tabs v-model="activeName" @tab-click="tabSwitch">
        <el-tab-pane label="devcloud流水线配置" name="first"></el-tab-pane>
        <el-tab-pane label="Jenkins流水线配置" name="jenkins"></el-tab-pane>
      </el-tabs>
      <div class="pipeline-configure">
        <el-row>
          <el-col :span="20">
              <el-form
                class="container-header center"
                label-width="auto"
              >
                <el-row type="flex" style="width:100%" :gutter="20">
                  <el-col :span="6">
                    <el-form-item
                      :label="$t('home.project')"
                    >
                      <el-select
                        size="mideum"
                        style="width: 100%"
                        filterable
                        @change="handleProChanged"
                        v-model="projectName"
                        clearable
                        :placeholder="$t('home.hint.plzSelectPro')"
                      >
                        <el-option
                          @click.native="handleSelectPro(item, false)"
                          v-for="(item, index) in projectOptions"
                          :key="`${item.value}/${index}`"
                          :label="renameProjectName(item.label)"
                          :value="item.value"
                        >
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item
                      :label="$t('common.repo')"
                      class="select-item"
                    >
                      <el-select
                        size="mideum"
                        style="width: 100%"
                        filterable
                        @change="handleRepoChanged"
                        v-model="repoName"
                        :placeholder="$t('home.hint.plzSelectRepo')"
                        clearable
                      >
                        <el-option
                          @click.native="handleSelectRepo(item)"
                          v-for="(item, index) of repoList"
                          :key="`${item}/${index}`"
                          :label="item"
                          :value="item"
                        >
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item
                      :label="$t('common.branch')"
                      class="select-item"
                    >
                      <el-select
                        size="mideum"
                        filterable
                        @change="handleBranchChanged"
                        v-model="branch"
                        style="width: 100%"
                        :placeholder="$t('home.hint.plzSelectBranch')"
                        clearable
                      >
                        <el-option
                          @click.native="handleSelectBranch(item)"
                          v-for="(item, index) of branchList"
                          :key="`${item}/${index}`"
                          :label="item"
                          :value="item"
                        >
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
          </el-col>
          <el-col :span="4" style="text-align:right">
            <el-button
              :disabled="canHandle('daily_build_config:add')"
              type="primary"
              @click="addPipeLine"
              size="mideum"
              style="margin-top:4px"
              >+新增</el-button
            >
          </el-col>
        </el-row>
      </div>
      <majun-table
        :key="activeName"
        row-key="id"
        :tableData="pipeLineList"
        class="list"
        ref="multipleTable"
        @selectionChange="handleSelectionChange"
        :treeProps="{ children: 'children', hasChildren: 'hasChildren' }"
      >
        >
        <template slot="empty">
          <div class="nodata center">{{ $t("common.empty") }}</div>
        </template>

        <el-table-column :label="$t('home.project')" show-overflow-tooltip>
          <template slot="header">
            <div>
              <p>{{ $t("common.project") }}</p>
            </div>
          </template>
          <template slot-scope="scope">{{
            renameProjectName(scope.row.projectName)
          }}</template>
        </el-table-column>
        <el-table-column :label="$t('common.repo')" show-overflow-tooltip>
          <template slot="header">
            <div>
              <p>{{ $t("common.repo") }}</p>
            </div>
          </template>
          <template slot-scope="scope">{{ scope.row.repoName }}</template>
        </el-table-column>
        <el-table-column :label="$t('common.branch')" show-overflow-tooltip>
          <template slot="header">
            <div>
              <p>{{ $t("home.branch") }}</p>
            </div>
          </template>
          <template slot-scope="scope">{{
            scope.row.manifestBranchName
          }}</template>
        </el-table-column>

        <el-table-column
          label="流水线名称"
          min-width="100px"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            {{ isJenkins ? scope.row.jobName : scope.row.pipelineName }}
          </template>
        </el-table-column>
        <template v-if="isJenkins">
          <el-table-column
            label="Jenkins地址"
            min-width="100px"
            show-overflow-tooltip
          >
            <template slot-scope="scope">
              {{ scope.row.jenkinsUrl }}
            </template>
          </el-table-column>
        </template>
        <template v-else>
          <el-table-column
            label="流水线ID"
            min-width="100px"
            show-overflow-tooltip
          >
            <template slot-scope="scope">
              {{ scope.row.pipelineId }}
            </template>
          </el-table-column>
        </template>

        <el-table-column label="是否构建">
          <template slot-scope="scope">
            <p v-if="scope.row.isEnableDailyBuild">是</p>
            <p v-if="!scope.row.isEnableDailyBuild">否</p>
          </template>
        </el-table-column>
        <el-table-column label="当前构建状态">
          <template slot-scope="scope">
            <p v-if="scope.row.status === 'running'" class="building">
              构建中<i class="el-icon-loading"></i>
            </p>
            <p v-else class="not-build">未构建</p>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="150px">

          <template slot-scope="scope">
            <div class="operation-buttons">
            <template v-if="!isJenkins">
              <el-tooltip  content="停止" v-if="scope.row.status === 'running'">
              <el-button
                :disabled="buttonCanClick"
                @click="stopBuild(scope.row)"
                type="text"
              >
              <i class="el-icon-video-pause"></i>
              </el-button>
            </el-tooltip>
            <el-tooltip v-else  content="启动">
            <el-button
                type="text"
                :disabled="buttonCanClick"
                @click="startBuild(scope.row)"
              >
                <i class="el-icon-video-play"></i>
              </el-button>
            </el-tooltip>
            </template>
            <el-tooltip  content="添加子流水线">
            <el-button
                type="text"
                @click="addChildPipeline(scope)"
                v-if="!isJenkins&&!scope.row.isChild"
                :disabled= "canHandle('daily_build_config:add')"
              >
                <i class="iconfont icon-xinzeng"></i>
              </el-button>
            </el-tooltip>
          <el-tooltip content="修改">
              <el-button
                :disabled="canHandle('daily_build_config:update')"
                type="text"
                @click="pipeLineUpdate(scope)"
              >
                <i class="iconfont icon-bianji1-copy"></i>
              </el-button>
            </el-tooltip>
          <el-tooltip content="删除">
              <el-button
                :disabled="canHandle('daily_build_config:delete')"
                type="text"
                @click="delPipeLine(scope)"
              >
                <i class="iconfont icon-shanchu"></i>
              </el-button>
            </el-tooltip>
            </div>
          </template>

        </el-table-column>
      </majun-table>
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
      <div class="majun-dialog">
        <majun-dialog
          v-if="updateDialogVisible"
          title="修改流水线"
          @close="cancelUpdate"
          :visible="updateDialogVisible"
          width="600px"
          style="boder-radius:10px;"
        >
          <el-form
            :model="pipeLineForm"
            :rules="pipeLineForm.rules"
            ref="pipeLineFormUpdate"
            label-width="100px"
          >
            <template v-if="isJenkins">
              <el-form-item label="流水线名称" prop="jobName">
                <el-input
                  size="mideum"
                  v-model="pipeLineForm.jobName"
                  placeholder="请输入流水线名称"
                ></el-input>
              </el-form-item>
              <el-form-item label="jenkins地址" prop="jenkinsUrl">
                <el-input
                  size="mideum"
                  v-model="pipeLineForm.jenkinsUrl"
                  placeholder="请输入jenkins地址"
                ></el-input>
              </el-form-item>
            </template>
            <template v-else>
              <el-form-item label="流水线名称" prop="pipelineName">
                <el-input
                  size="mideum"
                  v-model="pipeLineForm.pipelineName"
                  placeholder="请输入流水线名称"
                ></el-input>
              </el-form-item>
              <el-form-item label="流水线ID" prop="pipelineId">
                <el-input
                  size="mideum"
                  v-model="pipeLineForm.pipelineId"
                  placeholder="请输入流水线ID"
                ></el-input>
              </el-form-item>
            </template>

            <el-form-item label="是否构建" prop="isEnableDailyBuild" style="text-align:right">
              <el-switch
                v-model="pipeLineForm.isEnableDailyBuild">
              </el-switch>
              <!-- <el-radio-group v-model="pipeLineForm.isEnableDailyBuild">
                <el-radio :label="true">是</el-radio>
                <el-radio :label="false">否</el-radio>
              </el-radio-group> -->
            </el-form-item>
          </el-form>
          <div class="dialog-footer">
            <el-button size="mideum" plain @click="cancelUpdate">取消</el-button>
            <el-button type="primary" size="mideum" @click="sureUpdate()"
              >确定</el-button
            >
          </div>
        </majun-dialog>
        <!-- 新建 -->
        <majun-dialog
          title="新增流水线"
          v-if="addDialogVisible"
          :visible="addDialogVisible"
          width="600px"
          @close="cancelAdd"
        >
          <el-form
            :rules="pipeLineForm.rules"
            :model="pipeLineForm"
            ref="pipeLineFormAdd"
            label-width="100px"
            :rule="pipeLineForm.rules"
          >
            <el-form-item
              :label="$t('home.project')"
              class="select-item"
              prop="projectName"
            >
              <el-select
                size="mideum"
                filterable
                @change="formHandleProChanged"
                v-model="pipeLineForm.projectName"
                :placeholder="$t('home.hint.plzSelectPro')"
              >
                <el-option
                  @click.native="formHandleSelectPro(item, false)"
                  v-for="(item, index) in pipeLineForm.projectList"
                  :key="`${item.value}/${index}`"
                  :label="renameProjectName(item.label)"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item
              :label="$t('common.repo')"
              class="select-item"
              prop="repoName"
            >
              <el-select
                size="mideum"
                filterable
                @change="formHandleRepoChanged"
                v-model="pipeLineForm.repoName"
                :placeholder="$t('home.hint.plzSelectRepo')"
              >
                <el-option
                  @click.native="formHandleSelectRepo(item)"
                  v-for="(item, index) of pipeLineForm.repoList"
                  :key="`${item}/${index}`"
                  :label="item"
                  :value="item"
                >
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item
              :label="$t('home.branch')"
              class="select-item"
              prop="branch"
            >
              <el-autocomplete
                style="width: 100%"
                v-model="pipeLineForm.branch"
                :fetch-suggestions="queryBranchSearch"
                :placeholder="$t('home.hint.plzSelectBranch')"
                clearable
                size="mideum"
              ></el-autocomplete>
              <!-- <el-select
              size="mideum"
              filterable
              v-model="pipeLineForm.branch"
              :placeholder="$t('home.hint.plzSelectBranch')"
            >
              <el-option
                v-for="(item, index) in pipeLineForm.branchList"
                :key="`${item.value}/${index}`"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select> -->
            </el-form-item>

            <template v-if="isJenkins">
              <el-form-item label="流水线名称" prop="jobName">
                <el-input
                  size="mideum"
                  v-model="pipeLineForm.jobName"
                  placeholder="请输入流水线名称"
                ></el-input>
              </el-form-item>
              <el-form-item label="jenkins地址" prop="jenkinsUrl">
                <el-input
                  size="mideum"
                  v-model="pipeLineForm.jenkinsUrl"
                  placeholder="请输入以http/https开头的jenkins地址"
                ></el-input>
              </el-form-item>
            </template>
            <template v-else>
              <el-form-item label="流水线名称" prop="pipelineName">
                <el-input
                  size="mideum"
                  v-model="pipeLineForm.pipelineName"
                  placeholder="请输入流水线名称"
                ></el-input>
              </el-form-item>
              <el-form-item label="流水线ID" prop="pipelineId">
                <el-input
                  size="mideum"
                  v-model="pipeLineForm.pipelineId"
                  placeholder="请输入流水线ID"
                ></el-input>
              </el-form-item>
            </template>
            <el-form-item label="是否构建" prop="isEnableDailyBuild" style="text-align:right">
              <el-switch
                v-model="pipeLineForm.isEnableDailyBuild">
              </el-switch>
              <!-- <el-radio-group v-model="pipeLineForm.isEnableDailyBuild">
                <el-radio :label="true">是</el-radio>
                <el-radio :label="false">否</el-radio>
              </el-radio-group> -->
            </el-form-item>
          </el-form>

          <div class="dialog-footer">
            <el-button size="mideum" plain @click="cancelAdd()">取消</el-button>
            <el-button type="primary" size="mideum" @click="sureAdd()"
              >确定</el-button
            >
          </div>
        </majun-dialog>

        <majun-dialog
          title="新增子流水线"
          v-if="childAddDialogVisible"
          :visible="childAddDialogVisible"
          width="500px"
          @close="childCancelAdd"
        >
          <el-form
            :rules="pipeLineForm.rules"
            :model="pipeLineForm"
            ref="pipeLineFormAddC"
            label-width="60px"
          >
            <el-form-item :label="$t('home.project')" class="select-item">
              <!-- @visible-change="getBuildRepo" -->
              <p>{{ renameProjectName(pipeLineForm.projectName) }}</p>
            </el-form-item>
            <el-form-item
              :label="$t('common.repo')"
              class="select-item"
              prop="repoName"
            >
              <el-select
                size="mideum"
                filterable
                @change="formHandleRepoChanged"
                v-model="pipeLineForm.repoName"
                :placeholder="$t('home.hint.plzSelectRepo')"
              >
                <el-option
                  @click.native="formHandleSelectRepo(item)"
                  v-for="(item, index) of pipeLineForm.repoList"
                  :key="`${item}/${index}`"
                  :label="item"
                  :value="item"
                >
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item
              :label="$t('home.branch')"
              class="select-item"
              prop="branch"
            >
              <el-autocomplete
                style="width: 100%"
                v-model="pipeLineForm.branch"
                :fetch-suggestions="queryBranchSearch"
                :placeholder="$t('home.hint.plzSelectBranch')"
                clearable
                size="mideum"
              ></el-autocomplete>
              <!-- <el-select
              size="mideum"
              filterable
              v-model="pipeLineForm.branch"
              :placeholder="$t('home.hint.plzSelectBranch')"
            >
              <el-option
                v-for="(item, index) in pipeLineForm.branchList"
                :key="`${item.value}/${index}`"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select> -->
            </el-form-item>
          </el-form>

          <div class="dialog-footer">
            <el-button size="mideum" plain @click="childCancelAdd()"
              >取消</el-button
            >
            <el-button type="primary" size="mideum" @click="childSureAdd()"
              >确定</el-button
            >
          </div>
        </majun-dialog>

        <majun-dialog
          title="修改子流水线"
          :visible="childUpdateDialogVisible"
          v-if="childUpdateDialogVisible"
          width="500px"
          @close="childCancelUpdate"
        >
          <el-form
            :rules="pipeLineForm.rules"
            :model="pipeLineForm"
            ref="updateChildForm"
            label-width="60px"
          >
            <el-form-item :label="$t('home.project')" class="select-item">
              <p>{{ renameProjectName(pipeLineForm.projectName) }}</p>
            </el-form-item>
            <el-form-item
              :label="$t('common.repo')"
              prop="repoName"
              class="select-item"
            >
              <el-select
                size="mideum"
                filterable
                @change="formHandleRepoChanged"
                v-model="pipeLineForm.repoName"
                :placeholder="$t('home.hint.plzSelectRepo')"
              >
                <el-option
                  @click.native="formHandleSelectRepo(item)"
                  v-for="(item, index) of pipeLineForm.repoList"
                  :key="`${item}/${index}`"
                  :label="item"
                  :value="item"
                >
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item
              :label="$t('home.branch')"
              class="select-item"
              prop="branch"
            >
              <el-autocomplete
                style="width: 100%"
                v-model="pipeLineForm.branch"
                :fetch-suggestions="queryBranchSearch"
                :placeholder="$t('home.hint.plzSelectBranch')"
                clearable
                size="mideum"
              ></el-autocomplete>
              <!-- <el-select
              size="mideum"
              filterable
              v-model="pipeLineForm.branch"
              :placeholder="$t('home.hint.plzSelectBranch')"
            >
              <el-option
                v-for="(item, index) in pipeLineForm.branchList"
                :key="`${item.value}/${index}`"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select> -->
            </el-form-item>
          </el-form>

          <div class="dialog-footer">
            <el-button size="mideum" plain @click="childCancelUpdate()"
              >取消</el-button
            >
            <el-button type="primary" size="mideum" @click="childSureUpdate()"
              >确定</el-button
            >
          </div>
        </majun-dialog>
      </div>
    </div>
  </div>
</template>

<script>
import {
  delJenkinsPipeLine, delPipeLine, getBuildSelect, getJenkinsPipeLine, getPipeLine, insertJenkinsPipeLine, pipeLineInsert, pipeLineUpdate, startBuild,
  stopBuild, updateJenkinsPipeLine, verifyPipeLine
} from '@/majun/src/api/pipeLineBuild'
import MajunDialog from '../../../components/MajunDialog.vue'

const rules = {
  projectName: [
    { required: true, message: '必填项', trigger: 'change' }
  ],
  repoName: [{ required: true, message: '必填项', trigger: 'change' }],
  branch: [{ required: true, message: '必填项', trigger: 'change' }],
  pipelineName: [
    { required: true, message: '必填项', trigger: 'blur' }
  ],
  jenkinsUrl: [
    { required: true, message: '必填项', trigger: 'blur' },
    {
      pattern: /^(http|ftp|https):\/\/([\w_-]+(?:(?:\.[\w_-]+)+))([\w.,@?^=%&:/~+#-]*[\w@?^=%&/~+#-])?/,
      message: '地址格式有误',
      trigger: 'blur'
    }
  ],
  jobName: [{ required: true, message: '必填项', trigger: 'blur' }],
  pipelineId: [{ required: true, message: '必填项', trigger: 'blur' }],
  pipelineParameter: [
    { required: true, message: '必填项', trigger: 'blur' }
  ],
  isEnableDailyBuild: [
    { required: true, message: '必填项', trigger: 'change' }
  ]
}

export default {
  components: { MajunDialog },
  data () {
    return {
      activeName: 'first',
      addDialogVisible: false,
      updateDialogVisible: false,
      childAddDialogVisible: false,
      childUpdateDialogVisible: false,
      dialogProject: {},
      // 新增弹框数据
      pipeLineForm: {
        parentId: '',
        projectList: [],
        repoList: [],
        branchList: [],
        pipelineName: '',
        pipelineId: '',
        jenkinsUrl: '',
        pipelineParameter: '',
        projectName: '', // 设备level
        repoName: '',
        branch: '',
        isEnableDailyBuild: true,
        jobName: '',
        rules: rules
      }, // 修改弹框数据
      lock: false,
      dialogVisible: false,
      multipleOptions: [], // 弹出层批量操作选项33
      multipleSelection: [], // 批量操作已选
      pipeLineList: [],
      rowAuth: [],
      rowSelectOpen: false,
      projectOptions: [],
      projectList: [],
      branchList: [],
      repoList: [],
      isEnableDailyBuild: '',
      projectName: '', // 设备level
      repoName: '',
      branch: '',
      pageNum: 1,
      pageSize: 10,
      total: 0,
      timer: null,
      buttonCanClick: false
    }
  },
  computed: {
    multiple () {
      return this.multipleSelection.length
    },
    isJenkins () {
      return this.activeName === 'jenkins'
    }
  },
  methods: {
    queryBranchSearch (queryString, cb) {
      let filterList = this.pipeLineForm.branchList.filter(item => {
        return (
          item.name &&
          item.name
            .toLowerCase()
            .trim()
            .include(queryString.toLowerCase().trim())
        )
      })
      let results = queryString ? filterList : this.pipeLineForm.branchList
      // 调用 callback 返回建议列表的数据
      cb(results)
    },
    goBack () {
      this.$router.push('/assemblyline/dailybuilds')
    },
    tabSwitch () {
      this.pageNum = 1
      this.projectName = ''
      this.projectList = []
      this.repoList = []
      this.branchList = []
      this.projectName = ''
      this.repoName = ''
      this.branch = ''
      this.pipeLineList = []
      this.init(true)
    },
    // 整理参数
    formatParams () {
      const {
        jenkinsUrl,
        jobName,
        pipelineId,
        pipelineParameter
      } = this.pipeLineForm
      return this.isJenkins
        ? { jenkinsUrl, jobName }
        : { pipelineId, pipelineParameter }
    },
    // 编辑
    editLine (val, scope) {
      switch (val) {
        case 'add':
          this.addChildPipeline(scope)
          break
        case 'update':
          this.pipeLineUpdate(scope)
          break

        case 'delete':
          this.delPipeLine(scope)
          break
      }
    },
    // 开始构建
    async startBuild (row) {
      const data = {
        projectName: row.projectName,
        repoName: row.repoName,
        branchName: row.manifestBranchName,
        remark: `开始构建流水线_${row.pipelineName}`,
        timeStamp: new Date().getTime()
      }
      try {
        this.buttonCanClick = true
        await startBuild({
          pipelineId: row.pipelineId,
          projectName: row.projectName
        }, data)
        setTimeout(() => {
          this.buttonCanClick = false
          this.getPipeLine()
        }, 1000)
      } catch (err) {
        this.buttonCanClick = false
      }
    },
    // 停止构建
    async stopBuild (row) {
      const data = {
        projectName: row.projectName,
        repoName: row.repoName,
        branchName: row.manifestBranchName,
        remark: `停止构建流水线_${row.pipelineName}`,
        timeStamp: new Date().getTime()
      }
      try {
        this.buttonCanClick = true
        await stopBuild({
          pipelineId: row.pipelineId,
          projectName: row.projectName
        }, data)
        setTimeout(() => {
          this.buttonCanClick = false
          this.getPipeLine()
        }, 1000)
      } catch (err) {
        this.buttonCanClick = false
      }
    },
    // 清空弹框
    clearForm () {
      this.pipeLineForm.projectList = []
      this.pipeLineForm.repoList = []
      this.pipeLineForm.branchList = []
      this.pipeLineForm.pipelineName = ''
      this.pipeLineForm.pipelineId = ''
      this.pipeLineForm.jenkinsUrl = ''
      this.pipeLineForm.jobName = ''
      this.pipeLineForm.pipelineParameter = ''
      this.pipeLineForm.parentId = ''
      this.pipeLineForm.projectName = ''
      this.pipeLineForm.repoName = ''
      this.pipeLineForm.branch = ''
      this.pipeLineForm.id = ''
      this.pipeLineForm.isEnableDailyBuild = true
    },
    // 增加子流水线
    async addChildPipeline (scope) {
      await this.init(false)
      this.childAddDialogVisible = true
      this.$nextTick(() => {
        this.pipeLineForm.projectName = scope.row.projectName
        this.pipeLineForm.pipelineId = scope.row.pipelineId
        this.pipeLineForm.isEnableDailyBuild = scope.row.isEnableDailyBuild
        this.pipeLineForm.parentId = scope.row.id
        this.pipeLineForm.pipelineName = scope.row.pipelineName
        this.pipeLineForm.jenkinsUrl = scope.row.jenkinsUrl
        this.pipeLineForm.jobName = scope.row.jobName
        const project = {}
        project.value = scope.row.projectName
        this.formHandleSelectPro(project)
      })
    },
    // 删除
    delPipeLine (scope) {
      const data = {
        projectName: scope.row.projectName,
        repoName: scope.row.repoName,
        branchName: scope.row.manifestBranchName,
        remark: `删除流水线_${scope.row.pipelineName || scope.row.jobName}`,
        timeStamp: new Date().getTime()
      }
      this.$alert(this.$t('ruleConfigure.confirmDelete'), this.$t('ruleConfigure.tipTitle'), {
        confirmButtonText: this.$t('platformRelease.confirm'),
        callback: action => {
          action === 'confirm' &&
            (this.isJenkins
              ? delJenkinsPipeLine(scope.row.id, data)
              : delPipeLine(scope.row.id, data)
            ).then(() => {
              this.getPipeLine()
              this.init(true)
            })
        }
      })
    },

    // 修改弹出
    async pipeLineUpdate (scope) {
      await this.init(false)
      if (!scope.row.isChild) {
        this.updateDialogVisible = true
        this.$nextTick(() => {
          this.pipeLineForm = { ...this.pipeLineForm, ...scope.row }
        })
      } else {
        this.childUpdateDialogVisible = true
        this.$nextTick(() => {
          this.pipeLineForm.id = scope.row.id
          this.pipeLineForm.projectName = scope.row.projectName
          this.pipeLineForm.pipelineId = scope.row.pipelineId
          this.pipeLineForm.isEnableDailyBuild = scope.row.isEnableDailyBuild
          this.pipeLineForm.parentId = scope.row.id
          this.pipeLineForm.pipelineName = scope.row.pipelineName
          this.pipeLineForm.jenkinsUrl = scope.row.jenkinsUrl
          this.pipeLineForm.jobName = scope.row.jobName
          this.pipeLineForm.pipelineParameter = scope.row.pipelineParameter
          const project = {}
          project.value = scope.row.projectName
          this.formHandleSelectPro(project)
        })
      }
    },
    async childSureUpdate () {
      const data = {
        parentId: this.pipeLineForm.parentId,
        id: this.pipeLineForm.id,
        repoName: this.pipeLineForm.repoName,
        manifestBranchName: this.pipeLineForm.manifestBranchName
      }
      Object.assign(data, this.formatParams)
      const { projectName, repoName, branch } = this.pipeLineForm
      if (branch === '') {
        this.$alert('分支未选择', this.$t('ruleConfigure.tipTitle'), {
          confirmButtonText: this.$t('platformRelease.confirm')
        })
        return
      }
      const { result } = await verifyPipeLine({
        projectName,
        repoName,
        branchName: branch
      })
      if (!result) {
        this.$alert('该分支已存在流水线,禁止修改', this.$t('ruleConfigure.tipTitle'), {
          confirmButtonText: this.$t('platformRelease.confirm')
        })
        return
      }
      let res = {}
      if (this.isJenkins) {
        res = await updateJenkinsPipeLine(data)
      } else {
        res = await pipeLineUpdate(data)
      }
      if (res && res.code === 200) {
        this.getPipeLine()
        this.$message.success(this.$t('ruleConfigure.ModifiedSuccessfully'))
        this.clearForm()
        this.childUpdateDialogVisible = false
      } else {
        this.$message.error(res.message)
      }
    },
    childCancelUpdate () {
      this.$refs['updateChildForm'].resetFields()
      this.clearForm()
      this.childUpdateDialogVisible = false
    },
    async addPipeLine () {
      await this.init(false)
      this.addDialogVisible = true
    },
    cancelAdd () {
      this.$refs['pipeLineFormAdd'].resetFields()
      this.clearForm()
      this.addDialogVisible = false
    },
    closeHandle () {
      this.clearForm()
    },
    async sureAdd () {
      this.$refs['pipeLineFormAdd'].validate(async valid => {
        const data = {
          projectName: this.pipeLineForm.projectName,
          repoName: this.pipeLineForm.repoName,
          manifestBranchName: this.pipeLineForm.branch,
          pipelineName: this.pipeLineForm.pipelineName,
          pipelineId: this.pipeLineForm.pipelineId,
          pipelineParameter: this.pipeLineForm.pipelineParameter,
          isEnableDailyBuild: this.pipeLineForm.isEnableDailyBuild
        }
        if (!valid) return
        const { projectName, repoName, branch } = this.pipeLineForm
        const { result } = await verifyPipeLine({
          projectName,
          repoName,
          branchName: branch
        })
        if (!result) {
          this.$alert('该分支已存在流水线,禁止新增', this.$t('ruleConfigure.tipTitle'), {
            confirmButtonText: this.$t('platformRelease.confirm')
          })
          return
        }
        Object.assign(data, this.formatParams())
        let res = {}
        if (this.isJenkins) {
          res = await insertJenkinsPipeLine(data)
        } else {
          res = await pipeLineInsert(data)
        }
        if (res && res.code === 200) {
          this.$message.success('新建成功')
          this.getPipeLine()
          this.clearForm()
          this.addDialogVisible = false
        } else {
          this.$message.error(res.message)
        }
      })
    },
    async childSureAdd () {
      this.$refs['pipeLineFormAddC'].validate(async valid => {
        if (!valid) return
        const data = {
          projectName: this.pipeLineForm.projectName,
          repoName: this.pipeLineForm.repoName,
          manifestBranchName: this.pipeLineForm.branch,
          parentId: this.pipeLineForm.parentId
        }
        Object.assign(data, this.formatParams())
        const { projectName, repoName, branch } = this.pipeLineForm
        if (branch === '') {
          this.$alert('分支未选择', this.$t('ruleConfigure.tipTitle'), {
            confirmButtonText: this.$t('platformRelease.confirm')
          })
          return
        }
        const { result } = await verifyPipeLine({
          projectName,
          repoName,
          branchName: branch
        })
        if (!result) {
          this.$alert('该分支已存在流水线,禁止新增', this.$t('ruleConfigure.tipTitle'), {
            confirmButtonText: this.$t('platformRelease.confirm')
          })
          return
        }
        let res = {}
        if (this.isJenkins) {
          res = await insertJenkinsPipeLine(data)
        } else {
          res = await pipeLineInsert(data)
        }
        if (res && res.code === 200) {
          this.$message.success('新建成功')
          this.getPipeLine()
          this.clearForm()
          this.childAddDialogVisible = false
        } else {
          this.$message.error(res.message)
        }
      })
    },

    childCancelAdd () {
      this.$refs['pipeLineFormAddC'].resetFields()
      this.clearForm()
      this.childAddDialogVisible = false
    },
    cancelUpdate () {
      this.$refs['pipeLineFormUpdate'].resetFields()
      this.clearForm()
      this.updateDialogVisible = false
    },
    // 修改
    async sureUpdate () {
      this.$refs['pipeLineFormUpdate'].validate(async valid => {
        if (!valid) return
        const data = {
          id: this.pipeLineForm.id,
          projectName: this.pipeLineForm.projectName,
          repoName: this.pipeLineForm.repoName,
          manifestBranchName: this.pipeLineForm.manifestBranchName,
          pipelineName: this.pipeLineForm.pipelineName,
          isEnableDailyBuild: this.pipeLineForm.isEnableDailyBuild
        }

        const { projectName, repoName, branch } = this.pipeLineForm
        const { result } = await verifyPipeLine({
          projectName,
          repoName,
          branchName: branch
        })
        if (!result) {
          this.$alert('该分支已存在流水线,禁止新增', this.$t('ruleConfigure.tipTitle'), {
            confirmButtonText: this.$t('platformRelease.confirm')
          })
          return
        }
        Object.assign(data, this.formatParams())
        let res = {}
        if (this.isJenkins) {
          res = await updateJenkinsPipeLine(data)
        } else {
          res = await pipeLineUpdate(data)
        }
        if (res && res.code === 200) {
          this.$message.success(this.$t('ruleConfigure.ModifiedSuccessfully'))
          this.getPipeLine()
          this.clearForm()
          this.updateDialogVisible = false
        } else {
          this.$message.error(res.message)
        }
      })
    },
    // 弹窗下拉
    formHandleProChanged () {
      if (!this.pipeLineForm.projectName) {
        this.pipeLineForm.repoList = []
        this.pipeLineForm.branchList = []
        this.pipeLineForm.repoName = ''
        this.pipeLineForm.branch = ''
      }
    },
    formHandleSelectPro (project) {
      this.pipeLineForm.repoList = this.pipeLineForm.branchList = []
      this.pipeLineForm.repoList = Object.keys(
        this.dialogProject[project.value] || {}
      )
      this.pipeLineForm.repoName = ''
      this.pipeLineForm.branch = ''
    },
    formHandleSelectRepo (repo) {
      this.pipeLineForm.branch = ''
      this.pipeLineForm.branchList = this.dialogProject[this.pipeLineForm.projectName][repo]
        .map(x => {
          return {
            label: x,
            value: x
          }
        })
    },
    formHandleRepoChanged () {
      if (!this.pipeLineForm.repoName) {
        this.pipeLineForm.branchList = []
        this.pipeLineForm.branch = ''
      }
    },
    // 下拉组织
    handleProChanged () {
      if (!this.projectName) {
        this.repoList = this.branchList = []
        this.repoName = ''
        this.branch = ''
        this.getPipeLine()
      }
    },
    handleSelectPro () {
      this.branchList = []
      this.repoName = this.branch = ''
      this.repoList = Object.keys(this.projectList[this.projectName])
    },
    handleSelectRepo (repo) {
      this.branchList = []
      this.branch = ''
      this.branchList = this.projectList[this.projectName][repo]
      this.getPipeLine()
    },
    handleRepoChanged () {
      if (!this.repoName) {
        this.branchList = []
        this.branch = ''
        this.getPipeLine()
      }
    },
    handleSelectBranch () {
      this.getPipeLine()
    },
    handleBranchChanged () {
      if (!this.branch) {
        this.getPipeLine()
      }
    },
    // 分页
    handleSizeChange (val) {
      this.pageNum = 1
      this.pageSize = val
      this.getPipeLine()
    },
    handleCurrentChange (val) {
      this.pageNum = val
      this.getPipeLine()
    },
    visibleChange (state, row) {
      if (state) {
        this.rowSelectOpen = true
        this.rowAuth = row.auth
      } else if (
        JSON.stringify(this.rowAuth.sort()) !== JSON.stringify(row.auth.sort())
      ) {
        this.pipeLineUpdate(row)
        this.rowAuth = []
        this.rowSelectOpen = false
      }
    },
    removeTtag (row) {
      !this.rowSelectOpen && this.pipeLineUpdate(row)
    },
    handleSelectionChange (val) {
      this.multipleSelection = val
    },

    // 获取表格数据
    getPipeLine (hide = false) {
      let params = {
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        projectName: this.projectName || '',
        manifestBranch: this.branch || '',
        repoName: this.repoName || ''
      };
      (this.isJenkins
        ? getJenkinsPipeLine(params, hide)
        : getPipeLine(params, hide)
      )
        .then(res => {
          if (res && res.result) {
            const data = (res.result.branchList || res.result.data).map(
              item => {
                const children = []
                if (item.son && item.son.length > 0) {
                  item.son.forEach(child => {
                    children.push({
                      ...child,
                      isChild: true,
                      projectName: item.projectName,
                      pipelineName: item.pipelineName,
                      pipelineId: item.pipelineId,
                      jenkinsUrl: item.jenkinsUrl,
                      isEnableDailyBuild: item.isEnableDailyBuild
                    })
                  })
                }
                return item.son && item.son.length > 0
                  ? { ...item, children }
                  : item
              }
            )
            this.pipeLineList = data
            this.total = res.result.count || 0
          }
        })
        .catch(() => {
          this.pipeLineList = []
        })
    },
    async init (flag) {
      try {
        if (this.lock) return
        this.lock = true
        await this.fomartProjects(flag)
        this.lock = false
      } catch (err) {
        this.lock = false
      }
    },
    async fomartProjects (flag) {
      if (flag) {
        this.projectOptions = []
        this.projectList = []
        this.repoList = []
        this.branchList = []
        const { result } = await getBuildSelect({
          type: 'build',
          isTrue: !this.isJenkins
        })
        result.forEach(k => {
          if (k.resultMap) {
            let resultMapKeys = Object.keys(k.resultMap)
            this.projectOptions.push(
              ...resultMapKeys.map(item => {
                return { label: item, value: item }
              })
            )
            resultMapKeys.forEach(
              item => (this.projectList[item] = k.resultMap[item])
            )
          }
        })
        this.getPipeLine()
      } else {
        const { result } = await getBuildSelect({ type: 'setting' })
        result.forEach(k => {
          if (k.resultMap) {
            let resultMapKeys = Object.keys(k.resultMap)
            this.pipeLineForm.projectList.push(
              ...resultMapKeys.map(item => {
                return { label: item, value: item }
              })
            )
            resultMapKeys.forEach(
              item => (this.dialogProject[item] = k.resultMap[item])
            )
          }
        })
      }
    }
  },
  mounted () {
    this.init(true)
    this.timer = setInterval(this.getPipeLine, 10 * 1000, true)
  },
  beforeDestroy () {
    this.timer && clearInterval(this.timer)
  }
}
</script>
<style lang="less" scoped>
.build-config {
  height: 100%;
  overflow-y: auto;
  .goback {
    display: flex;
    align-items: center;
    padding-bottom: 20px;
    font-weight: 500;
    .goback-button {
      background: white;
      font-size: 12px;
      font-weight: bold;
      border: 1px solid #ccc;
      width: 26px;
      line-height: 24px;
      text-align: center;
      border-radius: 50%;
      margin-right: 15px;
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
  }
  .buid-content {
    background: white;
    border-radius: 12px;
    height: calc(100% - 60px);
    overflow-y: auto;
    padding: 20px 20px 0;
  }
  .list {
    .ci-number {
      color: rgb(19, 135, 255);
      text-decoration: underline;
      &:hover {
        cursor: pointer;
      }
    }
    .building{
        width: 64px;
        text-align: center;
        height: 26px;
        line-height: 26px;
        background: #A7A8BA33;
        color: #A7A9BA;
        border-radius: 13px;
      }
      .not-build{
        width: 64px;
        text-align: center;
        height: 26px;
        line-height: 26px;
        background: #F0607733;
        color: #F06077;
        border-radius: 13px;
      }
      .operation-buttons{
        display: flex;
        align-items: center;
        .is-disabled i{
          color: #D0D4DF;
        }
        i{
          color: #333662;
          font-size: 16px;
        }
      }
    // th,
    // td {
    //   height: 60px !important;
    // }
  }
}
.container-pipeline {
  background: #fff;
  width: 100%;
  .view-container {
    padding: 0 30px;
  }
  .container-header {
    justify-content: flex-start;
    flex-wrap: wrap;
    > div {
      &.select-item {
        margin-left: 30px;
        margin-bottom: 10px;
      }
      &.right {
        .login {
          margin-left: 15px;
        }
      }
    }
  }
  .pagination {
    margin-top: 35px;
    justify-content: flex-end;
  }
}
.pagination {
  justify-content: flex-end;
  width: 100%;
  height: 35px;
  margin-top: 35px;
  bottom: 10px;
  background: #fff;
}
</style>
<style lang="less">
.pipeline-configure {
  width: 100%;
  // display: flex;
  // justify-content: space-between;
  // align-items: center;
  min-height: 60px;
  // .el-form {
  //   justify-content: flex-end !important;
  // }
}
</style>
