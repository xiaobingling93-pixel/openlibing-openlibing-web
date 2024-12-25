<template>
  <div class="app-wrapper">
    <el-tabs
      v-model="activeName"
      class="systemModule"
      type="card"
      @tab-click="handleClick"
    >
<!--      <el-tab-pane label="社区空间" name="Community" />-->
      <el-tab-pane
        v-if="hasPermission('rbac_config')"
        label="权限管理"
        name="permissionConfig"
      />

<!--      <el-tab-pane label="屏蔽设置" name="Shield" />-->
<!--      <el-tab-pane-->
<!--        v-if="hasPermission('manage_cycle')"-->
<!--        label="周期管理"-->
<!--        name="Cycle"-->
<!--      />-->
      <el-tab-pane
        v-if="hasPermission('log_record')"
        label="日志记录"
        name="Record"
      />
      <!-- <el-tab-pane
        v-if="hasPermission('analysis_config')"
        label="自动分析配置"
        name="largeRepo"
      /> -->
    </el-tabs>
    <div v-if="activeName === 'permissionConfig'" class="permission-header">
      <div v-if="activeName === 'permissionConfig'" class="permission-tag">
        <div
          v-for="item in permissionTag"
          :key="item.vaRecordlue"
          v-permissionRemoved="item.auth"
          :class="[{ 'is-actived': childActiveName === item.value }]"
          @click="childhandleClick(item.value)"
        >
          <div class="dot" />
          {{ item.label }}
        </div>
      </div>
      <div v-if="tagName === 'role'">
        <el-button type="primary" @click="editRole('add')">创建角色</el-button>
      </div>
      <div v-if="tagName === 'menu'">
        <el-button type="primary" @click="editMenu('add')">新增</el-button>
      </div>
    </div>
    <!-- <el-row v-if="activeName === 'Record'" class="el-row">
      <el-col :span="24">
        <div v-loading="tableLoading" class="table-content">
          <recordList
            :table-show-datas="tableShowDatas"
            :total="total"
            :active-name="activeName"
          />
        </div>
      </el-col>
    </el-row> -->
    <!-- <el-row v-if="activeName === 'largeRepo'">
      <el-col :span="24">
        <div class="table-head">
          <template v-if="activeName === 'largeRepo'">
            <div class="table-title">
              <scaTitleIcon />
              <span>自动分析配置</span>
            </div>
            <div>
              <el-button
                type="primary"
                @click="
                  dialogVisible = true;
                  dialogTitle = '添加大仓';
                "
              >添加仓库</el-button>
              <el-button
                :disabled="chooseTableList.length === 0"
                type="success"
                @click="autoAnalyse"
              >自动分析</el-button>
            </div>
          </template>
        </div>
        <div v-loading="tableLoading" class="table-content">
          <tableList
            :key="tagName"
            :choose-datas="chooseDatas"
            :show-user-btn="showUserBtn"
            :child-choose-datas="childChooseDatas"
            :table-show-datas="tableShowDatas"
            :total="total"
            :active-name="activeName"
            @pageChange="pageChange"
            @handleSelectionChange="handleSelectionChangeFn"
          />
        </div>
      </el-col>
    </el-row> -->
    <div class="main-content">
      <div
        v-if="!['role', 'menu', 'Record'].includes(currentTag)"
        class="left-block"
      >
        <div class="title">
          <div class="icons">
            <span class="blue" />
            <span class="black" />
          </div>
          社区列表
        </div>
        <el-tree
          ref="tree"
          :data="
            activeName === 'Community'
              ? communityOptsParent
              : computedCommunityOpts
          "
          :props="defaultProps"
          node-key="id"
          accordion
          :highlight-current="true"
          @node-expand="changeCommunity"
        >
          <template v-slot="{ data }">
<div class="custom-tree-node">
            <span class="imgIcon" />
            <span
              v-if="data.repository"
              class="child-li"
              :class="[{ 'active-child': data.id === childChooseDatas.id }]"
              @click="changeChildCommunity(data)"
            >{{ data.repository }}</span>
            <span
              v-else
              class="child-li"
              :class="{
                'active-child': data.community === chooseDatas.community,
              }"
              @click="changeCommunity(data)"
            >{{ data.nameCommunity || '平台用户'}}</span>
            <i
              v-if="activeName === 'Community'"
              class="el-icon-delete"
              @click="handleSelectionChangeFn([data], '2')"
            />
          </div>
</template>
        </el-tree>
      </div>
      <div class="right-block">
        <template
          v-if="
            [
              'User',
              'Community',
              'sbomShield',
              'Cycle',
              'largeRepo',
              'permissionConfig',
              'Record',
            ].includes(activeName)
          "
        >
          <el-row>
            <el-col :span="24" class="table-head">
              <div>
                <el-autocomplete
                  v-if="activeName === 'sbomShield'"
                  v-model="searchCommunityKey"
                  class="inline"
                  placeholder="请输入社区名"
                  :trigger-on-focus="false"
                  :fetch-suggestions="querySearch"
                  @keyup.enter.native="searchKeywordFn"
                >
                  <template v-slot:suffix>
<i
                    
                    class="el-input__icon el-icon-search"
                    @click="searchKeywordFn"
                  />
</template>
                </el-autocomplete>
                <el-autocomplete
                  v-if="placeholderText"
                  v-model="searchKeyword"
                  :placeholder="placeholderText + '，Enter回车检索'"
                  :trigger-on-focus="false"
                  :fetch-suggestions="querySearch"
                  @keyup.enter.native="searchKeywordFn"
                >
                  <template v-slot:suffix>
<i
                    
                    class="el-input__icon el-icon-search"
                    @click="searchKeywordFn"
                  />
</template>
                </el-autocomplete>
              </div>
              <div v-if="tagName === 'user'">
                <template v-if="showUserBtn">
                  <el-button
                    type="primary"
                    :disabled="!chooseDatas.community"
                    @click="editUser('add')"
                  >添加成员</el-button>
                  <!-- <el-button
                    type="info"
                    :disabled="chooseTableList.length === 0"
                    @click="deleteList"
                    >删除成员</el-button
                  > -->
                </template>
                <el-button
                  v-else
                  type="primary"
                  class="hasImg"
                  @click="setContributors"
                >
                  <img src="@/sca/src/assets/system/synchronize.png">
                  同步码云
                </el-button>
              </div>
              <div v-else-if="activeName === 'Community'">
                <el-button
                  v-permissionRemoved="'repo_delete'"
                  type="info"
                  :disabled="
                    chooseTableList.length === 0 || deleteStatus !== '0'
                  "
                  @click="deleteList"
                >批量删除</el-button>
              </div>
              <div v-else-if="activeName === 'sbomShield'">
                <el-button
                  v-show="isChildChooseDatasEmpty"
                  type="primary"
                  @click="
                    dialogVisible = true;
                    dialogTitle = '添加规则';
                  "
                >添加规则</el-button>
                <el-button
                  type="info"
                  :disabled="
                    chooseTableList.length === 0 || deleteStatus !== '0'
                  "
                  @click="deleteList"
                >批量删除</el-button>
              </div>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="24">
              <div v-loading="tableLoading" class="table-content">
                <tableList
                  :key="tagName"
                  :choose-datas="chooseDatas"
                  :show-user-btn="showUserBtn"
                  :child-choose-datas="childChooseDatas"
                  :table-show-datas="tableShowDatas"
                  :total="total"
                  :active-name="activeName"
                  :child-active-name="childActiveName"
                  @pageChange="pageChange"
                  @handleSelectionChange="handleSelectionChangeFn"
                />
              </div>
            </el-col>
          </el-row>
        </template>
        <el-row v-else>
          <div class="tabBtns">
            <div
              class="tabBtn"
              :class="{ active: childActiveName === 'vendorType' }"
              @click="childhandleClick('vendorType')"
            >
              供应商
            </div>
            <div
              class="tabBtn"
              :class="{ active: childActiveName === 'codeSnippetsType' }"
              @click="childhandleClick('codeSnippetsType')"
            >
              代码片段
            </div>
          </div>
          <el-row v-show="childActiveName === 'vendorType'">
            <div class="descript-box">
              <div class="descript">
                <span class="dot" />
                如果你的项目属于自研项目，请屏蔽该项目自身的开源仓及其镜像仓。
              </div>
              <div class="descript">
                <span class="dot" />
                如果你的项目属于从上游项目分支出来继续演进的项目，如毕昇JDK是从openJDK分支而来，请屏蔽该项目的自身和上游项目及它们的镜像仓。
                <div class="warning-txt">
                  警示：一旦上游项目被屏蔽，将不会再显示来自该上游项目的片段引用风险，请确保当从该上游项目引入片段和源文件头时都不会修改原始源文件头部的License/Copyright信息。
                  如果上游项目的某些源文件头缺乏License/Copyright信息，引入时需按上游项目的信息进行补充。
                </div>
              </div>
            </div>
            <el-col :span="24" class="table-head">
              <el-autocomplete
                v-model="searchKeyword"
                class="inline-input"
                :placeholder="placeholderText"
                :trigger-on-focus="false"
                :fetch-suggestions="querySearch"
                @keyup.enter.native="searchKeywordFn"
              >
                <template v-slot:suffix>
<i
                  
                  class="el-input__icon el-icon-search"
                  @click="searchKeywordFn"
                />
</template>
              </el-autocomplete>
              <div>
                <el-button
                  v-if="childChooseDatas.id"
                  type="primary"
                  @click="dialogVisible = true"
                >添加规则</el-button>
                <el-button
                  v-if="childChooseDatas.id"
                  type="success"
                  @click="effective"
                >全部生效</el-button>
                <el-button
                  type="info"
                  :disabled="chooseTableList.length === 0"
                  @click="deleteList"
                >批量删除</el-button>
              </div>
            </el-col>
          </el-row>
          <el-row v-show="childActiveName === 'codeSnippetsType'">
            <el-col :span="24" class="table-head">
              <div style="width: 100%; text-align: right">
                <el-button
                  type="primary"
                  @click="
                    dialogVisible = true;
                    dialogTitle = '添加规则';
                  "
                >添加规则</el-button>
                <el-button
                  type="info"
                  :disabled="chooseTableList.length === 0"
                  @click="deleteList"
                >批量删除</el-button>
              </div>
            </el-col>
          </el-row>
          <div v-loading="tableLoading" class="table-content">
            <tableList
              :key="tagName"
              :choose-datas="chooseDatas"
              :show-user-btn="showUserBtn"
              :child-choose-datas="childChooseDatas"
              :table-show-datas="tableShowDatas"
              :total="total"
              :child-active-name="childActiveName"
              :active-name="activeName"
              @handleSelectionChange="handleSelectionChangeFn"
              @pageChange="pageChange"
            />
          </div>
        </el-row>
      </div>
    </div>

    <el-dialog
      v-if="dialogVisible"
      :title="dialogTitle"
      v-model:visible="dialogVisible"
      :close-on-click-modal="false"
      width="30%"
      custom-class="dialog-screen-content"
    >
      <addUser
        :community-opts="communityOpts"
        :title="dialogTitle"
        :type="dialogType"
        :choose-datas="chooseDatas"
        :child-choose-datas="childChooseDatas"
        :active-name="activeName"
        :child-active-name="childActiveName"
        :select-row-infor="(chooseTableList && chooseTableList[0]) || {}"
        :current-tag="currentTag"
        :auth-manage-data="authManageData"
        :role-list="roleList"
        @submitForm="submitForm"
      />
    </el-dialog>
    <DeleteMessage
      :dialog-visible="showDeleteDialog"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>

<script>
import { mapGetters } from 'pinia'
import systemConfiguration from '@/sca/src/api/systemConfiguration'
import softWareCompent from '@/sca/src/api/softWareCompent'
import util from '@/sca/src/utils/UtilCompent'
import mixinReqs from '@/sca/src/minixs/mixinReqs'
import tableList from './components/tableList'
import recordList from './components/recordList'
import addUser from './components/addUser'
import DeleteMessage from '@/sca/src/components/DeleteMessage.vue'

export default {
  name: 'SoftWareCompent',
  components: {
    tableList,
    recordList,
    addUser,
    DeleteMessage
  },
  mixins: [mixinReqs],
  data() {
    return {
      authManageData: [],
      permissionTag: [
        { label: '用户', value: 'user', auth: 'user' },
        { label: '角色', value: 'role', auth: 'role' },
        { label: '菜单', value: 'menu', auth: 'menu' }
      ],
      dialogTitle: '',
      dialogType: '',
      dialogVisible: false,
      activeName: 'permissionConfig', // 社区Community 用户User 屏蔽Shield
      childActiveName: 'user',
      communityOpts: [],
      communityOptsParent: [],
      chooseGitObject: {}, // 选择的代码仓的数据
      chooseGitUrlValue: '', // 选择代码仓值id
      tableDatas: [],
      tableShowDatas: [],
      total: 0,
      chooseDatas: {},
      childChooseDatas: {},
      searchKeyword: '',
      chooseTableList: [],
      showUserBtn: true,
      tableLoading: false,
      placeholderText: '请输入代码仓名称',
      defaultProps: {
        children: 'repositories',
        label: 'community'
      },
      searchCommunityKey: '',
      deleteStatus: '0', //  0批量删除   1表示右侧table中点击删除  2表示左侧tree点击删除
      showDeleteDialog: false,
      roleList: [],
      pageNum: 1,
      pageSize: 10
    }
  },
  computed: {

    computedCommunityOpts() {
      const communityList = [...this.communityOpts]
      if (this.childActiveName === 'user') {
        communityList.unshift({ community: '平台用户' })
      }
      return communityList
    },
    tagName() {
      return this.childActiveName || this.activeName
    },
    isChildChooseDatasEmpty() {
      return !util.isEmptyValue(this.childChooseDatas)
    },
    currentTag() {
      return this.childActiveName || this.activeName
    }
  },
  watch: {},
  async created() {
    await this.init()
    this.getUserList()
  },
  methods: {
    async init() {
      await this.queryPRCommitData()
    },
    async queryPRCommitData() {
      const params = { repositoryType: 'all' }
      this.tableLoading = true

      await softWareCompent.getCommunityTreeData(params).then((res) => {
        this.tableLoading = false
        const data = (res && res.data) || []

        const parentArr = data.map((item, index) => ({
          community: item.community,
          id: index
        }))

        data.forEach((item, index) => {
          item.id = index
        })

        this.communityOptsParent = parentArr
        this.communityOpts = data
        if (this.activeName === 'Community') {
          const result =
            this.chooseDatas &&
            this.communityOpts.find(
              (item) => item.community === this.chooseDatas.chooseCommitId
            )
          if (
            result &&
            this.deleteStatus !== '2' &&
            !util.isEmptyValue(this.chooseDatas) &&
            !util.isEmptyValue(result)
          ) {
            this.tableDatas = result.repositories
          } else {
            this.chooseDatas = this.communityOpts[0] || {}
            this.tableDatas = this.chooseDatas.repositories || []
          }
        } else {
          this.chooseDatas = this.communityOpts[0] || {}
          this.tableDatas = this.chooseDatas.repositories || []
        }
        this.pageChange()
      })
    },

    // // 设置全部展开和折叠。state参数为bool值
    setAllExpand(state) {
      this.$nextTick(() => {
        const nodes = Object.values(
          this.$refs.tree ? this.$refs.tree.store.nodesMap : {}
        )
        nodes.forEach((node) => {
          node.expanded = state
        })
      })
    },

    // 获取当前节点是否有字节点
    isHasChildren(node) {
      let status = false
      if (!util.isEmptyValue(node.repositories)) {
        status = true
      }
      return status
    },
    handleSwitchTab() {
      const executeFnMap = {
        permissionConfig: () => this.gerPermissionList(),
        Shield: () => this.getShieldList(),
        sbomShield: () => this.getBlomShieldList(),
        Cycle: () => this.getCycleList(),
        largeRepo: () => this.getlargeRepoList(),
        Record: () => this.getLogList()
      }
      executeFnMap[this.activeName]()
    },
    handleClick(tab) {
      this.activeName = tab.name
      this.searchKeyword = ''
      this.searchCommunityKey = ''
      this.deleteStatus = '0'
      this.childChooseDatas = {}
      this.setAllExpand(false)
      this.showUserBtn = true
      this.pageNum = 1
      this.pageSize = 10
      this.total = 0
      this.childActiveName = ''
      this.placeholderText = ''
      switch (this.activeName) {
        case 'Community':
          this.placeholderText = '请输入代码仓名称'
          break
        case 'permissionConfig':
          this.childActiveName = 'user'
          this.placeholderText = '请输入用户名'
          break
        case 'Shield':
          this.childActiveName = 'vendorType'
          this.placeholderText = '请输入供应商名称'
          break
        case 'sbomShield':
          this.placeholderText = '请输入代码仓名称'
          break
        case 'Cycle':
          break
      }
      this.tableDatas = []
      this.tableShowDatas = []
      this.chooseDatas = util.isEmptyValue(this.computedCommunityOpts)
        ? {}
        : this.computedCommunityOpts[0]
      if (this.activeName !== 'Community') {
        this.handleSwitchTab()
      } else {
        this.init()
      }
    },
    childhandleClick(value) {
      this.chooseTableList = []
      this.childActiveName = value
      this.placeholderText = ''
      switch (value) {
        case 'user':
          this.placeholderText = '请输入用户名'
          break
        case 'vendorType':
          this.placeholderText = '请输入供应商名称'
      }
      const executeFnMap = {
        vendorType: () => this.getShieldList(),
        codeSnippetsType: () => this.getSnippetList(),
        user: () => this.getUserList(),
        role: () => this.getRoleList(),
        menu: () => this.getMenuList()
      }
      executeFnMap[this.childActiveName]()
    },

    // 切换社区
    changeCommunity(val) {
      this.pageNum = 1
      this.pageSize = 10
      this.showUserBtn = true
      this.chooseDatas = val
      this.childChooseDatas = {}
      if (this.activeName === 'Community') {
        this.tableDatas = this.communityOpts[val.id].repositories
        this.pageChange()
      } else {
        this.handleSwitchTab()
      }
    },

    // 切换仓库
    changeChildCommunity(val) {
      this.pageNum = 1
      this.pageSize = 10
      this.showUserBtn = false
      this.tableDatas = []
      this.chooseDatas = {}
      this.childChooseDatas = val
      this.chooseDatas.community = val.community
      this.handleSwitchTab()
    },
    querySearch(queryString, cb) {
      cb([])
    },
    searchCommunity() {
      const params = {
        community: this.chooseDatas.community,
        repository: this.searchKeyword
      }
      this.tableLoading = true
      systemConfiguration.searchCommunity(params).then((res) => {
        this.tableLoading = false
        const data = res && res.data
        if (util.isEmptyValue(data)) {
          this.tableDatas = []
        } else {
          for (const item of data) {
            if (item.community === this.chooseDatas.community) {
              this.tableDatas = item.repositories
              this.pageChange()
            }
          }
        }
      })
    },
    gerPermissionList() {
      const executeFnMap = {
        user: () => this.getUserList(),
        role: () => this.getRoleList(),
        menu: () => this.getMenuList()
      }
      executeFnMap[this.childActiveName]()
    },
    getUserList() {
      if (this.chooseDatas.community === '平台用户') {
        this.tableShowDatas = []
        this.tableLoading = true
        systemConfiguration
          .getUsers({
            community: 'portal',
            repository: 'portal',
            pageSize: this.pageSize,
            pageNo: this.pageNum,
            userName: this.searchKeyword
          })
          .then((res) => {
            this.tableLoading = false
            const data = (res && res.data && res.data.list) || []
            this.total = (res && res.data && res.data.total) || 0
            this.tableShowDatas = data
          })
        this.getRoleData()
        return
      }
      const params = {
        community: this.chooseDatas.community,
        repository:
          (this.childChooseDatas && this.childChooseDatas.repository) || '',
        userName: this.searchKeyword
      }
      this.tableLoading = true
      systemConfiguration.findAdmin(params).then((res) => {
        this.tableLoading = false
        const data = (res && res.data) || []
        this.total = (res && res.total) || 0
        this.tableDatas = data
        this.pageChange()
      })
    },
    getRoleList() {
      this.tableLoading = true
      systemConfiguration
        .getRole({ pageNo: 1, pageSize: 50 })
        .then((res) => {
          this.tableLoading = false
          const data = (res && res.data && res.data.list) || []
          this.total = (res && res.total) || 0
          this.tableShowDatas = data
        })
      this.getAuthManageData()
    },
    getMenuList() {
      this.tableLoading = true
      systemConfiguration.getMenu({}).then((res) => {
        this.tableLoading = false
        const data = (res && res.data) || []
        this.total = 0
        this.tableShowDatas = this.sortMenu(data)
        this.authManageData = data
      })
    },
    sortMenu(data) {
      data.forEach((element) => {
        if (Array.isArray(element.children)) {
          this.sortMenu(element.children)
        }
      })
      return data.sort((pre, cur) => ~~pre.number - ~~cur.number)
    },
    editRole(type) {
      this.dialogVisible = true
      this.dialogTitle = '创建角色'
      this.dialogType = type
    },
    editMenu(type) {
      // await this.getAuthManageData()
      this.dialogVisible = true
      this.dialogTitle = type === 'add' ? '新增' : '删除'
      this.dialogType = type
    },
    editUser(type) {
      this.dialogVisible = true
      this.dialogTitle = '添加成员'
      this.dialogType = type
    },
    async getAuthManageData() {
      const { data } = await systemConfiguration.getMenu({})
      this.authManageData = this.sortMenu(data || [])
    },
    async getRoleData() {
      const res = await systemConfiguration.getRole({
        pageNo: 1,
        pageSize: 50,
        queryType:'committer'
      })
      this.roleList = ((res && res.data && res.data.list) || []).filter(
        (item) => item.type === 'portal'
      )
    },
    getSnippetList() {
      const params = {
        pageNo: this.pageNum,
        pageSize: this.pageSize,
        communityName: this.chooseDatas.community,
        repository:
          (this.childChooseDatas && this.childChooseDatas.repository) || ''
      }
      this.tableLoading = true
      this.tableDatas = []
      systemConfiguration.getsnippetsList(params).then((res) => {
        const data = (res && res.data && res.data.list) || []
        this.total = (res && res.total) || 0
        this.tableDatas = data
        this.tableLoading = false
        this.pageChange()
      })
    },
    getShieldList() {
      if (this.childActiveName !== 'vendorType') {
        this.getSnippetList()
        return
      }
      const params = {
        communityName: this.chooseDatas.community,
        repository:
          (this.childChooseDatas && this.childChooseDatas.repository) || '',
        vendor: this.searchKeyword,
        scanId: this.childChooseDatas.id
      }
      this.tableLoading = true
      systemConfiguration.shieldList(params).then((res) => {
        this.tableLoading = false
        const data = (res && res.data) || []
        this.total = (res && res.total) || 0
        this.tableDatas = data
        this.pageChange()
      })
    },
    getCycleList() {
      const params = {
        community: this.chooseDatas.community,
        repository: this.childChooseDatas.repository
      }
      this.tableLoading = true
      systemConfiguration.getCycleList(params).then((res) => {
        this.tableLoading = false
        const data = (res && res.data) || []
        this.total = (res && res.total) || 0
        this.tableDatas = data
        this.pageChange()
      })
    },
    getLogList() {
      const params = {
        pageNo: this.pageNum,
        pageSize: this.pageSize
      }
      this.tableLoading = true
      systemConfiguration.getLogList(params).then((res) => {
        this.tableLoading = false
        const data = (res && res.data && res.data.list) || []
        this.total = (res && res.data && res.data.total) || 0
        this.tableShowDatas = data
      })
    },
    getBlomShieldList() {
      const params = {
        communityName: this.chooseDatas.community,
        name: this.searchKeyword,
        publisher: this.searchCommunityKey,
        reposId: this.childChooseDatas.reposId
      }
      this.tableLoading = true
      systemConfiguration.sbomShieldList(params).then((res) => {
        this.tableLoading = false
        const data = (res && res.data) || []
        this.total = (res && res.total) || 0
        this.tableDatas = data
      })
    },
    getlargeRepoList() {
      const params = {
        pageNum: this.pageNum,
        pageSize: this.pageSize
      }
      systemConfiguration.getlargeRepoList(params).then((res) => {
        this.tableLoading = false
        const data = (res && res.data) || []
        this.total = (res && res.total) || 0
        this.tableShowDatas = data
      })
    },
    searchKeywordFn() {
      const key = this.currentTag
      switch (key) {
        case 'Community':
          this.searchCommunity()
          break
        case 'user':
          this.getUserList()
          break
        case 'vendorType':
          this.getShieldList()
          break
        case 'sbomShield':
          this.getBlomShieldList()
          break
        case 'Cycle':
          this.getCycleList()
          break
      }
    },
    handleSelectionChangeFn(val, status) {
      this.chooseTableList = val
      this.deleteStatus = status || '0'
      this.dialogType = status

      // 编辑状态 status edit
      if (status === 'add') {
        this.dialogTitle = '新增'
        this.dialogVisible = true
        return
      }
      if (status === 'edit') {
        this.dialogTitle = '编辑'
        this.dialogVisible = true
        return
      }
      if (status === 'editCycle') {
        this.dialogTitle = '编辑'
        this.dialogVisible = true
        return
      }
      if (status === '1' || status === '2') {
        if (status === '2') {
          this.changeCommunity(val[0])
        }
        this.deleteListFn()
      }
    },
    pageChange(pages) {
      this.pageNum = (pages && pages.page) || 1
      this.pageSize = (pages && pages.limit) || 10

      if (
        this.currentTag === 'Record' ||
        this.currentTag === 'largeRepo' ||
        this.currentTag === 'codeSnippetsType' ||
        (this.currentTag === 'user' && this.chooseDatas.community === '平台用户')
      ) {
        this.fetchBackData(pages)
      } else {
        this.total = (this.tableDatas || []).length
        this.fetchFrontData(pages)
      }
    },
    fetchFrontData(pages) {
      const pageNo = (pages && pages.page) || this.pageNum
      const pageSize = (pages && pages.limit) || this.pageSize
      const list = this.tableDatas.slice(
        (pageNo - 1) * pageSize,
        pageNo * pageSize
      )
      this.tableShowDatas = list
    },

    // 后台分页
    fetchBackData(pages) {
      const pageNo = (pages && pages.page) || this.pageNum
      const pageSize = (pages && pages.limit) || this.pageSize
      if (this.currentTag === 'largeRepo') {
        this.getLargeRepoList(pageNo, pageSize)
      }
      if (this.currentTag === 'codeSnippetsType') {
        this.getSnippetsList(pageNo, pageSize)
      }
      if (this.currentTag === 'user') {
        this.getUser(pageNo, pageSize)
      }
      if (this.currentTag === 'Record') {
        this.getLogList(pageNo, pageSize)
      }
    },
    getUser(pageNo, pageSize) {
      this.tableLoading = true
      systemConfiguration
        .getUsers({
          community: 'portal',
          repository: 'portal',
          pageSize,
          pageNo
        })
        .then((res) => {
          const data = (res && res.data && res.data.list) || []
          this.total = (res && res.data && res.data.total) || 0
          this.tableShowDatas = data
          this.tableLoading = false
        })
    },
    getSnippetsList(pageNo, pageSize) {
      const params = {
        communityName: this.chooseDatas.community,
        repository:
          (this.childChooseDatas && this.childChooseDatas.repository) || '',
        pageNo: pageNo,
        pageSize: pageSize
      }
      this.tableLoading = true
      this.tableShowDatas = []
      systemConfiguration.getsnippetsList(params).then((res) => {
        this.total = (res && res.data && res.data.total) || 0
        this.tableShowDatas = (res && res.data && res.data.list) || []
        this.tableLoading = false
      })
    },
    getLargeRepoList(pageNo, pageSize) {
      const params = {
        pageNum: pageNo,
        pageSize: pageSize
      }
      this.tableLoading = true
      systemConfiguration.getlargeRepoList(params).then(res => {
        this.tableLoading = false
        const data = (res && res.data) || []
        this.total = (res && res.total) || 0
        this.tableShowDatas = data
      })
    },
    deleteList() {
      this.deleteStatus = 0
      this.deleteListFn()
    },
    autoAnalyse() {
      this.$confirm('确定要自动分析吗', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        systemConfiguration.autoAnalyse(this.chooseTableList).then((res) => {
          if (res && res.code === 200) {
            this.chooseTableList = []
            this.$message({
              type: 'success',
              message: (res && res.message) || '自动分析成功'
            })
          } else {
            this.$message({
              type: 'error',
              message: (res && res.data) || '自动分析失败'
            })
          }
        })
      })
    },
    deleteListFn() {
      if (util.isEmptyValue(this.chooseTableList)) {
        return
      }
      this.showDeleteDialog = true
    },
    confirmDelete() {
      switch (this.currentTag) {
        case 'Community':
          this.handleCommunity()
          break
        case 'user':
          this.deleteUser()
          break
        case 'role':
          this.deleteRole()
          break
        case 'menu':
          this.deleteMenu()
          break
        case 'vendorType':case 'codeSnippetsType':
          this.handleShield()
          break
        case 'sbomShield':
          this.deletedSbomShieldRules()
          break
        case 'Cycle':
          this.handleCycle()
          break
        case 'largeRepo':
          this.handleLargeRepo()
          break
      }
      this.showDeleteDialog = false
    },
    cancelDelete() {
      if (this.deleteStatus !== '0') {
        this.deleteStatus = '0'
        this.chooseTableList = []
      }
      this.showDeleteDialog = false
    },
    deleteMenu() {
      const id = this.chooseTableList[0].id
      systemConfiguration.deleteMenu({ id }).then((res) => {
        if (res.code === 200) {
          this.$message({
            message: '删除成功',
            type: 'success'
          })
          this.getMenuList()
        }
      })
    },
    deleteRole() {
      const id = this.chooseTableList[0].id
      systemConfiguration.deleteRole({ id }).then((res) => {
        if (res.code === 200) {
          this.$message({
            message: '删除成功',
            type: 'success'
          })
          this.getRoleList()
        }
      })
    },
    deleteUser() {
      const id = this.chooseTableList[0].userId
      const roleId = this.chooseTableList[0].roleId
      systemConfiguration.deleteUser({ id, roleId }).then((res) => {
        if (res.code === 200) {
          this.$message({
            message: '删除成功',
            type: 'success'
          })
          this.getUserList()
        }
      })
    },
    handleCommunity() {
      const params = {
        community: this.chooseTableList[0].community,
        repository: []
      }
      const arr = []
      this.chooseTableList.forEach((item) => {
        if (item.repository) {
          arr.push(item.repository)
        }
      })
      params.repository = arr
      systemConfiguration
        .handleCommunity(params)
        .then((res) => {
          if (res && res.code === 200) {
            this.chooseTableList = []
            this.$message({
              type: 'success',
              message: (res && res.message) || '删除成功'
            })
            this.init()
          } else {
            this.$message({
              type: 'error',
              message: (res && res.message) || '删除失败'
            })
          }
        })
        .catch((e) => {
          this.$message({
            type: 'error',
            message: (e && e.message) || '删除失败'
          })
        })
    },
    handleAdmin() {
      const arr = []
      this.chooseTableList.forEach((item) => {
        arr.push(item.id)
      })
      const params = {
        community: this.chooseDatas.community,
        repository: '',
        userName: '',
        email: '',
        identifier: '',
        id: arr,
        type: 'delete'
      }
      systemConfiguration
        .handleAdmin(params)
        .then((res) => {
          if (res && res.code === 200) {
            this.chooseTableList = []
            this.$message({
              type: 'success',
              message: res && res.message
            })
            this.getUserList()
          } else {
            this.$message({
              type: 'error',
              message: res && res.message
            })
          }
        })
        .catch((e) => {
          this.$message({
            type: 'error',
            message: (e && e.message) || '删除失败'
          })
        })
    },
    deletedSbomShieldRules() {
      const ids = this.chooseTableList.map((item) => item.id)
      systemConfiguration
        .deletedSbomShield({ ids })
        .then((res) => {
          if (res && res.code === 200) {
            this.chooseTableList = []
            this.$message({
              type: 'success',
              message: res && res.message
            })
            this.getBlomShieldList()
          } else {
            this.$message({
              type: 'error',
              message: res && res.message
            })
          }
        })
        .catch((e) => {
          this.$message({
            type: 'error',
            message: (e && e.message) || '删除失败'
          })
        })
    },

    handleShield() {
      const arr = []
      this.chooseTableList.forEach((item) => {
        arr.push(item.id)
      })
      const params = {
        communityName: this.chooseDatas.community,
        repository:
          (this.childChooseDatas && this.childChooseDatas.repository) || '',
        ids: arr
      }
      if (this.childActiveName === 'vendorType') {
        systemConfiguration
          .shieldDelete(params)
          .then((res) => {
            if (res && res.code === 200) {
              this.chooseTableList = []
              this.$message({
                type: 'success',
                message: res && res.message
              })
              this.getShieldList()
            } else {
              this.$message({
                type: 'error',
                message: res && res.message
              })
            }
          })
          .catch((e) => {
            this.$message({
              type: 'error',
              message: (e && e.message) || '删除失败'
            })
          })
      } else {
        // 删除代码片段的禁用操作
        this.deleteSnippetsList(params)
      }
    },
    handleCycle() {
      const arr = []
      this.chooseTableList.forEach((item) => {
        arr.push(item.id)
      })
      const params = {
        communityName: this.chooseDatas.community,
        repository:
          (this.childChooseDatas && this.childChooseDatas.repository) || '',
        ids: arr
      }
      if (this.childActiveName === 'vendorType') {
        systemConfiguration
          .shieldDelete(params)
          .then((res) => {
            if (res && res.code === 200) {
              this.chooseTableList = []
              this.$message({
                type: 'success',
                message: res && res.message
              })
              this.getShieldList()
            } else {
              this.$message({
                type: 'error',
                message: res && res.message
              })
            }
          })
          .catch((e) => {
            this.$message({
              type: 'error',
              message: (e && e.message) || '删除失败'
            })
          })
      } else {
        // 删除代码片段的禁用操作
        this.deleteSnippetsList(params)
      }
    },
    handleLargeRepo() {
      systemConfiguration
        .editLargeRepo({
          ...this.chooseTableList[0],
          superRepo: false
        })
        .then((res) => {
          if (res && res.code === 200) {
            this.chooseTableList = []
            this.$message({
              type: 'success',
              message: res && res.message
            })
            this.getlargeRepoList()
          } else {
            this.$message({
              type: 'error',
              message: res && res.message
            })
          }
        })
    },

    // 删除
    deleteSnippetsList(params) {
      params.status = '1'
      params.type = 'delete'
      systemConfiguration
        .addSnippetsRoles(params)
        .then((res) => {
          if (res && res.code === 200) {
            this.chooseTableList = []
            this.$message({
              type: 'success',
              message: res && res.message
            })
            this.getSnippetList()
          } else {
            this.$message({
              type: 'error',
              message: res && res.message
            })
          }
        })
        .catch((e) => {
          this.$message({
            type: 'error',
            message: (e && e.message) || '删除失败'
          })
        })
    },
    setContributors() {
      const params = {
        community: this.chooseDatas.community,
        repository: this.childChooseDatas.repository
      }
      systemConfiguration
        .setContributors(params)
        .then((res) => {
          if (res && [200, 500514].includes(res.code)) {
            this.$message({
              type: 'success',
              message: (res && res.message) || '同步成功'
            })
            this.getUserList()
          } else {
            this.$message({
              type: 'error',
              message: (res && res.message) || '同步失败'
            })
          }
        })
        .catch((e) => {
          this.$message({
            type: 'error',
            message: (e && e.message) || '同步失败'
          })
        })
    },
    submitForm() {
      this.dialogVisible = false
      this.handleSwitchTab()
    },
    effective() {
      const params = {
        communityName: this.chooseDatas.community,
        repository:
          (this.childChooseDatas && this.childChooseDatas.repository) || '',
        vendor: '',
        shieldRole: ''
      }
      systemConfiguration
        .effective(params)
        .then((res) => {
          this.$message({
            type: 'success',
            message: res.message || '已生效'
          })
        })
        .catch((e) => {
          this.$message({
            type: 'error',
            message: e.message || '未生效'
          })
        })
    }
  }
}
</script>

<style lang="scss" scoped>
@import '@/sca/src/styles/mixin.scss';
@import '@/sca/src/styles/variables.scss';
@import './common.scss';

.app-wrapper {
  padding: 15px 20px;
  // margin-top: 15px;
  width: 100%;
  height: calc(100% - 6px);
  background-color: white;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  .permission-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    .permission-tag {
      display: flex;
      font-size: 14px;
      margin-bottom: 15px;
      > div {
        width: 112px;
        line-height: 33px;
        background: #f3f5fa;
        margin-right: 10px;
        color: #7c7c7c;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        .dot {
          width: 4px;
          height: 4px;
          background: #7c7c7c;
          margin-right: 5px;
          border-radius: 50%;
        }
        &.is-actived {
          background: #4971ff;
          color: #ffffff;
          .dot {
            background: #ffffff;
          }
        }
      }
    }
  }
  .el-row {
    flex: 1;
    // overflow: auto;
    padding-right: 10px;
  }
  .main-content {
    // height: calc(100% - 54px);
    height: 100%;
    flex: 1;
    overflow: hidden;
    display: flex;
    .left-block {
      width: 300px;
      height: 100%;
      padding: 10px;
      margin-right: 20px;
      border-right: 2px solid #eef0f1;
      // float: left;
      overflow-y: auto;
      .title {
        margin-bottom: 25px;
        font-size: 16px;
        font-weight: bold;
        color: #191a35;
        .icons {
          display: inline-block;
          span {
            display: inline-block;
            height: 14px;
            width: 14px;
            border-radius: 50%;
            &.blue {
              background-color: #4971ff;
            }
            &.black {
              background-color: #021457;
              margin-left: -10px;
            }
          }
        }
      }
    }
    .right-block {
      display: inline-block;
      // padding: 0 20px 20px 20px;
      flex: 1;
      // width: calc(100% - 305px);
      height: 100%;
      overflow: auto;
      .el-icon-search {
        cursor: pointer;
      }
    }
    .custom-tree-node {
      .imgIcon {
        display: inline-block;
        height: 16px;
        width: 16px;
        background: url('../../assets/orgNode.png') no-repeat;
        flex-shrink: 0;
      }
    }
    .el-tree-node__children .el-tree-node {
      height: 40px;
      .custom-tree-node {
        .imgIcon {
          background: url('../../assets/codeNode.png') no-repeat;
        }
      }
    }
  }
  .table-title {
    display: flex;
    align-items: center;
    font-size: 16px;
    font-weight: 700;
    color: #191a35;
  }
}
</style>
<style lang="scss">
@import './common.scss';
.el-tabs.systemModule {
  .el-tabs__header {
    margin-bottom: 20px;
  }
  .el-tabs__item {
    height: 50px;
    line-height: 48px;
    padding: 0 25px;
    font-size: 14px;
    font-weight: bold;
    color: #000000;
    border-color: #eef0f1;
    border-top: 3px solid #fff;
    &.is-active {
      border-top: 3px solid #4971ff;
      color: #4971ff;
    }
  }
}
</style>
