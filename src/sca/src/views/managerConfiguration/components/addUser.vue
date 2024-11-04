<template>
  <div class="table-list">
    <el-form
      ref="ruleForm"
      :model="ruleForm"
      :rules="rules"
      label-width="auto"
      class="demo-ruleForm"
      label-position="left"
    >
      <template v-if="childActiveName === 'user'">
        <el-form-item label="用户名" prop="name">
          <el-input
            v-model="ruleForm.name"
            placeholder="请输入用户名"
            :disabled="type === 'edit'"
          />
        </el-form-item>
        <el-form-item label="用户角色" prop="role">
          <el-select
            v-if="chooseDatas.community === '平台用户'"
            v-model="ruleForm.role"
          >
            <el-option
              v-for="item in roleList"
              :key="item.roleName"
              :label="item.roleName"
              :value="item.id"
            />
          </el-select>
          <el-input v-else v-model="ruleForm.role" :disabled="true" />
        </el-form-item>
      </template>
      <template v-else-if="childActiveName === 'role'">
        <el-form-item label="角色名称" prop="roleName">
          <el-input
            v-model="ruleForm.roleName"
            size="small"
            placeholder="请输入角色名称"
          />
        </el-form-item>
        <el-form-item label="角色描述" prop="roleDescribe">
          <el-input
            v-model="ruleForm.roleDescribe"
            size="small"
            type="textarea"
            placeholder="请输入角色描述"
          />
        </el-form-item>
        <!-- <div class="subTitle line">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span> </div
          >角色权限
        </div> -->
        <el-form-item label="权限设置">
          <div
            style="
              height: 350px;
              border: 1px solid #cfd5e3;
              border-radius: 4px;
              overflow: auto;
              padding: 20px 15px;
            "
          >
            <el-tree
              ref="roleTree"
              :data="menuTreeData"
              show-checkbox
              node-key="id"
              :default-expand-all="true"
              :default-checked-keys="ruleForm.permissionIds"
              :check-strictly="true"
            />
          </div>
        </el-form-item>
        <!-- <el-form-item label="码云角色" prop="radio">
          <template>
            <el-radio v-model="ruleForm.radio" label="repo">是</el-radio>
            <el-radio v-model="ruleForm.radio" label="portal">否</el-radio>
          </template>
        </el-form-item> -->
      </template>
      <template v-else-if="childActiveName === 'menu'">
        <el-form-item label="上级菜单">
          <treeselect
            v-model="ruleForm.pId"
            :options="menuOptions()"
            placeholder="选择上级菜单"
            :normalizer="normalizer"
            :show-count="true"
            class="treeselect-main"
          />
        </el-form-item>
        <el-form-item label="名称" prop="name">
          <el-input v-model="ruleForm.name" placeholder="请输入名称" />
        </el-form-item>
        <el-form-item label="标识" prop="describe">
          <el-input
            v-model="ruleForm.describe"
            placeholder="请输入权限唯一标识"
          />
        </el-form-item>
        <el-form-item label="关联Url" prop="url">
          <el-input
            v-model="ruleForm.url"
            type="textarea"
            :rows="2"
            placeholder="请输入关联地址Url,多个地址用,(英文)隔开"
          />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-radio
            v-for="item in ruleForm.typeList"
            :key="item.value"
            v-model="ruleForm.type"
            :label="item.value"
          >{{ item.label }}</el-radio>
        </el-form-item>
        <el-form-item label="序号" prop="num">
          <el-input-number
            v-model="ruleForm.num"
            :min="0"
            controls-position="right"
            placeholder="请输入序号"
          />
        </el-form-item>
      </template>
      <template v-else-if="activeName === 'Shield'">
        <div v-if="childActiveName === 'vendorType'">
          <el-form-item prop="vendor">
            <template v-slot:label>
<span >
              供应商
              <el-tooltip placement="top">
                <template v-slot:content>
<div >完全匹配</div>
</template>
                <i class="el-icon-question" />
              </el-tooltip>
            </span>
</template>
            <el-select
              v-model="ruleForm.vendor"
              filterable
              allow-create
              default-first-option
              placeholder="请选择"
            >
              <el-option
                v-for="(item, index) in vendorList"
                :key="index"
                :label="item"
                :value="item"
              />
            </el-select>
          </el-form-item>
          <el-form-item prop="shieldRole">
            <template v-slot:label>
<span >
              组件名称
              <el-tooltip placement="top">
                <template v-slot:content>
<div >
                  模糊匹配，*全部屏蔽，例如open，匹配规则可设置为o*、*p*、*n
                </div>
</template>
                <i class="el-icon-question" />
              </el-tooltip>
            </span>
</template>
            <el-input v-model="ruleForm.shieldRole" @blur="getHitNumber" />
          </el-form-item>
        </div>
        <div v-else>
          <el-form-item prop="codeSnippets">
            <template v-slot:label>
<span >屏蔽代码片段</span>
</template>
            <el-input
              v-model="ruleForm.codeSnippets"
              placeholder="请输入代码片段"
              type="textarea"
              :rows="10"
            />
          </el-form-item>
        </div>
      </template>
      <template v-else-if="activeName === 'Cycle'">
        <el-form-item prop="cycle" label="扫描周期">
          <el-input v-model="ruleForm.cycle" placeholder="请输入扫描周期" />
        </el-form-item>
        <el-form-item prop="cycleExplain" label="周期说明">
          <el-input
            v-model="ruleForm.cycleExplain"
            placeholder="请输入周期说明"
          />
        </el-form-item>
      </template>
      <template v-else-if="activeName === 'largeRepo'">
        <el-form-item label="社区名称" prop="community">
          <!-- <el-input v-model="ruleForm.community" /> -->
          <el-select
            v-model="ruleForm.community"
            :disabled="title === '编辑'"
            filterable
            clearable
            @change="communityChange"
          >
            <el-option
              v-for="item in communityOpts"
              :key="item.community"
              :label="item.community"
              :value="item.community"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="代码仓名称" prop="repository">
          <el-select
            v-model="ruleForm.repository"
            :disabled="title === '编辑'"
            filterable
            clearable
          >
            <el-option
              v-for="item in repoList"
              :key="item.repository"
              :label="item.repository"
              :value="item.repository"
            />
          </el-select>
        </el-form-item>
      </template>
      <template v-else>
        <el-form-item label="社区" prop="communityName">
          <el-input v-model="ruleForm.communityName" />
        </el-form-item>
        <el-form-item label="代码仓" prop="repoName">
          <el-input v-model="ruleForm.repoName" />
        </el-form-item>
      </template>
      <el-form-item v-if="hitNumber || hitNumber === 0">
        <el-tag type="warning">此规则能屏蔽问题个数：{{ hitNumber }}</el-tag>
      </el-form-item>
    </el-form>
    <div class="dialogBtns">
      <el-button type="primary" @click="submitForm('ruleForm')">确定</el-button>
      <el-button @click="resetForm('ruleForm')">重置</el-button>
    </div>
  </div>
</template>
<script>
import { mapGetters } from 'pinia'
import util from '@/sca/src/utils/UtilCompent'
import systemConfiguration from '@/sca/src/api/systemConfiguration'

// import the component
import Treeselect from '@riophae/vue-treeselect'

// import the styles
import '@riophae/vue-treeselect/dist/vue-treeselect.css'

const userRules = {
  name: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }]
}
const roleRules = {
  roleName: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  roleDescribe: [
    { required: true, message: '请输入角色描述', trigger: 'blur' }
  ],
  radio: [
    { required: true, message: '请选择角色类型', trigger: 'change' }
  ]
}
const menuRules = {
  name: [{ required: true, message: '请输入权限名称', trigger: 'blur' }],
  describe: [
    { required: true, message: '请输入权限唯一标识', trigger: 'blur' }
  ],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  num: [{ required: true, message: '请输入序号', trigger: 'blur' }]
}
const shieldRules = {
  vendor: [
    { required: true, message: '请选择供应商', trigger: 'change' }
  ],
  shieldRole: [
    { required: true, message: '请输入屏蔽规则', trigger: 'blur' }
  ],
  codeSnippets: [
    { required: true, message: '请输入代码片段', trigger: 'blur' }
  ]
}
const cycleRules = {
  cycle: [{ required: true, message: '请输入扫描周期', trigger: 'blur' }]
}
const largeRepoRules = {
  community: [
    { required: true, message: '请选择社区', trigger: 'change' }
  ],
  repository: [
    { required: true, message: '请选择代码仓', trigger: 'change' }
  ],
  license: [
    { required: true, message: '请输入license名称', trigger: 'blur' }
  ]
}
const blomShieldRules = {
  repoName: [
    { required: true, message: '请输入代码仓', trigger: 'blur' }
  ]
}
export default {
  name: 'AddUser',
  components: {
    Treeselect
  },
  props: {
    activeName: {
      type: String,
      default: ''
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
    childActiveName: {
      type: String,
      default: 'vendorType'
    },
    selectRowInfor: {
      type: Object,
      default: () => {
        return {}
      }
    },
    title: {
      type: String,
      default: ''
    },
    type: {
      type: String,
      default: ''
    },
    communityOpts: {
      type: Array,
      default: () => []
    },
    currentTag: {
      type: String,
      default: ''
    },

    authManageData: {
      type: Array,
      default: () => []
    },
    roleList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      labelPosition: 'right',
      ruleForm: {
        name: '',
        role: '社区管理员',
        vendor: '',
        shieldRole: '',
        codeSnippets: '',
        communityName: '',
        repoName: '',
        cycle: '',
        cycleExplain: '',
        community: '',
        repository: '',
        license: '',
        operationType: 'add',
        pName: '',
        pId: '0',
        type: '',
        id: '',
        roleName: '',
        roleDescribe: '',
        permissionIds: [],
        radio: 'repo',
        typeList: [
          {
            label: '菜单',
            value: 0
          },
          {
            label: '按钮',
            value: 1
          }
        ],
        describe: '',
        url: '',
        userRules,
        roleRules,
        menuRules,
        shieldRules,
        cycleRules,
        largeRepoRules,
        blomShieldRules
      },
      vendorList: [],
      hitNumber: null
    }
  },
  computed: {

    rules() {
      const ruleMap = {
        user: this.userRules,
        role: this.roleRules,
        menu: this.menuRules,
        Shield: this.shieldRules,
        sbomShield: this.blomShieldRules,
        Cycle: this.cycleRules,
        largeRepo: this.largeRepoRules
      }
      return ruleMap[this.currentTag]
    },
    repoList() {
      return (
        (
          this.communityOpts.find(
            (item) => item.community === this.ruleForm.community
          ) || {}
        ).repositories || []
      )
    },
    menuTreeData() {
      function fomatTree(data) {
        data.forEach((item) => {
          item.label = item.menuName
          if (Array.isArray(item.children)) {
            fomatTree(item.children)
          }
        })
        return data.sort((pre, cur) => ~~pre.number - ~~cur.number)
      }
      return fomatTree(this.authManageData)
    }
  },
  watch: {
    currentTag(val) {
      Object.assign(this.ruleForm, {
        name: '',
        role: '社区管理员',
        vendor: '',
        shieldRole: '',
        codeSnippets: '',
        communityName: '',
        repoName: '',
        cycle: '',
        cycleExplain: '',
        community: '',
        repository: '',
        license: '',
        operationType: 'add',
        pName: '',
        pId: '0',
        type: '',
        id: '',
        roleName: '',
        roleDescribe: '',
        permissionIds: [],
        radio: 'repo',
        userRoleId: ''
      })

      // this.ruleForm = {
      //   name: '',
      //   role: '社区管理员',
      //   vendor: '',
      //   shieldRole: '',
      //   codeSnippets: '',
      //   communityName: '',
      //   community: '',
      //   repository: '',
      //   license: '',
      //   repoName: '',
      //   cycle: '',
      //   cycleExplain: ''
      // }
    }
  },
  created() {
    if (this.childActiveName === 'codeSnippetsType' && !util.isEmptyValue(this.selectRowInfor)) {
      this.setRuleFormCodeSnippets()
    }

    this.ruleForm.cycle = this.selectRowInfor.scanCycle
    this.ruleForm.cycleExplain = this.selectRowInfor.cycleExplain

    if (this.activeName === 'largeRepo' && this.title === '编辑') {
      this.setRuleFormLargeRepo()
    }

    if (this.currentTag === 'menu') {
      this.setRuleFormMenu()
    }

    if (this.currentTag === 'role' && this.type === 'edit') {
      this.setRuleFormRole()
    }

    if (this.currentTag === 'user' && this.chooseDatas.community === '平台用户') {
      this.setRuleFormUser()
    }
  },
  mounted() {
    if (
      this.childActiveName === 'vendorType' &&
      this.activeName === 'sbomShield'
    ) {
      this.getVendorList()
    }
  },
  methods: {
    setRuleFormCodeSnippets() {
      this.ruleForm.codeSnippets = this.selectRowInfor.codeSnippets
    },

    setRuleFormLargeRepo() {
      const { community, repository, license } = this.selectRowInfor
      Object.assign(this.ruleForm, {
        community,
        repository,
        license
      })
    },

    setRuleFormMenu() {
      if (this.type === 'edit') {
        const { menuName, identification, urlList, parentId, mark, number, id } = this.selectRowInfor
        Object.assign(this.ruleForm, {
          name: menuName,
          describe: identification,
          url: (urlList || []).join(','),
          pId: parentId,
          type: ~~mark,
          num: number,
          id: id
        })
      } else {
        this.ruleForm.pId = this.selectRowInfor.id || '0'
        this.ruleForm.type = 0
      }
    },

    setRuleFormRole() {
      const { id, menuList, roleName, identifier, type } = this.selectRowInfor
      Object.assign(this.ruleForm, {
        id,
        permissionIds: menuList || [],
        roleName,
        roleDescribe: identifier,
        radio: type
      })
      this.$nextTick(() => {
        this.$refs.roleTree.setCheckedKeys(this.ruleForm.permissionIds || [])
      })
    },

    setRuleFormUser() {
      if (this.type === 'add') {
        this.ruleForm.role = ''
        return
      }
      const { id, login, roleId, userId } = this.selectRowInfor
      Object.assign(this.ruleForm, {
        userRoleId: id,
        id: userId,
        name: login,
        role: roleId
      })
    },
    menuOptions() {
      const menus = []
      const menu = { id: '0', menuName: '主类目', children: this.authManageData }
      menus.push(menu)
      return menus
    },
    normalizer(node) {
      if (node.children && !node.children.length) {
        delete node.children
      }
      return {
        id: node.id,
        label: node.menuName,
        children: node.children
      }
    },
    communityChange() {
      this.ruleForm.repository === ''
    },
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          switch (this.currentTag) {
            case 'user':
              this.handleUser()
              break
            case 'menu':
              this.handleMenu()
              break
            case 'role':
              this.handleRole()
              break
            case 'codeSnippetsType':
            case 'vendorType':
              this.handleRules()
              break
            case 'sbomShield':
              this.handleBlomShieldRules()
              break
            case 'Cycle':
              this.handleCycle()
              break
            case 'largeRepo':
              this.handlelargeRepo()
          }
        } else {
          return false
        }
      })
    },
    resetForm(formName) {
      this.$refs[formName].resetFields()
      this.hitNumber = null
    },
    handleUser() {
      if (this.chooseDatas.community !== '平台用户') {
        const params = {
          community: this.chooseDatas.community,
          repository: '',
          userName: this.ruleForm.name,
          email: '',
          identifier: 'CommunityManager',
          type: 'add'
        }
        systemConfiguration
          .handleAdmin(params)
          .then((res) => {
            if (res && res.code === 200) {
              this.$message({
                type: 'success',
                message: res && res.message
              })
              this.ruleForm = {
                name: '',
                role: '社区管理员',
                vendor: '',
                shieldRole: ''
              }
              this.$emit('submitForm')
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
              message: (e && e.message) || '添加失败'
            })
          })
        return
      }
      this.editScaUser()
    },
    editScaUser() {
      if (this.type === 'add') {
        systemConfiguration
          .addUser({
            login: this.ruleForm.name,
            community: 'portal',
            repository: 'portal',
            roleId: this.ruleForm.role,
            creator: ''
          })
          .then((res) => {
            res.code === 200 &&
              this.$message({ message: res.data, type: 'success' })
            this.$emit('submitForm')
          })
      } else {
        systemConfiguration
          .updateUser({
            id: this.ruleForm.id,
            login: this.ruleForm.name,
            community: 'portal',
            repository: 'portal',
            roleId: this.ruleForm.role,
            creator: '',
            userRoleId: this.ruleForm.userRoleId
          })
          .then((res) => {
            res.code === 200 &&
              this.$message({ message: res.data, type: 'success' })
            this.$emit('submitForm')
          })
      }
    },
    handleRole() {
      const { roleName, roleDescribe, radio, id } = this.ruleForm
      const permissionIds = this.$refs.roleTree.getCheckedKeys()
      systemConfiguration[this.type === 'add' ? 'addRole' : 'updateRole']({
        roleName,
        identifier: roleDescribe,
        type: radio,
        permissionIds,
        id
      }).then((res) => {
        res.code === 200 &&
          this.$message({ message: res.data, type: 'success' })
        this.$emit('submitForm')
      })
    },

    handleMenu() {
      const { name, describe, url, pId, type, num, id } = this.ruleForm
      if (this.type === 'add') {
        systemConfiguration
          .addMenu({
            menuName: name,
            identification: describe,
            parentId: pId,
            number: num,
            mark: type,
            urlList: url.split(',')
          })
          .then((res) => {
            res.code === 200 &&
              this.$message({ message: res.data, type: 'success' })
            this.$emit('submitForm')
          })
      } else {
        systemConfiguration
          .updateMenu({
            id,
            menuName: name,
            identification: describe,
            parentId: pId,
            number: num,
            mark: type,
            urlList: url.split(',')
          })
          .then((res) => {
            res.code === 200 &&
              this.$message({ message: res.data, type: 'success' })
            this.$emit('submitForm')
          })
      }
    },
    handleRules() {
      // 添加规则
      if (this.childActiveName === 'vendorType') {
        this.confirmAddShield()
      } else {
        this.confirmAddSnippets()
      }
    },
    handleCycle() {
      const data = {
        id: this.selectRowInfor.id,
        scanCycle: this.ruleForm.cycle,
        cycleExplain: this.ruleForm.cycleExplain
      }
      systemConfiguration.updateCycle(data).then((res) => {
        if (res && res.code === 200) {
          this.$message({
            type: 'success',
            message: res && res.message
          })
          this.resetForm('ruleForm')
          this.$emit('submitForm')
        } else {
          this.$message({
            type: 'error',
            message: res && res.message
          })
        }
      })
    },
    handlelargeRepo() {
      const data = {
        community: this.ruleForm.community,
        repository: this.ruleForm.repository,
        superRepo: true,
        license: this.ruleForm.license
      }
      systemConfiguration.editLargeRepo(data).then((res) => {
        if (res && res.code === 200) {
          this.$message({
            type: 'success',
            message: res && res.message
          })
          this.resetForm('ruleForm')
          this.$emit('submitForm')
        } else {
          this.$message({
            type: 'error',
            message: res && res.message
          })
        }
      })
    },
    confirmAddSnippets() {
      const params = {
        communityName: this.chooseDatas.community,
        repository: this.childChooseDatas.repository,
        codeSnippets: this.ruleForm.codeSnippets,
        type: 'add',
        status: '0'
      }
      if (!util.isEmptyValue(this.selectRowInfor)) {
        params.ids = [this.selectRowInfor.id]
        params.type = 'update'
      }
      systemConfiguration
        .addSnippetsRoles(params)
        .then((res) => {
          if (res && res.code === 200) {
            this.$message({
              type: 'success',
              message: res && res.message
            })
            this.resetForm('ruleForm')
            this.$emit('submitForm')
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
            message: (e && e.message) || '添加失败'
          })
        })
    },
    confirmAddShield() {
      const params = {
        communityName: this.chooseDatas.community,
        repository: this.childChooseDatas.repository,
        vendor: this.ruleForm.vendor,
        shieldRole: this.ruleForm.shieldRole
      }
      systemConfiguration
        .shieldAdd(params)
        .then((res) => {
          if (res && res.code === 200) {
            this.$message({
              type: 'success',
              message: res && res.message
            })
            this.resetForm('ruleForm')
            this.$emit('submitForm')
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
            message: (e && e.message) || '添加失败'
          })
        })
    },
    handleBlomShieldRules() {
      const params = {
        name: this.ruleForm.repoName,
        publisher: this.ruleForm.communityName,
        reposId: this.childChooseDatas.reposId
      }
      systemConfiguration
        .addSbomShieldRule(params)
        .then((res) => {
          if (res && res.code === 200) {
            this.$message({
              type: 'success',
              message: res && res.message
            })
            this.ruleForm.communityName = ''
            this.ruleForm.repoName = ''
            this.$emit('submitForm')
            this.resetForm('ruleForm')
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
            message: (e && e.message) || '添加失败'
          })
        })
    },
    getVendorList() {
      systemConfiguration
        .getVendors({ scanId: this.childChooseDatas.id })
        .then((res) => {
          if (res && res.code === 200) {
            this.vendorList = res.data
          } else {
            this.vendorList = []
          }
        })
        .catch((e) => {
          this.vendorList = []
          this.$message({
            type: 'error',
            message: e && e.message
          })
        })
    },
    getHitNumber() {
      const { vendor, shieldRole } = this.ruleForm
      if (!vendor || !shieldRole) {
        return
      }
      const params = {
        scanId: this.childChooseDatas.id,
        vendor: vendor,
        component: shieldRole
      }
      systemConfiguration
        .getHitNumber(params)
        .then((res) => {
          if (res && res.code === 200) {
            this.hitNumber = res.data
          } else {
            this.hitNumber = null
          }
        })
        .catch((e) => {
          this.hitNumber = null
          this.$message({
            type: 'error',
            message: e && e.message
          })
        })
    }
  }
}
</script>

<style lang="scss" scoped>
@import "@/sca/src/styles/mixin.scss";
@import "@/sca/src/styles/variables.scss";
.el-icon-question {
  color: #a7a8bc;
}
</style>
