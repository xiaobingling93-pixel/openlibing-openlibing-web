<template>
  <div class="table-list">
    <div class="sca-table">
      <el-table
        :header-cell-style="{
          height: '48px',
        }"
        :row-style="{
          height: '48px',
        }"
        :data="tableShowDatas"
        style="width: 100%"
        row-key="id"
        :tree-props="{ children: 'children' }"
        @selection-change="handleSelectionChange"
      >
        <template v-slot:empty>
          <Empty />
        </template>
        <el-table-column
          v-if="
            !(
              (tableName === 'user' && !showUserBtn) ||
              activeName === 'Cycle' ||
              activeName === 'permissionConfig'
            )
          "
          type="selection"
          width="55"
        />
        <el-table-column
          v-for="column in tableHeader"
          :key="column.id"
          :label="column.label"
          :column-key="column.id"
          :width="column.width"
          show-overflow-tooltip
        >
          <template v-slot="scope">
            <!--文件名-->
            <span v-if="column.id === 'operate'" class="link">
              <template v-if="activeName === 'Cycle'">
                <i
                  v-if="activeName === 'Cycle'"
                  v-permissionRemoved="'manage_edit'"
                  class="el-icon-edit"
                  @click="handleSelectionChange([scope.row], 'editCycle')"
                />
              </template>
              <template v-else-if="activeName === 'largeRepo'">
                <span
                  class="linkTxt"
                  @click="handleSelectionChange([scope.row], '1')"
                >
                  <i class="el-icon-delete" />删除
                </span>
              </template>
              <template v-else-if="activeName === 'permissionConfig'">
                <template v-if="childActiveName === 'user'">
                  <i
                    v-permissionRemoved="'user_edit'"
                    class="el-icon-edit"
                    @click="handleSelectionChange([scope.row], 'edit')"
                  />
                  <span
                    v-permissionRemoved="'user_delete'"
                    class="linkTxt"
                    @click="handleSelectionChange([scope.row], '1')"
                  >
                    <i class="el-icon-delete" />
                  </span>
                </template>
                <template v-if="childActiveName === 'role'">
                  <i
                    v-permissionRemoved="'role_edit'"
                    class="el-icon-edit"
                    @click="handleSelectionChange([scope.row], 'edit')"
                  />
                  <span
                    v-permissionRemoved="'role_delete'"
                    class="linkTxt"
                    @click="handleSelectionChange([scope.row], '1')"
                  >
                    <i class="el-icon-delete" />
                  </span>
                </template>
                <template v-if="childActiveName === 'menu'">
                  <span
                    v-permissionRemoved="'menu_add'"
                    class="linkTxt"
                    @click="handleSelectionChange([scope.row], 'add')"
                  >
                    <i class="el-icon-circle-plus" />
                  </span>
                  <span
                    v-permissionRemoved="'menu_edit'"
                    class="linkTxt"
                    @click="handleSelectionChange([scope.row], 'edit')"
                  >
                    <i class="el-icon-edit" />
                  </span>
                  <span
                    v-permissionRemoved="'menu_delete'"
                    class="linkTxt"
                    @click="handleSelectionChange([scope.row], '1')"
                  >
                    <i class="el-icon-delete" />
                  </span>
                </template>
              </template>
              <template v-else>
                <span
                  class="linkTxt"
                  @click="handleSelectionChange([scope.row], '1')"
                >
                  <i class="el-icon-delete" />删除
                </span>
                <span
                  v-if="activeName === 'Shield'"
                  :class="{ link: childActiveName !== 'vendorType' }"
                  class="linkTxt"
                >
                  <span
                    v-if="childActiveName === 'vendorType'"
                    type="primary"
                    @click="effective(scope.row)"
                  >立即生效</span>
                  <i
                    v-else
                    class="el-icon-edit"
                    @click="handleSelectionChange([scope.row], 'edit')"
                  />
                </span>
              </template>
            </span>
            <span v-else-if="column.hasImg" class="hasImg">
              <img :src="getImgSrc(scope.row[column.id])" alt>
              {{
                scope.row[column.id] || scope.row[column.id] === 0
                  ? scope.row[column.id]
                  : "--"
              }}
            </span>
            <div v-else-if="column.id === 'urlList'" class="url-list">
              <p
                v-for="item in scope.row[column.id]"
                :key="item"
                class="ellipsis"
              >
                {{ item }}
              </p>
            </div>
            <span v-else>{{
              scope.row[column.id] || scope.row[column.id] === 0
                ? scope.row[column.id]
                : "--"
            }}</span>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <sca-pagination
      :hidden="total < 10"
      v-model:page="pagesConfig.pageNo"
      v-model:limit="pagesConfig.pageSize"
      :total="total"
      @pagination="fetchData($event)"
    />
  </div>
</template>
<script>
import { mapGetters } from 'pinia'
import mixinReqs from '@/sca/src/minixs/mixinReqs'
import systemConfiguration from '@/sca/src/api/systemConfiguration'
import Empty from '@/sca/src/components/Empty.vue'
const tableList = {
  Community: [
    { label: '代码仓名称', id: 'repository' },
    { label: '代码仓路径', id: 'reposURL' },
    { label: '创建时间', id: 'modified' },
    { label: '操作', id: 'operate', width: '120px' }
  ],
  Cycle: [
    { label: '代码仓名称', id: 'repository' },
    { label: '代码仓路径', id: 'reposURL' },
    { label: '扫描周期(天)', id: 'scanCycle' },
    { label: '周期说明', id: 'cycleExplain' },
    { label: '操作', id: 'operate', width: '120px' }
  ],
  largeRepo: [
    { label: '社区名称', id: 'community', width: '200px' },
    { label: '代码仓名称', id: 'repository', width: '200px' },
    { label: 'License名称', id: 'license' },
    { label: '操作', id: 'operate', width: '120px' }
  ],
  vendorType: [
    { label: '代码仓名称', id: 'repository' },
    { label: '供应商', id: 'vendor' },
    { label: '组件名称', id: 'shieldRole' },
    { label: '屏蔽问题个数', id: 'hitsNumber' },
    { label: '创建者', id: 'creator' },
    { label: '创建时间', id: 'created' },
    { label: '操作', id: 'operate' }
  ],
  codeSnippetsType: [
    { label: '社区', id: 'communityName' },
    { label: '代码仓名称', id: 'repository' },
    { label: '屏蔽代码片段', id: 'codeSnippets', width: '320px' },
    { label: '创建者', id: 'creator' },
    { label: '创建时间', id: 'created' },
    { label: '操作', id: 'operate', width: '120px' }
  ],

  user: [
    { label: '用户', id: 'userName' },
    { label: '角色', id: 'roleName', hasImg: true },
    { label: '码云唯一标识', id: 'login' },
    { label: '更新时间', id: 'updateTime' },
    { label: '操作', id: 'operate', width: '120px' }
  ],
  role: [
    { label: '角色', id: 'roleName' },
    { label: '角色描述', id: 'identifier' },

    // { label: '码云角色', id: 'type' },
    { label: '创建时间', id: 'updateTime' },
    { label: '操作', id: 'operate', width: '120px' }
  ],
  menu: [
    { label: '名称', id: 'menuName' },
    { label: '排序', id: 'number' },
    { label: '标识', id: 'identification' },
    { label: '关联Url', id: 'urlList', width: '480px' },
    { label: '操作', id: 'operate', width: '160px' }
  ],
  Record: [
    { label: '社区名称', id: 'community' },
    { label: '代码仓名称', id: 'repository' },
    { label: 'Module', id: 'module' },
    { label: '类别', id: 'type' },
    { label: '备注', id: 'remark' },
    { label: '创建者', id: 'creator' },
    { label: '更新时间', id: 'updateTime' }
  ],
  Shield: [],
  sbomShield: []
}
export default {
  name: 'TableList',
  components: { Empty },
  mixins: [mixinReqs],
  props: {
    tableShowDatas: {
      type: Array,
      default: () => {
        return []
      },
      require: true
    },
    showUserBtn: {
      type: Boolean,
      default: true
    },
    total: {
      type: Number,
      default: 0
    },
    chooseDatas: {
      type: Object,
      default: () => {
        return {}
      },
      require: true
    },
    childChooseDatas: {
      type: Object,
      default: () => {
        return {}
      },
      require: true
    },
    activeName: {
      type: String,
      default: 'Community' // 社区Community 用户User 屏蔽Shield
    },
    childActiveName: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      tableList,
      defaultShield: [],
      defaultSnippets: [],
      defaultSbomShield: [
        { label: '源代码仓', id: 'repository' },
        { label: '社区', id: 'publisher' },
        { label: '代码仓名称', id: 'name' },
        { label: '操作', id: 'operate' }
      ],
      lists: [],
      pagesConfig: {
        pageNo: 1,
        pageSize: 10,
        total: 0
      }
    }
  },
  computed: {

    tableHeader() {
      return this.childActiveName
        ? this.tableList[this.childActiveName]
        : this.tableList[this.activeName]
    },
    tableName() {
      return this.childActiveName || this.activeName
    }
  },
  watch: {
    'chooseDatas.community': {
      handler(val) {
        if (val === '平台用户') {
          this.tableList.user.some((item) => item.id === 'operate') ||
            this.tableList.user.push({
              label: '操作',
              id: 'operate',
              width: '120px'
            })
        } else {
          this.tableList.user = this.tableList.user.filter(
            (item) => item.id !== 'operate'
          )
        }
      },
      deep: true,
      immediate: true
    }
  },
  mounted() {
    this.init()
  },
  methods: {
    init() {
      if (
        this.tableName === 'largeRepo' ||
        this.tableName === 'codeSnippetsType' ||
        (this.tableName === 'user' && this.chooseDatas.community === '平台用户')
      ) {
        Object.assign(this.pagesConfig, {
          total: this.total,
          pageNo: 1,
          pageSize: 10
        })
      } else {
        Object.assign(this.pagesConfig, {
          total: (this.tableDatas || []).length,
          pageNo: 1,
          pageSize: 10
        })
      }
    },
    fetchData(pages) {
      this.$emit('pageChange', pages)
      return
      if (
        this.tableName === 'largeRepo' ||
        this.tableName === 'codeSnippetsType' ||
        (this.tableName === 'user' && this.chooseDatas.community === '平台用户')
      ) {
        this.fetchBackData(pages)
      } else {
        this.pagesConfig.total = (this.tableDatas || []).length
        this.fetchFrontData(pages)
      }
    },

    // 前台分页
    fetchFrontData(pages) {
      const pageNo = (pages && pages.page) || this.pagesConfig.pageNo
      const pageSize = (pages && pages.limit) || this.pagesConfig.pageSize
      const list = this.tableDatas.slice(
        (pageNo - 1) * pageSize,
        pageNo * pageSize
      )
      this.lists = list
    },

    // 后台分页
    fetchBackData(pages) {
      const pageNo = (pages && pages.page) || this.pagesConfig.pageNo
      const pageSize = (pages && pages.limit) || this.pagesConfig.pageSize
      if (this.tableName === 'largeRepo') {
        this.getLargeRepoList(pageNo, pageSize)
      }
      if (this.tableName === 'codeSnippetsType') {
        this.getSnippetsList(pageNo, pageSize)
      }
      if (this.tableName === 'user') {
        this.getUser(pageNo, pageSize)
      }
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
        this.pagesConfig.total = (res && res.total) || 0
        this.lists = data
      })
    },

    // 获取代码片段的列表信息
    getSnippetsList(pageNo, pageSize) {
      const params = {
        communityName: this.chooseDatas.community,
        repository:
          (this.childChooseDatas && this.childChooseDatas.repository) || '',
        pageNo: pageNo,
        pageSize: pageSize
      }
      this.tableLoading = true
      this.lists = []
      systemConfiguration.getsnippetsList(params).then((res) => {
        this.pagesConfig.total = (res && res.data && res.data.total) || 0
        this.lists = (res && res.data && res.data.list) || []
        this.tableLoading = false
      })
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
          this.pagesConfig.total = (res && res.data && res.data.total) || 0
          this.lists = data
          this.tableLoading = false
        })
    },
    getShieldList(pageNo, pageSize) {
      const params = {
        communityName: this.chooseDatas.community,
        repository:
          (this.childChooseDatas && this.childChooseDatas.repository) || '',
        vendor: '',
        pageNo: pageNo,
        pageSize: pageSize,
        scanId: this.childChooseDatas.id
      }
      this.tableLoading = true
      systemConfiguration.shieldList(params).then((res) => {
        this.tableLoading = false
        const data = (res && res.data && res.data.list) || []
        this.pagesConfig.total = (res && res.data && res.data.total) || 0
        this.lists = data
      })
    },
    handleSelectionChange(val, status) {
      this.multipleSelection = val
      this.$emit('handleSelectionChange', val, status)
    },
    effective(row) {
      const params = {
        communityName: row.communityName,
        repository: row.repository,
        vendor: row.vendor,
        shieldRole: row.shieldRole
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
    },
    getImgSrc(val) {
      switch (val) {
        case '代码仓管理员':
          return require('@/sca/src/assets/system/admin.png')
        case '代码仓开发者':
          return require('@/sca/src/assets/system/code.png')
        case '审核人':
          return require('@/sca/src/assets/system/reviewer.png')
        case '观察者':
          return require('@/sca/src/assets/system/watcher.png')
        default:
          return require('@/sca/src/assets/system/reviewer.png')
      }
    }
  }
}
</script>

<style lang="scss" scoped>
@import "@/sca/src/styles/mixin.scss";
@import "@/sca/src/styles/variables.scss";
.link {
  .linkTxt {
    color: #4971ff;
    cursor: pointer;
    margin-right: 15px;
    i {
      color: #000000;
    }
  }
  .el-icon-delete,
  .el-icon-edit {
    cursor: pointer;
    margin-right: 10px;
  }
}
.url-list {
  width: 430px;
  overflow: hidden;
  margin: 0;
  > p {
    margin: 0;
  }
}
</style>
<style lang="scss">
.table-list {
  .el-table:before {
    background-color: #ebeef5;
    display: none;
  }
}
</style>
