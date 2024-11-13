<template>
  <div class="cmt-mng">
    <div class="header">
      <div class="txt">{{ $t('common.syscommunity') }}</div>
      <el-button
        type="primary"
        @click="openDialog"
        :disabled="canHandle('community_manage:add')"
        ><i class="el-icon-plus"></i> {{ $t('CVETable.add') }}</el-button
      >
    </div>
    <div class="cl-table">
      <el-table
        border
        :data="tableData"
        :span-method="handleSpanMethod"
        style="width: 100%"
      >
        <template slot="empty">
          <Empty />
        </template>
        <el-table-column prop="domain" :label="$t('communityPanel.domain')"></el-table-column>
        <el-table-column prop="projectName" :label="$t('communityPanel.community')"></el-table-column>
        <el-table-column prop="communityNum" :label="$t('platformRelease.number')"></el-table-column>
        <el-table-column prop="projectName" :label="$t('communityPanel.CommunityAlias')">
          <template slot-scope="scope">{{
            scope.row.communityAlias || '--'
          }}</template>
        </el-table-column>
        <el-table-column prop="communityType" :label="$t('communityPanel.communityType')">
          <template slot-scope="scope">
            <div>{{ getCommunityName(scope.row.communityType) }}</div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('communityPanel.EnterpriseOrOrganizationName')">
          <template slot-scope="scope">
            <div>{{ scope.row.enterpriseOrOrgName || '--' }}</div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('communityPanel.CommitterType')">
          <template slot-scope="scope">
            <div>{{ changeZh(scope.row.committerType) }}</div>
          </template>
        </el-table-column>

        <el-table-column :label="$t('communityPanel.IsVulnerabilityAnalysis')">
          <template slot-scope="scope">
            <el-switch v-model="scope.row.isCve" disabled></el-switch>
        </template>
        </el-table-column>
        <el-table-column :label="$t('communityPanel.IsSyncUser')">
          <template slot-scope="scope">
            <el-switch v-model="scope.row.syncUser" disabled></el-switch>
          </template>
        </el-table-column>
        <el-table-column prop="operated" :label="$t('platformRelease.operation')" width="100">
          <template slot-scope="{ row }">
            <el-button
              @click="handleEdit(row)"
              :disabled="canHandle('community_manage:update')"
              type="text"
              class="buttonIcon"
            >
              <i class="iconfont icon-bianji1-copy"></i>
            </el-button>
            <el-button
              @click="handleDelete(row)"
              :disabled="canHandle('community_manage:delete')"
              type="text"
              class="buttonIcon"
            >
              <i class="iconfont icon-shanchu"></i>
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="cl-dialog">
      <el-dialog
        v-if="dialogVisible"
        :title="isEdit ? $t('cve.edit') : $t('CVETable.add')"
        :visible.sync="dialogVisible"
        @close="handleCloseDialog"
        custom-class="backendDialog"
        width="600px"
      >
        <el-form
          :model="formInCmty"
          :rules="formRules"
          ref="formInCmty"
          label-width="135px"
          label-position="left"
        >
          <el-form-item :label="$t('platformRelease.number')" prop="communityNum">
            <el-input v-model="formInCmty.communityNum"></el-input>
          </el-form-item>
          <el-form-item :label="$t('communityPanel.domain')" prop="domain">
            <el-select
              v-model="formInCmty.domain"
              :disabled="isEdit"
              filterable
              allow-create
              default-first-option
              :placeholder="$t('controlCenter.selectField')"
              @change.native="handleSelect($event, 'domain')"
              @visible-change="handleDmnAndCmt($event, 'domain')"
            >
              <el-option
                v-for="item in domainList"
                :key="item.domain"
                :label="item.domain"
                :value="item.domain"
                @click.native="handleChange(item.domain)"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('communityPanel.community')" prop="projectName">
            <el-select
              v-model="formInCmty.projectName"
              :disabled="isEdit"
              filterable
              allow-create
              default-first-option
              :placeholder="$t('common.pleaseSlect')"
              @change.native="handleSelect($event, 'community')"
            >
              <el-option
                v-for="item in cmtList"
                :key="item"
                :label="item"
                :value="item"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('communityPanel.communityType')" prop="communityType">
            <el-select
              v-model="formInCmty.communityType"
              filterable
              default-first-option
              :placeholder="$t('common.pleaseSlect')"
            >
              <el-option
                v-for="item in communityTypeList"
                :key="item.value"
                :label="$t(item.label)"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item
            v-if="formInCmty.communityType === 'enterprise'"
            :label="$t('communityPanel.EnterpriseName')"
            prop="enterpriseName"
          >
            <el-input size="small" v-model="formInCmty.enterpriseName" />
          </el-form-item>
          <el-form-item
            v-if="formInCmty.communityType === 'organization'"
            :label="$t('communityPanel.OrganizationName')"
            prop="orgPath"
          >
            <el-input size="small" v-model="formInCmty.orgPath" />
          </el-form-item>
          <el-form-item :label="$t('communityPanel.CommitterType')" prop="committerType">
            <el-select
              v-model="formInCmty.committerType"
              filterable
              allow-create
              default-first-option
              :placeholder="$t('common.pleaseSlect')"
              @change.native="handleSelect($event, 'committer')"
              @visible-change="handleDmnAndCmt($event, 'committer')"
            >
              <el-option
                v-for="item in committerTypeLsit"
                :key="item.value"
                :label="$t(item.label)"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('communityPanel.CommunityAlias')">
            <el-input v-model="formInCmty.communityAlias"></el-input>
          </el-form-item>
          <el-form-item
            :label="$t('communityPanel.IsVulnerabilityAnalysis')"
            prop="isCve"
            label-width="auto"
            class="alignRight"
          >
            <el-switch v-model="formInCmty.isCve"></el-switch>
          </el-form-item>
          <el-form-item
            :label="$t('communityPanel.IsSyncUser')"
            prop="syncUser"
            label-width="auto"
            class="alignRight"
          >
            <el-switch v-model="formInCmty.syncUser"></el-switch>
          </el-form-item>
        </el-form>
        <div class="dialogBtns">
          <el-button type="primary" @click="submitForm"
            >{{ $t('platformRelease.confirm') }}</el-button
          >
          <el-button @click="handleCloseDialog">{{ $t('platformRelease.cancel') }}</el-button>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import {
  addDomain,
  getDomainBackstage,
  updateDomain,
  deleteDomain,
  getDmnAndCmt,
  getCommunityAndDomain
} from '@/majun/src/api/system'

import { mergeTableRowMethod } from '@/majun/src/utils/until'
import { mapGetters } from 'pinia'
import Empty from '@/majun/src/components/Empty.vue'

export default {
  data () {
    return {
      dialogVisible: false,
      isEdit: false,
      tableData: [],
      domainList: [],
      cmtList: [],
      formInCmty: {
        id: '',
        domain: '',
        projectName: '',
        committerType: '',
        isCve: false,
        syncUser: false,
        communityType: '',
        enterpriseName: '',
        orgPath: '',
        communityAlias: '',
        communityNum: ''
      },
      queryForm: {
        domain: '',
        projectName: '',
        pageNum: '',
        pageSize: ''
      },
      total: 0,
      formRules: {
        communityNum: [
          { required: true, message: this.$t('feedBack.enter'), trigger: 'blur' }
        ],
        domain: [{ required: true, message: this.$t('feedBack.enter'), trigger: 'blur' }],
        projectName: [
          { required: true, message: this.$t('feedBack.enter'), trigger: 'blur' }
        ],
        committerType: [
          { required: true, message: this.$t('common.pleaseSlect'), trigger: 'change' }
        ],
        isCve: [
          { required: true, message: this.$t('common.pleaseSlect'), trigger: 'change' }
        ],
        syncUser: [
          { required: true, message: this.$t('common.pleaseSlect'), trigger: 'change' }
        ],
        communityType: [
          { required: true, message: this.$t('common.pleaseSlect'), trigger: 'change' }
        ],
        enterpriseName: [
          { required: true, message: this.$t('feedBack.enter'), trigger: 'blur' }
        ],
        orgPath: [
          { required: true, message: this.$t('common.pleaseSlect'), trigger: 'change' }
        ]
      },
      communityTypeList: [
        { label: 'communityPanel.enterprise', value: 'enterprise' },
        { label: 'home.project', value: 'organization' }
      ],
      committerTypeLsit: [
        { label: 'communityPanel.CodeSubmitter', value: 'push' },
        { label: 'communityPanel.CodeReviewer', value: 'assignee' },
        { label: 'communityPanel.OwnerFile', value: 'owner' }
      ]
    }
  },

  components: { Empty },

  computed: {
    ...mapGetters(['getUser'])
  },

  mounted () {
    this.getDomainList()
  },

  methods: {
    getCommunityName (value) {
      let item = this.communityTypeList.find(item => value === item.value)
      return item ? this.$t(item.label) : '--'
    },
    openDialog () {
      this.isEdit = false
      this.dialogVisible = true
    },
    changeZh (value) {
      const item = this.committerTypeLsit.find(item => value === item.value)
      return item ? this.$t(item.label) : value
    },
    resetForm () {
      this.$refs['formInCmty'].resetFields()
      this.formInCmty = {
        id: '',
        domain: '',
        projectName: '',
        committerType: '',
        isCve: false,
        syncUser: false,
        communityType: '',
        enterpriseName: '',
        orgPath: '',
        communityAlias: '',
        communityNum: ''
      }
    },
    handleCloseDialog () {
      this.resetForm()
      this.dialogVisible = false
    },
    handleChange (value) {
      this.cmtList = []
      this.formInCmty.projectName = ''
      let targetDomain = this.domainList.find(item => item.domain === value)
      if (targetDomain) {
        targetDomain.projectList && (this.cmtList = targetDomain.projectList)
      }
    },
    selectCommunityType () {
      this.formInCmty.enterpriseName = ''
    },
    handleSelect (e, type) {
      if (!e.target.value) {
        return
      }
      if (type === 'domain') {
        this.formInCmty.domain = e.target.value
        this.cmtList = []
        this.formInCmty.projectName = ''
      }
      if (type === 'community') {
        this.formInCmty.projectName = e.target.value
      }
      if (type === 'committer') {
        this.formInCmty.committerType = e.target.value
      }
    },
    async handleDmnAndCmt (isVisite, type) {
      if (isVisite) {
        if (type === 'domain') {
          this.domainList = []
          let { result } = await getCommunityAndDomain()
          result.forEach(item => {
            let isExit = this.domainList.findIndex(
              k => k && k.domain === item.domain
            )
            if (isExit < 0) {
              this.domainList.push({
                domain: item.domain,
                projectList: [item.projectName]
              })
            } else {
              this.domainList[isExit].projectList.push(item.projectName)
            }
          })
        } else {
          getDmnAndCmt(type).then(res => {
            let { result } = res
            result &&
              result.forEach(k => {
                const isExit = this.committerTypeLsit.find(v => v.value === k.id)
                if (!isExit) {
                  this.committerTypeLsit.push({ label: k.id, value: k.id })
                }
              })
          })
        }
      }
    },
    handleSpanMethod ({ row, column }) {
      const span = column['property'] + '-expand'
      if (row[span]) {
        return row[span]
      }
    },
    async handleDelete (row) {
      this.$confirm(`社区 ${row.projectName} 将被删除,是否继续?`, this.$t('ruleConfigure.tipTitle'), {
        confirmButtonText: this.$t('platformRelease.confirm'),
        cancelButtonText: this.$t('feedBack.cancel'),
        type: 'warning'
      }).then(() => {
        deleteDomain(row.id, {
          remark: `删除社区_${row.projectName}`,
          projectName: row.projectName
        }).then(res => {
          if (res.code === 200) {
            this.$message.success('success')
            this.getDomainList()
          } else {
            this.$message.error('error')
          }
        })
      })
    },
    handleEdit (row) {
      let {
        id,
        committerType,
        domain,
        projectName,
        isCve,
        syncUser,
        enterpriseName,
        orgPath,
        communityType,
        communityAlias,
        communityNum
      } = row
      this.formInCmty = {
        id,
        domain,
        projectName,
        committerType,
        isCve,
        syncUser,
        enterpriseName,
        orgPath,
        communityType,
        communityAlias,
        communityNum
      }
      this.isEdit = true
      this.dialogVisible = true
    },

    addDomain () {
      let {
        domain,
        projectName,
        committerType,
        isCve,
        syncUser,
        enterpriseName,
        orgPath,
        communityType,
        communityNum,
        communityAlias
      } = this.formInCmty
      let data = {
        domain,
        projectName,
        committerType,
        isCve,
        syncUser,
        allocationUsers: [],
        enterpriseName,
        orgPath,
        communityType,
        communityNum,
        communityAlias,
        remark: `新增committer类型为${this.changeZh(committerType)}的社区${
          isCve ? '，并开启漏洞分析' : ''
        }`
      }
      addDomain(data).then(res => {
        if (res.code === 200) {
          this.handleCloseDialog()
          this.getDomainList()
        } else {
          this.$message({ type: 'error', message: res.message })
        }
      })
    },
    updateDomain () {
      let {
        id,
        committerType,
        isCve,
        syncUser,
        projectName,
        enterpriseName,
        orgPath,
        communityType,
        communityAlias,
        communityNum
      } = this.formInCmty
      let data = {
        id,
        committerType,
        isCve,
        syncUser,
        enterpriseName,
        orgPath,
        communityType,
        communityAlias,
        communityNum,
        remark: `修改后的committer类型为${this.changeZh(
          committerType
        )},漏洞分析${isCve ? '打开' : '关闭'}`,
        projectName
      }
      updateDomain(data).then(res => {
        if (res.code === 200) {
          this.handleCloseDialog()
          this.getDomainList()
        }
      })
    },
    getDomainList () {
      getDomainBackstage(this.queryForm).then(res => {
        let { result } = res
        if (result) {
          this.total = result.count
          this.tableData = mergeTableRowMethod(result.projectDomainModels, [
            'domain'
          ])
          result.projectDomainModels &&
            result.projectDomainModels.forEach(k => {
              let result = this.committerTypeLsit.find(
                v => v.value === k.committerType
              )
              if (!result) {
                this.committerTypeLsit.push({
                  label: k.committerType,
                  value: k.committerType
                })
              }
              k.enterpriseOrOrgName = k.communityType === 'organization' ? k.orgPath : k.enterpriseName
            })
          this.committerTypeLsit = Array.from(
            new Set(this.committerTypeLsit)
          ).filter(k => k.value)
        }
      })
    },
    submitForm () {
      this.$refs['formInCmty'].validate(valid => {
        if (valid) {
          this.isEdit ? this.updateDomain() : this.addDomain()
        } else {
          return
        }
      })
    }
  }
}
</script>
<style lang="less" scoped>
.cmt-mng {
  background-color: #ffffff;
  border-radius: 4px;
  padding: 16px 0;
  height: 100%;
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    padding: 0 20px 16px 20px;
    border-bottom: 1px solid #CFD5E3;
    .txt{
      font-size: 16px;
      color: #191A36;
    }
    .el-button{
      padding: 10px 12px;
      font-size: 14px;
    }
  }
  .cl-table{
    .el-switch.is-disabled{
      opacity: 1;
      cursor: default;
      /deep/.el-switch__core{
        cursor: default;
      }
    }
  }
}
</style>
<style lang="less">
.backend-main .cmt-mng .el-table .el-table__body-wrapper{
  max-height: calc(100vh - 260px);
}
</style>
